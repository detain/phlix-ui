## [Unreleased]

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-34)

### Fixed

- **WatchHistoryPage: explicit limit + offset "load more" (step S-ui-pages-34,
  finding phlix-ui-pages-046).** The page fetched `/api/v1/me/history` with no
  paging params, so the server's `queryPageSize('limit', 50)` default silently
  capped watch history at the newest 50 rows forever — no pager, no signal,
  history beyond row 50 unreachable. The page now fetches 100-row pages (the
  server's hard `PageLimit::MAX` ceiling; the finding's suggested 200 would
  arrive clamped to 100 while a 200-advance skipped unseen rows) and offers a
  "Load more" control stepping the RAW offset by the requested page size —
  never by rendered count, because the route's deleted-media and rating-cap
  pruning can shorten a full page. The history wire echoes no total, so
  exhaustion is decided by the only honest signal it can carry: a page that
  adds nothing new (dedupe by id makes repeats provably end-of-data), costing
  one empty GET past the final partial page; a pruned page therefore cannot
  recreate a silent cap. Load-more failures keep the shown rows and retry the
  same window (MusicLibraryPage page-failure law); profile swaps and retries
  run the full-reset path back to offset 0. Pagination runs on its OWN
  `usePlaySupersedator` instance beside the S-ui-pages-07 play control —
  "load more" never aborts a Play resolve and vice versa — and late or
  unmounted page fetches are aborted at the wire with stale-guarded writes.
  i18n key-creep outcome: ZERO new keys (census-first: this page's template is
  entirely literal English at tip — partial-adoption posture — so the new
  controls match their neighbors' form; `errors.ts`/`errors.test.ts`/README
  count trio and `messages.ts` stayed byte-identical). Red-first at the parent
  convicted all five new legs (no pager control, no params on the wire);
  mutations (strip-control, drop-offset) each re-convicted their named legs.


## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-07)

### Fixed

- **Explore/Recommendations/WatchHistory onPlay: real supersede + abort control
  (step S-ui-pages-07, finding phlix-ui-pages-032).** The three pages called
  `resolvePlayable` without a signal and without a stale-check, so a fast
  card-A-to-card-B click let A's late resolution navigate AFTER B won, and
  their `isAbort` catch arms were unreachable dead code (no request could ever
  be aborted). Each `onPlay` now goes through the new internal composable
  `usePlaySupersedator`: `begin()` aborts the previous attempt, hands the
  winner's `AbortSignal` to `resolvePlayable`, and `stale()` gates both the
  success path and the catch before any navigation; page disposal aborts the
  in-flight attempt at the wire, making the `isAbort` arm live and also
  preventing navigate-after-destroy. This lifts BrowsePage/SearchPage/
  PlaylistDetailPage's playController idiom into a shared composable so the
  three remaining pages cannot drift again. Winning-path behavior is
  unchanged; only stale-supersede and wire-cancel were added. Red-first at
  the parent convicted the stale navigation in all three pages; mutations
  (strip-supersede, gut-disposal) each re-convicted their named tests.
  Covered by fast A-then-B race tests plus unmount-abort arm-reachability
  tests added to ExplorePage/RecommendationsPage/WatchHistoryPage suites.


## 2026-11-30 erratum for 1.0.3 and 0.99.23

### Fixed

- **Wrong-day release stamps and the implied chronology inversion (step S-ui-once-10,
  finding phlix-ui-once-025).** Three header inconsistencies in this file, each measured
  against the annotated tag's taggerdate — the authority is
  `git for-each-ref --format='%(taggerdate) %(refname)' refs/tags`
  (v0.99.23 -> 2026-11-06, v0.99.24 -> 2026-11-07, v1.0.3 -> 2026-11-20; measured
  2026-11-30 at tip `ddb9f728`):

  1. `## 1.0.3 - 2026-11-21` is stamped a wrong day — the `v1.0.3` tag is taggerdated
     2026-11-20. The top-of-region `## 1.0.3 — fix-forward correction (2026-11-20)`
     header above that section already contradicts the stamp; both entries stand verbatim,
     this erratum is the forward-only correction of the conflict.
  2. `## 0.99.23 - 2026-11-08` is stamped two days late — the `v0.99.23` tag is
     taggerdated 2026-11-06.
  3. The stamps invert this file's newest-first chronology around the pair: the late
     0.99.23 stamp (2026-11-08) reads newer than the `## 0.99.24 - 2026-11-07` stamp
     above it — while 0.99.24's stamp is CORRECT (tag date 2026-11-07, no correction due)
     and the file's own positions (0.99.23 below 0.99.24) match the tag authority, which
     has v0.99.23 (2026-11-06) PRECEDE v0.99.24 (2026-11-07). The inversion is caused
     solely by item 2's late stamp; positions and entries stay as committed.

  Per the verbatim-history law no mis-stamped entry is rewritten. The declared
  correction-header form this block instantiates, the Keep-a-Changelog group vocabulary
  it uses, and the single-top-`## [Unreleased]`-anchor convention are documented in
  README.md — “CHANGELOG conventions”.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-14)

### Added

- **Exported route seams replacing minified-text pins (finding
  phlix-ui-once-018, step S-ui-once-14).** `ROUTER_BASE_DEFAULT` (`'/app'`)
  and `PLAYER_ROUTE_PATH` (`'/player/:id'`), both exported from
  `src/app/createPhlixApp.ts` and named at the package-root barrel.
  `phlix-windows-client`'s electronBridge tests pinned the MINIFIED TEXT of
  these values inside `dist/phlix-ui.js` — `toContain('let t = e.routerBase
  ?? "/app"')` and the `${t}/player/:id` route template — so every minifier
  or bundler change in this package turned into a windows test edit;
  consumers now assert against the module exports and rebuild the full path
  from stable values (`${ROUTER_BASE_DEFAULT}${PLAYER_ROUTE_PATH}`). Every
  `/app` default inside `createPhlixApp.ts` — the `mcpTokensMenuItem()`
  parameter default, the `readConfig()` fallback, the `buildRoutes()` `??`
  arm and the `loginPath` provide — now routes through the constant, and the
  player route is composed from the template constant; byte-exact values,
  behavior-preserving, zero DOM-output change. Adjudicated the constant
  shape over the finding's tiny-pure-helper alternative: the
  `MCP_TOKENS_ROUTE_*` pair is the house precedent for a literal value seam,
  and consumers need the values, not a call. In-package readers with their
  own separate `?? '/app'` / parameter defaults (`safeRedirect.ts`,
  `admin.ts`, `AdminLayout.vue`, `PhlixApp.vue`, the login/signup forms and
  friends) stay as they are — they are distinct call-site defaults, not this
  seam. The windows half — the `electronBridge.test.ts` :497–508 re-point
  legs and the `lockwalk.mjs` era-rotation-guards-not-behavioral-oracle
  legs — rides the next ui pin wave per the step body's execution-split
  authorization (REEL row, not done here).

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-13)

### Added

- **Exported DOM contract for cross-repo consumers (finding phlix-ui-once-017,
  step S-ui-once-13).** `FOCUS_TRAP_ATTR` (`'data-focus-trap'`, exported from
  `src/components/ui/useFocusTrap.ts`) and `THEME_TV_ATTR` (`'data-tv'`,
  exported from `src/composables/useTheme.ts`) are now named at the
  package-root barrel. `phlix-tizen-client`'s TV back-button locates closeable
  overlays by the trap attribute and drives them with its synthetic Escape, and
  its 10-foot typography layer keys off the tv attribute; both names were
  private details the consumer had to re-declare, so a rename inside this
  package would silently break the remote. Every attribute write in both files
  now routes through the constant — behavior-preserving, zero DOM-output
  change — and `useFocusTrap.test.ts` pins the values from the module export
  AND a package-root barrel smoke leg (barrel-export regressions redden there
  specifically). The `closeTopmostModal()` seam was adjudicated NOT cheap — the
  close vocabulary is per-trap-closure and a teleport trap-zone owns its keys
  by the phlix-ui-design-017 law, so a module seam would either reach half the
  live stack or re-implement the synthetic-Escape dispatch as new machinery;
  the reasoning stands in the `useFocusTrap.ts` module header. The tizen half
  rides the next ui pin wave per the step body's execution-split
  authorization.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-09)

### Changed

- Localized error-card description (finding phlix-ui-pages-049, step
  S-ui-pages-09): the SearchPage error card's DESCRIPTION was the raw
  `errMessage(e)` threaded through the `searchErrorInfo` wrapper — for an
  unregistered-code or code-less `ApiError` that is the server's verbatim
  `{error}` text (SQLSTATE-style debug prose the wire-errors doctrine says
  must never be user-facing copy). The page now threads its
  `wireErrorLine(e, t('search.requestFailed'), locale)` classification:
  unregistered/code-less server failures render the new static localized
  line, typed client errors keep their own client-written message, and
  registered codes (`server.relay_unavailable`/`no_tunnel`/`offline`) still
  localize through the contracts error catalog — nothing legible is lost.
  OUT-OF-PATH KEYS (basis): the step's acceptance demands a static `t()`
  line; the catalog census has no suitable existing search.* failure line
  (the `search` group carried only showingOf/inputLabel, and every sibling
  loadError line names a different surface), so per the premise-drift law a
  NEW leaf `search.requestFailed` ships in all seven catalogs (en + six
  native mirrors) — precedent S-ui-once-42 trio-rotation. Adding one leaf
  moves the measured catalog count 851->852: the guard trio
  (src/i18n/errors.ts, src/i18n/errors.test.ts, README.md '851-key') is
  rotated in the same commit per the key-creep interlock. Consumer
  locales in tizen/windows pin bundle equality and re-vendor at the next
  tag (their owned waves). Docblock truth-currency updated in
  SearchPage.vue and searchErrors.ts (the wrapper's 'pre-existing
  behavior' sentence now states the client-written-fallback law).
  dist/style.css rotates SearchPage's scoped data-v id (content-derived,
  script-only edit); replace-equality proof measured at build (zero rule
  changes).

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-43)

### Added

- Dual-entry duplication law teeth (finding phlix-ui-once-009, step
  S-ui-once-43): the 'DUPPLICATION REALITY' header of src/player.ts asserts
  that the `@phlix/ui/player` entry has zero estate consumers, but only the
  repo-side half of that law was machine-checked — an external consumer
  manifest adopting the './player' subpath (two module identities per pinia
  store id, live) carried no CI teeth at all. The S-ui-player-34 dual-bundle
  guard in src/test/dist-build-gate.test.ts gains a consumer-census arm
  reading committed snapshots under src/test/fixtures/consumer-lock-census/
  (phlix-server/hub web-ui, tizen, windows — the four known @phlix/ui
  consumers, full-40 `repo_sha` + `snapshot_date` provenance each; the
  README.md there carries the re-snapshot ritual). Law: no recorded
  manifest line may reference '@phlix/ui/player' while the duplication
  stands; the census file set must equal the known-consumer list exactly
  (silent additions and deletions are both red by design); malformed
  snapshots fail loud instead of reading green. Chosen enforcement shape
  is ENFORCE-OF-ABSENCE, not a sharing rewrite: routing the player-graph
  shared imports through the self-referencing '@phlix/ui' external (which
  would make the external real and the state shared) stays gated on the
  same OWNER consolidate/retire call named in src/player.ts, so
  vite.player.config.ts is untouched and the aspirational external stays
  declared; retiring the published './player' entry outright is BREAKING
  and remains an owner REEL proposal, not a build-time law.
  Mutation-convicted at landing: planting a consumer-lock row referencing
  '@phlix/ui/player' reddens the new arm; deleting the aspirational
  '@phlix/ui' external reddens the existing config-text leg, and a rebuilt
  sharing-plant in the player graph reddens the existing dist-state
  'unmatched seam' leg (all green again on restore). Out-of-queue paths
  touched with written basis: the guard file and the census fixtures dir
  are the enforcement surfaces the law's own single-home discipline
  requires (src/__tests__/dist-player-split.test.ts was re-read and is a
  different concern — UI-3.1 boot-graph purity — so it stays untouched);
  dist/phlix-ui.js + dist/player.js stay byte-identical (enforcement-only;
  proven by `npm run build` x2 with clean `git status -- dist` after the
  commit). The single dist rotation is dist/player.d.ts, whose generated
  header carries the src/player.ts docblock verbatim — committed as the
  rebuild companion of this step's docblock currency edit; src/player.ts
  gains the CENSUS TEETH header paragraph keeping the guard enumeration
  current. No new i18n keys.


## Unreleased — phlix-ui 2026-11-30 (S-ui-once-04)

### Added

- Profile PIN entry ceremony wired (finding phlix-ui-once-006): the server
  has verified `POST /api/v1/profiles/{id}/pin/verify` since its landing
  (body `{pin}`, answers 200 `{verified:true}` / 403
  `profile.pin_mismatch` / 409 `profile.no_pin` / 429 `rate_limited` with
  `Retry-After`) while the client never called it — PINs were set but
  decorative. `src/api/profiles.ts` is born as a thin typed `ProfilesApi`
  seam over `ApiClient` (the profile-route home `AdminUsersApi` in
  `src/api/admin/users.ts` is the admin lane's file; `client.ts` stays
  untouched). `src/components/profile/PinPrompt.vue` is born on the
  `ui/Modal` idiom: password-typed numeric input (maxlength 6, matching the
  server's 4-or-6-digit policy), verifying busy state with no double-submit,
  inline `role=alert` mismatch word that keeps the prompt open for retry,
  throttle word, and a cancel that returns to the picker without switching.
  `useProfileStore` gains `verifyPin` returning a classified
  `PinVerifyOutcome` (`ok`/`mismatch`/`no-pin`/`throttled`/`error`) — the
  server wire vocabulary supplies the displayed words, and no local attempt
  counters exist anywhere: the DB-backed `rate_limiter.pin_verify` (5 per
  300 s per profile) owns the throttle outright. `WhoIsWatching` runs the
  ceremony ahead of `switchTo` for every non-active tile (the profile list
  carries no has-PIN flag — `pin_hash` never leaves the server model — so
  the ceremony cannot be selective and is not: it is UX pre-authorization),
  switches only after a 200, and a 409 routes to the plan-named `parental`
  surface with `?profile=<id>` instead of switching. Honest asymmetry,
  recorded in the store docblock and the component header: the server's
  `/switch` endpoint does not itself verify the PIN today, so this ceremony
  defends the gate UX, not the wire — the 409 exists precisely because a
  no-PIN profile passes a raw switch unchanged. i18n gains four keys
  (`profiles.pinTitle`/`pinHint`/`pinLabel`/`pinUnlock`) mirrored natively in
  all seven catalogs (guard-trio prose rotated to the measured 851-key
  count); `PinPrompt.test.ts` is new and `useProfileStore.test.ts` /
  `WhoIsWatching.test.ts` gain ceremony suites observed through the mocked
  fetch (wrong PIN blocks entry, 409 routes, 200 proceeds).


## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-03)

### Changed

- `SearchPage` `doSearch` gained sequence discipline (finding
  phlix-ui-pages-013): the 300 ms debounce limited WHEN a search fired, not
  HOW LATE an older response could land — type 'hello' (H in flight), type
  'hello world' (W fires); when H resolved after W it rewrote `items`/
  `serverTotal` and re-ran the store hydrate pass with 'hello' rows while the
  input and URL said 'hello world', and H's unguarded `finally` closed W's
  spinner. `doSearch` now mirrors this file's pinned-controller supersede
  idiom (`playController`, the CU-089 law): each call swaps a module-level
  `searchController` pin, aborts the superseded request at the wire
  (ApiClient forwards the caller `AbortSignal` to fetch), and gates EVERY
  state write — items, serverTotal, the hydrate pass, the error branch —
  plus the loading-flag `finally` behind a `stale()` check (single finally
  discipline: only the pinned request lowers the spinner). The swap happens
  ahead of the cleared-query return too, and that empty branch now also
  re-owns the spinner it inherits, so clearing the input mid-flight resets
  the state, stops the skeleton and voids the older response. The route
  watcher's empty arm routes through `doSearch` for the same reason — the
  inline reset could not supersede. The debounce window and the S524
  no-unmount-cancel status quo are untouched (pin file stays green).
  `SearchPage.test.ts` gains a five-test red-at-parent supersede suite
  driving the real fetch seam with manually-settled responses.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-02)

### Changed

- Browse rail loaders no longer drop a profile/server switch on the floor
  (finding phlix-ui-pages-006): each rail opened with a re-entry guard
  (`if (xLoading.value) return;`), and both scope-change paths — the
  `apiBase` watcher and the S82 `profiles.epoch` watcher — call the loaders
  directly, so a switch while a request was in flight was a SILENT no-op;
  the previous profile's response then landed with no stamp check and
  rendered its rows under the new profile, defeating S82's invariant in
  exactly the racing window. Replaced with per-rail load generations on the
  `RequestsPage` `loadSeq` discipline: the watchers bump a rail's counter,
  each loader captures it at entry, and every write point (items, error,
  and the finally-arm spinner release) discards a superseded response —
  the scope-change reload always wins and a late arrival is inert. The
  counters are per-rail, not one shared token (the epoch path re-scopes
  only the three per-user rails and must not strand a live Most-Watched
  request), and plain non-reactive `let`s like the RequestsPage precedent.
  `BrowsePage.test.ts` gains a deferred-rail harness and two red-at-parent
  supersession tests (epoch bump and apiBase switch): a held old-scope
  response released after the newer one can no longer write.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-42)

### Changed

- Copy pass: playlist/parental/library message hygiene (findings
  phlix-ui-once-056/057/058), shipped across the en catalog and all six
  locale mirrors in one move. `playlist.noLibraryId` no longer blames the
  item for "having no owning library"; it states the actual condition —
  the media item's library is unknown to this app — in all seven catalogs
  (the disabled-state copy pin in `PlaylistPickerModal.test.ts` rotates to
  the new wording in the same commit). `parental.noProfileSelectedHint`
  drops its three-clause run-on tail ("No profile was selected, so there
  is nothing to show yet — go back and pick a profile first.") for the
  single instruction "Pick a profile to edit its controls." and mirrors,
  keeping each language's register. `library` gains the
  `loadTitlesError`/`loadTitlesErrorTitle` pair per the sibling playlist
  shape: the title carries the period-less fragment; the body keeps the
  current period-less value until `LibraryPage.vue`'s `:title` binding
  rotates to the new key (a period on the body today would convict the
  CU-071 title-extender tripwire, which walks the shipped bindings). The
  846→847 leaf-count guard rotates its three prose pins
  (`errors.ts`, `errors.test.ts`, README) in the same commit, and
  `LibraryPage.test.ts` births the pair pin asserting both keys ship in
  all seven catalogs.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-41)

### Changed

- The spelling standard is now declared: US English, the dominant voice of
  this catalog and of the `@phlix/contracts` wording it mirrors (finding
  phlix-ui-once-055). The README "Spelling standard" paragraph states it; the
  five British-influenced comment/doc sites in `src/i18n/messages.ts`
  (`typography/colour` and the three `catalogue` notes) and the one README
  prose hit are forward-fixed to `color`/`catalog`. No shipped value text
  moved — the en values were already US-spelled, so nothing runtime-visible
  changes and the locale bundles stay byte-identical (a French -ogue form is
  correct French, not contamination). The one British-spelled key id,
  `settings.themeCatalogueUnavailable`, is a DATED KEY HOLD, not a fix: the
  rename is breaking for consumer overrides and the bundle equality pins, so
  per the S-ui-once-09 release policy it rides the next MAJOR, annotated at
  its definition. No deprecated alias ships — an alias key would be new
  public API and would rotate the whole locale-pin/census roster for a
  spelling; the key-grep census in the acceptance shows the single dated
  hold as the sanctioned outcome. `src/i18n/spelling-standard.test.ts` is the
  new teeth (the parity gate guards structure, not prose): it convicts any
  reintroduced British spelling in the catalog source, values, or README,
  pins the declaration, and holds the British-key census at exactly the one
  annotated exception.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-25)

### Fixed

- The hand-rolled avatar verbs now ride the central 401→refresh→retry arm
  (finding phlix-ui-once-035): `postFormData` and `deleteAvatar` previously
  called `doFetch` directly with a snapshot bearer header, so an expired
  access token failed uploads/deletions with the raw 401, bypassing the
  refresh machinery every other endpoint uses — and cookie-custody hosts
  never reached `performCookieRefresh` at all. Both verbs are routed
  through a new private `fetchWithRefreshRetry` mirroring `request()`'s
  live 401 arm: a 401 runs the shared single-flight `refreshToken()`
  (bearer → the token-refresh endpoint, cookie → the bodyless `{}` POST),
  and a successful refresh re-issues the verb exactly once via a
  re-invoked init builder so the retry carries the rotated bearer; a
  failed refresh or a second 401 surfaces the shared `ApiError` unchanged,
  no loop. Retry legality is pinned not assumed — the same FormData
  re-serializes intact across both calls (file bytes and fields verified)
  and DELETE is idempotent. Public signatures and return shapes are
  unchanged and non-401 error shapes stay byte-identical to the previous
  `toApiError` path.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-22)

### Fixed

- The two remaining raw CSS `url()` bindings are shared-safeUrl'd and quoted
  (finding phlix-ui-once-032): `AppBackdrop.vue`'s private percent-encode
  helper is promoted verbatim to a canonical `src/utils/safeUrl.ts` and now
  guards `MediaDetail.vue`'s ambient poster layer and
  `MediaBackdropRow.vue`'s no-backdrop wash as a quoted `url("…")` token (the
  template attribute writes the identical law as `url(&quot;…&quot;)`, the
  `SearchPage.vue` precedent). The CSSOM already blocked declaration injection,
  but an unquoted token lets whitespace, quotes or parens silently invalidate
  the whole declaration — the poster never paints. `AppBackdrop.vue`'s
  behavior is a byte-identical move of the body; the S241 seam needles rotate
  to the quoted forms, and `escape-html-quotes.test.ts` gains a structural
  gate forbidding raw `url(${` bindings in any non-test source.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-21)

### Fixed

- Stored-preference hydration is no longer a zero-validation `JSON.parse`
  spread (finding phlix-ui-once-031): `readStoredPreferences` now
  normalizes the persisted `captionStyle` per field before it can reach
  CSS. The three enum fields (size / background / edge) are gated by
  closed-vocabulary membership and the text color by the theming family's
  own token grammar (`isSafeThemeTokenValue`), so a hostile or stale-
  shaped value falls back to its default arm while valid siblings stay
  byte-stable; a non-object payload hydrates the full default instead of
  crashing boot. The `captionStyleVars` emit boundary (a public
  `player.ts` export) received the same color refusal so both gates agree
  for consumer-built styles too — the other three fields were already
  self-neutralized there by their lookup/switch defaults.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-19)

### Added

- The `/parental` route (registered by `createPhlixApp`, previously an
  orphan with zero in-app entries — finding phlix-ui-once-023) is now
  surfaced through two navigation entries, each carrying the docblock's
  `?profile=<id>` handoff grammar (`ParentalControlsPage.vue` reads
  `route.query.profile`; opened without it the page renders its
  no-profile empty state):
  - `UserMenu` gains a "Parental controls" arm inside the existing
    profiles block, shown only for signed-in admins with an active
    profile (`auth.isAdmin && profiles.activeProfileId !== null`). The
    page's APIs are all `AdminUsersApi` (`/api/v1/admin/...`), so a
    member-visible entry would be guaranteed 403 theater; the arm is
    base-aware (`${homePath}/parental?profile=...`), the same routerBase
    law every other menu nav follows.
  - `admin/UsersPage` gains a per-row "Controls" button in the Profiles
    modal that pushes `${homePath}/parental?profile=<profile.id>` (the
    docblock's admin-list handoff), guarded no-op when the page mounts
    without a router (test-harness law).
  New key `shell.parentalControls` x7 catalogs (en + de/es/fr/it/ja/pt_BR
  mirrors); the admin page keeps its documented hardcoded-English
  convention. WhoIsWatching and the member Settings page were considered
  and rejected: tile clicks are switch-profile semantics inside a
  focus-trapped pre-choice gate, and member tabs intentionally carry no
  admin-only surfaces.
- Review fix1 (S-ui-once-19 r1, 3 Info): renamed the "member-facing" comment
  label on the admin-gated UserMenu arm to "nav arm for admins"; strengthened
  the router-less no-op pin so the NAMED test itself convicts the guard-
  stripped mutant (raise captured on both window 'error' and
  'unhandledrejection' channels); corrected a coordinate mis-cite in the
  lane report (bank only).

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-17)

### Added

- The detail hero now consults the server's trailer endpoint on demand
  (finding phlix-ui-once-021): `ApiClient.getTrailers(id)` calls
  `GET /api/v1/media/{id}/trailers` and returns the typed `{ trailers,
  count }` envelope (`TrailerEntry` rows mirror the server's
  `Trailer::toArray()` wire shape — snake_case, defensive coercion, same
  envelope guard as `listPosters`), and `MediaDetail.vue` surfaces rows the
  server resolves. The inline `trailer_url` field keeps priority — an
  inline-carrying row makes zero trailer requests and its embed-modal /
  safeHref-sanitized new-tab fallback behavior is unchanged; only rows
  without the inline field inside a configured host app (the
  `createPhlixApp` `apiBase` provide is the gate) fetch on render.
  `file://` rows (local-store
  trailers the server advertises) are filtered through `safeHref`, so they
  never light a dead "Play Trailer" affordance, and a failed fetch degrades
  silently — the page never blocks on the endpoint. No new message keys; the
  route-manifest tuple already existed (no manifest change).

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-11)

### Fixed

- README `apiBase` rows corrected (finding phlix-ui-once-027): the config
  table and the stores bullet both said the base reaches consumers as a
  plain string via raw `inject('apiBase')` — the app actually provides a
  reactive `ComputedRef<string>` (`createPhlixApp`'s `app.provide('apiBase',
  computed(...))`), and the stores resolve it through the exported
  `useApiBase()` accessor. Both rows now document the dual-shape contract
  (string-or-computed accepted by the accessor) and steer components at the
  accessor instead of a raw cast.
- codecov badge dropped from the README header (finding phlix-ui-once-030):
  no codecov integration exists repo-wide (zero workflow hits; CI uploads
  lcov to Codacy), so the badge was the only liar left. Removal only.
- README DUAL-ENTRY caveat reference un-inverted (finding phlix-ui-once-053):
  "documented by the DUAL-ENTRY caveat heading `vite.player.config.ts`"
  presented the file as if it were the heading — the caveat lives IN that
  config. Now "documented by the DUAL-ENTRY caveat in `vite.player.config.ts`".
- README error-catalog sentence reordered (finding phlix-ui-once-054): the
  domain definition was wedged between the arithmetic halves (a reader could
  pair 129+76=205 against the wrong intermediate). The split is now one
  sentence — 129 dotted plus 76 flat = 205 — and the 37-domain definition a
  separate clause. Figures re-measured from the committed contracts
  `#v0.5.8` registry today: 205 codes = 129 dotted + 76 flat, dotted names
  collapsing into 37 distinct dotted-prefix domains.

### Changed

- README MenuItem gating fields documented (finding phlix-ui-once-026): a
  new "MenuItem gating fields" paragraph after the config table carries
  `requiresAdmin?` / `requiresLibraryType?` with their fail-closed
  semantics (an item failing its requirement is simply not rendered; the
  library-type gate stays hidden while the list is unresolved) — the
  fields existed only in `src/app/types.ts` docblocks.
- README API table carries `applyStoredThemeEarly`'s full signature
  (finding phlix-ui-once-029): `applyStoredThemeEarly(defaultTheme?,
  defaultTv?)` — both args optional and first-time-visitor-only (a stored
  preference always wins), matching `useTheme.ts` and the boot call in
  `createPhlixApp`, which passes both.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-02)

### Changed

- README Live TV posture declaration (finding phlix-ui-once-002): the Admin
  surface section now spells that Live TV / DVR in this client is an
  admin-ops-only page family, names the server routes that already exist for
  member consumption today — the recording stream `GET /livetv/recording/{id}/stream`
  and the rolling-HLS timeshift pair `GET /livetv/timeshift/{sessionId}/stream` +
  `GET /livetv/timeshift/{sessionId}/{segment}` — as an unfunded member surface,
  and records the funding gap (a funded member TV epic gets its own plan rows).
  Additive prose; no existing sentence or version stamp changed.

## Unreleased — phlix-ui 2026-11-30 (S-ui-player-04)

### Fixed

- The marker-timeline "Find similar" control is genuinely clickable now
  (phlix-ui-player-006, High): the pip renders as an EMPTY `<button>` and
  the tooltip was re-homed as its SIBLING inside a new
  `marker-timeline__cell` wrapper — the old markup nested a second
  `<button>` inside the tick (invalid interactive HTML) and left it
  mouse-dead under the overlay's `pointer-events: none`, so only raw
  `$emit` unit tests could ever reach it. The hidden overlay stays
  pointer-dead until shown (`:hover` / `:focus-within` on the cell, plus a
  transparent hover-bridge strip across the pip→tooltip gap) while the
  Find-similar island alone re-enables the pointer; a real click opens the
  modal and no longer seeks the playhead (`@click.stop`). Pinned
  end-to-end in `src/components/Player.test.ts` — real DOM clicks, modal
  props, focus movement; no raw `$emit`.
- The similar-media modal is localized and its results are live
  (phlix-ui-player-024, Medium): the interpolated-enum title
  (`Similar ${type}s` — "Similar creditss") became a catalog-backed label
  map (`player.similarIntro/-Outro/-Credits/-Ad`, default
  `player.similarMedia`); the spinner, empty, hint and catch texts now
  ride `t()` keys; each result row is a real focusable `<button>` that
  closes the modal and navigates to `{ name: 'player', params: { id } }`
  via the injected `routerKey` (the MediaCard idiom), with the dialog's
  focus trap moving the caret in on open and back to the opener on close.

### Added

- i18n keys — `player` group, EN + the six mirror catalogs (835→845
  leaves): `player.findSimilar`, `player.similarMedia`,
  `player.similarIntro`, `player.similarOutro`, `player.similarCredits`,
  `player.similarAd`, `player.similarSearching`, `player.similarEmpty`,
  `player.similarEmptyHint`, `player.similarFailed`. The three prose
  `835-key` pins (`src/i18n/errors.ts`, `src/i18n/errors.test.ts`,
  `README.md`) rotate to `845-key` in the same commit; consumer locale
  pins (tizen, windows) re-vendor on the next tag — no behavior change
  here.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-46)

### Fixed

- Copy micro-sweep (phlix-ui-pages-051): the `FederationPage` and
  `ServerDetailPage` page-hint sentences now carry the house typographic ’
  ("that server’s address", "One server’s status in detail") — the two
  straight-`'` inline prose blocks the copy review byte-verified against the
  sibling pages (`MyServersPage`, `PlaylistsPage`) are swept. Pinned by
  `src/pages/copySweepPins.test.ts`.
- Copy micro-sweep (phlix-ui-pages-057): both share tables now name the
  access column the SAME canonical word — singular **"Permission"**, chosen
  per the finding's suggested fix (it matches the "read"/"read and write"
  cell values). `FederationSharesPage` already shipped singular;
  `ManageSharesPage`'s plural "Permissions" header was aligned to it. Unity
  pinned cross-page by `src/pages/copySweepPins.test.ts`.
- Copy micro-sweep (phlix-ui-pages-055): the `McpTokensPage` reveal notice
  gains its conditional comma — "If you lose it, you must revoke this token
  and create a new one." Pinned by `src/pages/copySweepPins.test.ts`.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-52)

### Fixed

- `FederationSharesPage`'s loaders no longer launder the unchecked wire
  `status` string through a type-lie cast (phlix-ui-pages-037): the
  `permission` ternaries already produced their union, so both
  `as 'read' | 'readwrite'` casts were deleted as noise (re-adding them is
  invisible to both vitest and `vue-tsc` — measured), while the status
  defaults became an explicit decision via two page-local fold helpers: an
  incoming status outside `accepted | rejected` (including unknown/future
  server values and absent fields) is `pending`, and an outgoing status
  outside `active | revoked` is `pending` — so Badge tone/label and the
  pending-count filter never receive an unverified value typed as if it
  were in the vocabulary. Known values are behavior-identical (the
  accepted-pass-through pin is green against the parent snapshot as the
  invariance proof itself); three pins added, and the two unknown-status
  fold pins are RED against the parent by name — 'folds an unknown incoming
  wire status to pending (badge, actions, tab count)' and 'folds an unknown
  outgoing wire status to Pending (label, warning tone, Revoke offered)'.
  Mutations M2a (fold outgoing unknowns to 'active') and M2b (fold incoming
  unknowns to 'rejected') each redden exactly their named pin with zero
  collateral; the pre-fix parent run is the M1 default-revert conviction.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-32)

### Fixed

- `PlaylistDetailPage`'s raw playlist tiles are no longer laundered into
  `MediaItem[]` through a double assertion (phlix-ui-pages-014): the state is
  now the structural `PlaylistTile` (`Pick<MediaItem,'id'|'name'|'type'> &
  Partial<MediaItem>`), and the row→tile mapping narrows the boundary's
  widened `type` string through a CHECKED mirror — a `MEDIA_TYPE_VALUES` list
  with a conditional-type coverage constant, so a contracts-side
  `media_items.type` addition breaks the typecheck instead of silently
  repeating phlix-server#527 (a stale copy relabelling real rows); an
  out-of-contract string collapses exactly where the client boundary parser
  `parsePlaylistMediaRow` collapses its own garbage arm, never mid-render.
  `MediaCard` keeps its strict `item` prop through a presentation seam that
  fills only ABSENT fields with the wire's own absence markers (`null`/`[]`,
  never invented data) — every consumer verified absence-safe (the card's
  v-if/optional-chain reads, `resolvePlayable`'s id-and-type-only play path,
  the handlers' id/name-only use), so incomplete tiles still paint, play and
  remove exactly as before: behavior-invariant. Three pins added (raw-tile
  absence markers + enriched-truth override, header Play on an incomplete
  tile by id, enum preservation + no-relabel); two are RED against the parent
  snapshot — 'cards receive genuine fields only — raw tiles carry absence
  markers, enriched tiles their truth' (expected undefined to be null) and
  'tile mapping preserves genuine enum members and collapses out-of-contract
  types like the boundary parser' (expected 'holodeck' to be 'movie') — while
  the play-path pin passes on the parent as the invariance proof itself;
  mutations M1 (re-introduce the cast), M2 (flip the adapter's spread order)
  and M3 (gate header Play on a complete tile) each redden exactly their
  named pin with zero collateral.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-25)

### Fixed

- `FederationSharesPage` tab widget gets the real keyboard model its ARIA
  already announces (phlix-ui-pages-022, arm A — complete, not demote): the
  tablist declared `role=tab` buttons and panels labelled `tab-incoming`/
  `tab-outgoing`, but neither ID existed, no tab carried a tabindex, and no
  key was answered — Tab moved off the widget and the announced semantics
  were a lie. The tabs now own ids `tab-incoming`/`tab-outgoing` (exactly
  what the pre-existing panel `aria-labelledby` already pointed at), each
  panel gains `id=panel-incoming`/`panel-outgoing` with the matching
  `aria-controls` on its tab, and the tablist runs the roving-tabindex
  pattern (active tab tabindex 0, inactive -1) with ArrowLeft/Right (and
  the Up/Down equivalents per `ui/Tabs`) plus Home/End moving selection and
  focus together, wrap-around at both ends, and the phlix-ui-design-008
  release law: a move landing where the selection already is never claims
  the key, and unrelated keys stay unclaimed. This is the repo idiom for
  page-level hand-rolled tablists — `CastDevicesPage` and `LiveTvPage`
  carry the identical "matches `ui/Tabs`" handler, and the TV D-pad maps
  to these arrow keys via `useSpatialNav`'s keymap — so demotion to
  group/aria-pressed was rejected: it would strip announced semantics that
  every sibling widget now honors. No visual change (style block
  untouched); click and keyboard share the one `activeTab` state. Seven
  pins added (RED at anchor: ids absent, tabindex absent, no handler — all
  seven named; pre-existing sixteen green), firing real keydown events per
  the p21/p23 law; mutations M1 (handler/tabindex strip) and M2 (tabindex
  constant) each redden the named pins with zero collateral.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-23)

### Fixed

- `PhotoSlideshowPage` answers TV media-transport keys and `PhotoViewPage`
  gains a discoverable pointer from its click-to-zoom image to the focusable
  zoom controls (phlix-ui-pages-059): the slideshow's window keydown handler
  covered only Arrow/Space/Escape even though the Tizen host bridge registers
  `MediaPlay`/`MediaPause`/`MediaPlayPause` with `tizen.tvinputdevice`
  (client remote `registerKeys.ts`) — no page reacted to the resulting media
  events. The handler now answers `MediaPlayPause` as an alias of the Space
  toggle arm and `MediaPlay`/`MediaPause` as monotone arms per the bridge
  mapping (KeyMapping 415/19 are distinct actions), with the house
  consumed-key guard honored and no button-focus bail (media keys never
  natively activate a focused control, unlike Space). Risk disclosure the
  finding mandates: the key names actually delivered on-device cannot be
  verified without physical TV hardware — the arms implement the host
  bridge's documented mapping and the contract is pinned by synthetic
  keydowns only. On the photo view, `toggleZoom` sat on a mouse-only
  `@click` surface; the bare click is kept as a belt and the image now
  carries a `title` pointer plus `aria-describedby` routing to the key-hints
  block naming the header zoom button and the Z key (zero new i18n keys —
  literal copy matches this page's documented pre-sweep idiom). Six pins
  added (RED at anchor: three media arms, one pointer; two green
  accumulation guards).

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-21)

### Fixed

- `SearchPage` gates its mount-time focus grab off spatial (TV) posture
  and opens a D-pad escape hatch into the results (phlix-ui-pages-010):
  the input's `onMounted` `focus()` call and the bare `autofocus`
  attribute together parked the caret in the search field on a 10-foot
  host, where the spatial engine deliberately yields to typing targets
  (`useSpatialNav.ts` `isTypingTarget` guard) and a remote has no Tab —
  a focus trap with no exit. Both vectors now consult the repo's
  established hardware posture — the `pointer: fine` /
  `any-pointer: fine` matchMedia pair behind
  `hostHasKeyboardInput()` (`components/player/shortcuts.ts`), read as a
  per-page probe in the `MediaCard`/`MediaRow` idiom: pointer-fine hosts
  behave exactly as before (the probe is conservatively true when
  `matchMedia` is unavailable). On a spatial
  host the field starts unfocused and ArrowDown on the input hands focus
  to the first rendered result card's stretched entry link (MediaCard's
  real focusable point); Enter/submit keeps its existing form semantics,
  and modifier chords plus the empty-result case leave the key native.
  Six pins added (RED at anchor: the trap's four observable faces).

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-51)

### Fixed

- `handleTabChange` now parses the tab value at the boundary
  (phlix-ui-pages-034): Tabs' `update:modelValue` contract types its
  payload `string` (`Tabs.vue:50`), and the handler widened it with two
  unchecked `as TabValue` casts — an out-of-contract value silently
  no-oped `loadSectionData`'s switch while `activeTab` wrote through and
  the strip rendered a panel that is no `TABS` entry. A guard clause
  rejects any value outside `TabValue` before state is touched (the ref
  stays, the panel stays, no section load fires); valid values take the
  identical path as before. The existing cast lines are byte-preserved —
  the fix is one inserted guard. One new pin drives the handler directly
  (the real Tabs cannot emit an off-list value, so the cast was the hole)
  and asserts the refusal state-wise, request-wise and panel-wise, then
  proves non-vacuity by passing a contractual value through the same
  handler.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-27)

### Fixed

- The three form-level validation banners announce themselves to screen
  readers (phlix-ui-pages-024): the schedule, tag and stream-limit modals
  each render their error as a plain `<p v-if="…">` with no `role` and no
  `aria-live` — the text appeared silently, so a keyboard/SR user got no
  feedback where the refusal landed. The page binds `error` on no Input,
  so the field-bound `aria-live` channel never carries these messages;
  `role="alert"` is the honest fit and joins the repo's own form-level
  banner idiom (the McpTokensPage reveal warning and SignupForm's
  submission banner both wear it on the same `<p v-if="error">` shape).
  Three additive pins drive each real validation refusal and assert the
  role attribute on the rendered banner, reddening per-banner if the
  attribute is stripped.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-20)

### Fixed

- The schedule and maturity-tag picker rows are keyboard- and remote-
  selectable (phlix-ui-pages-031): both lists were bare `<div>`s with
  `@click`, so nothing on a TV remote or a keyboard could ever focus or
  activate the page's core interaction. Each row's selectable cell is now
  a real `<button type="button" class="parental-section__item-select">`
  carrying the single-selection state as `aria-current` (matching the
  Photo Slideshow picker idiom; not `aria-pressed`, because selecting a
  row never toggles it off) with explicit Enter/Space `.prevent` arms,
  while the Edit/Delete/Remove actions moved to a sibling
  `<div class="parental-section__item-actions">` outside the button —
  interactive controls must never nest, so the actions' `.stop`
  modifiers are gone and an action click no longer has a bubbling path
  into the selection. The row container keeps its `is-selected`
  border/background styling; the button is CSS-reset to preserve the
  flex layout and paints the accent ring on `:focus-visible`. The two
  tests that had encoded the div-row contract (`rows[i].trigger('click')`
  on the bare row) were re-anchored to click the real button; thirteen
  new pins cover tag semantics, aria state through click and keyboard,
  sibling-only action nesting, and the focus ring.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-13)

### Fixed

- The `index-buckets` cache can no longer cross-serve or fake an empty
  library (phlix-ui-pages-041): the module-level Map was never pruned, its
  key omitted `apiBase` (two servers sharing a `libraryId` string hit the
  same entry and cross-served buckets), and every failure — HTTP error,
  network error, caller abort — collapsed to `{buckets: [], total: 0}`,
  masquerading as a genuinely empty library. The cache is now TTL-swept and
  size-capped (`MAX_CACHE_ENTRIES = 64`, oldest-first eviction, run before
  every write); the key leads with the request's `apiBase`; and failures
  return a discriminable sentinel (`error: true`, or `aborted: true` for
  caller cancellation) that is never cached, so the next call retries.
  Signature-compatible: readers of `buckets`/`total` see the same shape.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-53)

### Fixed

- LibraryPage `fetchMedia` call sites are now uniformly `void`-marked
  (phlix-ui-pages-038): `scope()` and `reload()` fired `store.fetchMedia`
  bare while the late-type-resolved watcher already used `void`, so one
  and the same fire-and-forget contract read two different ways across
  the file's three call sites. Both bare calls now carry the explicit
  `void` operator, matching the store's internal catch (`fetchMedia`
  never rejects) and the house promise-discipline convention; every
  site is now grep-uniform. Behavior-invariant by construction, and no
  test asserted the bare shape.

## Unreleased — phlix-ui 2026-11-30 (S-ui-pages-06)

### Fixed

- LibraryPage sort normalization no longer fetches pre-rescope
  (phlix-ui-pages-017): the `watch([libraryId, isMusic], …, { immediate: true })`
  normalization block ran BEFORE `watch(libraryId, scope)` in the same flush, so a
  music↔default-sort library switch issued its own `store.fetchMedia` while the
  store still carried the PREVIOUS library — a stale-scope request whose response,
  under a different dedupe-key ordering, could land last and paint old-library
  rows under the new heading. The normalization is now the mutation-only
  `normalizeSortForLibrary()` helper folded into `scope()` — the one re-scoped
  fetcher — and the remaining `isMusic` watcher covers only the late-type-resolved
  deep-link case, guarded to runs where the store already carries this route's
  scope. No store-backed fetch can run pre-rescope; first mount, late type
  resolution, and sort-picker changes (buckets-only refetch) keep their behavior.

### Tests

- `src/pages/LibraryPage.test.ts`: four new scope/ordering contract pins — a
  `fetchMedia` spy recording the store scope at call time proves the library
  switch never fetches pre-rescope and lands exactly once with the new
  `libraryId`; a type-known-at-switch (cached libraries list) pin requires the
  single re-scoped fetch to ALREADY carry the normalized sort (kills a
  normalization-out-of-`scope()` mutant); the late-type refetch and the
  sort-change-does-not-refetch preservers lock the untouched paths. Red-first
  against the pre-cure wiring reproduced the stale-scope call deterministically
  (jsdom): `expected [ 'm-lib' ] to deeply equal []`.

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-32)

### Tests

- phlix-ui-once-042: the timeout-budget auditor in `src/__tests__/vitest-timeout-budgets.test.ts` now sees raw wall-clock sleeps — `extractRawSleeps()` parses `new Promise((resolve) => setTimeout(resolve, N))` shapes (generics, braces, `window.`/`globalThis.` receivers, digit-separator literals; Node's `request.setTimeout(N, cb)` lookalike and commented examples cannot masquerade), comment-blanked and newline-preserving with resolver-identity backreference. Offence policy: `N > 0` without a named allowance convicts by file:line:ms. Two census floors (sites seen, zero-ms yields seen) plus a probe-floor pinning the sanctioned allowance keep the raw-sleep arm non-vacuous even if the extractor is blinded. Non-vacuity fixtures plant every spelling as pure strings — no sleeping is ever executed.
- One sanctioned allowlist entry with teeth: `captions-jsdom-reachability.test.ts` (20 ms) pins its environment claim (`document.readyState` never advances in jsdom) and predates the finding; an in-guard arm requires every allowance to match a live site, so a stale entry convicts; the shield arm proves it stops only that exact file+ms shape.
- Wall-clock conversions to deterministic fake-timer or 0 ms-yield idioms: `createPhlixApp.test.ts` (350 ms debounced-prefs race → `useFakeTimers` + `advanceTimersByTimeAsync(350)` across the real store persist), `useHlsTranscode.test.ts` (10 ms poll-loop wait → 0 ms yield — the harness already injects its sleep), `useSyncPlayStore.actions.test.ts` (300 ms seek coalescing wait → fake timers driving the vendored client window; the wire-count assertion is identical).
- Suite census at landing: 31 raw-sleep sites — 1 sanctioned 20 ms probe + 30 zero-ms microtask yields; all 6 non-zero sites named by phlix-ui-once-042 are now gone or sanctioned.

_Scope: three of the four non-zero sites post-date the finding's named six; the guard and the finding text predate them. Widened lock under orchestrator adjudication of dirty-allowlist halt, 4 files, 2026-11-30._

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-30)

### Tests

- dist CSS guards (phlix-ui-once-040): `src/__tests__/dist-css-bundle.test.ts`
  now enforces the player.css ⊆ style.css selector-subset invariant against the
  committed built stylesheets (context-qualified selector token walker added to
  `src/test/builtCss.ts` — comma-group aware, `@media`/`@supports`/`@keyframes`
  context-qualified, no naive substring matches; zero player-only selectors at
  landing), and pins SOFT 150% byte budgets (style.css 693,294 B, player.css
  111,189 B from the 2026-11-30 measurements 462,196/74,126 B) that fail loud
  with measured + limit + re-pin instructions. Teeth proven by planted
  synthetic-superset rejection, at-rule-context divergence, a prefix-collision
  micro-pair, and a budget-constant mutation run (exactly the 2 budget tests
  red).

## Unreleased — phlix-ui 2026-11-30 (S-ui-once-07)

### Fixed

- `fadeOutAndPause` docblock prose truth (phlix-ui-once-013/014 sibling): the
  sleep-timer fade was documented as running "~3 seconds"; the shipped step is
  0.05 every 50ms, so a full-volume fade completes in ~1 second. Comment-only —
  behavior untouched.

### Test

- UI-1.7 fade-timer ownership tests rewritten on `vi.useFakeTimers()` with real
  teeth (phlix-ui-once-013: the unmount test awaited a real 1.2s and asserted
  nothing — vacuous; phlix-ui-once-014: the idempotency test rode real clocks
  with ~16-20% headroom — flake by design). The unmount test now counts
  element volume-setter writes and asserts the detached element stays frozen
  after advancing fake time well past fade completion (mutant: stripping the
  `onBeforeUnmount` clearInterval reddens it by name); the idempotency test
  advances two overlapping fades deterministically and asserts `pause()` fires
  exactly once (mutant: stripping the pre-existing-timer clear reddens it by
  name — the leaked first timer completes 18 times, not once). The sibling
  S-ui-player-31 fade-coherence tests moved to fake timers with their
  store-coherence assertions byte-identical; zero real-clock waits >=200ms
  remain in the fade family.
- Review fix1: corrected two test comments (fade-step value 0.7; leak-mutant
  pause count 18) — no assertion or behavior change.

## Unreleased — phlix-ui 2026-11-29 (S-ui-player-32)

### Fixed

- Shortcuts-help arrow-cap labels are now a localizable message-id contract
  (phlix-ui-player-049): `ARROW_LABELS` resolves the `player.arrowLeft`,
  `player.arrowRight`, `player.arrowUp` and `player.arrowDown` ids through a
  host-configurable translator at access time instead of embedding English
  literals; `ARROW_LABEL_KEYS` carries the ids and `arrowLabel()` resolves any
  token (non-arrow caps echo). English renders stay byte-identical, and the
  'Skip end credits' button label / catalog alignment was verified
  already-honest (measured, no change).

### Added

- TV help variant (phlix-ui-player-055): `tvHelpRows()` and
  `hostHasKeyboardInput()` derive the D-pad-only shortcut rows, and Player.vue
  feeds them to the frozen overlay so keyboardless hosts are never advertised
  letters they cannot send (keyboard hosts get the rows unchanged).
- Safe-area insets (phlix-ui-player-055): the player control overlay and the
  scrubber ends clear `env(safe-area-inset-*)` on notched/edge-to-edge hosts;
  env resolves to 0px everywhere else — no visual change.
- Scrubber hit pad (phlix-ui-player-055): an invisible 10px vertical / 8px
  horizontal overhang on the slider host element brings its interactive area to
  >= 44px tall (TV pointer ergonomics) while the visible bar stays 24px; the
  readout-size risk items stay honest-as-measured-absence.
- Catalog keys `player.arrowLeft`/`arrowRight`/`arrowUp`/`arrowDown` in en and
  all six locale mirrors (measured 831-key to 835-key; the prose size claims
  in errors.ts/errors.test.ts/README.md rotated with them).

## Unreleased — phlix-ui 2026-11-29 (S-ui-player-23)

### Performance
- Per-tick render cost (findings phlix-ui-player-030 + phlix-ui-player-057):
  the ~4 Hz timeupdate position write no longer invalidates the whole Player
  template or the five `:position` child bindings between second edges.
  Player.vue now derives a `displayPosition` computed (floor to whole seconds)
  and feeds it to the ticking readout and every child binding, so raw in-second
  ticks produce no re-render and no child-prop change; SkipControls hoists the
  skipable filter+sort into a position-independent `skipableMarkers` computed
  and re-filters only on the quantized value. Chrome auto-hide is edge-
  triggered: pointer moves stamp activity instead of clearing+re-arming the
  hide timer per event (one re-arm per activity window, same hide deadline).
  hls-playback.ts memoizes the mapped `levels`/`audioTracks` getter arrays and
  invalidates only on MANIFEST_PARSED/LEVEL_LOADED/session release, so
  repeated reads return a stable identity between real HLS events.
  useSyncPlayStore.updateLocalPosition skips no-op same-value writes
  (in-room tick coalesce; the drift signal itself stays raw).

## Unreleased — phlix-ui 2026-11-29 (S-ui-player-06)

### Fixed
- TV pointerless OSD reveal (finding phlix-ui-player-009): a hidden
  chrome layer could never reopen without a pointer — S512's blur-on-hide
  parks focus on `<body>` (so `@focusin` cannot fire), and D-pad repeats on
  an already-focused control emit keydowns with no focus change at all.
  Player.vue now also reveals the chrome on a document keydown for the
  directional keys and Enter/OK (`isRemoteRevealKey`); the reveal is
  passive — the keystroke still reaches the focused control and the
  shortcut map. The hidden-chrome CSS comment that claimed the faded layer
  "must stay focusable so Tab can reveal it" was self-contradicting
  (pointer-events:none + focus containment said otherwise) and is now
  truthful.
- Enter/OK activation equivalence (finding phlix-ui-player-034): Enter on a
  focused button/link fires exactly the handler a click fires (native
  activation; the shortcut map's guard keeps play/pause from piggybacking,
  mirroring the existing Space behavior), and Enter now toggles play/pause
  when focus is NOT on an activating control — added beside Space/K in the
  `playpause` shortcut row so the map-driven help overlay advertises it.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-29)

### Changed
- Vendored deps re-pinned to their current published tags (finding
  phlix-ui-once-039, merged WEB-BUILD R-005 ≡ API R-004):
  `@phlix/tokens` #v0.2.1 → #v0.2.3 and `@phlix/syncplay` #v0.1.8 → #v0.1.10
  (latest on origin, ls-remote-verified: tag objects 358ca289 / 10f8b621,
  peels cfae43fd / c2fbc3e8 — the package-lock `resolved` entries now name
  exactly those peels). `@phlix/contracts` #v0.5.8 is current and untouched.
  Union/catalog check per the mobile TS2741 lesson: the v0.1.8..v0.1.10
  range only ADDS a type re-export of `SyncPlayErrorCode` from
  `@phlix/contracts` (the union itself lives in the contracts registry,
  already pinned current, unchanged); `git grep SyncPlayErrorCode -- src/`
  is zero-hit, so no ui-side `Record<>` pin grew and the seven locale
  catalogs were intentionally NOT touched. The removed v0.1.9-era
  `TIME_SYNC_PROTOCOL_VERSION` export has zero ui consumers (`git grep`
  zero-hit). Tokens v0.2.1..v0.2.3 exports are additive (`THEME_SCHEMES`,
  `AccentScheme`, `LIGHT_TEXT_REFERENCE`); the ui surfaces it consumes
  (`ACCENT_KEYS`, `deriveAccentVars`, `style.css`) are byte-compatible.
- Bundle companions regenerated deterministically ×2 under the new pins:
  `dist/phlix-ui.js`/`.umd.cjs` + maps, `dist/player.js`/`.umd.cjs` + maps
  (the syncplay client is bundled), and `dist/style.css` (tokens CSS rides
  the bundle) — the syncplay-carrying hashed chunks rotate
  (PlayerPage/SyncPlayPage/SyncPlayModal/shortcuts/useSyncPlayStore,
  js + cjs + maps, 20 renames), `dist/player.css` byte-held; tracked dist
  count stays 896. Acceptance `src/i18n/errors.test.ts` +
  `src/api/syncplay.routes.test.ts` (real vendored client, no mocks) green
  85/85; `vue-tsc --noEmit` RC0 against the new `client.d.ts`.
- Dependency hygiene context for the open findings the queue routes through
  this re-pin — phlix-ui-once-005 (member cast affordance; its transport
  substrate is the vendored `@phlix/syncplay` client, now current) and
  phlix-ui-once-004 (cookie-boot probe wiring): both REMAIN OPEN on the ui
  code side — this step is the pin re-pin only, no feature change landed
  here; named honestly per the queue coverage mapping.

### Changed (correction — review r1 2026-11-29, S-ui-once-29)
- Record correction per adversarial review r1, measured on the published
  dist tarballs of the pinned tags (`/tmp/opencode/phlix-exec-1124/
  uo29r1c-pack/`): `@phlix/syncplay` #v0.1.8 → #v0.1.10 ADDS five exports
  in total — the `SyncPlayErrorCode` type re-export from `@phlix/contracts`
  plus four RUNTIME exports `PING_INTERVAL_MS`, `isCanonicalFrame`,
  `startPinger`, `timePingAllowed` (dist ESM list 16 → 20); the line above
  "only ADDS a type re-export" understated the delta and is corrected. The
  v0.1.9-era `TIME_SYNC_PROTOCOL_VERSION` removal claim is RETRACTED: the
  export is present in the published dist of v0.1.8, v0.1.9 and v0.1.10
  alike — nothing was removed in the range; the ui zero-consumer grep
  verdict is unchanged. `@phlix/tokens` #v0.2.1 → #v0.2.3 additions
  verified complete as `THEME_SCHEMES` + `LIGHT_TEXT_REFERENCE` (dist ESM
  list 20 → 22) plus the `AccentScheme` type (d.ts); a re-check against
  the same pack shows `DATA_REDUCED_MOTION` was already exported at
  v0.2.1 and is NOT an addition in this range. Every actual delta remains
  additive: the seven-locale no-touch verdict and all gates stand.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-24)

### Fixed
- `buildHubRelayUrl` (src/api/hubRelay.ts) no longer dials blind through bad config
  (finding phlix-ui-once-034): a schemeless or unparseable `hubBaseUrl` now
  raises the typed `HubRelayConfigError` naming the offending input (repo
  typed-error precedent `ClaimError`/`MalformedSessionsEnvelopeError`; the
  cryptic `new URL` TypeError rode in unexplained), and the scheme escalates
  to `wss:` when the PAGE runs on `https:` even if `hubBaseUrl` itself carries
  no `https:` scheme — the same one-sided rule `syncplay.ts` `buildWsUrl`
  ships (:815), closing the silent mixed-content 1006 loop an https shell
  would otherwise open against `:8804`. http page + http base stays `ws:`;
  the R12-02 hint branch is byte-identical; `src/i18n/messages.ts` untouched
  (developer-facing throw, not a render string). Pins: `hubRelay.test.ts` two
  new describes (typed-error x3, https-escalation x3, red-first at parent);
  `socketHint.test.ts` re-run green unchanged.
## Unreleased — phlix-ui 2026-11-29 (S-ui-once-23)

### Fixed
- Cookie custody no longer mirrors the raw bearer token into auth store state
  (finding phlix-ui-once-033): `useAuthStore.setTokens` now stores a boolean
  witness in the reactive `accessToken` mirror when the resolved token-store
  mode is `cookie` — the minted pair lived in page state ($state, devtools,
  anything that serializes the store) even though the HttpOnly cookie is the
  credential, re-opening the bearer leak CP-014 closed. `isLoggedIn` semantics
  are unchanged (pure null-check: witness `true` is logged in, `null` is not),
  bearer custody keeps its raw mirror byte-identically, and the ref is now
  part of the store's public state so the witness is observable (pins
  `useAuthStore.cookie.test.ts` W1-W4, `cookieAuthFlow.test.ts` F1,
  `tokenStoreSeam.test.ts` bearer contrast).

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-09)

### Changed
- README release-policy declaration (findings phlix-ui-once-016, phlix-ui-once-045):
  the Status region now spells the policy the project applies — purely additive
  changes ship as MINOR, patch releases carry fixes only, and behavior reversals
  or breaking changes route through a new MAJOR on the 1.x line. Additive prose;
  no existing sentence or version stamp changed.
- `src/utils/safeHref.ts` docblock gains a cross-reference to that declared
  policy (comment-only, zero behavior change): the blocklist-to-allow-list
  inversion is cited as the precedent reversal case the majors-routing policy
  governs going forward.

## Unreleased — phlix-ui 2026-11-29 (S-ui-pages-47)

### Fixed
- `SecuritySettingsPage.vue` passkey meta load (finding phlix-ui-pages-036a):
  the parsed localStorage JSON is no longer cast `as Record<string,
  PasskeyMeta>` unchecked — every key is validated, and only entries that are
  non-null objects with correctly-typed `nickname`/`attachment` fields
  survive. Corrupted entries are filtered at load so bad shapes cannot flow
  into the label/delete render path.
- `SecuritySettingsPage.vue` registration base64 encode (phlix-ui-pages-036b):
  the full-buffer `String.fromCharCode(...arr)` spread is replaced by a
  0x8000-byte chunked loop (subarray + per-chunk concat). Measured on this
  stack's V8 the spread throws RangeError at 131,072 arguments (100,000
  still pass); chunking caps the call at 0x8000 args, making the failure
  mode structurally impossible for large attestation objects.
- Triple-dot string copy promoted to the real ellipsis glyph —
  `Loading credentials…` and `Starting…` (phlix-ui-pages-053). The six JS
  spread-operator seats in the file were left untouched by law; only string
  and template copy changed.
- Toast/status copy adopts the concise voice (phlix-ui-pages-054):
  `Passkey deleted.` and `Passkey registered.` (precedent: `Peer added.` /
  `Avatar updated.`); zero `successfully.` strings remain in the file.
- Tests (additive + mandated pin rotation): a corrupted-meta filter pin, a
  100,000-byte encode-equivalence pin against an independent per-0x8000
  reference computation, and source-level string-copy currency locks on the
  s524 `readFileSync` precedent. The two existing toast assertions in the
  delete/register round-trip tests rotated to the new copy in this same
  commit (stamp-rotate ⇒ pin-rotate) — they are the file's only edited
  pre-existing lines.

## Unreleased — phlix-ui 2026-11-29 (S-ui-pages-48)

### Fixed
- Dead `--color-*` token family renamed to its canonical counterparts on the
  five photo/parental pages (finding phlix-ui-pages-004, 28 declarations):
  `--color-fg` → `--color-text`, `--color-muted` → `--color-text-muted`,
  `--color-accent` → `--color-primary`, `--color-error-subtle` →
  `--color-error-bg`. None of the four dead names is declared by any shipped
  theme, so every such reference silently fell back; plus one beyond-28
  `--surface-1` → `--surface` in ParentalControlsPage.vue (same undeclared
  class, per the ItemDataInspector S-ui-design-26 precedent).
- Hardcoded `#e50914` accent fallbacks dropped at both PhotoSlideshowPage.vue
  seats — the canonical `--color-primary` always resolves.
- New gate `src/pages/deadColorTokens.test.ts`: every custom property
  referenced by the five pages must be declared by the shipped token package
  (or in `THEME_TOKEN_ALLOWLIST`), the cure shape is pinned per file, and no
  dead `--color-*` / `--surface-1` name or `#e50914` literal may reappear.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-05)

### Changed
- `.github/workflows/ui-ci.yml` `visual` job promoted to a LIVE check on
  push/PR: the `if: github.event_name == 'workflow_dispatch'` guard and the
  job-level `continue-on-error: true` are dropped. The file header now states
  the post-promotion law: a font-rasterization drift on the hosted image is
  fixed by a runner-side rebaseline commit, never by re-adding masking
  flags. The `coverage` job's Codacy-upload step keeps its step-level
  `continue-on-error: true` INTENTIONALLY AND PERMANENTLY (a token outage
  must not redden CI; the comment now says so explicitly).
- `@playwright/test` moved from the caret range `^1.65.0` to the exact pin
  `1.65.1` in `package.json`; `package-lock.json` carries only the
  required one-line root-mirror update (resolved version was already
  1.65.1 — zero other churn).
- Sanctioned one-time rebaseline of the committed 48-PNG set under
  `e2e/__screenshots__/` on the pinned build (@playwright/test 1.65.1,
  bundled Chromium v1255 / Chrome for Testing 159.0.8154.6) via
  `npm run test:visual:update`: 36 files byte-changed, 12 identical; the
  acceptance re-run `npm run test:visual` passed 48/48 with zero snapshot
  writes (second-run zero-diff proven).

### Fixed
- phlix-ui-once-007 (high): the visual-regression gate was inoperative —
  `workflow_dispatch`-only AND job-level `continue-on-error: true` meant it
  never ran on push/PR and could not fail CI even when dispatched, so the
  48 committed baselines guarded nothing. It is now a real check.
- phlix-ui-once-011 (medium): a caret range let the Chromium build drift
  under the frozen PNG set, while the prose pinned different versions —
  `playwright.config.ts` claimed `@playwright/test@1.60` / build v1223 and
  `ui-ci.yml` cited v1223, both untrue of the locked 1.65.1 / v1255. The
  pin is exact and every comment now matches the lock's actual build.

## Unreleased — phlix-ui 2026-11-29 (S-ui-pages-33)

### Fixed
- Books and audiobooks listings are now paged through the `library_id`
  endpoint form with a working pager (phlix-ui-pages-025).
  `BooksPage.vue`/`AudiobooksPage.vue` fetched `GET /api/v1/books`/
  `/api/v1/audiobooks` with NO params and rendered every row the server
  returned — and the server's no-`library_id` branch ignores `limit`/
  `offset` entirely and dumps up to 1000 rows, so cold-start DOM scaled
  with the whole library. Both pages now page ONE selected library via
  the paged `library_id` form (`library_id` + `limit=100` + `offset`
  ride every rendered request; the library list is sourced from
  `GET /api/v1/libraries` through the same `fetchLibraries` helper the
  browse surface uses, filtered to the page's library type) and reuse
  the shared `MusicPager.vue` UNMODIFIED exactly as
  `MusicLibraryPage.vue` does; the pager's total is the server's
  per-library `item_count`. A failed page keeps the shown rows and the
  pager (donor discipline) behind an inline error banner; when the
  libraries endpoint fails, or no matching-typed library exists, the
  page degrades honestly to the previous unscoped listing with NO pager
  — never a fake one. The page carries `library_id+limit+offset` on
  every paged request, the initial DOM is bounded by the page size, and
  next/prev/last/first plus the >1-library selector are pinned by
  additive tests in `src/pages/BooksPage.test.ts`/
  `AudiobooksPage.test.ts` (pre-existing legacy-fallback groups
  byte-preserved). The server-side no-`library_id` branch that still
  disregards `limit` remains a report-only row for the server estate;
  no server contract, prop or i18n key changed.

## Unreleased — phlix-ui 2026-11-29 (S-ui-shell-27)

### Changed
- Letter-index failures are now observable (phlix-ui-shell-039).
  `src/api/letter-index.ts` `fetchLetterIndex()` returned `[]` on EVERY failure
  (catch arm and non-array `letters` arm) with zero logging, so a broken index
  was indistinguishable from a genuinely empty library. The return contract is
  UNCHANGED (`Promise<LetterBucket[]>`, never null, callers hide the rail on
  `[]` — LetterRail/pages untouched); instead each failure path now
  `console.warn`s exactly once per (apiBase, failure-class) —
  `request-failed` and `malformed-payload` keep separate slots, repeats of the
  same class on the same base stay silent so a retry loop cannot spam — while a
  genuine empty success (`letters: []`) returns `[]` with NO warn. The docblock
  is rewritten to document the broken-vs-empty discrimination honestly. Pins in
  `src/api/letter-index.test.ts`: exactly one warn across repeated failures,
  malformed payload warns, empty success zero warn, per-class non-masking.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-31)

### Changed
- Test-only: theme persistence tests no longer sleep through the prefs-persist
  debounce (phlix-ui-once-041). `src/composables/useTheme.test.ts` and
  `src/composables/useTheme.serverThemes.test.ts` drove the 250ms trailing-edge
  write in `usePreferencesStore.ts` with a real-time
  `await new Promise((r) => setTimeout(r, 300))`; both now install vitest fake
  timers before the state change and pin the window deterministically —
  mid-window negatives plus the 249/1 `advanceTimersByTime` split (the
  s524-debounce-pins idiom). Mutation-proven: stripping the `debouncedPersist`
  timeout wrapper reddens exactly the two fake-timer pins (32 others green).
  Zero src/dist changes; the suites are byte-faster and race-free.

# Changelog

All notable changes to `@phlix/ui` are documented in this file. Sections are newest-first:
released versions use `## <x.y.z> - <YYYY-MM-DD>` (Keep a Changelog grouping), and pre-release
work lands as top-pended `## Unreleased — <lane> <date> (<id>)` entries that the next release
folds into a version section. Historical entries are never rewritten — corrections and
re-labels ship as new notes on top. (See M-UI-41/W-min186 for the law's own first application.)

The `###` headings under an entry fall in three classes: Keep-a-Changelog groups (`Added`, `Changed`, `Fixed`, `Removed`, `Security`, `Dependency`), the `Release` heading for release-ritual prose, and program-ticker headings (lane/wave/step ids such as `ui` or `review-fix`) that record which fix-program step landed the change.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-28 erratum)

### Changed
- Erratum to the entry below (phlix-ui-once-038 / S-ui-once-28): its stated
  rationale was incorrect. js-yaml 5.x DOES exist on npm — `versions` lists 93
  releases across majors 0–5, `5.0.0` was published 2026-06-20 and `5.5.0`
  2026-10-15 (dist-tag latest), so the override value `"^5.5.0"` named a
  resolvable range, not a phantom version. The override was inert for the
  finding's own criterion, verified in-lane and independently on review: the
  resolved lock graph carried ZERO js-yaml nodes before and after the removal
  (`grep -c js-yaml` == 0 in both package-lock.json blobs) and npm consults
  overrides only against real graph nodes, so the pin could never be
  consulted. The removal itself is behaviorally inert (byte-identical npm@11
  re-resolve) and stands. The commit subject's "(no 5.x exists)" cannot be
  rewritten — per the verbatim-history law this entry is the correction of
  record.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-28)

### Removed
- phlix-ui-once-038: dropped the inert `"js-yaml": "^5.5.0"` entry from the
  `package.json` overrides block. js-yaml publishes no 5.x release on npm, so
  the pin could never match a resolved node and did nothing: the lock carried
  zero js-yaml entries before and after, and a real npm@11
  `install --package-lock-only` re-resolution (scrubbed userconfig venue)
  reproduced `package-lock.json` byte-identically — the lock needed no change.
  The remaining five overrides (@vitest/mocker, @vue/server-renderer,
  postcss-selector-parser, source-map-js, undici) are untouched. No source or
  `dist/` change. Vitest result set is identical before/after the removal
  (346 files green; 4 base-red files at the anchor commit, already-red on
  origin ui-ci at 6e88ea2f — named-not-chased, zero causal delta).

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-20)

### Changed
- phlix-ui-once-024: `ApiClient.getAlbum`'s first parameter is renamed `mbid` →
  `title`. The method looks an album up BY NAME (`GET /api/v1/music/album?name=`),
  but the parameter carried a MusicBrainz-id name that misled readers about the
  key it takes. The wire shape is unchanged — the query still emits `?name=` —
  and every caller already passes a title positionally (the MusicAlbumPage /
  MusicLibraryPage routes and the client suite), so the rename is
  source-compatible and no call site changes. `dist/api/client.d.ts` now
  publishes `getAlbum(title: string, artist?, signal?)`; the README row already
  read `getAlbum(title, artist?)` and needed no edit — source, published types
  and docs now agree. The docblock's legacy `/music/albums/{mbid}` mention
  names the SERVER route path template (unchanged), not the client parameter.
  `dist/` regenerated (pair determinism proven: 891 files md5-identical across
  two builds): only `dist/api/client.d.ts` plus the four sourcemaps embedding
  this source (`client-CYiLOVY3.js.map`, `client-qqX31-9v.cjs.map`,
  `player.js.map`, `player.umd.cjs.map`) moved — the entry bundles measure held
  (a parameter name does not survive minification). Client suite green 117/117.

## Unreleased — phlix-ui 2026-11-29 (S-ui-once-12)

### Added
- phlix-ui-once-028: `SyncPlayControls` is now exported from the package root
  (`src/index.ts`). The README's stores note has always told consumers to drive
  watch-party state through the `/app/syncplay` route **and** `<SyncPlayControls>`,
  but the component had no barrel export — `import { SyncPlayControls } from
  '@phlix/ui'` failed and `dist/index.d.ts` emitted no declaration for it; it
  reached the published bundles only as a Player.vue internal. The export carries
  a JSDoc naming the real props (`position`/`duration`/`isPlaying`, optional
  `isBuffering`/`apiBase`) and emits (`seek`/`play`/`pause`, each fired only after
  the group command resolves — M-UI-12). `src/index.test.ts` pins the binding with
  a real barrel `mount()` inside the established S263 family, plus a
  distinct-components anti-vacuity tail; the README row is corrected and the
  component is listed in its Components section. `dist/` regenerated (pair-
  determinism proven in an isolated clone): `index.d.ts`, `phlix-ui.js(+map)`,
  `phlix-ui.umd.cjs(+map)` and `style.css` modified, the `PlayerPage`/`shortcuts`
  code-split chunk hashes re-named by the new static import edge; `player.js`
  measured held (`ea253f2016d9f2ed66a886a95ab699a4`).

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-18)

### Fixed
- phlix-ui-design-021: NetworkHealthIndicator now renders its error state. A
  rejected poll set the internal `error` ref but left the previously fetched
  snapshot in place, so the composite `status` kept computing from stale data
  — after one healthy poll, every later failure kept painting the green badge
  forever (the `error` ref had no render site at all). The failed arm now
  discards the untrusted snapshot, so the badge honestly falls to the offline
  state and the tooltip to the unavailable headline, through the EXISTING
  `network.status*` vocabulary — zero new i18n keys, `src/i18n` untouched. The
  backoff/recovery cadence logic is unchanged; a successful poll restores the
  healthy badge (pinned both directions).
- phlix-ui-design-022: NetworkHealthIndicator rebinds its ApiClient when the
  provided `apiBase` changes. The client was constructed once at setup, so a
  hub mount later re-pointed behind a different relay-proxy base kept polling
  the OLD origin forever. Now a `watch` on the computed base calls
  `setBaseUrl` on the retained instance — the MediaDetail.vue
  `mediaScopedClient()` doctrine: same object, every existing reference stays
  valid — drops the snapshot measured against the previous base, and
  re-measures immediately. Poll-timer continuity: the live interval is
  re-armed at the base cadence, so exactly one timer exists across the rebind
  (neither dropped nor doubled, pinned by call counts).

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-38)

### Fixed
- phlix-ui-design-046: poster load animation de-blurred. `.media-card__img`
  settled with an animated `filter: blur(12px) -> blur(0)` alongside its fade;
  animating `filter` re-rasterises the blurred layer every transition frame on
  every card entering the grid — pure GPU cost on the lowest-end estate
  webviews. The blur mechanism is removed from the rule and the transition;
  the pre-existing opacity crossfade (`opacity: 0 -> 1` over `--dur-slow`)
  plus the scale settle carry the load-in, and the LQIP `::before` gradient
  still sits beneath, so no blurred-first frame was ever actually visible.
- phlix-ui-design-047: badge `backdrop-filter` gated to the translucent
  variant. `blur(8px)` sat on the base `.media-card__badge` rule, binding
  every badge including the opaque `--new` fill (`--accent`), where blurring
  what lies behind a fully opaque background can never change a pixel — pure
  wasted compositor work. The declaration now lives only on
  `.media-card__badge--quality` (`--surface-glass-strong`, translucent, where
  the blur is load-bearing); the base rule and the opaque `--new` rule carry
  none. Exactly one `backdrop-filter` declaration ships in the component.
  Source-level CSS pins in MediaCard.test.ts (jsdom does not resolve scoped
  SFC `<style>`; house idiom per the S-ui-design-21 probe notes).

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-30)

### Fixed
- phlix-ui-design-038: command-recents localStorage hygiene on logout. The
  persisted `phlix.cmd.recents` profile survived a logout, so a shared-device
  webview's next user could see the previous account's command history. The
  palette now subscribes to the auth store's reactive `isLoggedIn` (sync flush —
  the store flips its refs synchronously in `logout()` and in its
  `phlix:auth-expired` handler) and prunes through the command store's own
  public `clearRecents()`, whose regular persist watch rewrites the key empty;
  a setup-time prune covers the lazy-mount order (first ⌘K after a logged-out
  boot clears before first render). `useAuthStore.ts` and `useCommandStore.ts`
  are untouched — subscription arm, not a store edit. (The finding's file
  attribution predates the key's extraction into `useCommandStore.ts:37`; the
  palette never owned the literal.)

## Unreleased — phlix-ui 2026-11-29 (S-ui-admin-08)

### Fixed
- phlix-ui-admin-003: admin dashboard Recent Activity pagination. The
  finding asked for an `offset` on the wire; the server endpoint
  (`/api/v1/admin/dashboard/activity`) is structurally limit-only —
  `DashboardController::activity()` reads only `limit` and clamps it to
  `1..100`, and `DashboardService::getRecentActivity()` re-slices the same
  top rows every call, so an offset could never page past the window
  (verified read-only against phlix-server 2026-11-29; ADMIN-08-VERDICT).
  The finding's own alternative shipped instead: a limit-only cursor.
  `getActivity()` stays offset-free and now normalizes `limit` to the
  server's clamp (`ACTIVITY_LIMIT_CAP = 100`, floor 1). In
  `DashboardPage.vue`: `loadMoreActivity()` walks a monotonically growing
  window capped at 100 (replacing the unbounded `length + 20` request the
  server silently clamped), the append path dedupes on `event.id` through
  an `activitySeen` set (re-sent top rows could render twice), and
  `activityHasMore` is judged by cursor arms — zero novel rows, a short
  window, or a window at the server cap ⇒ exhausted — replacing the old
  `data.length === ACTIVITY_PAGE_SIZE` equality that flipped false on the
  second page and killed pagination early. Nine new pins
  (`dashboard.test.ts` wire-shape x4, `DashboardPage.test.ts` cursor x5),
  red-first convictions recorded in the S-ui-admin-08 register.

## Unreleased — phlix-ui 2026-11-29 (S-ui-pages-19)

### Fixed
- phlix-ui-pages-001: the photo grid cards (`PhotoAlbumPage.vue`) and the
  album grid cards (`PhotoAlbumsPage.vue`) are now real focusable
  `<button type="button">` elements instead of click-only `<article>`s,
  following the `BooksPage.vue` card-as-button precedent. The click handler
  stays the sole action wiring; the card gains the BooksPage
  `:focus-visible` ring (`outline: none; box-shadow: 0 0 0 3px
  var(--accent-ring, rgba(245,165,36,0.4))`) and explicit
  `keydown.enter`/`keydown.space` arms carrying `.prevent`, so keyboard
  activation opens exactly one item (native `<button>` semantics in real
  browsers; explicit arms because jsdom synthesizes no activation from
  keydown). Button reset styles (`padding: 0; margin: 0; font: inherit;
  color: inherit; text-align: left`) keep the visual card identical.

### Added
- Button-card pins in `PhotoAlbumPage.test.ts` and
  `PhotoAlbumsPage.test.ts` (4 per file, 8 total) naming phlix-ui-pages-001:
  every card renders as `<button type="button">` with no
  `article.photo-card`/`article.album-card` remaining, a card receives
  keyboard focus, and Enter and Space each open the item exactly once.

## Unreleased — phlix-ui 2026-11-29 (S-ui-pages-28)

### Fixed
- phlix-ui-pages-044: free-text entry points on user pages now render with
  `dir="auto"`, so bidirectional-script input (Arabic/Hebrew search terms,
  request titles, federation peer names) aligns to the content's own direction
  instead of the page's. Touched: `SearchPage.vue` search input,
  `FederationPage.vue` peer-name input, `RequestsPage.vue` search filter and
  create-form Title (the attribute lands on the shared `Input` root wrapper;
  native-field forwarding is a separate seam). Structured controls — selects,
  number inputs, URL and public-key fields — intentionally unchanged.
  `PlaylistsPage.vue` carries no inline free-text fields (create/rename live
  in `PlaylistPickerModal`/`PlaylistDetailPage`); a zero-surface guard test
  records that boundary.

### Added
- dir-seam pins in `SearchPage.test.ts`, `FederationPage.test.ts` and
  `RequestsPage.test.ts`, plus the `PlaylistsPage.test.ts` zero-surface
  guard, all naming phlix-ui-pages-044.

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-21)

### Fixed
- phlix-ui-design-025 (WEB-PERF R-003): persistent `backdrop-filter` removed from
  always-mounted chrome. FilterBar's sticky resting rule carried `blur(16px)` and
  IndexRail's fixed resting rule carried `blur(8px)`; over a scrolling poster wall
  each repaints its blurred region every frame on the lowest-end estate webviews
  (tizen/roku-adjacent). Both resting surfaces now use the solid semi-transparent
  `--surface-glass-strong` token (same idiom as Tooltip/ToastHost/MediaGrid);
  FilterBar also drops its `--surface-glass` fallback to the strong token's
  rgba(20,20,28,0.85), IndexRail's rail to rgba(20,20,20,0.85). No hover/overlay
  blur variant exists on either component (the rail's hover pill already rests on
  `--surface-3`), so both components are backdrop-filter-free by contract.
  Convicted by source-level CSS-contract pins in FilterBar.test.ts +
  IndexRail.test.ts (red-first measured 6 failures at anchor af071fdc with the
  final pins; a scratch probe confirmed jsdom cannot observe scoped SFC styles:
  computed backdropFilter="" and zero matching rules in document.styleSheets).

### Dist
- S-22 dist-commit law: two full-chain `npm run build` runs in tmux produced
  byte-identical 891-file manifests; committed == build. Measured outcome:
  `dist/style.css` MOVED (FilterBar/IndexRail scoped CSS + data-v rotation,
  FilterBar/LibraryPage chunk rehashes, phlix-ui.js + phlix-ui.umd.cjs re-bundled);
  `dist/player.js` HELD byte-identical (0 `backdrop-filter` hits at anchor — the
  banked fact re-verified on disk). `npm run dist:check` rc0 post-build.

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-19)

* phlix-ui-design-023 (MEDIUM): SeriesSeasons no longer caches a failed
  episode-file lookup as an empty truth. Previously the `catch` wrote `[]`
  into the per-episode map and the `!== undefined` short-circuit turned that
  negative into a permanent "no files" — a transient network error could
  never recover, because neither a retry nor a later success could overwrite
  it. The map now distinguishes three states: absent (never attempted / in
  flight → loading), `null` (last attempt failed → retryable negative, never
  a cache hit), and a resolved array (a true-empty `[]` included → the only
  short-circuit value). Every next touch after a failure re-requests the
  detail endpoint, and the first success replaces the negative so the panel
  renders the real files. The presentation of a failed lookup is unchanged
  ("No files" while expanded on the failed state), so the existing
  failure-display and true-empty pins stay green; only the memoization
  contract moved.
* Tests: 3 new pins — 2 measured genuine-red at the anchor (failure
  re-requests on next touch; a later success replaces the negative and files
  render instead of permanent "No files") + 1 EXPECTED-PASS-AT-ANCHOR
  control (a true-empty `[]` result still short-circuits with no refetch).
  Gates: `SeriesSeasons.test.ts` 24/24 green, typecheck and lint clean, zero
  i18n/messages diff. Mutation teeth x3 in a `cp -a` clone: restoring
  cache-failure-as-empty reddens exactly the retry + replace pins, treating
  a true-empty as a failure reddens exactly the short-circuit control, and
  dropping the success-after-failure write-back reddens exactly the replace
  pin — all restores byte-equal with the gate green after each.
* Dist: pair-deterministic full build chain x2 (identical manifests); churn
  measured to `phlix-ui.js`, `phlix-ui.umd.cjs`, `style.css` and the
  `SeasonPage` chunk pair (data-v scope-id rotation through the page that
  imports SeriesSeasons; js/cjs and their maps rename). `player.js` measured
  unchanged.

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-06)

* phlix-ui-design-008 (HIGH): one "leave the widget" arrow rule for the four
  primitives that installed entry-only traps — Combobox, Tabs, Slider,
  Select. At a boundary the widget cannot consume, the outward arrow is no
  longer `preventDefault`-ed, so the spatial engine / Tab (d02: the engine
  bails on `defaultPrevented`) carries focus out instead of the key dying
  inside the trap. Combobox open at the first/last enabled option (or over
  an empty filtered list) releases up/down and the list stays open — the
  input is a typing target the engine never relocates, and closing on
  release would break the design-29 select-after-filter law. Tabs releases
  any no-op move: a single-tab tablist, Home/End already at the edge, or
  all siblings disabled; real moves are claimed exactly as before. Slider
  `setValue` now reports whether the value actually moved, so at a rail end
  the outward step/PageUp/PageDown/Home/End releases while the opposite
  direction still works. Select releases AND collapses at the enabled edge
  (its trigger is a button, so the engine can take focus, and a released key
  must not leave a ghost-open list). Escape with nothing open now blurs and
  exits in both entry widgets (Combobox input, Select trigger) instead of
  doing nothing.
* Tests: 16 new pins — 12 measured genuine-red at the anchor (the releases
  and Escape-blurs above) + 4 control pins green at the anchor proving
  mid-list arrows / real tab changes / interior steps still claim their key.
  Gates: 97/97 across the four widget suites, 92/92 non-regression
  (useFocusTrap, useSpatialNav, Menu, spatial-nav), typecheck and lint clean,
  `Slider.vue`'s design-040 pointer narrowing untouched (zero diff hunks at
  those sites). Mutation teeth x3: stripping the Select release reddens
  exactly its 2 edge pins, reverting the Tabs guard exactly its 3 no-op
  pins, restoring Slider's unconditional claim exactly its 2 rail pins — all
  restores byte-equal with the gate green after each.
* dist: rebuilt — this is a bundle-affecting change (S176 law: an SFC script
  edit rehashes `data-v-` scope ids). Measured moves: 136 chunk renames
  (136 added / 136 deleted) and 8 modified files: `phlix-ui.js`,
  `phlix-ui.umd.cjs`, `player.js` (+`.map`), `player.umd.cjs` (+`.map`),
  `player.css`, `style.css`. Two full `npm run build` runs produced
  byte-identical 891-file manifests; `npm run dist:check` is green at the
  committed tree.

## Unreleased — phlix-ui 2026-11-29 (S-ui-design-32)

* phlix-ui-design-040 (LOW): the seven cited unchecked event/detail/target
  casts replaced by real narrowing — zero observable behavior change.
  Mechanism truth per site (measured at anchor): these casts were compile-time
  theater — dropping one WITHOUT narrowing reddens `vue-tsc` (TS2339
  `submitter` not on `Event` at Button/IconButton, TS18047 nullable
  `currentTarget` + TS2339 capture methods not on `EventTarget` at Slider,
  TS2322 `Element`-to-`HTMLElement` at Tooltip, TS7053 index signature at
  Spinner), while the MediaGrid `as MediaItem | null` compiled clean even
  without it (pure noise).
  * Button.vue / IconButton.vue submit guards: `'submitter' in event` shape
    check replaces `as SubmitEvent` — a submit event carrying no submitter is
    not OUR submission, exactly what the cast's `undefined !== rootEl`
    already concluded; the suite's synthetic plain `Event('submit')` cases
    keep both paths pinned.
  * Tooltip.vue `triggerEl()`: narrowed to the `Element | null` boundary both
    consumers actually need (they only set/remove `aria-describedby`, which
    `Element` owns); a new pin puts the tooltip around an `<svg>` trigger and
    asserts set + remove across show/hide.
  * Slider.vue pointer handlers: `currentTarget instanceof HTMLElement`
    guards; the null-target path that previously threw a `TypeError` into the
    existing catch and the new guard-decline end in the identical emit
    sequence. The `?.` on the capture calls stays as runtime defense (jsdom
    implements no `setPointerCapture` — the teeth arm proved removing `?.`
    reddens the pointer-drag tests).
  * Spinner.vue `SIZE_MAP` lookup: `hasOwnProperty` type predicate
    (`isSpinnerSize`) replaces the index cast. Disclosure: the old cast let
    the lookup walk the prototype chain, so `size="toString"` yielded a
    function object instead of the pass-through default — both old and new
    produce invalid CSS the browser drops, no observable DOM delta measured,
    but the predicate is the stronger truth.
  * MediaGrid.vue `visibleItems`: `computed<{ item: MediaItem | null; index: number }[]>`
    annotation and the per-entry cast dropped — the annotation now states the
    window-vs-skeleton contract the cast hid (the virtual path's
    `source[i] ?? null` fills the null arm).
  * useFocusTrap.ts (cited :65): the cast is already gone — `8020999a`
    (S-ui-design-10) removed the registry `as HTMLElement | undefined` line
    when `resolveParkTarget` landed. This lane adds zero hunks; the file's
    d10/d16/d02/d07 behavior is intact (QUAD).
  All new pins pass at the anchor BEFORE the source edits
  (EXPECTED-PASS-AT-ANCHOR — type hygiene, not behavior). Repo-wide census:
  the cited patterns are extinct at the cited sites; a remaining
  `as HTMLElement | undefined` at `pages/ConnectPage.vue:105` and the
  `as MediaItem | null` read-sides in `PlayerPage.test.ts` sit outside this
  step's sites and locks (reported, untouched). Measured dist churn —
  r1 correction, within this section only (player-053 precedent): of the
  891 tip files, 619 carry an anchor-era name — 611 byte-held, 8 changed
  in place (the index/player bundles) — and 272 are rename churn — the
  full data-v scope-id rehash cascade of six SFC script edits; the anchor
  control build reproduced the committed dist with zero drift across all 891
  files, attributing every moved byte to this change (S-22 control-churn
  method; determinism x2 on 891-file manifests byte-identical).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-07)

* phlix-ui-design-009 (HIGH): teleported panels escaped trap containment.
  Menu's `<Teleport to="body">` list (and any future body-mounted panel)
  leaves the DOM subtree of the `[data-focus-trap]` surface that opened it,
  so an outer Modal trap's Tab-wrap saw it as "outside" — measured at anchor:
  Tab on a focused menu item pulled focus onto the Modal's close button while
  the menu also self-closed, Escape collapsed BOTH layers, and the spatial
  engine's `closest('[data-focus-trap]')` scope resolution (S-02) missed the
  panel entirely, letting arrows walk the page behind the modal. Cure
  (trap/ownership layer): new `useTeleportTrapZone(container, active)` seam in
  `useFocusTrap.ts` gives a teleported panel the IDENTITY of a trap layer
  without the WEIGHT — one slot on the shared focus-layer stack (outer traps
  then CU-106-gate silent: a key belongs to the top layer alone) plus the
  `[data-focus-trap]` mark (spatial trap-scope routing then includes the panel
  and excludes background nodes). The seam never installs a keydown listener,
  never locks scroll, and never moves focus — engage or release (the
  design-017 no-yank law holds: zero new user-facing strings, zero i18n keys).
  Menu's Tab branch becomes context-gated: under an outer trap (depth > 1) it
  cycles WITHIN the panel; standalone (depth === 1) the design-017 page-leave
  path runs byte-identically, keeping the S-15 pins exact. `HelpPopover`
  already carries a full trap, so its containment legs accumulate as
  EXPECTED-PASS guards with zero widget change; `useSpatialNav.ts` is
  unchanged — the data-attribute mark plus S-02's existing scope resolution
  IS the containment filter, and the public `move(dir)` page path stays
  byte-identical. Trap-release internals refactor to a shared
  `popHandleAndRestoreAbove()` used by both flows (behavior byte-identical;
  S-10 close-contract / S-16 CSS-hidden / S-02 trap-scope trio re-verified
  green). `dist/**` rebuilt from this source in this toolchain — `style.css`
  moves only via Menu.vue's scoped-style `data-v-*` id rotation; the committed
  pre-build dist was already irreproducible here (a pristine-anchor control
  build re-names the same chunk cohort), so the shipped tree is now
  src-consistent and deterministic (two builds byte-identical).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-02)

* phlix-ui-design-002 (CRITICAL): arrow keys were a dead zone inside every
  `[data-focus-trap]` layer — the trap's keydown handler consumes only
  Escape/Tab, and the spatial engine bailed on ANY keydown whose target or
  active element sat inside a trap, so a TV remote could not move focus to a
  dialog's controls at all (ConfirmDialog autofocuses items[0], the close-X,
  leaving its confirm button unreachable). Cure (engine-side trap-scope):
  when the event lives inside a trap the engine no longer returns — it SCOPES
  its map to that trap's subtree. The scoped pool is trap-complete (every
  registry member under the subtree UNION the trap's own `focusablesWithin`
  list — library dialog chrome never self-registers with `v-focusable`, so a
  registry-only pool would have left the finding's own example dead), and the
  shared `focusablesWithin` is now EXPORTED from `useFocusTrap.ts` (additive
  only; trap mechanics byte-untouched) so the d16/d18 hidden/aria-hidden/
  CSS-hidden filters hold on this path: a CSS-hidden control can never be an
  arrow landing target. Scoped origin prefers the focused element's own rect
  even when it is unregistered dialog chrome. Containment holds in both
  directions: a move can neither leave nor enter the layer (the old page-map
  could not enter either — a full-registry forward would let it LEAVE, and the
  reframed single-control containment pin convicts that shape). A miss inside
  the trap behaves like a page miss: `onEdge` fires, default untouched.
  Desktop posture unchanged — the engine stays strictly opt-in.
* phlix-ui-design-007 (HIGH): the engine never checked
  `event.defaultPrevented`, so a widget that consumes its own arrows
  (Select/Menu/Tabs/Slider) double-acted: one press moved the widget AND
  spatial focus. Cure: the engine bails when the flag is set — widget
  handlers run on the event TARGET, strictly before the document-level BUBBLE
  engine listener, so the flag is authoritative there. One press, one action.
  (Widget-side consistency — every arrow-owning widget actually preventing
  default — is S-ui-design-06's scope; no widget component was touched here.)
* Tests: `useSpatialNav.test.ts` gains a `S-ui-design-02` describe with four
  pins — (a) an arrow keydown inside a trap moves focus WITHIN the trap, (b)
  an already-prevented keydown does not also move spatial focus, (d) a
  CSS-hidden control inside a trap is never an arrow landing target, and an
  observed-mount test: real `ConfirmDialog` under `useSpatialNav({enabled})` —
  focus starts on the close-X (trap autofocus), ArrowDown→cancel,
  ArrowRight→confirm (`[data-testid=confirm-dialog-affirmative]`), click as
  the UA-Enter stand-in, `@confirm` fires and the dialog closes. The former
  "yields inside a trap" test is reframed truthfully as the containment pin
  (its assertions are byte-unchanged; green at anchor under the old bail,
  green post-cure via scope, red under a naive full-map forward — teeth arm
  3 measured it). Registry-clearing `beforeEach` added to the new describe
  after teeth work exposed an order-dependent false green: a failing pin
  throws before its `unmount()`, leaking dead-node candidates whose detached
  `.focus()` is a jsdom no-op. Red-first at the anchor convicted all four new
  pins; three mutation arms in a clone each reddened exactly its own set.
  Dist: rebuilt twice, byte-identical pair; `dist/style.css` and
  `dist/player.js` held; bundle/UMD/.d.ts/.map rotate + chunk-hash renames.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-16)

* phlix-ui-design-018 (MEDIUM): the focus trap's focusable filter excluded
  only ATTRIBUTE-hidden controls (`hidden` / `aria-hidden="true"`), so
  elements hidden by CSS — `display:none` or `visibility:hidden`, including
  through an ancestor (v-show'd rows, collapsed sections) — stayed in the
  rotation: Tab landed on invisible controls (focus appeared to vanish), the
  first-focus-on-activate arm and the d10 close-contract hand-off park could
  target them too. Cure: a new `isCssHidden()` arm in the shared
  `focusablesWithin()` predicate drops candidates whose computed
  `visibility` is `hidden`/`collapse` (visibility INHERITS, so an
  ancestor-hidden control computes `hidden` itself — identical in browsers
  and jsdom; an explicit `visibility:visible` re-enable under a hidden
  ancestor computes `visible` and stays, again matching the browser) or
  whose own or any ancestor's computed `display` is `none` (display does
  NOT inherit, so the chain is walked). `Element.checkVisibility()` is
  deliberately not used — measured absent under the test jsdom, where
  `offsetParent` is likewise always null — and `offsetParent` would be wrong
  for fixed-position traps in browsers anyway. Attribute-hidden semantics
  are byte-unchanged; no other trap behavior (hand-off/restore/park,
  liveTrapHandles, ordered park, isTop gate) or exports changed.
* Tests: one new describe (`focusables — CSS-hidden controls excluded
  (phlix-ui-design-018)`), pure-insert (zero deletions). Eight driver pins —
  Tab/Shift+Tab wrap around leading/trailing `display:none` controls, a
  `visibility:hidden` control inside the rotation, a control inside a
  `display:none` wrapper (the v-show shape), first-focus-on-activate with an
  invisible head (self- and ancestor-hidden), the invisible-only-container
  fallback, and the hand-off park skipping an invisible head — measured RED
  at the anchor (8 failed / 25 passed under the unmodified predicate) and
  green after the cure. Two loud-labelled green-at-anchor regression pins
  keep `[hidden]` and `aria-hidden` filtering unchanged; all 33 trap tests
  pass, and the Modal/Sheet/HelpPopover/Menu/CommandPalette/InviteLinks
  page/layerFocusStack consumer sweeps pass untouched.

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-27)

* phlix-ui-admin-041 (LOW): `CastDevicesPage` fetched transport state only
  on device selection; the optimistic patches applied after play, pause,
  stop and seek were never reconciled, so a device changed independently
  (remote, TV-side) left the panel showing a stale guess indefinitely.
  Cure: new module-scope `reconcileTransport(tabId, deviceId)` silently
  re-reads the SAME status endpoints (`api.getCastStatus` /
  `api.getAirPlayStatus`, same tab-branch and normalization mapping as
  `fetchTransportState`) and is fired (`void`) after each successful
  optimistic transport patch at all four sites. It never touches
  `loadingTransport` and never nulls `transportState` first — no spinner,
  no blank flicker while the re-read is in flight — and on failure it
  swallows silently: the optimistic patch stays displayed and the action's
  own catch remains the sole toast owner (no double-toasting).
  Selection behavior is unchanged (`fetchTransportState`'s blank-and-load
  on select keeps its existing pins), and the optimistic patches
  themselves are kept — immediate feedback, truth converges after.
* Tests: one new describe (`CastDevicesPage — optimistic patch
  reconciliation (phlix-ui-admin-041)`) of 5 pins, pure-insert (zero
  existing tests touched). Red-first over anchor source measured
  4 failed | 35 passed (39): (a) play-success triggers a status re-read,
  (b) panel converges to server truth when the device changed
  independently, (c) reconciliation failure keeps the patch and emits no
  extra toast (red-driver is the re-read count; the no-toast arm is
  labelled characterization), (d) reconciles silently — no spinner or
  blank panel mid-flight. Pin (e), selection-time fetch still blanks to
  loading, is green-at-anchor and labelled an accumulation guard. The
  shared `makeClient` default cast-status became action-aware (tracks the
  last play/pause/stop/seek POST): mock fidelity required now that the
  panel reconciles — one existing pause→play pin had been encoding the
  never-reconciled stale patch; no existing assertion was changed.
* Teeth (clone-only): removing the four reconcile call sites convicted
  exactly (a)-(d) (4 failed | 35 passed); swapping the helper for a naive
  loud refetch through `fetchTransportState` convicted (c)+(d) (2 failed |
  37 passed — patch blanked to the select-a-device panel, spinner shown
  mid-flight); stripping the silent catch surfaced the rejection as an
  unhandled error (RC1, `Errors 1 error`). Restores revalidated 39 green
  each arm. Zero new i18n keys; the admin page stays lazy (hash-named
  chunk rename-pairs only) and `dist/player.js` is byte-identical.

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-21)

* phlix-ui-admin-022 (MEDIUM): `RemoteAccessPage` swallowed the hub's
  legal HTTP-200 `{ success:false, message }` answers at two call sites.
  `initiatePairing` had no false arm at all (dead button) and
  `sendHeartbeat` only had the success arm. Both now mirror the page's own
  `pollPairing` false-arm precedent (left byte-unchanged as the cited
  pattern): surface `result.message` when it is a non-empty string, else a
  truthful default — `Failed to initiate pairing.` (same wording as that
  call's catch arm) and `Heartbeat failed.` (the beat reached the hub and
  was refused; a transport throw still takes the catch arm's
  `Failed to send heartbeat.`). `message` is not on the
  `HubPairResponse`/`HubHeartbeatResponse` wire types, so it is read
  runtime-checked rather than cast.
* phlix-ui-admin-038 (LOW): the 409 not-connected arm of `pingRelay`
  blind-cast `e.body` to `RelayPingNotConnected | null` and interpolated
  whatever arrived — a numeric `message` rendered as the toast, a truthy
  non-string `lastConnectError` appended as `(999)`-style junk. New
  module-level `parseNotConnectedBody` trusts only non-empty strings for
  the two rendered fields; malformed values degrade to the existing
  `Relay not connected.` fallback / drop the reason suffix. The wire-type
  import the cast needed is removed (the type is now named in the
  helper's docblock only).
* Tests: one new describe (`phlix-ui-admin-022`, `phlix-ui-admin-038`) of
  8 pins, pure-insert (zero existing tests touched). Red-first over anchor
  source measured 6 failed | 66 passed | (72); pins (d2) `{weird:1}` and
  (e) conforming-envelope 409 are honestly labelled green-at-anchor (the
  old `??`/`?.` chain already fell back correctly for junk-object and
  string-valued bodies — they are regression pins, not cures). Teeth:
  reverting each fixed arm in a clone convicted exactly its own pair
  (arm1 a+c1, arm2 b+c2, arm3 d1+d3 — 2 failed | 70 passed each),
  restore-revalidated 72/72.
* Build: SFC edit rehashed the page's `data-v-` scope id
  (`b96289e4` → `9677ac15`, 55 occurrences, sed-back cmp byte-identical);
  `RemoteAccessPage` js/cjs chunk hash rename-pairs rotated with the
  `phlix-ui.js`/`phlix-ui.umd.cjs` barrels and `style.css`. `player.js`
  held byte-identical (`93a13a85f1a986ee49e499dd58ac968c`). Two clean
  builds produced an 891-file md5 manifest pair with an empty diff.

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-07)

* phlix-ui-admin-001 (HIGH): `TranscodingSettingsPage` Save fired
  `PUT /api/v1/admin/transcoding/accelerators`, a route the server never
  registered — the repo's own gate pins it `isRegisteredRoute('PUT', …) === false`
  and files the URL under `UNSERVED_URLS` (W18 follow-up) — so any accelerator
  change produced a guaranteed 404/405 behind a user-visible control. Cure ships
  gate-side and is correct whichever way W18 lands: the detected-accelerators
  radio group renders disabled (`:disabled="!ACCELERATOR_PERSISTENCE_LIVE"`, a
  literal-false gate flag in the script setup) with an honest read-only/W18 help
  paragraph, and `handleSubmit` lost its accelerator arm entirely, so Save can
  never issue the phantom PUT. The HDR / tone-mapping arms are untouched.
  `setPreferredAccelerator()` stays exported on `AdminTranscodingApi` with zero
  call sites, kept for the eventual route.
* `src/api/admin/transcoding.ts` docblocks aligned to shipped truth (comment
  only): the server registers only GET at the accelerators path today, the PUT
  is unrouted/unserved per W18, the ui does not call it, and what must be
  re-verified (`isRegisteredRoute('PUT', …)` + the `routeGate.admin.test.ts`
  `UNSERVED_URLS` partition) before rewiring a caller back up.
* `routeGate.admin.test.ts` was NOT modified: both pins stay and stay
  consistent — they assert exactly the world this cure now matches.
* Tests: new `accelerator save gate (phlix-ui-admin-001)` describe — radios
  render disabled with the W18 copy, a wire-level pin that forcing the
  preferred-accelerator state dirty (direct `vm` write; VTU interaction on a
  disabled control is a documented no-op) still produces zero PUTs to the
  accelerators URL, a characterization guard that the HDR/tone-mapping leg
  submits unchanged, and `readFileSync` source-text pins for both docblock
  truths. Three older save-fan-out pins asserted the phantom PUT as contract
  (the same bug-encoding shape flipped in c81480b9); they are re-aimed to the
  new law with loud `FLIPPED by S-ui-admin-07` markers, and the old
  null-guard pin is kept-but-vacuous with a note. Red-first at anchor
  84765b32 against unmodified source measured 6 failed / 48 passed (54) —
  the three flips and the two red-driver gates were genuinely red; the
  characterization pins are labelled in-test. Mutation teeth: stripping the
  `:disabled` binding reddens the render gate (1 failed / 53); reinstating
  the PUT arm reddens the wire gate and the source-text pin (2 failed / 52);
  restore returns 54 green. `dist/` rebuilt — the lazy admin-page chunk
  pairs rotate, `style.css` moves by scope-id rehash only (one token,
  proven byte-identical after substitution), `player.js` stays
  byte-identical.

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-22)

* phlix-ui-pages-030: `PhotoSlideshowPage` and `PhotoViewPage` ran their
  window-level `keydown` handlers unconditionally on the arrow keys (and, on
  the view, `'z'` zoom), so one D-pad press double-acted: the spatial engine
  (`composables/useSpatialNav.ts`) calls `e.preventDefault()` only on a
  successful move — on its `document` listener, strictly upstream of the
  pages' `window` listener — and the page then stepped the slide, paged the
  photo, or toggled zoom on the same press the engine had already consumed.
  Cure: a top-of-handler bail `if (e.defaultPrevented) return;` in both
  `handleKeydown` functions, placed with the house guard trio — a consumed
  event belongs to whoever consumed it; unfaked keys are untouched. Pinned by
  a `— consumed keys (phlix-ui-pages-030)` describe in each page's test file:
  a consumed ArrowRight/ArrowLeft (and `'z'` on the view) changes nothing
  (red-first at the anchor — at the anchor the slide stepped, the photo
  paged, and the zoom toggled despite the consumed press), while unconsumed
  arrows and `'z'` still act (green at the anchor — accumulation guards for
  the unfaked half).

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-10)

* phlix-ui-pages-012: `SearchPage` read `?q=` through a blind
  `route.query.q as string | undefined` cast in both the `onMounted`
  pre-fill and the URL-query watcher. vue-router types query values as
  `LocationQueryValue | LocationQueryValue[]`, so `/search?q=ab&q=cd`
  yields `['ab','cd']`; the cast only silenced the compiler and the
  following `q.trim()` threw `TypeError: q.trim is not a function`,
  crashing the mount. Cure: the house normalization idiom
  (`Array.isArray(raw) ? raw[0] : raw` with a `typeof first ===
  'string' ? first : ''` fallback) at both sites, per the
  `SettingsPage.vue` `queryTab` discipline — plain-string and absent-
  `q` behavior is unchanged, and the downstream `q.trim()` comparisons
  are now type-safe on a guaranteed string. Pinned by a `SearchPage —
  repeated ?q= array normalization (phlix-ui-pages-012)` describe:
  mount with an array query and live navigation into an array query
  through the watcher (both red-first at the anchor with the exact
  `q.trim` TypeError), plus plain-string and no-`q` regression pins.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-04)

* phlix-ui-design-004: `HelpPopover` mounted its focus trap with the trap's
  modal default (`lockScroll: true`), so opening the popover — a surface that
  declares `aria-modal="false"` — set `document.body.style.overflow =
  "hidden"` and locked the whole page scroll like a blocking dialog. Cure:
  call-site opt-out. The `useFocusTrap` call in `HelpPopover.vue` now passes
  `lockScroll: false`, the same posture the four other non-modal overlays
  (ShortcutsHelp, ChapterList, CaptionsMenu, UserMenu) already take;
  `useFocusTrap.ts` is untouched and modal surfaces keep the locking default.
  Pinned by a `HelpPopover — body scroll posture (phlix-ui-design-004)`
  describe: body stays unlocked while open (red-first at the anchor with the
  un-opted-out call — `expected 'hidden' to be ''` on both while-open pins),
  a same-moment `aria-modal="false"` consistency pin, and a no-leak pin on
  the close path.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-15)

* phlix-ui-design-017: `Menu`'s Tab handler cancelled the keydown while
  `closeMenu()` unconditionally pulled focus back to the trigger — Tab
  closed the menu only to trap the caret on the button it just left, so
  Tab could never move past an open menu. Cure: the close paths are
  differentiated. `closeMenu(refocusTrigger = true)` keeps the trigger
  restore for every gesture that should return the user to the control
  they opened (Enter/Space select, Escape, outside pointer, trigger
  toggle); Tab now closes via `closeMenu(false)` WITHOUT cancelling the
  keydown, so native focus traversal proceeds in document order — the
  menu is gone and Tab simply lands on the next element. Escape
  semantics are unchanged (event cancelled, trigger refocused — correct
  dialog-escape behaviour). Pinned red-first at the anchor by a
  `Menu — Tab leaves, Escape/click-outside restore the trigger
  (phlix-ui-design-017)` describe: two Tab-cure drivers (the Tab keydown
  is not cancelled and closes without selecting; Tab-close does not yank
  focus back to the trigger) plus two both-sides-green differentiation
  guards (Escape-close and click-outside close still refocus the
  trigger).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-10)

* phlix-ui-design-012: `useFocusTrap`'s close step unconditionally pulled
  focus back to the closing layer's remembered opener. Two leaks: an OUTER
  layer closing while an inner layer stayed live yanked focus out from under
  the survivor; and with no real opener (none, or `document.body`), the
  "restore" step parked focus on `body` — a silent escape from the layer
  system. Cure: an explicit three-step close contract in `deactivate()`, in
  precedence order. (1) HAND-OFF — if the closing layer was not the top of
  the focus stack (inner layers stayed live above it), focus belongs to the
  stack, never the opener: focus already inside a surviving container stays
  untouched; focus stranded outside every survivor parks on the innermost
  live layer's first focusable. (2) RESTORE — else a real opener (non-null,
  still in the DOM, and not `document.body` — degenerate roots are not
  restore targets) gets focus back. (3) PARK — else, at depth 0, an orphaned
  or absent opener OR focus already on the degenerate root resolves through
  `resolveParkTarget()`, so close can never strand focus on `body`; at depth
  0 an empty park (no anchor, empty registry) remains the documented desktop
  no-op. Pinned red-first at the old close path by a
  `S-ui-design-10 — trap hand-off, ordered park, Esc ladder
  (phlix-ui-design-012/062/063)` describe — four 012 cases (outer-close
  stays in the survivor; stranded-on-the-closing-control parks innermost;
  body-opener parks on the anchor; null-opener parks).
* phlix-ui-design-062: `resolveParkTarget()` fell back to
  `focusableRegistry` insertion order, not the spatial order the TV engine
  navigates by. Fallback now picks the FIRST live registry element by
  `data-focus-order` ascending with missing/non-finite attrs last and ties
  broken by registry order — a read-only mirror of `useSpatialNav`'s
  module-local `orderedRegistry()` comparator (not exported, and
  `useSpatialNav.ts` is another lane's write surface, so the rule is
  replicated with a tripwire comment rather than imported). Pinned by a
  case whose DOM/registry insertion order deliberately contradicts the
  declared orders (red at the base: insertion order picked the wrong one).
* phlix-ui-design-063: the Escape ladder (Menu-in-Modal closes the top layer
  first, the next Escape closes the dialog) was VERIFIED already correct —
  the CU-106 `isTop` gate in `onKeydown` routes keys to the top layer alone.
  Added as a GUARD WITH TEETH, not a fix: a loud-labelled two-stacked-traps
  pin holding the full ladder (first Escape closes the top only, focus lands
  inside the dialog layer; second Escape closes the dialog, focus returns to
  the opener). Teeth proven in a hard-link clone: stripping the `isTop` gate
  reddens this pin plus the five CU-106 pins (6 failed / 17 passed), and the
  restored tree revalidates 23/23.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-09)

* phlix-ui-design-011: `Modal.vue` and `Sheet.vue` drove `useFocusTrap`
  (focus trap + body scroll-lock) from a local `ref` echoed from the
  `modelValue` prop via a prop-watch, while the template rendered
  `v-if="modelValue"` — two sources of truth for one dialog. Whenever the
  echo and the prop parted ways the trap half-deactivated over a
  still-rendered panel (focus escapes the dialog, scroll-lock releases
  early) or the reverse. Cure: the trap source is now a
  `computed(() => props.modelValue)` — the SAME reactive source the
  template renders — and internal closes (Esc, backdrop, built-in close
  button) flip it only through the `update:modelValue` emit; no local
  state remains. With a one-way `:model-value` consumer (no listener) a
  backdrop/Esc close still emits but the prop stays `true`, so the dialog
  and its trap stay consistent (both remain active) — the split-brain
  state is structurally gone. Pinned in `Modal.test.ts` by a red-first
  `Modal/Sheet — trap source is the rendered prop, not a local echo
  (phlix-ui-design-011)` describe (2 raw-SFC source-contract pins,
  genuinely RED at the echo base) plus a
  `Modal/Sheet — consistency law: trap active exactly while the dialog
  renders` describe of six accumulation-guard tests (loud-labelled: they
  pass at the synchronous-echo base and earn their keep against lagged
  mirrors — the nextTick-lagged teeth arm convicts the same-flush release
  pins): one-way backdrop consistency, same-flush external prop-flip
  release, and real-`v-model` open/close lifecycle, for each of Modal and
  Sheet. Zero template, i18n or key changes; dist bundles rehash with the
  SFC scope ids.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-08)

* phlix-ui-design-010: `Select`'s `v-model:open` was a dead seam — `openList`
  /`closeList` mutated only the internal `isOpen` and the component never
  wrote the `defineModel('open')` ref back, so consumers (the
  `player/QualityMenu.vue` `v-model:open` relay) could not observe the open
  state. Cure: choke-point write-back — `openList()` now sets the model
  `true` and `closeList()` sets it `false`; these are the ONLY
  `isOpen.value =` mutators, so every path funnels through them (trigger
  click, Enter/Space open, selection close, Escape/Tab, typeahead open,
  outside-pointer close, and the exposed `toggleMenu`, which delegates to
  both). The kept parent→child `watch` guards (`v && !isOpen` /
  `!v && isOpen`) make the child→parent echo a no-op — no oscillation, and
  parent-driven open/close still behaves as before. The `isOpen` docblock is
  corrected (it claimed the state was "distinct by design" from the model;
  it is now two-way synced). Pinned by a new red-first
  `Select — v-model:open write-back (phlix-ui-design-010)` describe in
  `Select.test.ts`; the child→parent pins were genuinely RED at the
  dead-seam base.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-20)

* phlix-ui-shell-044: `mediaDirectBaseFor` scheme allowlist. The hub leg passed
  the hub-supplied/persisted `currentServerUrl` through with only a
  trailing-slash trim, so a scheme-less value (`'evil.example/x'`) or a
  dangerous scheme (`file:`, `data:`, `javascript:`, `ws:`, …) reached
  media-direct URL construction. Cure: parse the value first and accept ONLY
  the `https:` and `http:` schemes (`http:` kept as the same-origin dev allow);
  anything else — throw or foreign scheme — warns (dev-facing, naming the
  finding and the rejected value) and returns `''`, which every caller's
  direct-first `||` order turns into the relay/api-base fallback. Accepted
  values keep the byte-identical trim law. Host/origin values are NOT
  validated — this is a scheme allowlist only. Pins: 8 tests added red-first at
  the unpatched anchor (5 red at base: scheme-less + the four exotic schemes; 3
  both-sides green: https trim, dev http, untouched early-return legs), 79/79
  green after; teeth: stripping the parse guard reddens exactly 1 pin,
  widening the allowlist reddens exactly 4, removing the warn reddens exactly 5.
  `dist/player.js` and `dist/style.css` re-measured byte-identical (hold);
  `dist/phlix-ui.js`, `dist/phlix-ui.umd.cjs` (+maps) and
  `dist/app/createPhlixApp.d.ts` regenerated by the rebuild. Zero new i18n
  keys.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-14)

* phlix-ui-shell-033 (Low): `getApi(config)` factory + honest `@deprecated`
  marking of the module-level `api` singleton. The singleton is constructed at
  module-eval time, freezing `baseUrl` to `window.location.origin` before any
  host configuration exists, so the exported seam could not be configured
  post-import (token custody was already the one dynamic leg — store
  registration resolves per request). Cure: a new `getApi(config)` export builds
  a fresh, fully host-configured `ApiClient` with every option read at call
  time, re-exported from the barrel; the singleton export stays (runtime
  behavior untouched — the thirteen in-package pages rely on it) but now carries
  a truthful docblock with `@deprecated`, pointing hosts at `getApi` with
  removal scheduled for the next major. Pins: 4 new tests added red-first at
  the unpatched anchor (factory honors config — baseUrl + bearer leg; two
  factory calls yield independent instances — `setBaseUrl` on one never leaks
  into another; source-text pins for the surviving `api` export, the attached
  `@deprecated` docblock and the `export function getApi` declaration), 128/128
  green after; teeth: deleting the factory reddens exactly 3 pins, stripping
  the tag reddens exactly 1.
* phlix-ui-shell-041 (Low): `searchByMarker` jsdoc cleanup. The docblock carried
  a stray `</a>` and a literal `$around` (bad copy/paste from HTML docs, each
  occurring exactly once in the module) — repaired to render clean; comment-only,
  zero logic change. Pinned by a source-text absence test that was red at the
  anchor for content.

`dist/style.css` held byte-identical — no SFC or template was touched.
`dist/player.js` held byte-identical (tree-shaking: the player entry does not
reference `getApi`; its `.map` pair rotated because sourcemaps embed
`sourcesContent`). The `phlix-ui` entries, `api/client.d.ts`/`index.d.ts` and
the hashed-chunk rename cascade rotated measured.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-41)

* phlix-ui-shell-038 (Low): auth login/signup re-entry guard. `useAuthStore`'s
  `login()`/`signup()` set `loading` but never consulted it, so concurrent
  submits (fast Enter x2, or any store-seam caller — the forms self-disable on
  their own local state) issued two POSTs, two token writes, and a
  last-response-wins race on user hydration. Cure: a verdict-style synchronous
  `if (loading.value) return false;` at the very top of both actions — the
  `fetchUser` early-exit idiom — so the in-flight first call owns the
  loading/error/session outcome and the declined second call resolves false
  before touching displayed error state; the check-and-set is atomic on the JS
  single thread. uploadAvatar/deleteAvatar also set `loading` but are left
  untouched (void-return, auth-outcome-free paths; the finding is login/signup
  only). Pins: 3 new tests added +red-first at the unpatched anchor (each
  double-call issues EXACTLY ONE POST and the second resolves false; a
  declined call must not clear the displayed error/errorCode — the
  guard-ordering law), 34/34 green after the cure. Teeth: stripping either
  guard reddens exactly its own action's pins; moving the login guard below
  the error clear reddens exactly the ordering pin. The store rides the player
  bundle graph, so `dist/player.js` (with its umd/sourcemap pair and the
  `phlix-ui` entries plus the hashed-chunk rename cascade) rotated measured;
  `style.css` held byte-identical — no SFC or template was touched.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-35)

* phlix-ui-shell-051 (Low): WhoIsWatching disables only the in-flight tile.
  The tile binding read `:disabled="profiles.switchingId !== null"`, so while
  any switch was in flight EVERY candidate greyed out — contradicting the
  component's own law ("A tile whose switch is in flight is busy/disabled",
  one tile) and starving the keyboard walk, whose
  `.whos__tile:not([disabled])` selector found nothing focusable mid-switch.
  Cure: the binding now reads `:disabled="p.id === profiles.switchingId"`;
  the `whos__tile--busy` class binding is unchanged, and the real double-pick
  defense remains the store-side `switchingId !== null` early-return in
  `choose()`. Pins: the blanket-behavior test was flipped to the per-tile law
  (in-flight tile disabled, others enabled, busy class on the in-flight tile
  only) and a new test asserts the focus-walk selector still finds candidates
  mid-switch; a store-guard pin (accumulation guard, honest-pass at base)
  locks the no-double-POST behavior. Teeth: reverting the binding reddens
  exactly the two cure-driver pins; deleting the busy-class binding reddens
  exactly one class pin.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-34)

* phlix-ui-design-042 (Low): dvh viewport sizing for Modal/Sheet with vh
  fallback. `.phlix-modal__panel` used `max-height: calc(100vh - 2 *
  var(--space-6))` and `.phlix-sheet--bottom .phlix-sheet__panel` used
  `max-height: 85vh`, so on mobile browsers with collapsing URL bars the
  dynamic viewport was ignored and panels could overflow the visible area.
  Cure: each rule now carries the `dvh` declaration preceded by the
  unchanged bare-`vh` declaration as the fallback for engines without `dvh`
  support (reference idiom: Menu.vue's dvh gutter comment; the pair shape is
  mandated here so the fallback stays in source). Pins: Modal.test.ts and
  Sheet.test.ts assert both declarations and the fallback-precedes-dvh order
  on the raw SFCs (CSS-contract convention, S05 precedent).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-29)

### Fixed

- Combobox: an external `modelValue` change while the list is open now heals a
  non-dirty (selection-mirroring) query immediately instead of leaving a ghost
  echo of a rejected/earlier selection; a user-owned in-flight typed filter is
  still never clobbered and reconciles on settle (finding phlix-ui-design-037).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-28)

* phlix-ui-design-036 (Low): Select typeahead buffer reset on a no-match
  keystroke. A typed character that matched nothing stayed in the buffer, so
  stale prefix characters biased every following search until the 600ms idle
  timeout cleared it. Cure: `onTypeahead()` clears the buffer immediately when
  the grown prefix matches no enabled option; the active option stays where it
  last matched and the next keystroke starts a fresh search. Matching
  multi-char prefixes still accumulate ('a' → 'ap' → 'apr' lands Apricot) —
  the reset applies only to keystrokes that leave the buffer matching nothing.
  Pins in Select.test.ts: miss-then-suffix sequences 'z','y' → Year and
  'a','p','q','b' → Banana (both red at the unguarded base), plus a labeled
  expected-pass-on-base guard for prefix accumulation. Zero new i18n keys; the
  existing idle-timeout arm is unchanged (no double-fix).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-13)

* phlix-ui-design-015 (Medium): overlay z-index scale. The Menu panel teleported
  to `<body>` at z-index 500, beneath the Modal overlay (1000) and the
  CommandPalette (1100), so a menu opened from a dialog rendered underneath it.
  Cure: a documented three-tier teleported-layer scale — modal 1000 < menu 1050
  < palette 1100 — declared in Menu.vue, Modal.vue and CommandPalette.vue as
  named fallback-only custom properties (`--phlix-z-modal/menu/palette`) with an
  identical SSOT comment in each file; the only numeric move is Menu 500 to 1050.
  Menu.test.ts pins the parsed declarations: Menu above Modal (red at base),
  CommandPalette top-most. No behavior change other than layering; no new i18n
  keys; the palette remains the ceiling overlay and Toast/Tooltip tiers outside
  the lock are untouched.

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-33)

* phlix-ui-admin-047 (Low): the LiveTV page's channels fetch swallowed every
  error, so a failing `GET /admin/livetv/channels` left both the Schedule
  recording and Add series rule pickers empty with no affordance — yet saving
  still refused with 'Channel is required.', punishing admins for a backend
  failure they could not see. Cure: `loadChannels` now records a
  `channelsError` ref and toasts the message on failure (the page's
  `xxxError` idiom), clearing it at the start of every (re)load, while
  leaving the last-known channel list untouched so Retry can refill it; both
  modal Channel fields render the error with a Retry button that re-runs the
  fetch and refills the picker in place. The 'Channel is required.'
  save-blocks stay exactly as they were — honest refusal, now explainable.
  No wire change; zero new i18n keys (admin-inline English precedent).

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-22)

* phlix-ui-admin-024 (Medium): the admin Dashboard now-playing 30s background
  poll swallowed every error, so a permanently failing endpoint left the card
  showing stale sessions silently forever — the page's `nowPlayingError` ref
  existed but only the success path ever touched it. Cure: a consecutive-
  failure counter on the timer (the `failureStreak` idiom, LogsPage.vue
  precedent) — one transient blip stays silent so the last-good card survives
  it, the SECOND consecutive failure sets `nowPlayingError` through the card's
  existing in-body error path (re-asserted each further failing tick), and the
  next success resets the streak and clears the error. The timer still never
  toasts; the manual Retry path is unchanged. No wire change; zero new i18n
  keys.

## Unreleased — phlix-ui 2026-11-28 (S-ui-admin-16)

* phlix-ui-admin-034 (Low): the admin Metrics page parsed server datetime
  strings ("Y-m-d H:i:s" — UTC wall-clock from FROM_UNIXTIME) with a bare
  `Date.parse(str.replace(' ', 'T'))`, so the value was re-anchored to the
  operator's local zone and every bucket label / connection "Started" cell
  shifted by the operator's timezone offset. `bucketToMs` now normalises the
  canonical bare shape to ISO with a `Z` marker (UTC parse in all engines),
  falling back to the plain ISO parse for anything else; invalid strings
  still yield NaN, not 0. `MetricsHistoryBucket.bucket` docs now state the
  UTC zone explicitly. No wire change; zero new i18n keys.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-40)

* phlix-ui-design-049 (Low): the `AppBackdrop` grain layer declared
  `mix-blend-mode: overlay` across the fixed viewport, forcing the whole page
  beneath it off the fast compositing path continuously — for a static texture
  the blend bought nothing an opacity layer does not. Cure: the layer now
  composites through its existing inline opacity binding
  (`var(--grain-opacity)` × intensity) alone, and the SVG filter pre-blends the
  neutral grain via a saturate-0 `feColorMatrix` step — feTurbulence emits
  colorful RGBA static that an `overlay` blend hid but plain opacity would
  show as a color cast (the pre-blend is the finding's own named alternative).
  Source-census pins added in `AppBackdrop.test.ts`: no blend declaration in
  the grain rules or anywhere in the backdrop style block, and the
  desaturation step present in the painted data URI. Visual snapshot regen
  deferred to the release wave (playwright not authorized on the lane host).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-39)

* phlix-ui-design-048 (Low): `Reveal` declared `will-change: opacity,
  transform` on its base `.phlix-reveal` rule, so every not-yet-revealed
  element kept a promoted compositing layer from mount to settle — on
  long scroll pages that is a large pre-reveal population paying GPU
  memory for a promotion that buys nothing before its transition ever
  starts. Cure: the hint now rides the transition itself — applied via
  the `is-revealed` class the IntersectionObserver (or the mount frame)
  toggles at (inter)start, covering the delay + animation window, and
  retired by the pre-existing `is-settled` (transitionend) rule; the
  reduced-motion override repeats the compound selector so the
  immediately-revealed, never-settled path cannot leak the hint. The
  pre-intersection resting state carries no `will-change` declaration
  at all. Pins added in `Reveal.test.ts`: base rule declares none, the
  transition-start class carries the hint, settled retires it after the
  hint in cascade order, the reduced-motion block neutralizes the
  compound, a source-census pin, plus DOM class-toggle behavior pinned
  unchanged through the restructure.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-37)

* phlix-ui-design-045 (Low): `Tabs` emitted `aria-controls` on EVERY tab
  while the panel div is `v-if`'d to the active tab alone, so each inactive
  tab (and every tab when nothing is selected) referenced an element id that
  was not in the document — an invalid ARIA relationship screen readers
  announce as a control targeting a missing element. Cure: the binding is
  now conditional (`modelValue && t.value === modelValue ? panelId(...) :
  undefined`) — Vue removes the attribute entirely when its target panel is
  not rendered. Pin added in `Tabs.test.ts`: every emitted `aria-controls`
  value must resolve via `document.getElementById`; inactive/absent-panel
  tabs emit none.

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-35)

* phlix-ui-design-043 (Low): two legs on the CommandPalette search combobox.
  The input keydown switch swallowed `Home`/`End` with a blind
  `preventDefault()` even though the caret lives in that same input, so the
  caret could never reach the line start/end while the palette was open; the
  arms keep owning the list highlight (Home→first option, End→last, already
  pinned above) but now skip the preventDefault when the event target is the
  search input itself, letting native caret movement through. Second leg: the
  input was named only by its `placeholder` — a styling accident, not a
  reliable accessible name — so it now binds `aria-label` to the existing
  `palette.title` message ("Command palette"), localized in every shipped
  locale bundle. Zero new i18n keys; key set byte-identical. Pins: `Home`/`End`
  dispatched on the focused input stay un-prevented, and the input exposes an
  `aria-label` independent of its `placeholder` (both red on the un-cured base,
  each independently mutation-convicted).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-33)

* phlix-ui-design-041 (Low): the CommandPalette dialog panel was not
  programmatically focusable — with the search input absent or hidden (the
  error path `useFocusTrap` guards against), the trap's Tab fallback and
  activate fallback call `container.focus()` on a bare div, which is a no-op:
  focus escaped to `document.body`, outside the modal overlay. The panel div
  (`ref="panelEl"`, `role="dialog"`) now carries `tabindex="-1"`, making it a
  valid focus container; the trap's FOCUSABLE selector already excludes
  `tabindex="-1"`, so panel-internal Tab order is unchanged. Second leg: the
  dead SSR guard `if (typeof document === 'undefined') return;` in
  `scrollHighlightIntoView()` is removed — the component Teleports to body and
  is client-only, never server-rendered, so the branch was unreachable weight
  (the optional chaining on `getElementById` stays). Pins: a behavioral test
  (Tab with zero focusable children parks `document.activeElement` on the
  panel — red on the un-cured base where focus stayed on body) and a
  source-shape pin that the client-only SFC carries no `typeof document`
  guard. Zero new i18n keys.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-30)

* phlix-ui-shell-045 (Low): `useToastStore`'s `show()` normalized nothing —
  because tsconfig lacks `exactOptionalPropertyTypes`, a caller passing an
  explicit `{ duration: undefined }` type-checked, and the spread at the toast
  build site honored that key literally, clobbering the 5000 default with
  `undefined`. The expiry gate then read `undefined > 0` as false, so the
  timer never armed and the toast stuck permanently — contradicting
  `Toast.duration`'s declared `number` contract. The cure normalizes in
  `show()`: `duration = input.duration ?? 5000`, so an explicit undefined
  behaves exactly like omission and the STORED toast honors the contract.
  UI-M18 laws verbatim: the sticky law stands because `??` fires only on
  nullish (duration 0 stays 0), the action-undefined arm gate is untouched,
  and the bounded-stack eviction is unchanged. `exactOptionalPropertyTypes`
  deliberately NOT enabled (separate hygiene pass, out of scope). Pins added:
  one red-first at the parent (a `{ duration: undefined }` toast stores 5000
  and auto-expires on it) plus two construct-green guards (an actionable
  `{ duration: undefined }` toast still never times out; explicit 0 stays
  sticky) — reverting the cure reddens exactly the belt test, zero collateral.
  Dist: the store is bundled by BOTH entry graphs, so — LOUD disclosure —
  `player.js` moves alongside `phlix-ui.js`: the committed-blob diff is
  exactly the normalization line (4 lines, nothing else; the plan's premise
  that a toast-store change should not touch player is false-to-disk).
  Identities: `phlix-ui.js`
  42a8b21a3e7161ff7cf5d1cf5e3f6e49 to
  7f9eefd48d487a271dbec34eb40fdf27, `player.js`
  3f09192250fb2ed258708bd70d8a6e9a to
  ce708ae337e16c8ae68cb7398c7d3690, `phlix-ui.umd.cjs`
  5f3d4c784fa1bbc5758e3404915d169d; the rebuild rotates the chunk graph
  wholesale (renames, normal), dist manifest aggregate
  05f65dc8638c34362df4ead3779bb3cc (build x2, manifests byte-identical).

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-29)

* phlix-ui-shell-043 (Low): `useThemeSyncStore`'s debounced-save success arm
  cleared the `putFailed` disclosure hint unconditionally while advancing
  `serverTheme` only under the `value === lastArmed` predicate — an older
  in-flight save that succeeded AFTER a newer save had failed silenced the
  durable-failure hint for a value the server never accepted. The success arm
  now applies the same gate as the catch arm: both bookkeeping legs (guard
  advance and hint clear) belong to the most recently armed target only.
  `endSession()`'s explicit clear is untouched (intentional per the finding),
  and the gate is not a deadlock: the pin proves the next successful save for
  the current target still clears the hint. Law-3 docblock refined to state
  the predicate. Red-first at the parent (one new test, the stale-success
  assertion genuinely reddens on pre-fix code); mutation-revert of the guard
  to clear-any-success convicts exactly that one test, zero collateral.
  Dist: the store is shared by the settings/sessions chunks, so the rebuild
  rotates the bundle graph — `phlix-ui.js`, `phlix-ui.umd.cjs`, the
  `DeviceSessionsPage`/`SettingsPage` chunk renames and the store `.d.ts`
  (docblock comment) move; `player.js` HELD (last moved at shell-28).

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-28)

* phlix-ui-shell-047 (Low): wire-supplied strings indexing plain Records now
  pass an own-property probe before the value is trusted. Two sites: (a)
  `src/api/claimServer.ts` gated the `KIND_BY_SERVER_CODE[serverCode]` lookup
  on `Object.prototype.hasOwnProperty` — a hub code of `constructor` previously
  resolved through the prototype chain to a truthy function, skipped the
  `?? 'invalid'` fallback and poisoned `kind` (the legacy-copy lookup then
  yielded `undefined`); (b) `src/i18n/errors.ts` `resolveErrorLocale` swapped
  the `locale in ERROR_MESSAGES` probe (which matches prototype members:
  `'constructor' in obj === true`) for a `hasOwnProperty.call` probe, so an
  untrusted locale tag can no longer make `errorCodeMessage` return a function
  from `GENERIC_ERROR_MESSAGE[...]` where a string is promised (the same fix
  protects every `resolveErrorLocale` caller, including `errorCodeTitle`).
  Coordinate drift, disclosed: the plan cited `src/api/errors.ts:1836` — the
  true probe site is `src/i18n/errors.ts:1835-1836`. Mini-census of
  `src/api/errors.ts` (65 lines, in the step's lock): clean — its only lookups
  are `instanceof`-based (`errMessage`) and `navigator.onLine` (`isOffline`);
  no wire-keyed Record, nothing cured there. No catalog re-shaping:
  `ERROR_MESSAGES` stays the shared exported literal (no `Object.create(null)`
  rebuild), zero i18n keys minted, locale pins untouched. Behavior pins added
  red-first at the parent: `claimServer.test.ts` (code=`constructor` →
  kind `invalid`, server text stands in, code still rides along) and
  `i18n/errors.test.ts` (prototype-key locale tags `constructor`/`toString`/
  `hasOwnProperty`/`valueOf`/`__proto__` degrade to `en`, generic stays a
  string, title leg behavior-locked); each mutation-reverted in isolation to
  exactly one red. Dist: because both modules are shared, the rebuild rotates
  the bundle graph wholesale — `phlix-ui.js` md5
  695794c80b1542b10ec9834c69a5426c, `phlix-ui.umd.cjs`
  9b508063f1ff5586c2025d651c0e426b, and LOUD DISCLOSURE: the i18n leg moved
  `player.js` (it bundles the error catalog) — new md5
  3f09192250fb2ed258708bd70d8a6e9a replaces the long-held
  cf4b26f920121e8c03ccb0fc1f91ac44, plus their maps and 364 renamed page
  chunks (del+add pairs); build ×2 manifest diff empty; dist aggregate md5
  385ebcff60ad2bcbc94aab0ffd7e9eff supersedes 2eba257cb1d6313e75e2447204ca2437.
  Suites: `claimServer.test.ts` + `api/errors.test.ts` 30/30, `i18n` errors
  64/64, vue-tsc and eslint green.

## Unreleased — phlix-ui 2026-11-28 (S-ui-shell-38)

* phlix-ui-shell-054 (Low): deleted the dead `safeClone` util
  (`src/utils/safeClone.ts`) and its self-test (`src/utils/safeClone.test.ts`).
  Zero importers proved: a repo-wide grep across `src/` (`.ts`/`.vue`) matched
  only the deleted pair itself, no barrel (`src/index.ts`) or `package.json`
  exports surface references it, and `dist/phlix-ui.js` carries zero
  `safeClone` traces. The rebuild consequently retires the orphaned generated
  declaration `dist/utils/safeClone.d.ts`; the other 891 dist files are
  byte-identical (build ×2 manifest diff empty, `player.js` md5
  cf4b26f920121e8c03ccb0fc1f91ac44 held). The `src/utils` suite conserved
  exactly: 14 files / 253 tests at the parent → 13 / 251 after deletion (only
  the util's own two self-tests leave with it); vue-tsc and eslint stay green.

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-05)

* phlix-ui-pages-035 (Low): `MusicLibraryPage.vue`'s three loaders
  (`loadArtists`, `loadAlbums`, and the detail arm of `selectAlbum`) cleared the
  pager `loading` flag unconditionally in their `finally`, so a superseded load
  settling after a newer one had started could flip the skeleton off mid-load.
  Each clear is now gated on `isCurrent(gen)` — only the generation that owns
  the current view may drop the flag, matching the guards that already protect
  the data and error writes. So the artists breadcrumb (which does not
  re-fetch) never strands a skeleton the old unconditional clear accidentally
  kept alive, `setView()` now owns the navigation-time clear: landing a new
  view lowers the flag at once, and any load still pending from the abandoned
  generation defers to it. The existing abandoned-album-fetch breadcrumb test
  passes unchanged; its now-stale "loading IS reset unconditionally" comment
  was corrected. Two new tests: the behaviour case (superseded load settles
  while a newer one is in flight — the flag stays true until the owning load
  finishes) and a guard case (breadcrumb navigation lands the grid immediately
  while the abandoned load is still pending). Mutation-checked: stripping one
  loader's gate reddens exactly the behaviour test; deleting the `setView`
  clear reddens the guard test plus the three existing pins it now carries.

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-49)

### Fixed

- Auth-page glow and the connect warning badge now derive their tint from the
  theme accent token via `color-mix(in srgb, var(--accent) N%, transparent)`
  instead of a hardcoded `rgba(245, 165, 36, A)` amber literal, so the
  projector-spill glow follows user accent overrides and plugin themes
  (phlix-ui-pages-042). Alpha preserved 1:1: 0.2/0.1 gradient stops on
  LoginPage/SignupPage/ConnectPage and the 0.12/0.4 badge background/border on
  ConnectPage map to 20%/10%/12%/40% accent mixes (premultiplied srgb mixing
  with `transparent` yields the same composite as the old rgba). Source-level
  absence pins added to the three page suites.

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-50)

* phlix-ui-pages-033 (Low): `SettingsPage.vue` carried two fabricated undefined
  casts — `const route = useRoute() as ReturnType<typeof useRoute> | undefined;`
  and the sibling `const router = useRouter() as ReturnType<typeof useRouter> |
  undefined;`. vue-router 5 declares both composables non-nullable (their bodies
  are a bare `inject()` behind a library-side assertion), so the widened cast
  form is not expressible from the public types. Both bindings are now the plain
  `useRoute()` / `useRouter()` calls; TS casts erase at compile time, so the
  emitted bindings were runtime-identical before and after. The `route?.`
  optional chains and the `if (!router || !route ...)` guard are load-bearing
  for router-less mounts (this very test file does exactly that) and were kept
  untouched; the comment above the bindings now tells that truth. No other
  cast sites exist in the file (grep census: the only two `as` expressions were
  these). `SettingsPage.test.ts` gains a pure-insertion `?raw` source-structure
  pin per binding (red-first at base: 2 failed | 7 passed; mutation-proven:
  re-adding the `as ReturnType<typeof useRoute>` text convicts exactly 1 red,
  zero collateral).

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-54)

* phlix-ui-pages-039 (Low): the `FederationPage.vue` header docblock recited a
  fabricated route trio — `GET /api/v1/federation/peers`,
  `POST /api/v1/federation/connect`, `POST /api/v1/federation/peers/:id/disconnect`
  — none of which appears anywhere in the file. The three real calls
  (`http.get('/api/v1/me/federation/peers')`,
  `http.post('/api/v1/me/federation/peers', { url, name, public_key })`,
  and `http.delete` on `/api/v1/me/federation/peers/` + the peer id) are now listed with
  their true methods, the `/api/v1/me/` prefix and the full add-peer payload.
  Docblock-only change; zero runtime behavior moved. `FederationPage.test.ts`
  gains a pure-insertion `?raw` source-structure pin (red-first at base, mutation-
  proven: stripping any documented route convicts exactly the pin) that keeps the
  header honest to the call bodies.

## Unreleased — phlix-ui 2026-11-28 (S-ui-pages-35)

* phlix-ui-pages-047 (Low): the `MusicArtistsPage.vue` artist-tile `<img>` carried no
  loading/decoding attributes, so a full `MUSIC_PAGE_SIZE=100` page fetched every artist
  thumbnail at once — worst on metered/TV links, and an inconsistency gap against every
  sibling grid of the same shape (AudiobooksPage, BooksPage, RequestsPage,
  WatchHistoryPage, PhotoAlbumsPage, PhotoAlbumPage all set `loading="lazy"`). The tile
  now carries the `loading="lazy" decoding="async"` pair, the same idiom as the
  WatchHistoryPage exemplar. One attribute pair on one element; pagination internals
  untouched (the routed note rates them well-built). `MusicArtistsPage.test.ts` gains a
  construct-first pin asserting both attributes on the rendered tiles (genuinely red at
  base before the fix); no locale keys touched; `dist/` rebuilt deterministically
  (`player.js` byte-held).

## Unreleased — phlix-ui 2026-11-28 (S-ui-design-41)

* phlix-ui-design-056 (Low): `CommandPalette.vue` carried a blanket `text-transform: uppercase`
  on the `.phlix-cmdk__group` label rule. The fold is locale-order-agnostic only by luck of the
  current catalog (it destroys e.g. German ß→SS word shapes once DE/CJK bundles expand), so the
  declaration is removed and the rule keeps its typographic emphasis through `font-weight` and
  `letter-spacing` alone. Two source-structure pins land in `CommandPalette.test.ts` (the
  phantom-tokens.test.ts `import.meta.glob ?raw` idiom): one asserts the uppercase fold is gone
  (genuinely red at base before the fix), one asserts the weight/tracking emphasis survives.
  No locale keys touched; `dist/` rebuilt deterministically (CommandPalette chunk-hash rotation;
  `player.js` byte-held).

## Unreleased — Menu flipped-transition rule moved to the compound selector form 2026-11-28 (S-ui-design-36)

### Fixed
- `Menu.vue` (phlix-ui-design-044, Low): the flipped open/close transform rules used an
  ancestor-plus-descendant selector shape that could never match, because Vue's
  `<Transition name="phlix-menu">` classes land on the SAME teleported element that
  carries `is-flipped`. The rules now use the compound selector form
  (`.phlix-menu.is-flipped.phlix-menu-enter-from` / `-leave-to`), in the base block and
  the `prefers-reduced-motion` block alike. A CSS-contract pin in `Menu.test.ts` asserts
  the compound forms are present and the old shape is gone (source-structure read, the
  Combobox.test.ts house idiom). No behavior text changes for unflipped menus; `dist/`
  rebuilt (chunk-hash rotation; `player.js` byte-held).

## Unreleased — The ui primitive barrel now exports Input and Card 2026-11-28 (S-ui-design-25)

### Added

* phlix-ui-design-031 (Medium): `src/components/ui/index.ts` was the primitive barrel with a gap — `Input.vue` and `Card.vue` lived in the directory but were never exported from it, so consumers reached for the two components by direct file path while their barrel-native siblings did not. The barrel gains `export { default as Input }` and `export { default as Card }`, appended at the end in the file's established accretion style (one default-export line per component, newest at the bottom, per the HelpText/HelpPopover precedent); neither component carries named types, so no `export type` legs are due. The surface is convicted both ways: a namespace-import probe against the barrel is green with the lines present and red with the Input line removed, and the restored barrel is byte-identical to the committed one. Scope is the barrel only — pages keep their direct imports (routing them onto the barrel is explicitly out-of-group); no behavior changes anywhere else. The re-exported package surface (`src/index.ts` `export * from './components/ui'`) moves the built bundle companions in the same commit.

## Unreleased — Refused SyncPlay commands yield to server authority; the overlay stops lying 2026-11-28 (S-ui-player-11)

### Fixed

* phlix-ui-player-042 (Low): `sendCommand`'s optimistic commit fires on DELIVERY, and the server's `syncplay_error` refusal — `NOT_HOST` being the named class — only reached the toast slot, so a non-host who pressed play kept a synced face on a state the group's authority had just denied until some later drift tick happened to correct it. The api module gains a SECOND injectable voice beside `setSyncPlayWireErrorListener`: `setSyncPlayWireRefuseListener`, kept deliberately separate because the toast slot belongs to whichever component owns a user surface (last-writer-wins is correct there) while the yield slot belongs to the store. The store claims it for a room's lifetime at `adoptJoinedGroup` (remembering the apiBase it joined through — the WS legs carry none) and drops it in `leaveRoom`; on any refusal code it re-applies the server's group state through the EXISTING sync-return machinery (`refreshState` → session replace → `reanchorDriftCapture`). The clock laws hold untouched: this is a REST re-read, its stale `serverTime` is NOT an observation, and `serverClockOffsetMs` is not fed. Pinned versus reported: five behavioral pins in the actions suite (NOT_HOST pull-back to the authoritative `playing`, ANY-code generalization, no-session orphan guard, leaveRoom drops the ownership, and the both-voices law that the M-UI-12 toast voice keeps speaking) — three ran red-first against the pre-fix store (pull-back, ANY-code, both-voices), and the no-session and leaveRoom guards are construct-green, disclosed: both legs were already true pre-fix, and mutations M2/M3 convict them; mutations M1 (refusal call stripped), M2 (registration dropped) and M3 (apiBase never remembered) each reddened exactly the three red-first pins and nothing else.
* phlix-ui-player-050 (Low): `SyncPlayOverlay.vue` polish, three legs. First, honesty: the status switch's DEFAULT arm answered any unrecognized `syncStatus` with the green "Synced" label and check icon; synced may now only be claimed when the store affirms it, and unknown fails conservative onto "Out of sync" (the explicit `outOfSync` case folds into the default — known states render byte-identically). Second, localization: the member-list overflow chip was hardcoded English `+{n} more`; it now renders `t('syncplay.moreMembers', { count })` with the key minted across all seven catalogs (ENCATALOG + de/es/fr/it/ja/pt_BR) at identical relative position, real target-language copy, `{count}` interpolation riding the established seam (the phrase is number-invariant, so no hand-rolled plural). Third, motion: both spin seats in the Overlay and the two in `SyncPlayControls.vue` (buffer-wait icon, re-syncing chip icon) now honor `prefers-reduced-motion: reduce` with `animation: none` — a per-component belt behind the global `html[data-reduced-motion]` kill-switch, the `TranscodePreparing.vue` idiom. Pinned versus reported: `SyncPlayOverlay.test.ts` is NEW (create-lawful, disclosed — the Overlay was the banner-less untested twin S-ui-player-10 reported); the unknown-status, Spanish-chip and both reduced-motion pins ran red-first, the synced/re-syncing/EN-chip/exactly-5 controls are construct-green compose-not-regress guards (the EN string is unchanged by the cure — its localization is convicted by the Spanish arm and mutation M5; mutation M4, default-arm resurrected, reddened the unknown pin AND the outOfSync leg of the control, proving the control non-vacuous); the reduced-motion pins are static-file scans, jsdom cannot evaluate media queries, per the `src/tokens/reduced-motion.test.ts` precedent. The Overlay's `SyncPlay:` fallback room-name (the same finding family) is REPORTED-not-fixed here: the step's legs do not enumerate it. Catalog prose trio rotated 830→831-key (README.md, `src/i18n/errors.ts`, `src/i18n/errors.test.ts`) in the same commit; consumer locale pins rotate at the next ui tag ritual (§7 feed in the lane report).

## Unreleased — Reconnect-exhausted banner and an honest wait-banner clear 2026-11-28 (S-ui-player-10)

### Fixed

* Two watch-party UI lies retired (findings phlix-ui-player-011 Medium, phlix-ui-player-041 Low). First, the store has mirrored the api module's parked-ladder transition on `reconnectExhausted` since CU-077 and handed out `retryRealtimeConnection()` as the manual re-dial seam — but NO component consumed either, so a member whose watch-party connection died permanently saw stale chrome with no way back from the player. `SyncPlayControls.vue` and `SyncPlayOverlay.vue` now render a terminal `role="alert"` banner (error colors, alert icon, NO spinner) with a Retry wired straight to the store action; the transient buffer-wait banner keeps its `role="status"` + spinner + warning language, so "working on it" and "dead until you act" are visually and aurally distinct. The store gained nothing (the flag and the action already existed); the Retry is an honest no-op when nothing is parked, and the banner's lifetime rides the module's transition fire, never a local guess. Second, the Controls watcher cleared its `waitingForMembers` latch ONLY on `synced`, so a group that slipped into drift while the client was waiting kept the "Waiting for members…" banner up indefinitely; the law is now EVERY non-waiting status clears the latch, outOfSync included. Pinned versus reported: three new behavioral pins (terminal banner renders with Retry reaching the action, transient/terminal distinctness, unmocked no-parked no-op) plus one INVERTED pin — the existing test that asserted the old survive-outOfSync law was renamed and re-asserted for the new law in-file citing the finding (zero test deletions; the flipped pin ran red-first against the old watcher). The Overlay half ships untested by component because creating `SyncPlayOverlay.test.ts` was out of this lane's locks — its banner rides the same store flag and handler idiom. One message key minted (`syncplay.reconnectExhausted`, all seven catalogs, real translations); the Retry label REUSES `common.retry` (zero-mint there). Catalog prose trio rotated 829→830-key (README.md, `src/i18n/errors.ts`, `src/i18n/errors.test.ts`) in the same commit; consumer locale pins rotate once at the next ui tag ritual (§7 feed in the lane report). Mutations M1 (banner gated on the wrong state), M2 (Retry unwired), M3 (old synced-only watcher re-introduced) each reddened exactly their intended legs.

## Unreleased — Dual bundle guard pins the player entry duplication story as CI law 2026-11-28 (S-ui-player-34)

### Added

* The acknowledged double shipping of the shared stores (finding phlix-ui-player-053) becomes machine-checkable. `dist/player.js` inlines its own `phlix-player`, `phlix-prefs` and `phlix-syncplay` store definitions while the main entry graph ships a separate hashed chunk per store, so an app importing both `@phlix/ui` and `@phlix/ui/player` gets two module identities for one store id (the `'@phlix/ui'` external in `vite.player.config.ts` is aspirational, never matched). Nothing is retired here — consolidation stays an owner call gated on an estate consumer census. Five new assertions in the existing `src/test/dist-build-gate.test.ts` (the bundle-freshness file the step's CI gate command already runs) pin the CURRENT semantics as law: the player bundle keeps its inlined store literals; the main entry keeps its own per-store chunks (reference, existence, definition-inside); neither player format may ever reference `@phlix/ui` while the story stands; no repo-side `src/` module may import both published entries; and the duplication plus its retirement path stay acknowledged in the `src/player.ts` header and the config caveat. A silent change on any leg (a newly matched seam, a stripped copy, a both-entries importer, deleted docs) now reddens the suite and forces a conscious re-baseline in the same change. Evidence: the docblock leg ran genuine red-first before the header note existed, and the four structural legs were mutation convicted (injected `@phlix/ui` token into `dist/player.js`, renamed inlined literal, planted both-entries consumer, stripped chunk definition, deleted external entry — each reddened exactly its target leg; per-run logs kept). Pinned versus reported: the assertions read the committed `dist/` (ui-ci builds and byte-checks before this suite, so on CI committed equals freshly built) plus a repo-side scan, while the cross-repo estate census stays reported owner-side. `src/player.ts` gained only a comment; the JS bundles are byte-identical and only `dist/player.d.ts` re-emitted the extended header verbatim. No message key was minted. Fix-round-1 (r1) correction, within this section only: one listed aspect was vacuous by construction — the matched main-graph chunk name can never equal `player.js`, the reference assertion is the real catcher — so that sub-assertion was deleted from inside the separate-copy leg, whose three surviving reference/existence/definition-inside checks stand; and the side-note claiming `dist/player.js` imports no relative chunks at all was false to the artifact (zero *static* imports, one lazy stateless `./hls-<hash>.js` *dynamic* chunk), now reworded to state the inlined-store-definitions story with that dynamic chunk as a known non-store exception. All five guard legs and the docs pins are unchanged: the suite runs 14 tests green before and after the fix (`Tests 14 passed (14)` — no test was deleted; the file's assertion call-site census moved 34→33 whole-file, 13→12 within the guard block).

## Unreleased — UpNext, ResumePrompt and MiniPlayer trade the live glass blur for a static gradient scrim 2026-11-28 (S-ui-player-27)

### Fixed

* Three always-mounted glass chips stop asking the compositor for a per-frame backdrop readback (finding phlix-ui-player-035). `UpNext.vue`, `ResumePrompt.vue` and `MiniPlayer.vue` each carried a `backdrop-filter: blur(16px)`: the region behind the card is snapshotted and re-blurred on EVERY frame the playing video (or, for the dock, the animating page and its own video) repaints, for the whole life of the card — exactly the cost this repo already measured and refuses on the low-power TV hosts these components ship to. The house rule is explicit at both anchors: `Player.vue` sets hidden chrome to `backdrop-filter: none` because even an invisible frost cost presented fps on Firefox, and `ambient.ts`'s GLOW_BOX (its :140-156 rationale) replaced a live blur with a pre-computed static proxy for the same reason. The frost's job — separating the card from moving content behind it — now rides the repo's static gradient-scrim idiom: each chip rule paints `linear-gradient(to bottom, rgba(20, 20, 20, 0.45), rgba(20, 20, 20, 0.78))` over the theme's `--surface-glass-strong` token, which stays the base layer so theme overrides still apply, and no backdrop filter remains in any of the three stylesheets. jsdom has no compositor, so each suite gains a source-reading guard pair in the `MediaBackdropRow.test.ts` style (comment-stripped stylesheet): a no-`backdrop-filter` pin whose message names the per-frame readback, and a chip-rule pin asserting the gradient scrim and the glass token are present. The existing 54 pins (MiniPlayer hot with S02/S05/S09-era coverage) ran green before and after with zero deletions and zero inversions — no prior pin asserted the blur; the six new pins ran red-first, and the mutation battery (blur restored ×3, scrim removed ×3, glass token clobbered) reddened exactly the intended legs. Zero user-facing strings change; no message key was minted.

## Unreleased — Ambient canvas conservative default: atmosphere OFF on TV and reduced-motion hosts, glow blitted to a canvas overlay 2026-11-28 (S-ui-player-25)

### Fixed

* Two ambient-canvas costs retired (finding phlix-ui-player-032). First, the atmosphere preference now defaults CONSERVATIVELY: `defaultAtmosphere()` resolves OFF when the host reports `prefers-reduced-motion: reduce` OR declares itself a TV surface via the app-config `defaultTv` signal (`window.__PHLIX__`), and ON everywhere else. The environment reading only seeds the ABSENT key — an explicit stored choice (both ON and OFF) always wins and persists, a blob without the key hydrates the environment default, `reset()` re-reads the environment instead of pinning the literal ON, and the `DEFAULT_PREFERENCES.atmosphere: true` constant is untouched so no stored-value path is rewritten. Zero user-facing strings change; no message key was minted. Second, the legacy ambient renderer's per-tick base64 encoder is gone: the 4 Hz sample loop no longer routes 32×18 pixels through `toDataURL` into a CSS `background-image` (a whole PNG encode every tick). The glow is painted once into the offscreen pre-blurred box and BLIT directly via `drawImage` onto a dedicated overlay canvas the component owns (`blitGlowOverlay`, 112×72, the glow box plus its blur pad); the layer math and `paintAmbientGlow` are byte-unchanged. The live CSS-gradient reading survives only as the degraded fallback when no canvas context is available, the `is-bitmap` class now marks the painted-overlay mode (mutually exclusive with the gradient `background`), and the sampler's mount-free `getContext` short-circuit laws hold unchanged. The two legacy encoder pins in the AmbientCanvas suite were LAWFULLY REWRITTEN naming the finding in-file (they encoded the replaced behavior); the four store guard-pins (normal-host ON, stored-ON wins x2, stored-OFF persists) are green against both old and new behavior and stand convicted by the mutation battery instead of a red run. Ten new behavioral pins (four store, four overlay-blit, two `blitGlowOverlay`) ran red-first; seven mutations (TV-signal drop, reset literal, spread-order clobber, always-OFF, blit removed, is-bitmap untracked, encoder resurrected) each reddened exactly their intended legs.
* phlix-ui-player-032 (r1 M-1): the TV-host half of the conservative default was INERT on argument-only shells — `createPhlixApp` consumed `defaultTv` through its config argument while the store's signal reads `window.__PHLIX__`, which no production path wrote. `createPhlixApp` now mirrors its merged config onto `window.__PHLIX__` with a MEMBER-PRESERVING spread before any store or theme use, so a shell passing `defaultTv: true` (the Tizen widget does) gets the OFF default for real, host-injected fields and the later socketHint seed survive the mirror, and the store's TV-signal docblock now describes the mirror instead of a signal it never published. Four boot-channel pins (`createPhlixApp.test.ts`: argument reaches the global, host members preserved, socketHint after boot still reads back, first-visit TV boot hydrates `atmosphere: false` into storage) with mutations for mirror-removed, clobbering-shape and ordering-breach each convicting their leg.

## Unreleased — The drift clock keeps server time 2026-11-28 (S-ui-player-15)

### Fixed

* The SyncPlay drift clock no longer trusts the local wall clock alone (finding phlix-ui-player-016). `server_time` rode the WS sync-return frames and was dropped at the bridge; it is now forwarded as `serverTimeMs` (the library's ms-normalized reading) on the message frame the store observes — sync-return leg only, since command frames may carry the library's local fallback instead of an observation. The store derives a SESSION-scoped server↔local clock offset: a session's first sample is adopted raw, later candidates within 500 ms (`SERVER_CLOCK_JITTER_THRESHOLD_MS`) are admitted SMOOTHED by a quarter of the delta (`SERVER_CLOCK_SMOOTH_ALPHA`) — never a one-sample jump — and anything beyond that is a clock discontinuity (NTP step, suspend/resume) followed immediately. Every drift anchor stamp (`reanchorDriftCapture` at join, sync-return re-anchor, own-send commit and REST refresh) and the `driftAmount` extrapolation run in that corrected server frame, so a stepped local clock stops translating into multi-minute fake drift and the punitive backward-seek the Player watcher answers it with. The offset is session state — a join re-baselines it and a leave clears it — and a pre-first-sample null is exactly the legacy raw clock. No RTT is invented: a candidate carries the one-way report latency, which is what the smoothing law absorbs; the honest gap between a clock jump and the first ANSWERED report stays at most one report interval, the correction cadence the finding itself prescribes. The `playback_sync` bridge pins in the WS suite rotate to carry the new key; the drift-anchor suite gains eight law tests (raw first sample, alpha smoothing, step adoption, no-sample control, pinned constants, sleep-resume E2E through the real client, session scoping, wire-truth normalization) and the store suite two offset-corrected extrapolation tests; the cadence suite pins the last stamp site with teeth — a committed own-send re-anchors the capture in the server frame, collapsing the open window at once. The clock offset surfaces read-only as `serverClockOffsetMs`. Zero user-facing strings change.

## Unreleased — Error rails speak the member's language and a failed room listing admits it 2026-11-28 (S-ui-player-14)

### Fixed

* Raw server and network debug text no longer reaches member-facing copy (findings phlix-ui-player-015, phlix-ui-player-029, phlix-ui-player-036). Every player/SyncPlay failure rail is INVERTED: a registered wire code still localizes through the contracts catalog, but anything the catalog does not name now shows the caller's localized fallback while the raw `Error` message is echoed to the developer console instead of the DOM. This covers the SyncPlay store's five failure rails (create, join, leave, and the two refresh paths, the last pair newly minted as `syncplay.errorRefreshState` and `syncplay.errorRefreshMembers`), the modal's submit fallback (replacing the hardcoded English "Operation failed"), and `mediaLoadErrorMessage`'s generic card (whose English 'Failed to load media' literal is replaced by the catalog's localized generic label). The legacy `AccessScheduled`/`StreamLimitExceeded` pseudo-code arms of `playbackBlockingMessage` now resolve their copy through the catalog codes they stand for (`access.scheduled`, `stream.limit_exceeded`) in the configured locale instead of embedded English sentences. And a SyncPlay room listing that fails no longer disguises itself as an empty list: `SyncPlayModal` shows a localized error row with a Retry action (reusing `common.retry` plus the new `syncplay.errorLoadRooms`) that re-issues the request. Three catalog keys are minted across all seven locale bundles and the prose trio rotates 826 to 829 in the same commit; the S-ui-player-05 liveness pins, the S-ui-player-19 rollback leg and the S-ui-player-33 error-decoding exports all stand unchanged.

## Unreleased — Transcode poll survives transient HTTP blips, the failure notice gains Retry, and the transcode path resumes where it stopped 2026-11-28 (S-ui-player-13)

### Fixed

* A single failed status request no longer kills a live transcode job (finding phlix-ui-player-013). The poll loop in `useHlsTranscode.ts` wrapped every await in one try, so any network blip dropped the state machine straight into `error`, and `TranscodeNotice.vue` offered only Go back. Each status request now carries its own retry with exponential backoff (`pollRetryBackoffMs`, doubling per blip, injectable alongside `maxConsecutivePollFailures` default 3); a good answer clears the streak and only N consecutive failures go terminal; a server verdict (failed or cancelled status) still ends the run immediately, while a malformed answer — never a transport blip — is parsed OUTSIDE the retry, where the tolerant parser degrades it to `running` exactly as before and polling continues. The notice now leads with a Retry button (catalog key `common.retry`, zero new keys) that restarts the whole transcode flow; `Player.vue` wires it to a fresh start carrying the current position when the element already played, else the resolved resume. Transcode-path playback also resumes instead of silently restarting (finding phlix-ui-player-014): the cold-start and media-change call sites now thread the store-resolved `resumeSeconds` into `beginTranscode`, so the position rides `tc.start`'s 4th argument into the attach `startPosition` seam the direct path already uses.

## Unreleased — SyncPlay survives the Player unmount: the dock feeds and obeys the room, and local transport broadcasts echo-suppressed 2026-11-28 (S-ui-player-05)

### Fixed

* Room membership no longer zombifies when the full Player unmounts behind the dock, and Player-side transport is no longer silent to the group (findings phlix-ui-player-007 and phlix-ui-player-008). Connection and the five second position report always lived in the store, but the position feed and the command application lived inside `Player.vue`: with the dock up, the timer kept broadcasting whatever position the Player had when it unmounted, and inbound play, pause and seek frames never reached the visible element. `MiniPlayer.vue` is now a live SyncPlay surface: its `timeupdate` handler feeds `updateLocalPosition` while a session is active, and a session watcher (the `Player.vue` one, gated on dock visibility so exactly one surface owns the media at a time) applies group state to the element and drift corrects onto the committed anchor. Locally, `Player.vue` routes play, pause and seek (element events, scrubber, shortcut and remote skips, the command bus and the internal seek) through a new store action `notifyTransportCommand`. The broadcast is echo-suppressed at its root: `sendCommand` now commits the sender's own intent into the session the moment the frame reaches the wire (seconds, never the ms wire scale; a failed delivery commits nothing), the inbound arms and the sender share one pure applier extracted from `onRemoteStateUpdate` (S290 re-anchor semantics byte preserved), and a pure `shouldBroadcastSyncPlayCommand` guard silences any transport event whose state the group already has, so the server's verbatim echo and the element events reacting to it can never re-broadcast. An unconsumed hub `pendingPlayMedia` command no longer sits in the store forever across an unmount: the Player watcher runs immediately on mount, so a command staged while only the dock was up is applied as soon as the Player returns. A dock cannot resolve media by itself (no resolver is wired there), so the dock arm honestly leaves the slot for the Player; no message keys were minted.

## Unreleased — PlayerPage error, loading and blocking copy rides the catalog; the transcode progressbar gains an accessible name 2026-11-28 (S-ui-player-20)

### Fixed

* The player page's last hardcoded chrome strings now resolve through the message catalog (findings phlix-ui-player-025/054). `PlayerPage`'s load-failure description (the degenerate 200-without-item guard) REUSES `player.transcodeBodyUntitled` instead of the dev-speak literal; the loading skeleton's `aria-label` becomes `t('common.loading')` (the Spinner precedent, ending the one-off "Loading player"); the error card's title becomes `player.transcodeHeading` and its actions `common.retry` + `player.goBack` (ending the "Back" drift from the catalog's "Go back"); and the hard-block modal adopts `player.transcodeHeading` as its title — fixing its drift from the error-card wording — with its footer action relabeled `player.goBack`, which is exactly what pressing it does. No keys were minted (all six surfaces already existed in the 826-leaf catalog; the prose trio is untouched). Separately, `TranscodePreparing`'s `role="progressbar"` bar was announcing only a number: it now carries `aria-label="t('player.transcodePreparingHeading')"`, the same string its heading renders, so assistive tech names the indeterminate preparation bar. Eight catalog-conviction pins (substitute-bundle arms) and three converted legacy assertions lock the seam; the p29 auth-recovery, p28 syncplay and marker/caption law pins stand unchanged.

## Unreleased — Failed room creation no longer orphans the created group; leaving a room clears stale local playback residue 2026-11-28 (S-ui-player-19)

### Fixed

* Two room-lifecycle hygiene defects are closed (findings phlix-ui-player-023/037). `createAndJoinRoom` used to abandon the freshly created group when the JOIN leg failed — the user saw an error while an orphan room with only them in it stayed alive server-side. The catch now issues a best-effort `POST /groups/{id}/leave` for the just-created id, strictly after the user-facing error is recorded and with the rollback's own failure swallowed: the original error still surfaces, nothing throws from the catch, and a retry starts from a clean server-side slate (a failed create itself has no room id, so no rollback is issued there). And `leaveRoom`'s teardown no longer leaves residue behind: `localPlaybackPosition` is reset and an unconsumed hub `pendingPlayMedia` command is dropped in the `finally`, so rejoining a room cannot flash the old playhead or autoplay a command the user never meant to replay in the new room. No message keys were minted; the one affected negative-control pin is flipped with its finding id disclosed in place.

## Unreleased — Signed-stream auth recovery: one re-resolve on fatal media errors; resume reporter drops dead sessions and earns its throttle window 2026-11-28 (S-ui-player-29)

### Fixed

* A stale signed stream URL is no longer a dead end, and a revoked resume session can no longer black out the checkpoint window (findings phlix-ui-player-044/045). `PlayerPage` now watches the stage for fatal-class media errors (`isStreamAuthRecoverableMediaError`: codes 3/4, or code 2 before the first frame — the same escalation gate `Player.vue` uses; a server 401/403 on an expired signed URL surfaces as one of these): the page intercepts the error in capture phase, re-resolves the item's stream URL exactly once via a fresh `GET /api/v1/media/{id}`, and reactively swaps `streamUrl` so the `<video>` reloads with the new mint — no loading overlay, no state beyond the URL moves. The recovery is strictly one-shot per load: once the attempt is spent (or the re-resolve itself failed), later errors fall through untouched to the legacy transcode fallback, and on re-resolve failure the error is replayed at the live video node so the fallback path fires without waiting for the next real error. In the resume reporter, a cached session id is now invalidated on a 401/404 response (the session is dead; POSTing into it forever was the old behaviour) so the next tick re-mints a fresh one — transient failures (5xx, network) keep the id, and the logout drop is unchanged. And `lastReport` is stamped only once a checkpoint actually lands, so a session-mint failure or a rejected progress POST no longer eats the 15-second resume window for nothing: the retry is not throttled, while a successful report still consumes the window exactly as before. The recovery is silent-mechanical; no new message keys were minted.

## Unreleased — SyncPlay wire honesty: real cached group state in seek/sync frames, a tracked reconnect rung, logged parse failures 2026-11-28 (S-ui-player-28)

### Fixed

* The SyncPlay frame builders stop inventing wire state (findings phlix-ui-player-038/039/040). `sendSyncPlayCommand` no longer fabricates: a `seek` now sends the cached group's `playback_position` as `from_position` (was hardcoded `0`; when no group is cached or the origin is unnameable it returns `false` — honest no-frame, per the M-UI-12 delivery law) and a `sync` derives `is_playing` from `rate > 0` when the caller supplies a rate, or from the cached group's `playback_state` when it does not — the forced `true` is gone. The reconnect `setTimeout` is now a single tracked handle: a close while a rung is pending never stacks a second rung or skips a step, the handle is cleared by an explicit join (`openSyncPlayConnection`) and by `closeSyncPlayConnection`, the rung captures its room id at SCHEDULE time and dials only that room (a stale rung can never re-dial a room the user switched away from), and the give-up/park path clears any in-flight rung. Malformed inbound WebSocket JSON is no longer dropped silently: the first failure of a connection session emits one `syncPlayLogger.warn` (no spam), every failure increments an exported `getSyncPlayParseErrorCount()` counter, the parse window resets on each new connection, and the connection survives — valid frames after garbage still flow.

## Unreleased — SleepTimer becomes a keyboard-operable localized listbox and SkipControls buttons take full-sentence catalog labels 2026-11-28 (S-ui-player-21)

### Fixed

* The sleep-timer listbox is now operable without a mouse, its options are localized, and the skip-marker buttons stop concatenating English into their names (findings phlix-ui-player-026/027). `SleepTimer`'s `role="listbox"` was a bare `<li @click>` list with no focusable options: opening (trigger ArrowDown/ArrowUp, or the Player's exposed `toggleOpen()`) now moves a roving focus — single tab stop, ArrowUp/Down walk with wrap, Home/End jump to edges, Enter/Space select and close and restore focus to the trigger, Escape closes and restores focus with `stopPropagation` so the Player's global handler does not double-react, Tab closes without stealing focus, and a capture-phase `pointerdown` outside the root dismisses (the UserMenu/CaptionsMenu idiom). Option labels resolve through the catalog — the Off entry REUSES the existing `player.off` key and the minute entries `media.runtimeMinutes` (no shadow re-mint), so German viewers see "Aus"/"5 Min."; the active trigger's accessible name becomes the new `player.sleepTimerRemaining` template ("Sleep timer: {time} remaining") instead of an English interpolation — minted across the English catalog and all six locales (the prose trio rotates 825 to 826 in the same commit), while the countdown, cancel-on-`toggleOpen`, and `onExpire` contracts stand unchanged. `SkipControls` renders the full-sentence catalog labels per type — `player.skipIntro` ("Skip intro"), `player.skipOutro` ("Skip end credits", ending the drift from the bare "End credits"), `player.skipLabelSkipCredits` ("Skip credits") — and drops its `aria-label="Skip …"` concatenation entirely (the accessible name is the button text, as in `SkipButton`), which also kills the "Skip Skip credits" doubling on the never-reachable `ad` label arm; the dead arm is gone, an `isSkipType` guard replaces the unsafe `as SkipType` cast so `ad`/unknown wire types render nothing honestly, and the `SkipMarker` union keeps `'ad'` because the markers endpoint can still report it.

## Unreleased — Distinct subtitle-track identity: occurrence-deduped per-track uids make duplicate same-language tracks reachable 2026-11-28 (S-ui-player-16)

### Fixed

* A second same-language subtitle track is now selectable and visible (finding phlix-ui-player-017). Track keys were language-equality (`t.language || t.label || track-N`), so two `eng` tracks collapsed onto one key: `resolveTextTrack` and `applyTrackModes` always hit the first, the menu's `v-for :key` collided, and the duplicate vanished from the track list. `listSubtitleTracks`/`listAudioTracks` now stamp a stable per-track uid — base `language → id → label → positional` deduped by occurrence within the enumerated list, the first occurrence keeping the BARE base so keys persisted under the old scheme still resolve, later ones gaining `#2`, `#3` — carried on the new optional `uid` field (with the raw reported language on `trackLanguage`) and derived identically at resolution time via the exported `trackUid` so a stored uid round-trips. `resolveTextTrack`, `hasActiveCaptions` and `applyTrackModes` match on the uid key instead of language equality, and `CaptionsMenu` binds radio keys, checked state, keyboard navigation and selection through `trackUid`. Disambiguated duplicates render through the existing `player.trackNumbered`/`player.audioTrackNumbered` catalog keys, so both `eng` tracks appear (say "English" and "Track 2") with no new message keys.

## Unreleased — Caption and audio option labels localize at render: catalog-keyed option consts, locale-driven language names, numbered track fallbacks 2026-11-28 (S-ui-player-07)

### Fixed

* Caption-style option labels are catalog keys, not baked-in English (finding phlix-ui-player-018). `CAPTION_SIZE/COLOR/BACKGROUND/EDGE_OPTIONS` in `captions.ts` become `CaptionOption` rows carrying a `key` naming the message-catalog entry; the English `label` is derived from `DEFAULT_MESSAGES.player` itself, so the consts contain zero raw literals and out-of-catalog consumers (AppearanceSettings, the public `player.ts` re-exports) keep rendering sane defaults. `CaptionsMenu` resolves every option list through `localizeCaptionOptions(consts, t)` at RENDER time via computeds, so a mounted menu shows the active locale immediately; the background "Off" entry REUSES the existing `player.off` key (no shadow re-mint).
* Language names follow the message locale. `languageLabel` was module-private and pinned to `Intl.DisplayNames(['en'])`; it is now exported, accepts the active message locale (`Intl.DisplayNames([locale, 'en'])`, underscore tags normalized to BCP-47, guarded fall-through to English then to the raw code), and honors `phlixConfig.locale` through `config?.locale` exactly like the error-catalog seam. `SubtitleSearch` deleted its hardcoded-`['en']` local copy and imports the shared one; its chips, badges, aria-labels and add-toast all render in the mounted locale.
* Track fallbacks resolve through the catalog. `listSubtitleTracks`/`listAudioTracks` and `parsePlaybackAudioTracks` now stamp a `labelKind` provenance ('title' / 'language' / 'generated') on their entries; `CaptionsMenu` renders each radio through `trackDisplayLabel(track, t, locale)`, so the old `Track ${i+1}` / `Audio ${i+1}` English literals become `player.trackNumbered` ('Track {number}') / `player.audioTrackNumbered` ('Audio {number}') in the viewer's language, language-derived names re-resolve at display time, and author-provided titles pass through verbatim (the stored English `label` remains as the data fallback for consumers outside the menu). Sixteen keys minted across the English catalog and all six locales; the prose catalog-size claims (README and the i18n errors ledger, 809 — rotation owed to the next owner of those files). `Player.vue`'s hls.js audio-track list still synthesizes its own `Audio N` before this menu derives labels — residual, disclosed here, owned by the Player cohort.
* Erratum (same commit): the prose trio (README.md, the `src/i18n/errors.ts` ledger header, the `src/i18n/errors.test.ts` docblock) rotated 809 to 825 within this very commit — the anticipated rotation is discharged here, not owed elsewhere.

## Unreleased — hls instance hygiene: per-session bandwidth slots, guarded fatal release, deferred native seeks 2026-11-28 (S-ui-player-12)

### Fixed

* Bandwidth persistence can no longer poison itself from a dead instance (finding phlix-ui-player-012). The module-level single `{_activeHls, _persistInterval}` slot becomes a set of per-attach sessions, each owning its own handle and interval; the periodic `_saveBandwidth` persists only while its session is still registered, and a shared `releaseSession` (run by both `destroy()` and the fatal-error arm) deregisters and clears exactly its own interval before the instance dies. Previously a fatal hls.js error called `hls.destroy()` directly, leaving the tick alive against a destroyed instance whose `bandwidthEstimate` reads `0` — the raw `0` then persisted and `loadPersistedBandwidth` clamped it to the 100 000 bps ABR seed, silently degrading every later session; and two live players (Player and MiniPlayer overlap) clobbered one another's slot, so destroying one killed the other's persistence or resurrected a stale handle. `persistBandwidth` additionally refuses non-finite and non-positive values outright, so the last good estimate stands. The deferral laws the overlap tests had been asserting since S-ui-player-02 (each attach owns its teardown) are now enforced by construction rather than convention.
* Resume seeks wait for metadata (finding phlix-ui-player-043). On the native-HLS path `attachHls` no longer writes `video.currentTime` synchronously after `video.src` — Safari can drop a seek issued before the media is queryable — it parks the position and applies it once in the `loadedmetadata` handler (with an immediate apply when `readyState` already carries metadata, so cached media never waits for an event that will not refire, and a one-shot latch so a late duplicate pass cannot clobber a user seek made in between). `AudiobookPlayerPage` gains the same shape: the `watch(audioRef)` restore parks `pendingResumeSec` and `applyPendingResume()` runs from `@loadedmetadata`, and switching books clears the parked position so a stale book-A offset can never seek book B.

## Unreleased — Subtitle/audio delay control: ±0.1 s steppers, offset-aware cue rendering, persisted carriers 2026-11-28 (S-ui-once-16)

### Added

* Subtitle and audio delay steppers (finding phlix-ui-once-020). `CaptionsMenu` gains two delay fields — Subtitle delay and Audio delay — each a ±0.1 s decrease/increase pair with a value readout (`+0.1s`-style, one decimal, tabular) and a reset button that idles at zero. Values flow through `usePlayerStore.setSubtitleOffset`/`setAudioOffset`, the accept-or-refuse twins of `normalizeVolume`/`normalizeRate` (a non-finite value is refused and the prior offset stands; accepted values clamp to ±10 s and quantize to tenths so repeated float steps cannot drift), and mirror onto `usePreferencesStore.subtitleOffsetSeconds`/`audioOffsetSeconds` — new persisted carriers with 0 defaults, hydrated verbatim like every other preference, included in the snapshot that drives the debounced persist, and restored by `reset()`. Because the store seeds its offsets from preferences at creation, a stepper value survives remount: the pin closes a menu, flushes the debounced write, unmounts, recreates the pinia instance from the persisted blob, and reads `+0.3s` back.
* Offset-aware caption render timing. `captions.ts` exports `captionRenderTime(mediaTime, delaySeconds)` (positive delay paints later: read back into the past; non-finite delay collapses to zero) and `readCueLinesAt(track, positionSeconds)`, the offset-aware twin of `readActiveCueLines` that sweeps the track's cue list for the half-open window `start <= position < end`. `CaptionOverlay` composes them: with a nonzero delay it listens to the video's timeupdate events and repaints the cue window at the delayed position on every clock tick and on every delay change; at zero delay the engine's activeCues path runs untouched, and a track exposing no cue list (cross-origin or legacy tracks, and every synthetic test track that does not provide one) degrades to the activeCues read with the delay inert — a documented bound, not a silent failure. The audio delay is applied to captions as a paired compensation delta (audio leading by 0.5 s and subtitles trailing by 0.5 s cancel in the paint), so the overlay consumes the sum; the store's value stands available for hosts that run a real audio pipeline, since a single muxed media element cannot delay its audio track alone without a WebAudio graph owned by the host.
* i18n: six keys (`player.subtitleDelay`, `player.audioDelay`, `player.delayDecrease`, `player.delayIncrease`, `player.delayReset`, `player.delayValue` with its `{offset}` placeholder) minted across the English catalog and all six locales; the prose catalog-size claims (README and the i18n errors ledger, 803 to 809) rotate with the mint as the locales drift tripwire mandates.

## Unreleased — MiniPlayer HLS dock: master-gated attach, single-src store ownership, queue-advance teardown 2026-11-28 (S-ui-player-02)

### Fixed

* The MiniPlayer HLS dock now attaches to real sessions (finding phlix-ui-player-002). The old watcher gate `hlsMasterUrl && !streamUrl` encoded a state production never yields — `PlayerPage.setCurrent` always carries a direct `streamUrl`, and `useHlsTranscode.start` persists `hlsMasterUrl` beside it — so on every transcoded session the gate returned early while the template's `player.hlsMasterUrl ? '' : player.streamUrl` ternary blanked the element: a dead, black dock once `visible` flipped true. The gate becomes the master itself: the watcher keys on `[visible, hlsMasterUrl]`, a visible dock with a master runs `setupHls` (hls.js owns the element from `attachMedia` onward), `onMounted` no longer skips the first attach beside a direct URL, and the raw `:src` binding keeps the direct URL until then — a rejected or degraded attach falls back to the playable direct stream instead of a black frame. The mount fixture that kept the old law green hand-fabricated the impossible state (`setCurrent(media, { streamUrl: '' })` and only then the master); it now mirrors the production shape — direct URL set, master persisted over the same-id state — preserving every non-fiction law it carries (attach URL, destroy on hide and on unmount, the setup generation guard, in-flight-at-unmount self-teardown, the rejection catch) and reddening the two new pins against the pre-fix tree.
* Queue advance no longer bleeds the previous item's stream (finding phlix-ui-player-003). `usePlayerStore.setCurrent` is now the single src owner: when the media id changes it clears `streamUrl` and `hlsMasterUrl` before the options apply — an explicit `opts.streamUrl` still wins (`next(resolver)` threads the fresh URL through unchanged) and a same-id in-place re-set (`Player.vue` props churn) preserves both URLs exactly as before. A `next()` whose resolver returns nothing can therefore no longer leave a stale master beside an empty queue item, and because the dock's watcher keys on the master as well as visibility, a master clearing while the dock stays open tears the live handle down — the old `visible`-only watcher never fired, so a previous item's segment fetcher bled into the next session. The S-ui-player-24 quantized-tick/coalesced-flush/eviction laws and the S-ui-player-33 array guards and rejection handling stand untouched.

## Unreleased — Typing-strictness sweep: attach-failure catch, full-frame handler type, array-guarded resume maps, narrowed route read, status literal unions, record-shape guard 2026-11-28 (S-ui-player-33)

### Fixed

* Six typing-strictness legs (finding phlix-ui-player-051). `MiniPlayer.setupHls` catches a rejected `attachHls` instead of letting the promise rejection escape the watcher and `onMounted` unhandled — a browser with no MSE and no native HLS now degrades to the poster exactly like the native-HLS skip path, with the stale-run (`seq`) teardown law unchanged (a rejected attach owns no handle to destroy). `src/api/syncplay.ts` retires the fictional narrowed handler payload `{ type: string; position?; roomId? }`: `SyncPlayMessageHandler` now takes the exported `SyncPlayMessageFrame` — the store's full-frame shape, `Omit<SyncPlayPlaybackCommand, 'issuedBy' | 'issuedAt'> & { roomId?: string }` — so the wire vocabulary is the literal `'play' | 'pause' | 'seek' | 'sync'` union the transport actually emits and `useSyncPlayStore.onMessage` consumes, and a typo'd kind is a compile error rather than a silent string. `usePlayerStore`'s `readResumeMap`/`readTouchedMap` guards gain `!Array.isArray`: a stored JSON array (e.g. `phlix.resume = [7,8,9]`) passed the bare `typeof parsed === 'object'` test and poisoned the resume state with integer-keyed positions, so corrupt-blob rejection is now total (arrays, scalars, and null all fall back to `{}`) while the S-ui-player-24 quantized-tick and coalesced-flush behaviours and their pins stand untouched. `SyncPlayPage` narrows `route.query.room` instead of casting `as string | undefined`: a repeated `?room=a&room=b` arrives as `['a','b']`, which the cast let reach `.trim()` and crash the mount, and the honest unknown-safe read now prefers the first string entry. `src/components/player/transcode.ts` replaces bare-string statuses with the `TranscodeStatusKind` literal union (`pending|queued|running|completed|failed|cancelled|not_found|error`, mirroring the server's `transcoding_status` enum plus its HTTP `not_found`/`error` shapes); parses fold unknown wire strings to `running` — the server's own read-side normalisation default — where previously an unrecognised status rode through verbatim, and `isFailedStatus`/`FAILED_STATUSES` now speak the union so an invalid comparison is caught by `vue-tsc` (proven: a `'comleted'` typo errors only after the change). `playerErrors.readWireString` sits behind an `isRecord` shape guard — non-null, non-array object — retiring the bare `as Record<string, unknown>` cast: an array body that CARRIES a registered `code` key (a crafted-wire anomaly the old `typeof === 'object'` test waved through) is now refused and degrades to null like every other non-matching shape.

## Unreleased — Hot-path resume persistence: integer-seconds change detection and one coalesced write per interval 2026-11-28 (S-ui-player-24)

### Fixed

- `usePlayerStore.updateProgress` no longer drives the resume pipeline on every ~4Hz transport tick. The store now mirrors `useResumeReporter`'s `Math.floor(position)` watch: a tick whose whole second is already recorded for the current media id (or a tick outside the resume band with nothing recorded) returns before touching `resumeMap`, stamping `lastTouched`, arming the persist timer, or writing `localStorage`, and the pending persist flush coalesces to ONE armed timer per `RESUME_PERSIST_THROTTLE` window that serialises both maps exactly once each per key (the old path cleared and re-armed the timer on every call, so a second of playback churned four `setItem`s of two 200-entry maps). External mutations stay visible because the map itself is the guard's memory: `clearResume`, capacity eviction, or a direct `saveResume` re-arm the next tick automatically, an out-of-band same-id seek still deletes the stale entry, and a second media id at the same whole second records independently (finding phlix-ui-player-031).

## Unreleased — Trickplay wire law honoured: timeline leg, sprite parts, cache and signal honesty, keyboard preview 2026-11-28 (S-ui-player-01)

### Fixed

- `useTrickplay` now speaks the real server wire: it parses `GET /api/v1/media/{id}/trickplay` as the `{ sprite_url, timeline_url, trickplay_bif_url? }` payload `MediaItemController::getTrickplay` actually answers (the old client-side type declared a fictional inline `timeline: [{seconds, frame}]` array that never existed on the wire, so `thumbnailAt` always returned null and the whole sprite preview pipeline was dead) and fetches the second leg from the `timeline_url` resource — the ordered JSON array of `{ time, x, y, generation }` cells written by `FfmpegRunner::writeTrickplayTimeline` with midpoint `time` labels — parsed defensively at the boundary as `unknown` (the `ApiClient` declaration in `src/api/client.ts` predates this research and stays fictional); `thumbnailAt()` returns sprite-sheet position parts `{ url, x, y }` (percent background positions across the documented 6-column server grid `TRICKPLAY_SPRITE_COLUMNS`, nearest-entry binary search with both ends clamped and no between-cell interpolation) instead of the old full CSS shorthand string that `Scrubber` re-wrapped inside `url()` to produce invalid CSS, and the fictional 10-column client grid retires to mirror the six the server bakes (finding phlix-ui-player-001). The per-media cache now honours NEGATIVE results — the old guard fell through on a cached `null`, so every hover re-hammered a known-missing resource — while aborted fetches stay uncached (cancellation is not absence, audit #11), and caller- and component-level signals merge for real via `AbortSignal.any` (the old `signal ?? opts.signal` silently dropped the component signal whenever a caller passed one, so unmount could never cancel caller-initiated fetches) with either source able to cancel the in-flight request, single sources passing through verbatim (finding phlix-ui-player-052). `Scrubber` composes the parts into valid CSS (`background-position: x% y%` over a `TRICKPLAY_SPRITE_COLUMNS * 100`% wide sheet, the legacy plain-string host path keeping its cover-scaled behaviour and the same quote-escape law), and keyboard seeks now arm the same transient preview bubble as pointer scrubbing — re-arming per key, auto-hiding after 1600ms, cleared by pointer takeover and unmount — so arrow/Home/End navigation is no longer blind (finding phlix-ui-player-056).


## Unreleased — Audiobook player state fixes: single-stage progress debounce + route-param reload 2026-11-28 (S-ui-player-17)

### Fixed

- AudiobookPlayerPage progress save: the debounce was two-stage — `scheduleProgressSave` armed an outer 2s timer whose callback called `saveProgress(false)`, and that branch armed a SECOND 2s timer under the same `saveProgressTimeout` handle; every later `timeupdate` (~250ms cadence while playing) cleared the real save before it could run, so playback position never persisted during listening, a resume inside the inner window silently discarded the pending save, and even the paused best case paid 2×2s of latency — the debounce is single-stage now: one timer fires the save and clears its own handle. And the page is route-current: because the shell renders a keyless `<RouterView/>` (src/PhlixApp.vue:65), `/audiobooks/a1/read` → `/audiobooks/a2/read` reused the live instance that loaded only in `onMounted` and kept narrating book A forever; the page now mirrors `PlayerPage`'s `watch(currentId, load)` idiom — a param change flushes book A's position, cancels A's pending debounce, pauses the element, resets local playback state, and reloads the new record — with the progress POST capturing the book id at payload-build time so a late-resolving save can never address the wrong book (findings phlix-ui-player-020, phlix-ui-player-021).


## Unreleased — Audiobook player copy localized and error rail + Scrubber adoption 2026-11-28 (S-ui-player-08)

### Changed

- AudiobookPlayerPage: every user-facing string now resolves through the `useMessages` catalog — nine new `player.*` keys (`backToAudiobook` sentence-cased from the hardcoded 'Back to Audiobook', `byAuthor`/`chapterNumber` parameterized out of template concatenation, `skipBack30`/`skipForward30`/`playbackSpeedValue`, and `audiobookInvalidId`/`audiobookNotFound`/`audiobookLoadFailed` error copy) with all six locale bundles carried per the exact-key-identity law; load failures route through the `playerErrors` rail (`playbackBlockingMessage` decodes 403/429 hard blocks, `mediaLoadErrorMessage` localizes registered wire codes via `errorCodeMessage`) so a bare thrown string can never reach the screen; and the hand-rolled fill + hidden-range seek bar is replaced by the shared `Scrubber` primitive (chapter ticks included). VolumeControl is not adopted: it is store-bound (props-less, reads `usePlayerStore`/preferences), while the audiobook page keeps its local volume state — a redesign, not a reuse (finding phlix-ui-player-019).


## Unreleased — Sleep fade keeps user volume: resume re-mirrors store onto element 2026-11-28 (S-ui-player-31)

### Fixed

- Player sleep-timer fade: `fadeOutAndPause` ducks the `<video>` element's volume directly — it now declares itself (a per-instance `fadingOut` window) so the element's `volumechange` events from those programmatic writes are no longer mirrored into the player store's volume (previously, in a real browser, the fade dragged the store — and VolumeControl's persisted `defaultVolume` — down to the ducked value), and the next `play` cancels an in-flight duck and re-mirrors the store's user volume onto the element — so playback resumed after a sleep timer is audible at the level the UI slider shows, never silent behind a full-volume control (finding phlix-ui-player-048).


## Unreleased — Resume selection truth: special resumes honored, write-path docblock corrected 2026-11-28 (S-ui-player-30)

### Fixed

- Player resume: the whole-series Play lookup (`pickPlayableEpisode`) now treats an in-progress season-0 SPECIAL as a legitimate resume candidate — when no numbered-season episode carries a recorded resume position, the lookup falls through to the Specials bucket, so continuing a special picks up where it stopped instead of silently restarting at episode 1 (and a specials-only series with a resume resolves to it rather than "nothing playable"); numbered-season playback order keeps priority, specials stay excluded from the auto-advance chain and the never-watched fallback (only an actual recorded resume admits one), and `useResumeSync`'s stale claim that the web player's progress write path "is a separate follow-up" is retired to truth — it ships as `useResumeReporter` (finding phlix-ui-player-046).


## Unreleased — Media Session completeness: next/prev handlers, setRate clamp, metadata teardown 2026-11-28 (S-ui-player-26)

### Fixed

- Player: the OS Media Session wiring now binds `nexttrack` and `previoustrack` alongside `play`/`pause`/`seekto` — `nexttrack` routes through the same `playNext()` path as the up-next skip (store `next()` advances the queue and no-ops when it is empty, so a single-item session never jumps), and `previoustrack` routes through the Skip-back control's own `playPrevEpisode()` (emits only when the host supplied a previous episode; the store keeps no back-history, so "previous" means exactly what the on-screen control means) (finding phlix-ui-player-033). Store: `setRate` parses its input through a `normalizeRate` twin of `normalizeVolume` — clamping onto the 0.25–4 window and refusing NaN/±Infinity by holding the last good rate rather than landing a bad value raw on `<video>.playbackRate` — and `closePlayer` now clears `navigator.mediaSession.metadata` behind the same availability guard as the setter, so a stale lock-screen title can no longer outlive the session (finding phlix-ui-player-047).


## Unreleased — SyncPlayPage phantom --color-destructive family killed 2026-11-28 (S-ui-player-22)

### Fixed

- SyncPlay: the error icon and error text on `SyncPlayPage` now use the defined `--error` status colour instead of the phantom `var(--color-destructive)` — the family has zero definitions anywhere (defs=0 measured in `src/` and `dist/style.css`), so both colours rendered as transparent inheritance while the sibling error panel already used `--error-bg` (the direct foreground mapping is faithful: no alpha/`-subtle` variant was ever in play at those sites). The M-UI-29 tripwire `src/test/phantom-tokens.test.ts` knew only the `-subtle` member, which is how the bare name slipped past; the guard now censuses the full `--color-destructive*` family with a suffix-aware arm so any future phantom member reddens, and pins `--error` among the real shipped bundle names (finding phlix-ui-player-028; S-ui-player-22).


## Unreleased — Unique local-file resume id 2026-11-28 (S-ui-player-18)

### Fixed

- Player: `playLocalFile` now gives each local file a per-file-unique synthetic media id — a deterministic `local-<fnv1a32>-<djb2>` digest of the URL path (query/hash stripped, percent-decoded) — instead of the shared constant `'local'`, so `resumeMap`/`lastTouched` can no longer bleed a paused position from one opened file into another or let one file clobber the other's resume state (finding phlix-ui-player-022; S-ui-player-18). Real media-id items are untouched; a host-supplied `meta.id` still overrides the derived id, and the same file re-loaded yields the same id (no crypto/secure-context dependency).


## Unreleased — person/actor detail accepted gap 2026-11-27 (S-ui-once-39)

### Added

- README: a new "Known gaps (accepted)" section under Compatibility & notes records that `MediaDetail`'s cast/crew clicks navigate to a person-filtered listing by contract and that no per-person detail page ships here — the people wire carries its photo endpoint only, so the absence is named with its extension path (a one-route addition once the server ships person pages) instead of left silently absent (finding phlix-ui-once-048; S-ui-once-39). `MediaDetail.vue`'s `actor` emit note gains a pointer to the section; docs-only, no behavior change.


## Unreleased — Button danger @supports fallbacks 2026-11-27 (ui-cssfloor-cure)

### Fixed

- Button: the danger hover/active shade steps are now lone `color-mix()` rules with their static `var(--error)` fallbacks in an `@supports not (color: color-mix(...))` block per the CU-076 ratified shape — the duplicate declaration pair introduced by 39e27387 (S-tokens-17) trips the cssFloorFallback guard (minification may collapse a pair, leaving floor engines with no background at all). Red on `src/components/cssFloorFallback.test.ts` since that commit, invisible on CI only because dist:check failed earlier in the same job until 3443def7 rebuilt dist.


## Unreleased — Menu instance-id seam 2026-11-27 (S-ui-design-01)

### Fixed

- Menu: the teleported menu-list id now derives from the Vue `useId()` instance seam (like all ten sibling primitives) instead of a bare `crypto.randomUUID()`, which exists only in secure contexts and threw at instance creation on plain-HTTP origins and old embedded WebViews — killing every Menu on tizen/roku-class surfaces (S-ui-design-01; phlix-ui-design-001). A new observation test pins distinct non-empty ids for two Menus mounted in one render (mutation-convicted against a hardcoded id).

## Unreleased — player input arbitration 2026-11-27 (S-ui-player-09)

### Fixed

- Player: the Player and MiniPlayer root surfaces now carry a `data-player-surface` marker so D-pad presses consumed by player shortcuts (±5s seek / volume) stop also moving spatial focus (S-ui-player-09; the engine-side `defaultPrevented`/containment half is a routed sibling step).

## 1.0.3 — fix-forward correction (2026-11-20)

Two statements in the `## 1.0.3 - 2026-11-21` section below are false-to-disk, named by
the FR2-UI-REL adversarial re-review and re-measured at this tip (`1381cab3`). The
historical lines stand as written per the verbatim-history law; this entry is the
correction.

- **The Dependency line's "eslint + @eslint/js 10.14" mis-states the js half.** At this
  tip `package.json` declares `eslint: ^10.14.0` and `@eslint/js: ^10.0.1`, and
  `package-lock.json` resolves `node_modules/eslint` `10.15.0` and
  `node_modules/@eslint/js` `10.0.1`. Accurate: eslint moved onto the 10.14-declared
  series (resolving 10.15.0); `@eslint/js` is at 10.0.1. The `29fb2f0c` commit message
  carries the same lumped wording and is immutable history.

- **The Release section's battery attribution names the wrong lane.** "the v1.0.2-era
  figures moved with the toolchain upgrade's test additions" is not what the diffs show:
  `29fb2f0c` adds zero test files and zero `it`/`test` definitions (its diff contains no
  added definition lines; its folded entry records only adaptations — the jsdom 31
  `minmax(0px, ...)` serialization and the `vi.mock` hoists). The source census at the
  `v1.0.2` peel `ef4d07af` versus this tip: 343 `src/**/*.test.ts(x)` files and 347
  whole-tree test/spec files — identical on both sides — while definitions move
  6,412 → 6,416: exactly the four added in the player minors batch `aba92bc3` (three
  `it(` plus one `it.each(` — the UI-S2/S8/S9/S28 tests the minors lane's own
  "Tests added for UI-S8/S9/S28" line already credits). The added-test movement belongs
  to the minors lane, not the toolchain upgrade.

## 1.0.3 - 2026-11-21

### Release

Release cut over the four commits since the `v1.0.2` cut (`ef4d07af`): the player shortcut-gate
minors batch (`aba92bc3` + its dist rebuild `fb8f54da`) and the estate toolchain upgrade with its
follow-up lock refresh (`29fb2f0c`, `e10df977`). The two top-pended Unreleased sections fold in
verbatim — bodies untouched, lane banners demoted into the group headings (house TW-ui law).
The version advances 1.0.2 -> 1.0.3 in `package.json`/`package-lock.json` (the two own version
echoes only), the three README version stamps rotate, and `dist/` is regenerated IN THIS COMMIT:
the M-UI-23 version stamp moves to `1.0.3`, two consecutive builds byte-identical, the dist churn
exactly the four stamp-bearing entry bundles, raw sizes unchanged (equal-length stamp;
`dist/phlix-ui.js` 444,642 B ~434 KiB, `dist/player.js` 446,861 B ~436 KiB — the README size
sites hold). No `@phlix` pin moves at this cut: `@phlix/contracts` `#v0.5.8`,
`@phlix/syncplay` `#v0.1.7` and `@phlix/tokens` `#v0.2.1` held — the runtime/toolchain advances
ride in the Dependency section below. Serial battery measured on this exact content: 345 files /
7,096 passing | 10 skipped, identical to the pre-cut baseline measured at `e10df977` (the
v1.0.2-era figures moved with the toolchain upgrade's test additions, recorded in the folded
section). Consumer pins (server/hub vendored tarball, tizen/windows `#v1.0.2` -> `#v1.0.3`)
rotate in this release wave.

### Dependency — deps lane 2026-11-13

- Full toolchain upgrade to the newest mutually-compatible set: vitest + @vitest/coverage-v8 5.1, eslint + @eslint/js 10.14, jsdom 31, pinia 4.1, globals 17, @types/node 26, @vue/test-utils 2.5, vue 3.5.45, vue-router 5.5, vite 8.3.8, vue-tsc 3.3.14, typescript-eslint 8.72.2, unplugin-icons 24, hls.js 1.7, Playwright 1.65 (and the `overrides` pins re-based). `dist/` rebuilt with the new hls.js.
- Held back on purpose: **typescript stays 6.0.3** (7.x is rejected by typescript-eslint 8.72, peer `<6.1.0`); **apexcharts stays ^5.16** (8.x grows the single browser chunk to ~775 KB against the ~458 KB v5 chunk that every vendoring consumer inherits, tripping the UI-3.4 `dist-apex-dedupe` size guard — the guard is unchanged).
- GitHub Actions: `actions/checkout` and `actions/setup-node` v6 to v7.
- Lint: fixed the new eslint 10 `no-useless-assignment` / `preserve-caught-error` findings at the source (no rule disabled); tests adjusted for jsdom 31 serializing `minmax(0, ...)` as `minmax(0px, ...)`; `createPhlixApp.test.ts` hoists its `vi.mock` calls to module top level as vitest 5 requires. The audit allow-list (same two advisory ids) justifications were re-measured against the new lock.

### Fixed — minors lane 2026-11-13 (UI-S2/S8/S9/S12/S18/S27/S28/S31)

- Player: the similar-by-marker modal is now in the keyboard-shortcut gate, so `k` and the arrow keys no longer play/seek behind it (UI-S2).
- Photo pages' loading spinners use the named `md` size instead of the invalid `size="large"` (UI-S27).

### Changed — minors lane 2026-11-13 (UI-S2/S8/S9/S12/S18/S27/S28/S31)

- README: size footnote split out of the headline bullet; nginx `try_files` example flagged as illustrative (UI-S31, UI-S12). Tests added for UI-S8/S9/S28; CALIBER tag-convention scoped to recent tags (UI-S18).

## 1.0.2 - 2026-11-13

### Added

- `FederationPage` and `HubDashboardPage` gain a Refresh button in the page header (re-fetches the peer list / the summary + activity sections; HUB-50).

### Fixed

- `FederationPage` add-peer and remove-peer failure toasts now run through `wireErrorLine` like the load path, so registered codes localize through the contracts catalog and raw server text never renders (HUB-14).

## 1.0.1 - 2026-11-13

### Added

- `LoginPage` / `SignupPage` render the server's redirect-carried auth envelope (`?error=`/`?notice=`, optional `&code=`, OAuth bare `?error=<code>`) via the new `AuthRedirectNotice` component and `resolveRedirectEnvelope()` util: machine code localizes through the error catalog, the server's human text is the fallback (SRV-15 / SRV-S12).

## 1.0.0 - 2026-11-13

### Release

First stable release. The version advances 0.99.28 -> 1.0.0 in `package.json`/`package-lock.json`,
the README version stamps rotate (status line now states the stable-semver posture; the pre-1.0
"minors may break" caveat is retired), and `dist/` is regenerated from the settled `src/`. The
re-measured bundle sizes (`dist/phlix-ui.js` 444,281 B ~ 434 KiB raw, ~106 KiB gzip level 6 /
~104 KiB level 9; `dist/player.js` 446,878 B ~ 436 KiB; each 2 B under 0.99.28 from the shorter
version literal) leave the three README size sites' figures unchanged. Consumer locale pins (tizen, windows) rotate in the same release wave.

### Dependency

`@phlix/contracts` pin moved `#v0.5.7` -> `#v0.5.8` (tag peel `e5a33809`) in the preceding commit.
v0.5.8 exports `CookieMode`, so the CP-017 sentinel fired as designed and the flip was executed:
`TokenStoreMode` in `src/api/tokenStore.ts` is now an alias of the contracts union (no value change:
`'cookie' | 'bearer'`).

## 0.99.28 - 2026-11-12

### Release

Release cut closing the UI-S1..S30 fix-program wave (round-2026-11-11): the version advances
0.99.27 -> 0.99.28 in `package.json`/`package-lock.json`, the README version stamps and the three
bundle-size sites rotate to the re-measured bytes (`dist/phlix-ui.js` 444,283 B ~ 434 KiB raw,
~106 KiB gzip level 6 / ~104 KiB level 9; `dist/player.js` 446,880 B ~ 436 KiB), and `dist/` is
regenerated once from the settled `src/`. No dependency moves. Consumer locale pins (tizen,
windows) rotate in the same release wave.

## 0.99.27 - 2026-11-11

### Release

Release ritual over the device-sessions feature — one commit. The lane brief
pre-wrote the combined subject (`feat(sessions): device-sessions UI +
v0.99.27 release [ui-session-rows wave]`) and authorized either that or the
two-phase split; the single commit was chosen because the version stamps,
the catalog-currency prose, and the rebuilt `dist/` identities interleave
inside the same files (`README.md` alone carries all three classes), so a
split would stage the same file across two commits on non-adjacent lines.
The version advances 0.99.26 → 0.99.27, the three README currency stamps
rotate, `package.json`/`package-lock.json` carry the version, and the full
`dist/` is rebuilt in the same commit — the catalog move rehashes every
chunk that imports it, so this cut rotates the bundle the way a payload
release does (two consecutive builds byte-identical; `dist:check` green at
the commit). The top-pended Unreleased section folds in verbatim; its
banner's program/date attribution moves into the entry heading, body
untouched. No dependency moves ride this cut: `@phlix/contracts` stays
`github:detain/phlix-contracts#v0.5.7` and `@phlix/syncplay` stays
`github:detain/phlix-syncplay#v0.1.7` — the route-manifest refresh below is
the vendored test fixture (S280 gate input), not the npm pin. Serial
battery measured on this exact content: 344 files / 7,045 passing
| 10 skipped (parent at `861a715d` measured 342 / 7,022 | 10; delta exactly
+2 files / +23 tests — +22 from the two new suites, +1 from the route-gate
drive block, zero other movement; the suite arithmetic is closed in the
lane register).

### Added — device-sessions UI: Settings › Sessions over the D-1a endpoints (lane ui-session-rows, 2026-11-11)

- New `src/api/deviceSessions.ts`: `fetchDeviceSessions()` /
  `revokeDeviceSession()` over `GET /api/v1/auth/sessions` and
  `DELETE /api/v1/auth/sessions/{id}` (server `413765b6`, hub twin
  `c0ed2c28`). Parse boundary drops malformed rows and coerces honest
  nulls, preserves the server's `last_used_at` DESC order, and transport/
  auth refusals reject untouched — the `themeSettings.ts` law that the
  caller owns the silence.
- **Premise correction, stated at the source:** there is no
  `DELETE /api/v1/auth/sessions/others` endpoint on either host. The
  shipped surface is exactly the two routes above — verified against the
  server controller and router, the hub router, the vendored 418-tuple
  contracts manifest, and the D-1a register (:90–:96). "Sign out other
  devices" is therefore CLIENT-side: a sequential, stop-at-first-failure
  fan-out of `DELETE /{id}` over the non-current rows, always followed by a
  reload, so the list the user sees is server truth at every settle.
- New `src/pages/DeviceSessionsPage.vue`, embedded as the fourth Settings
  tab (no new route): each session shows a device line (raw untrusted
  `device_name` when present, an honest "Unknown device" otherwise; the
  `tv` icon only for the literal device type, `monitor` otherwise), a
  Created/Last-used pair rendered as absolute local dates parsed
  numerically from the server's wall-clock strings (the wire carries no
  timezone marker, so none is fabricated), and — for the request's own
  session — a "This device" badge with no revoke control at all. Loading,
  empty, and error states carry a Retry; both revoke arms confirm through
  the shared `ConfirmDialog`; while any revocation is in flight every
  action control is disabled, and the hold-and-release pin proves exactly
  one `DELETE` per button after release.
- The page dials `useApiBase()`, not the media base: `/auth/*` is the
  host's own auth surface (the server serves it; the hub serves its twin
  at `Application.php:759`/:761), and the `useApiBase` docblock law forbids
  ever proxying it to a paired server — which makes the tab correct
  untouched on both the server SPA and the hub SPA. The Security tab's
  `useMediaApiBase` precedent is webauthn-specific and deliberately not
  copied.
- i18n: new `sessions` group (23 keys) + `settings.tabSessions` — the
  UI-chrome catalog advances 542 → 566 leaves and 27 → 28 groups; all six
  mirror locales are translated, the German copy keeps the catalog's
  informal-du register, and the currency prose (`src/i18n/errors.ts`,
  `src/i18n/errors.test.ts`, README `:361`/`:423`) rotates in this commit
  with the catalog it describes.
- S280 route gate re-vendored to contracts regen #38 (415 → 418 tuples:
  the two `auth/sessions` routes plus `POST /auth/logout`; nothing
  removed), with the fixture md5 and provenance `server_sha` pins rotated
  to `413765b6`. `routeGate.api.test.ts` now drives `deviceSessions.ts`
  against the real manifest and `routeGate.enumeration.test.ts` carries it
  in `GATED_API` — the module can no longer call a route the server does
  not serve.
- Tests: 11 API-boundary cases (true-204 no-parse leg, id URL-encoding,
  order preservation, malformed-row drops, envelope degrade, refusal and
  transport propagation) and 11 page cases (icons, badge, pluralized
  count, absolute dates, bulk fan-out never touching the current session,
  stop-at-first-failure, reentrancy) join the battery.

### Added — CP-015: convict the cookie-custody WS protocols law at the MODE (lane w31L3, UI fix program, 2026-11-10)

- `src/api/syncplay.ws.test.ts` gains the boot-store dial lock: with `CookieTokenStore` registered as the boot store and a STALE pre-flip token seeded in `localStorage`, the syncplay dial still offers **no protocols** (`socket().protocols === undefined`) and carries no token in the url — the `buildWsProtocols` → `getWsToken` → boot-store chain is convicted at the custody mode, not just at the empty-store shape. The pre-fix law held by construction only (`CookieTokenStore.getAccessToken() → null`); the existing pins covered signed-out, token-present, and throwing-store shapes, leaving a `localStorage`-direct read — the exact pre-CP-014 dial shape — undetectable through every one of them. Test-only: no `src/` runtime file moves; `dist/` unmoved (proven by `node scripts/check-dist-clean.mjs` and the commit stat), so this entry rides the next release ritual with no re-vendor obligation. Serial battery measured on this content: 342 files / 7,022 passing | 10 skipped (parent at `dc2e70fe` measured 342 / 7,021 | 10; delta exactly +1 test — this row — zero other movement). The mutation conviction and its transcript ride the lane register.

## 0.99.26 - 2026-11-10

### Release

Release ritual over the cookie-custody chain — seven content commits
(`e2c45746`, `5b8574ac`, `9a2fdc13`, `8852c14a`, `1fc02f25`, `9ae8628a`,
`c3a5a411`): the version advances 0.99.25 → 0.99.26, the three README currency
stamps rotate, the four stamp-bearing `dist/` entry files are rebuilt, and the
six top-pended Unreleased sections below fold in verbatim — bodies untouched
except one append-only forward-correction sub-line in the w32L2 round-3 entry
(quantifying its "any fixed delay" claim to the observed window depth, per that
round's review MINOR). No dependency moves ride this cut:
`@phlix/contracts` stays `github:detain/phlix-contracts#v0.5.7` and
`@phlix/syncplay` stays `github:detain/phlix-syncplay#v0.1.7` — the v0.99.23
incident established that pin changes belong to their own re-baseline wave,
never to a release ritual (the pinia peer widening to `^3.0.0 || ^4.0.0` rode
payload commit `e2c45746`, not this commit). Serial battery measured on this
exact content: 342 files / 7,021 passing | 10 skipped. Two consecutive builds
produce byte-identical `dist/` (889 files; per-file identities in
`.reviews/2026-11-10/TW-ui-26.md`), and `dist:check` is green.

### w32L2 round-3 2026-11-10 (UI fix program)

- **w32 round-2 review MAJOR-1 forward-fix — deepen the HOLD window to four
  rounds (TEST-ONLY; zero `src/` change).** The round-2 pin (R6b/B3b) shared
  ONE checkpoint tick while its test-owned refresh gate held closed, and the
  independent review executed the blind spot: its M-C mutation — the waiter
  arm of `refreshToken()` behind a fixed `setTimeout(() => resolve(true), 0)`
  — landed its retries exactly outside that single window and passed the
  whole 10-suite panel 262/262 green. The shipped code stays correct — the
  PIN was partial: eager shapes convicted, timer-masked shapes not. This
  closes the CLASS: both legs now sweep FOUR macrotask rounds while the gate
  stays CLOSED, re-asserting every round that the protected path shows
  exactly its N initial hits and ZERO retries, still ONE refresh POST, and
  (B3b) the store is still 'old'. A short-circuit behind any fixed delay is
  then convicted at checkpoint delay+1 — the standing matrix re-executed
  in-lane at the reviewer's exact single-occurrence anchor (the
  `sharedRefreshInFlight` waiter arm; the sibling `cookieProbeByTarget` arm
  never anchored): M-A eager `Promise.resolve(true)` red at CHECKPOINT 1;
  M-C (the review's exact 1-timer shape, verbatim from its register :11)
  red at CHECKPOINT 2; M-D 2-timer chain red at CHECKPOINT 3; M-E 3-timer
  chain red at CHECKPOINT 4 — each 2F/260P naming exactly the two HOLD legs
  with zero collateral, each revert 262/262 green (vitest 4 renders the
  custom checkpoint message, so the raws name the round that convicts).
  Battery (serial `--no-file-parallelism`, measured): parent `9ae8628a`
  342 files / 7,021 passed / 10 skipped / 0 failed (433.00s) → tip 342
  files / 7,021 passed / 10 skipped / 0 failed (EXIT 0, 430.64s) — exact
  zero-move: the edits ADD assertions inside two existing tests, so no
  test/file/skip count can move. The CP-017 custody-flip sentinel stays
  armed and byte-untouched: baseline 12/12 green in a byte-ident clone,
  fresh taint probe (an added `CookieMode` export in the installed
  contracts `dist/auth.d.ts`) reddens exactly the named flip-HOLD tripwire
  (1F/11P, the retire-order error verbatim), byte-restore returns 12/12.
  Test files sit outside the bundle graph, so `dist/` is UNMOVED by law:
  the commit carries zero `dist/` paths and `npm run dist:check` passes.
  No version bump — the chain rides the v0.99.26 TAGGATE.

- **Forward correction at fold time (v0.99.26 ritual; w32 round-3 review
  MINOR).** The line above in this entry — "A short-circuit behind any fixed
  delay is then convicted at checkpoint delay+1" — over-reaches the lane's own
  measured boundary: the sweep is FOUR macrotask rounds deep, and the lane's
  own M-F probe (a fixed delay behind a four-timer chain) stays GREEN at the
  window depth (rc=0, 262/262, re-executed by the independent review). The
  accurate claim is that fixed delays up to the observable window depth are
  convicted at checkpoint delay+1 — the qualifier `client.test.ts:399` already
  carries. The enumerated matrix (M-A cp1 / M-C cp2 / M-D cp3 / M-E cp4)
  remains exactly true; this adds no test teeth and removes none. Original
  wording stands untouched per the append-only verbatim-history law; the
  correction ships as this new fold-time note.

### w32L2 round-2 2026-11-09 (UI fix program)

- **w32 review MAJOR-1 forward-fix — pin the HOLD half of the single-flight
  law (TEST-ONLY; zero `src/` change).** The independent review of the
  CP-016/CP-017 chain (`9a2fdc13..1fc02f25`) verified the COLLAPSE half
  four-fold (N concurrent 401s collapse into ONE refresh POST: B3, R6, the
  M5 cross-client twins), but found the ORDER half — "concurrent 401s QUEUE
  on ONE promise", named by COOKIE-DESIGN §4.3(2) and restated by the entry
  below — unconvicted: short-circuiting the waiter to an eager
  `Promise.resolve(true)` (`client.ts:949`) left the entire 10-suite /
  260-test panel GREEN (executed mutation), because a waiter so short-
  circuited retries against PRE-ROTATION state and nothing observes it.
  The shipped code is correct — the reviewer's gated probe is green at tip —
  so this is a pinning-discipline fix, two tests inside the shipped suites:
  `cookieAuthFlow.test.ts` **R6b** gates the `/auth/refresh` RESPONSE behind
  a test-owned deferred and fires N=4 concurrent cookie-custody 401s: while
  the gate holds, exactly ONE refresh POST exists, the protected path shows
  exactly its N initial hits and ZERO retries; after the settle all N
  retries have landed (2N total, still one POST). `client.test.ts` **B3b**
  is the bearer twin (N=5) plus the credential half of the law: while held
  the store still carries the UN-rotated pair, and once the gate opens every
  retry presents the ROTATED `Bearer acc-1`. Conviction proven in-lane with
  the reviewer's exact mutation: applied, precisely the two new legs redden
  (2F/260P — the HOLD count assertion convicts first: 4→7 and 5→9 early
  retries); reverted, the panel is 262/262 and the COLLAPSE-era rows stay
  green both directions. Battery (serial `--no-file-parallelism`, measured):
  parent 342 files / 7,019 passed / 10 skipped / 0 failed (EXIT 0, detached
  worktree at `1fc02f25`) → tip 342 files / 7,021 passed / 10 skipped / 0
  failed (EXIT 0) — +2 tests (R6b, B3b), file and skip counts held.
  The CP-017 custody-flip sentinel stays exactly as landed: condition-armed
  — it passes while the installed contracts pin (`#v0.5.7`) lacks
  `CookieMode` and reddens with the named retire order the moment a re-pin
  ships it. Test files are outside the bundle graph, so `dist/` is UNMOVED
  by law: the commit carries zero `dist/` paths, a post-commit `npm run
  build` leaves the worktree clean, and `npm run dist:check` passes
  (889 tracked files, 9 entry points, 5/5 checks). No version bump — the
  chain rides the v0.99.26 TAGGATE.

### w32L2 lane 2026-11-09 (UI fix program)

- **CP-016 — 401 single-flight cookie refresh + credentials-consistent
  logout (COOKIE-DESIGN §4.3(2)/(5), §5.3; review-arms (a)+(b) from
  w30L3ui).** Under cookie custody the 401 interceptor could not refresh:
  `performRefresh` required a JS-visible refresh token and `CookieTokenStore`
  answers null BY DESIGN, so a mid-session 401 expired the session instead of
  riding the cookie refresh the design names. `performRefresh` now dispatches
  on `resolveTokenStoreMode`: the bearer leg moves VERBATIM (existing suites
  unmodified and green), and the new cookie leg POSTs `/api/v1/auth/refresh`
  with an empty JSON body — the HttpOnly refresh cookie is the credential —
  judged 2xx-only (§5 CD-2a: the body is never parsed for tokens), credentials
  through `credentialsPolicy` (same-origin `'include'`, SSRF gate intact; the
  M10 pin owed since w30L3 ships with it, both legs pinned), the module-scope
  WeakMap single-flight lock SHARED by both modes (tab-scoped: concurrent 401s
  queue on ONE promise), and a server predating the cookie path (400/401)
  degrades clean: expire once, no retry storm. Second leg: `logout` was a
  local wipe, but `phlix_session`/`phlix_refresh` are HttpOnly — only the
  server's Set-Cookie expiry on `POST /api/v1/auth/logout` can end a cookie
  session. `ApiClient.logout` now returns `Promise<void>`: synchronous local
  teardown FIRST, then — cookie custody only, bearer wire stays byte-identical
  with zero added requests — a best-effort POST carrying policy credentials
  (own timeout, answer never parsed, every failure swallowed), and the
  redirect lands only after the leg, because a hard navigation aborts
  in-flight requests — the whole point of the leg. `useAuthStore.logout`
  awaits the leg before navigating and stays the one navigation owner (CU-118)
  while its reactive refs still clear synchronously. Fold-ins: `claimServer`'s
  raw `credentials: 'same-origin'` routes through `credentialsPolicy`
  (behavior-ident under bearer, locked; `'include'` on a same-origin cookie
  boot; never abroad), and the `CookieTokenStore`/`TokenStoreMode` docblocks
  are re-truthed. Red-first: 15 parent convictions (raws in
  `.reviews/2026-11-09/FIX-ui-w32L2.md`); mutation matrix M1–M10 every probe
  killed exactly. New tests: `cookieAuthFlow.test.ts` (14: R1–R8, L1–L6),
  `claimServer.test.ts` +3 (C1–C3), `useAuthStore.cookie.test.ts` (2: S1–S2).
  Rebuilt dist IN this commit, build ×2 byte-deterministic; aggregate md5
  (sorted per-file list) `d57c2219d571b61fca6bfc10946d3078`; 363/889 dist
  files moved — 86 hash-named chunk bases re-hashed through hashed-import-ref
  cascade from the changed `client` chunk (chunk-name pins re-anchor at the
  next consumer wave), entry identities `phlix-ui.js`
  `f9a597509ba172b3dc73e05718035820`, `player.js`
  `3a2e497a54b54996e33bef9be5b967a0`. Zero user-visible strings (i18n
  catalogs untouched), zero new wire codes.
- **CP-017 — cookie-mode suites + custody-pin flip (HOLD, recorded; §7).**
  New `src/api/cookieCustody.test.ts` (12): the `resolveTokenStoreMode`
  duck-store matrix (7 rows — the single parse point is total), a custody
  sweep proving a complete 401 → refresh → retry → logout flow touches
  NEITHER localStorage NOR an Authorization header (§4.3 headline law), the
  cross-client one-store cookie single-flight lock (M5 pair, cookie
  version), the mirror literal value set + the one-parse seam pin, and the
  FLIP SENTINEL: it resolves the
  INSTALLED `@phlix/contracts` package, reads its type contract from disk,
  and fails LOUD the moment `CookieMode` appears there — "the mirror
  retires at the next contracts re-pin" is now an executable tripwire, not
  prose. Flip state re-verified on disk this lane: the ui pin (`#v0.5.7`,
  peel `bedfe69`) PREDATES the contracts `CookieMode` export (`f65a8f82`,
  unreleased on master) — the import would not resolve, so the mirror
  STANDS (half-retire worse than none; evidence + re-enable condition in
  `.reviews/2026-11-09/FIX-ui-w32L2.md`). Lane battery (this tree, serial
  `--no-file-parallelism`): parent 339 files / 6,988 passed / 10 skipped
  (measured at `9a2fdc13`) → 342 files / 7,019 passed / 10 skipped / 0
  failed — +3 files / +31 tests = CP-016's 19 + CP-017's 12, exact.
  Test-only commit: `dist/` NOT rebuilt (test files are outside the
  bundle graph — verified byte-identical).

### w30L3 round-2 2026-11-09 (UI fix program)

- **CP-014 R2 (review w30L3ui, finding M-a): per-target cookie-probe memo
  keying pinned.** `src/api/cookieTokenStore.test.ts` gains a two-base probe
  test — base A answers `'session'`, base B answers `'none'`, each target
  round-trips exactly once, in both memo insertion orders — so mutation M9
  (keying removed: first memo value answers any target) now reddens exactly
  that test (measured: full battery with M9 applied = 1 failed / 6,987
  passed / 10 skipped, sole red; clean battery 339 files / 6,988 passed /
  10 skip, +1 exact). `performRefresh`'s credentials leg carries the M10
  deferral comment the review requested (semantically-equivalent-today; the
  distinguishing pin is owed-then to the CP-016 integration commit). The
  comment inside `src/api/client.ts` is bundle-affecting only through
  sourcemap `sourcesContent`: the four committed `.map` files whose sources
  embed client.ts ride this commit (minified chunks byte-identical; build
  ×2 deterministic), per the S176 law documented in check-dist-clean.

### w30L3 lane 2026-11-09 (UI fix program)

- **CP-014 — cookie custody: `CookieTokenStore`, credentials policy, boot
  probe (COOKIE-DESIGN §4.3).** `src/api/tokenStore.ts` gains
  `TokenStoreMode` ('cookie' | 'bearer', the ui-side mirror of contracts'
  `CookieMode` — the package's `#v0.5.7` pin predates that export, so the
  literal lives here and retires at the next contracts re-pin), an OPTIONAL
  `readonly mode?` on the `TokenStore` interface (absent = legacy bearer, so
  every host vault and test double stays assignable — feature-detect, not
  replace, CD-2a), `resolveTokenStoreMode()` as the single parse point, and
  the `CookieTokenStore` itself: reads return null, writes are no-ops, it
  stores NOTHING — "No secret ever crosses JS again"; the three audited
  bearer-read sites (`request` build / `postFormData` / `deleteAvatar`) are
  all null-guarded, so the `Authorization` header simply vanishes and the
  server (CP-003's `attachAuthCookies`) reads the HttpOnly cookie.
  `src/api/client.ts` routes EVERY issued leg (JSON request, refresh POST,
  multipart upload, avatar delete, probe) through one
  `credentialsPolicy(store, url)`: cookie custody on a provably same-origin
  target sends `'include'`; anything else keeps the pre-existing
  `'same-origin'` literal byte-identical — the same-origin gate is the SSRF
  law (a cookie store mis-pointed abroad never attaches the session cookie),
  and legacy bearer boots change zero wire behavior. `probeCookieSession()`
  implements the designed bootstrap detection (`GET /api/v1/auth/me`,
  200 ⇒ session / 401 ⇒ none) as a per-target three-valued memo
  (`'session' | 'none' | 'unreachable'`): bearer boots short-circuit with
  ZERO network (no added round-trip), conclusive verdicts stand for the
  module's life (one probe per boot, shared across the client-instance
  burst), `'unreachable'` evicts itself (M4: never a verdict) and the probe
  carries the M7 timeout discipline so a hung server cannot park the memo;
  `resetCookieSessionProbe()` re-arms after login/logout transitions. Mode
  flip is config-time through the existing `PhlixAppConfig.tokenStore`
  seam (§4.3(6)) — `createPhlixApp` already registers it, no new config
  field; `src/index.ts` + the `client.ts` deep-import re-exports name the
  custody surface (`CookieTokenStore`, `resolveTokenStoreMode`,
  `TokenStoreMode`, `resetCookieSessionProbe`, `CookieSessionVerdict`).
  The auth-store integration (init on the probe verdict, the logout
  `POST /auth/logout` leg, the cookie-aware 401 refresh) is CP-016; the
  12-suite battery conviction and design quotes live in
  `.reviews/2026-11-09/FIX-ui-w30L3.md`. Zero new i18n keys; `dist/`
  regenerated in the same commit (repo shipping law).

### w21L4 lane 2026-11-09 (UI fix program)

- **The pinia peer admits v4 (CU-126).** `peerDependencies.pinia` widens
  `^3.0.0` → `^3.0.0 || ^4.0.0`; `devDependencies.pinia` stays `^3.0.0` and
  the lockfile rotation is the single root-peer echo line (no install ran,
  the repo's own resolved tree does not move). The estate D2c chain is
  pinned on this range: tizen's dependabot pinia-4 wave ERESOLVE-fails its
  pipelines precisely because this package said `^3`
  (`.reviews/2026-11-04/tizen__devops.md`, finding 7 — "merging the PR
  as-is would break the pipeline until the ui peer range admits pinia 4").
  Measured grounds: nothing in `src/` or `scripts/` reads
  `peerDependencies` (zero grep hits, so no era test pins it), the pinia
  imports in `src/__tests__/` are devDep-based `setActivePinia` /
  `createPinia` calls unaffected by a peer widening, and the package's own
  hard sibling peer `vue-router@5.4.0` already ships
  `pinia: "^3.0.4 || ^4.0.2"` in the lockfile — this package was the
  narrowest pinia voice inside its own dependency graph.
- **`PageHint` is named at the root barrel (LW-072, wiring-ui MN2 cure).**
  The component reached `src/index.ts` only through the
  `export * from './components/ui'` star. The hub's `HubPageHint.vue`
  asserts a typed entry import fails `vue-tsc` while the MN2 review
  measured full runtime/type name parity from the tarball — two repos
  holding opposite truths about one seam, with no gate to decide it (MN2:
  "leave the two repos asserting opposite truths and the seam drifts").
  `src/index.ts` now names the component explicitly — the same
  explicit-plus-star pattern `MenuItem` already uses at the type layer —
  and `src/__tests__/dist-pagehint-barrel.test.ts` pins BOTH halves: the
  exact re-export line in the SHIPPED `dist/index.d.ts` (this package
  ships `files: ["dist"]` with a tracked pre-built tree and no `prepare`
  hook, so a source-only fix that never rebuilds is worse than no fix) and
  a compile-time `import type { PageHint } from '../index'` whose `$props`
  literal binds the component surface under typecheck. The rebuilt `dist/`
  is deterministic (build ×2 byte-identical, 889 files) and its JS delta is
  ZERO by measurement: rollup flattens star and explicit re-exports into
  the same binding table, so `phlix-ui.js`, `player.js` and every route
  carrier — including the `PlayerPage-Bp-fkb06.js` chunk this wave's pin
  guards — stay byte-identical; only `dist/index.d.ts` (the new named
  line) and the two `sourcesContent`-bearing `phlix-ui` source maps move.
  Hub-side retirement of the duplicate wrapper is the registered hub-leg
  follow-up, not this lane. Serial battery measured on this exact tree: 338 files / 6,971 passing | 10 skipped — +1 file / +3 tests over the pre-edit parent baseline (337 / 6,968 | 10), the delta being the new guard in full, zero drift elsewhere.

## 0.99.25 - 2026-11-09

### Release

Release ritual over the w15L2 + w16L1 review-cure waves (content commits
`c7f96bc7`, `b9adc481`): the version advances 0.99.24 → 0.99.25, the three
README currency stamps rotate, the four stamp-bearing `dist/` entry files are
rebuilt, and the two top-pended Unreleased sections below fold in verbatim —
bodies untouched, lane headers demoted to subsections. No dependency moves
ride this cut: `@phlix/contracts` stays `github:detain/phlix-contracts#v0.5.7`
and `@phlix/syncplay` stays `github:detain/phlix-syncplay#v0.1.7` — the
v0.99.23 incident established that pin changes belong to their own
re-baseline wave, never to a release ritual. Serial battery measured on this
exact content: 337 files / 6,968 passing | 10 skipped. Two consecutive builds
produce byte-identical `dist/` (889 files; per-file identities in
`.reviews/2026-11-09/TW-ui-25.md`), and `dist:check` is green.

### w16L1 review-cure lane 2026-11-07 (UI fix program)

- **Stacked overlays route keys to the top layer only (CU-106).** One Escape
  with the command palette open over a modal collapsed BOTH layers, and Tab
  double-routed: every mounted focus-trap keeps a capture-phase listener on
  the document, and none asked whether it was frontmost. The shared
  focus-layer stack gains an `isTop` probe (identity, no mutation; the tizen
  twin keeps its four-op core until its own re-pin wave — documented), and
  `useFocusTrap` gates Escape AND the Tab-wrap branch on it; each trap's stack
  token is now its OWN handle wrapping the opener, so two layers opened from
  the same element stay distinguishable (red-first pinned). A deliberately
  cleared stack (orphan-recovery) falls through so a live trap is never
  stranded without a keyboard close path. Five new routing tests pin the law
  (mutations: strip the gate → exactly those five redden).
- **The SyncPlay reconnect ladder parks instead of dying (CU-077).** After
  ~31 s of outage the old give-up branch forgot the room: a watch-party
  member sat in a live-looking session with a permanently dead realtime
  half, recoverable only by leave-and-rejoin. The give-up now KEEPS the room
  id and the M-UI-14 gate digest, exposes the parked state through an
  injectable listener (mirrored store-side as `reconnectExhausted` with a
  `retryRealtimeConnection()` door), arms `online` / wake-to-visible
  platform listeners, and re-dials on any wake — or the host's Reconnect
  control — with a FRESH full budget, mirroring the hub's park-at-cap
  precedent. Six new tests; the S283 measured-ladder sequence is unchanged
  (`1000,2000,4000,8000,16000,gave-up,idle,idle`).
- **Per-client engine matrix in the README (CU-080).** One row for each of
  the four git-tag consumers — server `/app`, hub `/app`, windows, tizen —
  naming the engine each actually runs, its position relative to the pinned
  JS floor and the `color-mix()` CSS floor, and the guarding pin test. The
  CSS-floor pin-test half of this finding was already cured by
  `src/components/cssFloorFallback.test.ts` (CU-076); the matrix records
  what the prose had carried in one sentence.
- **SyncPlay role labels state their reachable subset (CU-096).**
  `SyncPlayPage.getRoleLabel()` spends four contract-pinned role names but
  the adapter can emit two: the member wire frame carries `is_host` only.
  The `editor`/`none` arms and their i18n keys stay as the forward-adoption
  surface, now documented as such rather than drifting as dead vocabulary.
- **Server shell `wsUrl`/`wsPath` docblock truth (LW-077-b).** The
  `socketHint.ts` header claimed phlix-server “mirrors the contract in its
  own shell lane”; it does not — the server's `SharedUiController` payload
  carries no `wsUrl`/`wsPath` field. The header now names the real producers
  (hub at `SharedUiController.php:148`, tizen and windows via their shells)
  and records the server wiring as an open estate follow-up, not a shipped
  mirror — a stay-true pin in `socketHint.test.ts` keeps the false claim dead.
- **CU-095 fold 1: `RawSyncPlayMember` derives from contracts.** The member
  arm still hand-restated the four keys `@phlix/contracts` pins
  (`SYNC_PLAY_MEMBER_KEYS` + `WireKeysExact`, v0.5.7) after the group arm
  got the derivation treatment; it is now `Partial<SyncPlayMember>` with
  creep-guard pins in the CU-095 law test.
- **CU-095 fold 2: three dead wire DTOs deleted.** `SyncPlayChatMessage`,
  `SyncPlayParticipant` and `SyncPlayMessage` (plus the `participants` field
  that referenced one) had zero consumers while the types header claimed
  the pre-S415 wire fiction was retired — the claim is now executed, and a
  stay-retired pin keeps it true.

### w15L2 review-cure lane 2026-11-07 (UI fix program)

- **Login recovery guidance.** The sign-in footer now states the real
  password-recovery path (“Locked out? Ask your server admin to reset your
  password.”) instead of leaving account-creation as the only offered next
  step; self-service reset remains an admin capability estate-wide. One new
  localized key, mirrored across all seven catalogs.
- **Music navigation is link navigation.** The artist tiles and album cards
  render as real anchors (custom-RouterLink overlay) with resolvable hrefs —
  middle-click, copy-link and new-tab work — while a plain click still
  SPA-navigates; hosts whose selection is an in-page view change (not a
  route) keep an honest button and no fabricated URL.
- **Logs page poll discipline.** A failed background poll no longer blanks
  the tail or shouts: the last successful read stays on screen with a small
  timestamped toolbar note, toasts fire only on manual refresh/retry or the
  FIRST failure of a streak, and the whole log body is no longer an
  `aria-live` region — a compact “N new lines” status announces deltas
  instead of every visible byte every five seconds.
- **Browse rails and the grid empty state are catalog-bound.** The four
  home rails, the first-run libraries empty state and the shared grid’s
  empty state join the i18n catalog (533 → 542 keys, 27 groups; de / es /
  fr / it / ja / pt_BR mirrored), replacing hand-coded English on a
  seven-locale product.
- **SyncPlay view-model truth.** The types module no longer claims to mirror
  a stale contracts release; role/permission vocabularies are re-exported
  from the contracts package (SSOT law), the wire adapter’s group shape is
  derived from `@phlix/contracts` — restoring the listing row’s
  `current_media` to the vocabulary — and the adapter-fabricated
  `serverId`/`permissions`/`profileId` fields are deleted with their
  fixtures.
- **CSS floor matches the declared support.** Every shipped `color-mix()`
  rule now carries a static approximation in an `@supports not` block (the
  repo’s own dvh doctrine), the one script-bound inline use degrades through
  its existing scoped fallback rule, and a new floor test
  (`src/components/cssFloorFallback.test.ts`) plus a re-anchored README
  baseline keep the promise: older Chromium (Tizen 6.5-era) loses tints, not
  layout.
- **Build.** `dist/` regenerated, byte-ident across two consecutive builds
  and committed with the source. Test suite measured green on this content:
  337 files / 6,950 passing | 10 skipped (parent: 335 / 6,931 | 10).

## 0.99.24 - 2026-11-07

- **Why this release exists.** The `v0.99.23` tag's tree rotated
  `@phlix/syncplay` `#v0.1.7` -> `#v0.1.8` inside its release ritual, and that
  client runtime REGRESSED inbound watch-party frame handling: `ui-ci`
  42339700757 failed attempt 1 with 11 deterministic syncplay inbound-decode
  reds (`src/api/syncplay.ws.test.ts` ×8,
  `src/stores/useSyncPlayStore.actions.test.ts` ×2,
  `src/stores/useSyncPlayStore.join.test.ts` ×1). The erratum commit
  `1a9f5472` reverted the syncplay pin to `#v0.1.7` (the `@phlix/contracts`
  `#v0.5.7` half of that rotation was innocent and is kept) and turned CI
  green (`ui-ci` 42341836545, attempt-1 success). `v0.99.24` is the clean
  release cut atop that erratum tip, giving consumers a tagged dist whose
  behavior matches its claim.
- **Consumers: pin `#v0.99.24`, never `#v0.99.23`.** The pushed `v0.99.23` tag
  is a truthful historical record whose published `dist/` is known-bad (its
  tarball still carries the 0.1.8 client that can silently swallow
  play/seek frames); per pushed-tag law it is NOT moved or retired here.
  S181 pin-skew pressure keeps any consumer still on `#v0.99.22` red until the
  `.24` wave lands.
- **Content delta: none beyond the stamp.** No `src/` changes ride this cut —
  it ships exactly the erratum-corrected dependency state (syncplay
  `github:detain/phlix-syncplay#v0.1.7`, peel `1a80b1d1`; contracts
  `github:detain/phlix-contracts#v0.5.7`, peel `bedfe69b`; registry trio
  byte-ident at `5d1783a71a3c4e128b2021327cad3717` / `90b79e355055307d5ba2cc0ef98e2300` /
  `8c92c0703eae8a429c509ff16e0d185d`). `package-lock.json` carries only the two
  own-version echoes (npm@11, empty userconfig, lock-only install idempotent —
  zero graph drift). i18n catalogs HELD (533 keys).
- **Measured suite counts.** Baseline at the untouched erratum tip
  `1a9f5472`: full serial battery `vitest --no-file-parallelism` = 335 files /
  6,931 passing | 10 skipped, exit 0. At this ritual tree: the identical
  335 / 6,931 | 10, exit 0 (the release added and removed no tests). The
  version-rotation tripwires (`readme-version-currency` ×3, `dist-version-stamp`
  ×2) were measured RED at the bump-first state and rotated green by the README
  trio and the rebuilt `dist/` in this same commit.
- **`dist/` rebuilt IN THIS COMMIT.** Two consecutive full builds
  byte-identical (`diff -r` exit 0, 889 files); aggregate md5
  (`find dist -type f | sort | xargs md5sum | md5sum`) =
  `36f2e3a06ab44139155ecedc595ee9b3`. Entries old -> new: `phlix-ui.js`
  `5d5a0aca9035074096c96749c23afc9e → b000d72d5a93a9365682dc9a109f654c`,
  `player.js` `85645e4ba1567e2292ae969a726cd39c → b5bfb4c6ce951faf12cc95d5768a47dd`,
  UMD pair `5f010353c9612ffe30c8642237444d40 → d4e23ca8464e56a11dcc9d3ece1e5d7c`
  / `0a82cbe5713d799ebbe102ccaccac38b → ae409dea7d9fe9a34bedab838fa4e5b9`.
  Because the version literal is length-stable, exactly these four stamped
  files rotate and EVERY other dist file — all chunk carriers, all source
  maps, `style.css` `1cedbc441f64daa5abeef0d8ec45c3aa`, `player.css`
  `9e1f4f79bfd2da8b862bbc7c353eff01` — is byte-for-byte identical to the
  erratum tip's committed dist (verified via `git archive HEAD dist` diff).
  `dist:check` green post-commit.

## 0.99.23 — fix-forward erratum (2026-11-08)

- **Syncplay pin reverted to `#v0.1.7` — the `#v0.1.8` half of the release's
  pin rotation regresses the ui's inbound-decode contract.** The cut below
  rotated `@phlix/syncplay` `#v0.1.7` -> `#v0.1.8` (peel `d3cbfc7a`) alongside
  the innocent `@phlix/contracts` `#v0.5.6` -> `#v0.5.7`. The syncplay half is
  a behavior change to the vendored client: 0.1.8's dist adds hard gates — a
  `destroyed`-flag return at the inbound frame/dispatch and disconnect paths
  (`dist/phlix-syncplay.js` :261, :271, :358, :374, bracketing the new
  `destroy() { this.destroyed = !0; ... }` at :371), a `protocol_version` frame
  guard (~:384) that drops frames as `malformed` unless the field is an integer
  <= 1, a fail-fast `parsePasswordHash`, a seek-flush timer re-arm guard, and a
  `syncSample` null-offset branch inversion. Three ui test files exercise the
  post-close / legacy-contract frame paths the gates swallow, deterministically
  red at the release tree (local serial, 3 files: 11 failed | 125 passed):
  `src/api/syncplay.ws.test.ts` (8), `src/stores/useSyncPlayStore.actions.test.ts`
  (2), `src/stores/useSyncPlayStore.join.test.ts` (1). CI agrees: `ui-ci`
  42339700757 attempt 1 failed with the identical signature on both test shards
  (167 + 168 files reconcile to the 335-file suite; `static` green — the
  rotation-era pin guards and type gates were genuinely green). The same trio at
  the pre-ritual tip `43b2acd6` in a control worktree measures 136/136 green.
  Adopting 0.1.8 therefore requires a ui inbound-decode re-baseline source wave,
  not a dependency rotation inside a release ritual; it is banked back to the
  consumer/behavior wave.
- **Forward-record correction.** The `## 0.99.23 - 2026-11-08` entry below
  states "Measured suite counts at this tip: full serial battery 335 files /
  6,931 passing | 10 skipped — identical to the pre-ritual baseline re-derived
  at `43b2acd6` in this worktree"; the release commit's message makes the same
  claim with "exit 0". Those are the BASELINE tree's true figures, quoted from
  the baseline log's tail instead of the release-tree run's (a self-phantom;
  disclosed here). The release tree actually measured 3 failed | 332 passed
  files (335), 11 failed | 6,920 passed | 10 skipped, exit 1 — exactly the 11
  syncplay reds above, which `ui-ci` independently attested red at the same
  sha. "The ritual added and removed no tests" remains true, and the six
  rotation reds the entry names were genuinely fixed — what the entry could not
  see was the eleven unnamed behavioral reds the syncplay runtime rotation
  caused. The historical line stands as written per the verbatim-history law;
  this entry is the correction.
- **The fix.** `package.json` syncplay spec back to
  `github:detain/phlix-syncplay#v0.1.7` (peel `1a80b1d1cbb6d63aa4d3dce0001ff21ac5e85b4d`);
  `package-lock.json` rotated back 4+/4- by an npm@11 install with an empty
  userconfig (spec echo `#v0.1.8` -> `#v0.1.7`, node `version` 0.1.8 -> 0.1.7,
  `resolved` -> the 0.1.7 peel, `engines.node` `>=22.12.0` -> `>=18.0.0`);
  `node_modules` materialization re-verified byte-identical to the `v0.1.7` tag
  (`dist/phlix-syncplay.js` md5 `c399c3b428b75e7bd16335a2db88f605`). The
  `@phlix/contracts` `#v0.5.7` half of the rotation is KEPT — registry trio
  byte-identical across the two tags (`error-codes.json` `5d1783a71a3c4e128b2021327cad3717`,
  `mcp-scopes.json` `8c92c0703eae8a429c509ff16e0d185d`, `server-route-manifest.json`
  `90b79e355055307d5ba2cc0ef98e2300`; the v0.5.7 delta is coordinate docblocks +
  additive internal exports) — and the release commit's S447 guard/era rotations
  (`contractsPin.test.ts` + five prose cites) are true and stay. Version number
  and the README currency trio stay `0.99.23` — the fix ships inside the same
  version; the pushed `v0.99.23` tag (peel `6618d436`, its `dist/` carrying the
  0.1.8 client) is NOT moved or re-cut by this lane (law): its disposition —
  supersede by a `v0.99.24` cut atop this tip, versus retire — is an owner call
  recorded in the lane register, and consumers are advised to cascade to
  whichever tag the owner blesses rather than to `#v0.99.23` as-is.
- **Measured suite counts at this tip (settled fix tree):** full serial battery
  `vitest --no-file-parallelism` = 335 files all passing / 6,931 passing |
  10 skipped, exit 0 — exact parity with the pre-ritual baseline; the three
  regressed files re-run as an isolated serial trio twice on this tree: green
  136/136, 136/136 (the `43b2acd6` control measured the same 136/136).
- `dist/` rebuilt IN THIS COMMIT for the reverted tree: two consecutive full
  builds byte-identical (`diff -r` exit 0); aggregate md5
  (`find dist -type f | sort | xargs md5sum | md5sum`) =
  `b9b445e4e3c39f0c3a41093f08549993` (889 files). Entries: `phlix-ui.js`
  `5d5a0aca9035074096c96749c23afc9e`, `player.js` `85645e4ba1567e2292ae969a726cd39c`,
  UMD pair `5f010353c9612ffe30c8642237444d40` / `0a82cbe5713d799ebbe102ccaccac38b`;
  `style.css` `1cedbc441f64daa5abeef0d8ec45c3aa` and `player.css`
  `9e1f4f79bfd2da8b862bbc7c353eff01` held. The six Player/SyncPlay chunk
  carriers revert byte-for-byte to their pre-rotation names
  (`PlayerPage-CjKjMmhk.js`, `PlayerPage-DeYX0jWD.cjs`, `SyncPlayModal-DBvQpUt5.js`,
  `SyncPlayModal-B7Pu_9-r.cjs`, `SyncPlayPage-B269IX0l.js`, `SyncPlayPage-Da5qHAWd.cjs`
  + maps; per-file md5 equality against the `43b2acd6` dist verified) — those
  chunks carry no contracts bytes — while the entry bundles carry the
  `contracts` v0.5.7 rotation and the 0.99.23 stamp. `dist:check` green
  post-commit.

## 0.99.23 - 2026-11-08

### Release — 8 commits since the `v0.99.22` cut (`a4ede939`): the review→fix campaign's ui tail — the w14 L3 focus-custody / error-recovery / form-UX / configured-router-base batch, the w12 L2 README-truth wave with its registry-shape, route-total and highlight-string tripwires, the w13 L1 export / playlist / shuffle cures and README de-ledgering, the w11 L9 auth-expiry UX listener + card-action wiring + complete-escape JSON highlight + gated D-pad hover arms + README currency gate (and its lift-coupling forward-fix), the w03 L2 loading-focus / accessible-name / copy batch, the w02 L3 `noopener` census gate and doc truths, and the w01 L7 copy case/voice + tokenStore storage guards — folded verbatim from the pending Unreleased lane blocks below (house TW-ui law: bodies untouched, lane headers demoted `## Unreleased` to `###`). Dependency pins advanced at this cut — see the pins section. `dist/` rebuilt IN THIS COMMIT, bundle-substantive (the version stamp plus the rotated dependency runtimes).

### Dependency pins — estate rotation: `@phlix/contracts` `#v0.5.6` → `#v0.5.7` (annotated tag `eee7e776`, peel `bedfe69b`) and `@phlix/syncplay` `#v0.1.7` → `#v0.1.8` (annotated tag `b150e236`, peel `d3cbfc7a`) — both github TAG pins, both peels re-verified against `git ls-remote` at this cut

- Contracts `v0.5.7` is the cite-currency release: the registry bytes this package consumes are BYTE-IDENTICAL across the two tags — `dist/error-codes.json` md5 `5d1783a71a3c4e128b2021327cad3717`, `mcp-scopes.json` `8c92c0703eae8a429c509ff16e0d185d`, `server-route-manifest.json` `90b79e355055307d5ba2cc0ef98e2300` (the vendored manifest copy under `src/api/test/` unchanged). The `ErrorCode` union and the 205-code catalog are UNMOVED, so zero message-catalog or registry pins rotate on this side; the tag delta is coordinate-re-anchored docblocks plus additive internal/route-manifest exports (additive only, no public-surface removal).
- Syncplay `v0.1.8` is the dialect-chain client release (green upstream through the estate's syncplay waves): the `SyncPlayErrorCode` union is byte-identical and the published declaration delta is private members only, but the client RUNTIME carries the protocol-dialect cures — and the syncplay client is bundled into this package's entry/player chunks, so `v0.99.23` consumers receive those fixes through this pin. The tag also raises the package's node engines floor to `>=22.12.0`; this repo's toolchain and every CI leg already run Node 24, so the floor is documentation-truth, not a new constraint here.
- Lock surgery was run with npm 11 under an empty userconfig; the `package-lock.json` delta measured at 9+/9−: the two own-version echoes, the two root dependency-spec echoes, the two node `version` + `resolved` pairs (resolving exactly to the verified peels above), and the syncplay `engines` line. No hoist or resolution-graph drift.
- Era pins rotated from measured red, never preemptively blessed: the rotation reddened exactly six tests — three `@phlix/contracts` pin-guard assertions (the TAG-pin regex, the peel anchor, the lock version field) and the three README currency stamps — all rotated in this commit; five v0.5.6-era prose cites (a login-form fixture comment, the registry test title, and three route-gate harness cites) carry the current era forward with their assertions unchanged (the byte-identical registry bytes prove the titles still describe truth). The syncplay side added zero reds: it has no era cites in-repo and its type surface is unchanged.

### Re-cut provenance — the vanished `v0.99.23` (honest forward-record)

An earlier lane cut and pushed a `v0.99.23` release, and both its tag and commit later VANISHED from origin — the rewind class registered for this repo's refs during the campaign. The vanished objects are unresolvable from origin today, so no sha of that attempt is recited anywhere in this entry; everything written here is provable by `git ls-remote` / `git cat-file` at the time of writing. At this cut `refs/tags/v0.99.23` is ABSENT on origin (the latest published tag is `v0.99.22`, peel `a4ede939`), `origin/master` is the eight-commit lineage above that peel, and that peel is a VERIFIED ANCESTOR of `master` — the history under this cut was never rewritten. This section is therefore the honest RE-CUT of the same version number atop the current, fully-attested lineage: the earlier attempt's lineage contains nothing absent from the blocks folded below.

- Measured suite counts at this tip: full serial battery 335 files / 6,931 passing | 10 skipped — identical to the pre-ritual baseline re-derived at `43b2acd6` in this worktree. The ritual added and removed no tests; the six rotation reds named above are green inside this count.
- `dist/` rebuilt IN THIS COMMIT carrying the `0.99.23` version stamp into the shipped bundles consumers vendor, plus the rotated dependency runtimes — **bundle-substantive, not stamp-only**. Two consecutive full builds byte-identical (`diff -r` exit 0); aggregate md5 (`find dist -type f | sort | xargs md5sum | md5sum`) = `1930df1d5d40ef25af431b899863e192` (889 files). Entries: `dist/phlix-ui.js` `db2d03556330c38ad7013fae070390c3 → 9fd8feb3a95e5537a0106c75ce512e5e`, `dist/player.js` `31cfc705408539abd69a5207b6648b1e → ead34451e9bcfd312a017795eeb43c3b`, UMD pair `c1b6ac7335e60d3c40b8dcd6910a2424 → b3536cd7a6c7f427faf5ee6604202d26` / `de77dbf132245da7e7b68e57cec68bd2 → 4346baf4dff4f8e283dfdad15aac59c3`. `dist/style.css` `1cedbc441f64daa5abeef0d8ec45c3aa` and `dist/player.css` `9e1f4f79bfd2da8b862bbc7c353eff01` HELD (the ritual touched no SFC). Six chunk carriers rotated with the syncplay/Player bundle graph (each `.map` following its chunk): `PlayerPage-CjKjMmhk.js → PlayerPage-4c1VyaCv.js`, `PlayerPage-DeYX0jWD.cjs → PlayerPage-BApZhoxS.cjs`, `SyncPlayModal-DBvQpUt5.js → SyncPlayModal-eTm6_KIy.js`, `SyncPlayModal-B7Pu_9-r.cjs → SyncPlayModal-DwMq2siv.cjs`, `SyncPlayPage-B269IX0l.js → SyncPlayPage-BuG5S7WB.js`, `SyncPlayPage-Da5qHAWd.cjs → SyncPlayPage-CuBbgeXI.cjs`; every other dist file byte-identical. `dist:check` green post-commit.

### w14 L3 2026-11-08 (CU-108/CU-109/CU-110/CU-111/CU-112/CU-114 + folded w12 L2 info rows)

Review-cure batch (the `.reviews/2026-11-04/` ui webux register; seventh fix wave). Six
behavior cures across focus custody, error recovery, form UX, and router-base honesty —
each with red-first or mutation-toothed pins; the committed bundle is rebuilt (src moved),
determinism proven ×2 (`diff -r` zero) with identities disclosed at the end.

- **CU-108** the hide-on-scroll header no longer strands keyboard focus off-screen:
  `useHeaderHideOnScroll` accepts the bar element and reveals the bar when focus enters
  it, and suppresses hiding while focus stays inside it; a `reveal()` handle re-bases the
  scroll delta. `AppLayout` passes the bar ref. Five new pins (four composable, one
  mounted-layout) prove reveal-on-focusin, suppression, late-attach re-arm, and re-base.
- **CU-109** `LibraryPage` can no longer show "failed to load" and "No media found" at
  once: the grid is now the `v-else` of the error `EmptyState`, so a failed load renders
  exactly one message. The existing retry-pin was extended (assertion-only).
- **CU-110** the four music pages' error panes (artists, artist, tracks, library-albums)
  gained the album page's wired-retry treatment (their register sibling had one): each
  Retry button re-invokes the page's own loader (and the library page retries the view
  actually in focus), so recovery is offered, not decorative. Four tests arm the failure,
  click, and prove the listing returns.
- **CU-111** inline validation errors clear the moment the field they point at is edited
  (`LoginForm` 2 watches, `SignupForm` 4, admin `UsersPage` create-form 3), and signup's
  confirm arm splits required-vs-mismatch — an empty confirm says it is required instead
  of claiming a mismatch it never checked. New catalog leaf `auth.confirmPasswordRequired`
  in all seven locales; measured UI-chrome catalog size moved 532 → 533, and the three
  prose tripwire sites (`src/i18n/errors.ts`, `src/i18n/errors.test.ts`, README) rotated
  from their measured red in this same change. Consumers re-vendoring the next tag will
  rotate their locale-equality pins (disclosed for that wave). Four tests.
- **CU-112** the open-redirect guard generalizes to the CONFIGURED SPA root:
  `safeRedirect(value, base = '/app')` checks the prefix the routes are actually mounted
  at, `LoginForm`/`SignupForm`/`ConnectPage` pass `config?.routerBase ?? '/app'`,
  `AcceptInvitePage` derives every hop (login/signup redirects and shared-with-me) from
  the same base — zero hardcoded `/app` literals left in it — and `buildRoutes` aligns
  with the logout-path law (`??`, so an explicit `''` is an honest document-root mount,
  home route `/`). Default `'/app'` behavior is byte-identical; the old datasets are
  untouched and thirteen new pins cover custom base, root mount, and derivation.
- **CU-114** `ConnectPage`'s origin-confirm `alertdialog` (armed after address submit,
  previously outside the focus path entirely) now receives focus on its Continue action
  and is named via `aria-labelledby`; the focus-landing test proves `document.activeElement`
  lands on it and the label resolves.
- **Folded/banked** (from `REVIEW-w12L2ui.md`): README's locale-framing sentence was the
  dotted-subset half-truth the review flagged — it now states the full shape (205 error
  strings per locale: 129 dotted + 76 flat; 1,435 across the seven catalogs); the fold
  rides the 533 rotation above (README entered the change anyway). Banked with
  attestation: the M4 mutation-log wording nit (no repo change needed), the unpinned
  `#v0.5.6` prose token (a currency-gate design question, not a defect), and the
  LogsPage string-companion doctrine (adjudicated FOR its lane).
- **Bundle identity** (rebuilt; determinism `diff -r` ×2 zero): `dist/phlix-ui.js`
  `5196f57bbdef18073bdc13c992743842 → db2d03556330c38ad7013fae070390c3`, `dist/player.js`
  `66be3d1041989c1ee1238bc47ef40004 → 31cfc705408539abd69a5207b6648b1e`, `dist/style.css`
  `1ad6b48d5225cb1379a994030b9f796c → 1cedbc441f64daa5abeef0d8ec45c3aa`, UMD pair
  `12e14c4d442f53db05ad8c45a73f8bfa → c1b6ac7335e60d3c40b8dcd6910a2424` /
  `a8e86238b752235ed13fb7556f4fe294 → de77dbf132245da7e7b68e57cec68bd2`, `dist/player.css`
  `9e1f4f79bfd2da8b862bbc7c353eff01` HELD. 130 hash-named lazy chunks rotated (260
  file-pairs), the Player page carrier among them: `PlayerPage-zfZ5G8aN.js`
  `304ce411c6c3d0872e11ec805926ce7d → PlayerPage-CjKjMmhk.js c7e62d651d812411c13d25c0ea231f7c`
  (+ cjs `BCWXNU7O → DeYX0jWD`).
- **Gates**: serial suite 335 files / 6,904 → 6,931 passing, 10 skipped unchanged
  (+27 pins attributed above); `vue-tsc` type-clean inside both builds; `eslint` RC=0;
  `dist:check` green post-commit (a third build dirty-free).

### w12 L2 2026-11-07 (CU-084/CU-087/CU-098/CU-100/CU-120 + banked w11 L9/w13 L1 rows)

Review-cure batch (`.reviews/2026-11-04/` ui registers, sixth ui wave). Documentation
currency plus two tripwires that make the corrected claims self-enforcing; no shipped
behavior changed, so the committed bundle is byte-identical (proven ×2).

- **CU-084** README error-catalog section: "205 codes / 37 domains" was a figure readers
  could not reproduce — the sentence now defines the shape mechanically (a code's domain
  is its dotted path up to the final segment; 129 dotted names collapse into 37 distinct
  domains, 76 are flat). Two new pins in `src/i18n/errors.test.ts`: a literal registry-shape
  pin (129/76/37, derived from `ERROR_CODES`) and a README-verbatim claim check, so a
  registry rotation reddens until the prose rotates with it.
- **CU-087** README route enumeration: the 404 catch-all is *named* (`catchall`, position
  already pinned) — the sentence now says "a named 404 catch-all" and states the totals
  (twenty hub / nineteen server). New count pin in `src/app/createPhlixApp.test.ts`; the
  mutation that makes the hub-only MCP route unconditional reddens it with its two
  neighbours.
- **CU-098** Playlist-vs-Collections vocabulary reconciled in the two README surfaces that
  enumerate them: the member-facing playlist routes note the server entity is named
  *collection* end to end, and the admin-surface paragraph states the Collections page is
  the playlist-management surface over that same data.
- **CU-100** README admin enumeration label now matches the registry source of truth:
  "Watch history" (was "Watch History").
- **CU-120** README refresh checklist pointed at the "install-example pin (Quick start)" —
  the pin lives under Install; the pointer follows.
- **Banked rows**: the w11 L9 LogsPage non-JSON-escape leg cure was already landed by
  w13 L1 (attested); this lane adds the string-level companion pin on `highlightJson`'s
  own output (entity-exact, per the file's doctrine that the DOM hides entities), and
  re-proved both legs by mutation — stripping either leg's `escapeHtml` call reddens both
  pins. Stale-era carrier-hash assertions: grep-clean (zero hits; the split-gate uses
  hyphen-anchored prefixes). README version trio (Status / install pin / locale era) is
  consistent at `v0.99.22` and left untouched for the gate that enforces it.

### w13 L1 2026-11-07 (CU-088/CU-091/CU-092/CU-122/CU-123/CU-124 + banked w11 L9 minors)

Review-cure batch (`.reviews/2026-11-04/` ui registers, fifth ui wave). Red-first: each
new-behavior pin measured failing at the parent; the inherited-behavior pins proven by
mutation (each mutant reddens exactly its own test).

- **CU-123** README de-ledgering: eleven internal ticket coordinates (S298, R12-02 ×2,
  S532, R-UI-10, S82 ×2, the server-W2-wave sentence, S263, S144, S324, NOTE (H0), the
  reviewer-persona roster line) rewritten as behavior prose — public docs no longer
  point readers at a ledger they cannot open.
- **CU-122** errors-section wording: "bundle" carried two meanings in one paragraph —
  the seven message locales and the seven per-locale error catalogs are now named
  "locale tags" / "error catalogs" where the sentence means those.
- **CU-124** Quick start deflooring: the route-enumeration/transport/browse-theory
  paragraphs that made booting a two-screen digression moved verbatim into a new
  "Hosting" subsection after the composite config example; Quick start is the six-line
  boot path plus a pointer.
- **CU-088** `src/index.ts`: `ConnectCandidate` re-exported from the package root — the
  README's `connectScan` row documented an import type that was not importable. The row
  now states the real surface.
- **CU-091** `PlaylistDetailPage.vue`: header Play button starts the list at its first
  title through the exact same resolve path as a card Play (series tiles still resolve
  to next-up/resume). Read-only shared playlists keep Play — manageability gates
  writes, not watching (pinned).
- **CU-092** `MediaCard.vue` + `MediaDetail.vue`: the ⋯-menu Shuffle toasted "Shuffle
  play started." while playing nothing — the endpoint is a pure picker returning
  `{shuffled_ids, mode}` and starts no session. Both handlers now open the player at
  the first shuffled id when the host mounted a player route, toast "Shuffle queued."
  when it did not, and "Nothing to shuffle-play." on an empty pick. The
  `ApiClient.shufflePlay` return type was fiction (`{message}`); it now matches the
  server wire truth.
- **Banked w11 L9 minors**: a third `LogsPage.test.ts` pin puts payloads in the two
  inter-match `escapeHtml` legs the existing pair never exercised (mutating either leg
  to raw-reds exactly this test); per-page supersede clones on `PlaylistDetailPage` and
  `SearchPage` mirror BrowsePage's law so a stale-resolve regression on either page
  reddens a test on that page (stale-leg mutation killed both).

Zero new i18n keys (the touched toasts follow the existing raw-English menu-copy
posture), so consumer locale equality-PINs do not rotate this wave.

### w11 L9 2026-11-07 (CU-079/CU-081/CU-089/CU-090/CU-102/CU-107)

Review-cure batch (`.reviews/2026-11-04/` ui registers, fourth ui wave). Red-first:
each pin measured failing at the parent commit before its src cure.

- **CU-107** auth-expiry UX: `expireSession` in `src/api/client.ts:835` broadcasts the
  window `phlix:auth-expired` event and the auth store nulls its state, but nothing
  ever listened — an expired session left the SPA parked on a dead page with silent
  failures. `PhlixApp.vue` now owns the listener: a warning toast on
  `auth.sessionExpired` (new key, catalogs 531→532, prose pins rotated from measured
  red) and, off the login route, a `router.replace` to login carrying
  `query.redirect = fullPath` — the same handoff shape `authGuard` uses. Registered
  window-guarded, removed via `onScopeDispose`.
- **CU-089** `SearchPage.vue`: the results `MediaGrid` bound only match/refresh —
  card play / info / watchlist / mark-watched / choose-poster / remove emissions went
  nowhere, so search hits were display-only. All six handlers are wired to the
  `BrowsePage` protocol: abort-supersede `resolvePlayable` play into the player
  route, route-or-toast info, state-READ toasts for watchlist/mark-watched (the card
  already toggled the store itself — re-toggling would double-flip), and the
  admin-only PosterPicker + delete ConfirmDialog modals.
- **CU-090** `PlaylistDetailPage.vue`: same story smaller — the playlist drawer’s
  `MediaCard`s were bound to nothing. Play/info/watchlist/mark-watched now follow the
  same protocol (through the page’s `getClient()` injection seam); no admin modals,
  per the register’s scope. Hydration calls join `load()` so the cards know real
  state.
- **CU-102** `LogsPage.vue` `highlightJson`: fed markup fragments to a `v-html` sink
  after a hand-rolled 3-entity escape (`&` `<` `>` — no quote entity), so the
  `"key": "value"` decoration relied on raw `"` staying raw. Rewritten to route every
  inter-match and captured fragment through the file’s complete 5-entity `escapeHtml`;
  the span taxonomy is unchanged. The `escape-html-quotes` gate gained a second law:
  every `src/` function that builds `<span class=` markup must escape with all five
  entities (or delegate to a complete `escapeHtml`) — this builder was the living
  exception.
- **CU-079** `MediaCard.vue` remote/latch fix: D-pad navigation synthesizes `:hover`
  on the focused card and the pointer never “leaves”, so the lift transform, ring
  and revealed action bar stayed latched on stale cards. All seven `:hover` arms moved
  inside `@media (hover: hover)`; the `:focus-within` keyboard twins stay ungated (the
  only visible affordance on a remote), and the reduced-motion rules stay ungated as
  cancel-only declarations. A structural gate (`media-card-hover-guards.test.ts`)
  parses the stylesheet and reddens any future ungated `:hover`.
- **CU-081** README version stamps sat three releases stale (`v0.99.15` Status line,
  install pin, era parenthetical vs shipped `0.99.22`). All three rotated; the new
  `readme-version-currency.test.ts` pins each stamp to `package.json.version` with
  anti-vacuous exact-count asserts, so the next release fails CI until the README
  follows it.

Consumer impact: the locale catalogs gained `auth.sessionExpired` (532 leaves) — the
`PhlixMessages` type in the published `dist/i18n/*.d.ts` widens accordingly, and the
tizen/windows consumer suites that pin their vendored catalog hashes must rotate at
the next re-vendor. `dist/` rebuilt deterministically (×2 byte-identical) and
committed in this same commit; chunk hashes rotate through the shared-module graph.

### w03 L2 2026-11-06 (CU-071/CU-117/CU-118/CU-119/CU-121/CU-125)

Review-cure batch (`.reviews/2026-11-04/` ui registers, third ui wave). Red-first:
each pin measured failing at the parent commit before its src cure.

- **CU-117** `Button.vue`: while `loading`, the button no longer sets the native
  `disabled` attribute — native disabling drops the element from the sequential
  focus order, so focus on a submit-as-you-save button vanished to `<body>` the
  instant loading began (mid-save blur loss). Loading now announces
  `aria-disabled="true"` + `aria-busy` and blocks activation through a capture
  click guard plus a submitter-aware form-submit guard (own submissions die,
  other controls in the same form are untouched). The explicit `disabled` prop
  keeps its native-attribute contract. Loading wears the disabled look via
  `.is-loading` CSS.
- **CU-118** `UserMenu.vue`: sign-out stopped double-navigating. `useAuthStore.logout`
  already routes to the login path; the extra `router.push` that followed raced it.
  `logout()` is now the sole navigation owner (menu links unaffected).
- **CU-119** `Tabs.vue`: the scrollable tab panel (`tabindex="0"`) had
  `:focus-visible { outline: none }` with nothing replacing it — keyboard users
  got a focused scroll region with no visible cue. It now draws the house
  inset accent ring.
- **CU-071** i18n copy law: five period-terminated body strings were being
  rendered as EmptyState `<h3>` titles (`playlist.loadError`, `season.loadError`,
  `parental.loadErrorSchedules/Tags/StreamLimits`). Added period-less `*Title`
  twins to all seven catalogs (526→531 keys, mirrors +6×5, prose pins rotated)
  and switched the five title call sites to them; the toast/error-message sites
  keep the period-ended bodies. A copy-law tripwire test now walks every
  `t()`-bound `:title` across all seven catalogs, failing on terminal punctuation.
- **CU-121/CU-125** README: ToC orphan fixed (removed the lone `h3` Pluralization
  entry; added the missing `License` link) and the dev quick-reference block
  gained the Gallery URL (`http://localhost:5173/src/dev/gallery.html`, probe-
  verified) plus the missing `test:coverage` line.


> **On the plan-document anchors below.** Many entries cite `plan_updates.md` / `updates.md` and
> `S<number>` identifiers. Those plan docs are the estate update program's wave ledgers; they were
> never files in this repo and now live in the docs site's archive: `phlix-docs/docs/old/`
> (`plan_updates.md`, `updates.md`, and the per-feature `plan_updates_*_blueprint.md`). The `S`
> numbers are estate-wide and shared with phlix-server / phlix-hub.

### w02 L3 review-cure batch 2026-11-07 (CU-085/CU-086/CU-099/CU-101/CU-113 + folded w01 L7 residuals)

- **CU-101 (ui__secaudit #1):** `BookDetailPage.vue`’s download `window.open` was the sole
  sink omitting the `'noopener'` windowFeatures argument — an opened external destination
  (server `download_url`, admitted to ANY http(s) origin by `safeHref`) kept a
  `window.opener` handle back to the SPA tab (reverse tabnabbing). Now `'_blank',
  'noopener,noreferrer'`, matching the house form of the other five sites. The two
  call-shape pins rotated in the same commit from measured red, and a new estate-wide
  tripwire — `src/__tests__/window-open-noopener.test.ts` — enumerates every `window.open(`
  call under `src/`, requires the `noopener` features argument at each, and pins the exact
  per-file census so an unreviewed new sink reddens before any reviewer has to notice.
- **CU-113 (ui__webux #8):** the FilterBar genre Combobox passed no `label`, leaving the
  only nameless edit field on the main browse surface (WCAG 4.1.2 — announced “blank,
  edit text”). It now carries `label="Genres"`, the same accessible-name-equals-visible-
  heading pattern as Sort by / Year from / Year to / the Type and Rating groups. Red-first
  pin in `FilterBar.test.ts`.
- **CU-085 (ui__docmaint #5):** the README pluralization section licensed an “allowed
  deviation” for `player.subtitleDownloads` that no longer exists — the shipped English
  catalog carries the compliant two-segment pipe form (`{count} download | {count}
  downloads`, `src/i18n/messages.ts:304`), mirrored by the inflected locales with `ja`
  collapsing. The paragraph now states the truth: no key is exempt.
- **CU-086 (ui__docmaint #6):** the PhlixAppConfig README guard-test header narrated
  “11 of the 23 real fields” as open prose; the interface declares 24 today. The count is
  now explicitly authoring-time history, with the law restated: the guard compares
  against the live interface, never against the comment.
- **CU-099 (ui__pm #4):** the ♿ WCAG 2.1 AA / axe-clean headline outruns CI reality for a
  reader who stops at the feature bullets — the a11y harness is on-demand, disclosed only
  at README bottom. The bullet now carries the qualifying clause (verified by the
  on-demand suite, not the blocking gate). Scheduling the suite was NOT taken in this
  lane: the visual/a11y baselines are environment-fragile by the same disclosure, and a
  weekly-cron workflow plus its pin-gate are a CI-policy change beyond a fix lane.
- **CU-105 (ui__secaudit #5) — attested, held:** `socketHint.ts` accepting `ws://` is
  deliberate operator-seam policy, not an oversight, with the proof on the line: the
  admitted grammar (`src/api/socketHint.ts:59`) mirrors the hub’s server-side
  `configuredSocketBaseUrl` validator by wire-contract law (`socketHint.ts:53-58`), the
  seam is fail-soft by its own header doctrine (`socketHint.ts:20-30`, “never as console
  noise by default” `:34-36`), no secret ever rides the URL — the bearer travels in the
  `Sec-WebSocket-Protocol` handshake (`src/syncplay/syncplay.ts:672` `buildWsProtocols`,
  `src/api/hubRelay.ts:246-248`) while the URL slots carry only room/serverId
  (`syncplay.ts:630/641`, `hubRelay.ts:159/163`); the page-derived legacy path escalates
  scheme with the document, and the acceptance of `ws://` for localhost/LAN is an
  intentional pin (`src/api/socketHint.test.ts:47/50`). Tightening the admitted scheme is
  a bearer-dial policy call owned above this package; behavior left untouched.
- **Folded from review w01 L7 (minor 1):** the same-class Title Case modal action buttons
  its CU-072 rotation left standing now follow COPY LAW 1 — `Create Invite` →
  `Create invite` (InviteLinksPage) and `Submit Request` → `Submit request`
  (RequestsPage); ten label pins rotate in the same commit from measured red.
- **Folded from review w01 L7 (minor 2):** the direct-render voice sweep is completed —
  `PlayerPage.vue`’s authored `!mediaItem` string becomes “Couldn’t load media item”
  (pins rotate; the `not.toContain` twin rotates in the same direction, it cannot
  redden — disclosed), and `PhotoSlideshowPage.vue`’s verbatim twin becomes
  “Couldn’t load image”. The `errMessage`-class fallbacks (`playerErrors.ts`) stay the
  documented skip.
- **Folded from review w01 L7 (infos):** `PhotoViewPage.vue`’s catch fallback gains the
  skip-boundary comment the HomeRow comparison demanded (label slot vs message slot),
  and `tokenStore.ts`’s header states both multi-tab caveats the probes surfaced
  mechanically — a degraded clear is only session-scoped (erase residue can be
  re-adopted by a fresh instance; durable erase-under-duress is host custody’s job),
  and post-latch the mirror outranks an external tab’s fresher storage writes.

### w01 L7 review-cure batch 2026-11-06 (CU-072/CU-073/CU-074/CU-075/CU-078/CU-083)

- **CU-072 (ui__copywriter #2):** inline button copy follows COPY LAW 1 — `New Invite` →
  `New invite` and `New Request` → `New request` in the InviteLinksPage/RequestsPage header
  buttons and PageHint strong text (the modal titles were already sentence case). The exact-label
  test pins rotate in the same commit.
- **CU-073 (ui__copywriter #3):** the retired `Failed to` voice leaves the direct-render copy — the
  Player’s similar-titles panel now says “Couldn’t load similar titles. Please try again.”, the
  PhotoViewPage broken-image caption “Couldn’t load image”, and the HomeRow error fallback now
  matches its adjacent toast. `errMessage(e, …)`-style exception-message fallbacks stay the
  documented skip; `PhotoViewPage.vue`’s catch fallback is deliberately untouched.
- **CU-074 (ui__copywriter #4):** a docblock on `itemActions.resumeProgress` pins the settled
  noun/verb pair — the rail is “Continue watching” (noun), the action is “Resume” (verb) —
  deliberate Netflix idiom, not drift.
- **CU-075 (ui__copywriter #5):** COPY LAW 2 prose now states the real mandate — each locale ships
  its locale-appropriate typographic quote set (English `’`/`“ ”`, German `„ “`, …); what is banned
  in every locale is the straight `'`/`"`. Comment-only.
- **CU-078 (ui__crossfe #3 + ui__fedev #5):** `LocalStorageTokenStore` cannot throw at a host — the
  constructor feature-checks `window.localStorage` (SSR and storage-disabled webviews start with no
  storage), every method try/catches its storage touch, and the first failure migrates the still-
  readable keys and latches custody to an in-memory mirror: a degraded session lives until reload
  while login never crashes. Four degradation tests pin the contract.
- **CU-083 (ui__docmaint #3):** README config table — `defaultTheme?` is typed `ThemeName`, the open
  string alias it actually is (built-in ids and plugin themes both ride the seam), matching
  `src/app/types.ts`.

## 0.99.22 - 2026-11-06

### player: presented frame rate restored — the playing path no longer re-rasterises live CSS blurs (2026-11-06)

- **Symptom (field report, honeypot, Firefox on an RTX 3060 Ti):** every title — direct play
  and HLS alike — looked like 5–10 fps. `getVideoPlaybackQuality()` showed the decoder fine
  (240 frames decoded per 10 s, 0 dropped) while `requestVideoFrameCallback` counted only
  ~6–9 presented frames/s: the compositor, not decode/network/server, was the bottleneck.
  In-page A/B on the reporter's machine: baseline 8 fps, all page filters off 24 fps; the
  full-page poster blur alone was the largest share (8 → 22), the glow blur, the frosted
  chrome and the poster's `mask-image` each a few fps more.
- **PlayerPage poster backdrop** (`src/pages/ambientBackdrop.ts`, new): the poster is
  pre-rendered ONCE into a 64px-wide page-aspect canvas with the same `blur + saturate(1.35)`
  and the old radial `mask-image` fade baked in (`destination-in`), then shown stretched
  with **no CSS filter and no mask** (`.player-page__ambient.is-preblurred`). Any failure
  (no 2D context, decode error, tainted canvas) returns `null` and keeps the previous CSS
  path verbatim.
- **AmbientCanvas glow:** each ~4 Hz sample now paints the three glow layers, blurred, into
  a small bitmap (`paintAmbientGlow`, transparent feather pad so the soft edge the CSS blur
  produced is kept) shown with `filter: none` (`.player__ambient.is-bitmap`). Geometry is
  single-sourced in `ambientGlowLayers()`; `ambientGradient()` output stays byte-identical
  (pinned) and remains the fallback.
- **Hidden chrome:** the chrome hides by `opacity: 0` only (it must stay Tab-focusable), and
  an invisible `backdrop-filter` is still computed over the playing video every frame — the
  frost is now dropped while `.is-chrome-hidden` (after the fade-out on the big play button).
- Measured: headless Firefox A/B of the built SPA against the live server, same title,
  2 rounds — old bundle 17.4 / 16.9 presented fps, new 23.6 / 23.9 (source 23.976).
- Pins: `ambientBackdrop.test.ts` (8, new), `ambient.test.ts` +2 (layer geometry +
  byte-identical gradient, bitmap painter box mapping), `AmbientCanvas.test.ts` +2
  (bitmap mode drops the filter; encode failure falls back to the CSS gradient).

## 0.99.21 - 2026-11-06

### Release — 1 commit since the `v0.99.20` cut (`e48d8d02`): the theme server-persistence wave `16431658` (four coordinated cures: per-user theme choice persisted to phlix-server via new `themeSettings` API + `useThemeSyncStore` — once-per-login adoption with the server-wins rule, 1 s-debounced coalescing PUTs, echo-suppressed loop guard, silent hub-404 degrade in both directions; `.aps__hint` disclosures for catalogue/sync failure; force-refresh catalogue load on mount so a freshly enabled plugin appears without reload; an honest per-user note on enabled `ui-theme` plugin cards). Folded verbatim from the pending Unreleased lane block below (house TW-ui law: bodies untouched, lane header demoted `## Unreleased` to `###`). No dependency-pin changes at this cut: contracts `#v0.5.6` and syncplay `#v0.1.7` held (lock diff = the two own version echoes only).

- Measured suite counts at this tip: full serial battery on the cure tree ran **331 files / 6835 passed / 10 skipped (exit 0)** — the 0.99.20 floor (329/6797/10) + 2 new test files + 38 new pins + 1 disclosed golden rotation (the empty-apiBase mount now also fetches `/api/v1/users/me/settings`). That battery predated the `0.99.20 → 0.99.21` stamp bump; `src/test/build-pins.test.ts` + the full `src/i18n` directory re-ran **185 passed (exit 0)** after the bump AND the dist copy-in (M-UI-23 reads the live package.json, not dist), and `vue-tsc --noEmit` exit 0 rode inside the build itself. Red-first/mutation evidence carried in the lane block below (10F/124P before implementation; kills exactly 4/2/1, zero collateral).
- `dist/` rebuilt IN THIS COMMIT, built from a temp worktree pinned at the cure commit so a sibling lane's uncommitted foreign WIP in the shared tree could not leak into the shipped bundle (precedent: the 0.99.20 cut's temp-worktree law). Two consecutive full builds byte-identical (`diff -r` exit 0); aggregate md5 `'find dist -type f | sort | xargs md5sum | md5sum'` = `34c01469d35a5de87eb55ba487ae5368` (**888** files — 886 + the two new declaration files `dist/api/themeSettings.d.ts` `5032f20df9b2f6bfd63daa5f7c392f84` and `dist/stores/useThemeSyncStore.d.ts` `6ed30e5d6cce673197874bb003babfa6`). Entry bundles now carrying the `0.99.21` stamp (zero `0.99.20` residue): `phlix-ui.js` `7e4c16b5b1bd3c2630e8c1435875f992`, `player.js` `fcb3596cf78dc7ecf67228b18b31152e`, `phlix-ui.umd.cjs` `02e3caac0c3aec94478155fd3907d1d3`, `player.umd.cjs` `d0442d37107e6a7e0b1ef3f9b07346c1`. PlayerPage chunk names rotated with the theming graph now in its import closure: `PlayerPage-BTz2s3yI.js` `5b5ac8271efe2ab3ce8c808bc29ea326` (consumer bundle-grep rituals must expect the new carrier names). `dist:check` green on the committed tree.

### themes: server-side persistence of the theme choice + picker disclosures + force-refresh + per-user plugin copy (2026-11-06)

- **The picker now persists `theme` to the server (the web-portal half of the
  per-user theme contract).** phlix-server validates `PUT /api/v1/users/me/settings`
  (body `{theme}`) against BuiltInThemes ∪ ThemeSourceRegistry — unknown/fossil ids
  get a flat 400 `{"error"}` — and `GET` (envelope `{settings:{…}}`) carries the
  `theme` key ONLY while a set string is held server-side (both read from
  phlix-server `7d15183b` disk). `src/api/themeSettings.ts` (new):
  `fetchThemeSetting`/`putThemeSetting` over the shared `ApiClient`; a missing,
  non-string or empty theme resolves to `null`; transport/auth failures REJECT by
  design so the store holds the single silent catch (and the hub 404-degradation
  law is checkable in exactly one place).
- **`src/stores/useThemeSyncStore.ts` (new) owns the three sync laws.**
  (1) Once-per-login adoption: an authenticated mount awaits the catalogue, then
  GETs; a server theme that is KNOWN (built-in or catalogue) and differs from
  local prefs is ADOPTED — prefs write, repaint, boot cache — so the server value
  wins across devices (console choices included; last-write-wins). Unknown ids
  never clobber local state; any failure (hub 404, 401, offline) is a SILENT
  no-op — never a toast, never blocks anything.
  (2) Debounced persistence: click and arrow-key selections keep their instant
  local write/repaint and queue a 1 s-coalesced PUT; a rapid burst persists its
  final value exactly once.
  (3) Echo suppression: the store tracks the value last confirmed (or
  optimistically assumed) server-side and never PUTs it back — a GET adoption
  cannot echo. A failed PUT sets `putFailed` for disclosure only: the local
  choice stands, nothing rolls back, nothing repaints.
- **`useTheme` grows the theme-sync leg** (`watchEffect` login gate →
  `syncFromServer`/`endSession`; `watch(prefs.theme)` → `queuePut`). Signed-out
  hosts issue ZERO settings requests (pinned); built-in application keeps
  `<html>` free of an inline `style` attribute (pre-existing pins untouched).
- **AppearanceSettings: force-refresh + two disclosures.** The mount now calls
  `themesStore.load(apiBase, true)`, so a theme plugin enabled moments ago shows
  without a page reload. When the catalogue fetch failed the panel discloses
  `Theme catalogue unavailable — showing the built-in themes.`, and when a
  selection's server sync failed, `Saved on this device only — the server could
  not store it.` Both reuse the `.aps__hint` idiom and add NO `.aps__theme`
  element, so the pinned 3-card degrade behavior keeps its teeth.
- **PluginsPage names the per-user reality.** An installed-and-enabled `ui-theme`
  catalog card carries a one-line plain-English note (the page's zero-`t()` copy
  idiom): the theme appears under Settings → Appearance for each signed-in user —
  enabling one there changes nobody's theme.
- **i18n:** two keys `settings.themeCatalogueUnavailable` /
  `settings.themeSavedLocally` land in `messages.ts` + all 7 locale files — the
  catalogue reaches the measured 526-leaf count (README/errors.ts/errors.test.ts
  prose rotated from the measured parity red, in this commit).
- **Route gate:** `themeSettings.ts` joins the S280 enumeration census and a new
  `routeGate.api.test.ts` drive pins its distinct `[GET, …], [PUT, …]` tuples
  against the vendored 415-route contracts manifest — both routes are
  server-registered, so the gate answers them clean.
- Measured evidence (red-first + mutation-killed, this lane): the pins ran
  **10 failed / 124 passed** across 5 files against the parent tree before any
  implementation; final full serial battery **331 files / 6835 passed /
  10 skipped (exit 0)** — the 0.99.20 floor (329/6797/10) + 2 new test files +
  38 new pins (7 api / 15 store / 7 picker-sync / 6 adoption / 2 plugins-page)
  + 1 DISCLOSED golden rotation (the empty-apiBase mount now also fetches
  `/api/v1/users/me/settings` — 2 calls, justified in-test). Mutation kills:
  stripping `queuePut` from the select handler reddens exactly **4** (PUT pins,
  zero collateral); stripping BOTH echo guards reddens exactly **2** (entry guard
  and fire-time recheck each survive alone — recorded honestly as a
  defense-in-depth pair); removing the sync try/catch reddens exactly **1**
  (`swallows a settings-endpoint failure without touching local state`).

## 0.99.20 - 2026-11-06

### Release — 1 commit since the `v0.99.19` cut (`a6c9d466`): the playback URL-contract cure `c8c608f4`. The 2026-11-06 hub.phlix "can't play" incident class is dead at the root: pinned-quality loads now consume the signed per-rung mini-master URLs the server mints (`playlist_url` / `url` on each variant, phlix-server `f4f01949`) VERBATIM — probe, load and legacy fallback all read the server's own signatures, and no client-side string surgery ever touches a signed URL again. A rung the ladder never advertises (older server / off-wire pick) still derives its index, but strictly PATH-scoped (split at `?`, rename inside the path, re-append the master's query — the `/hls/{job}`-prefix-scoped signer authorises it). `parseVariants` carries the new fields snake/camel-tolerant with absence keeping 'older server' decidable; `setVariants` resolves them at the boundary (the `setSubtitleTracks` law) into an internal mirror that outlives the post-load `resetLevelState`, so consecutive pinned picks keep their exact advertised URLs. Folded verbatim from the pending Unreleased lane block below (house TW-ui law: bodies untouched, lane header demoted `## Unreleased` to `###`). No dependency-pin changes at this cut: contracts `#v0.5.6` and syncplay `#v0.1.7` held (lock diff = the two own version echoes only). `dist/` rebuilt in the release commit carrying the M-UI-23 `0.99.20` stamp into the shipped bundles consumers vendor into `/app` (the fix lane's dist already rode `c8c608f4` bundle-substantive; this cut re-stamps).

- Measured suite counts at this tip (full serial battery, settled tree with the rebuilt dist): `vitest --no-file-parallelism` = **329 files / 6797 passed / 10 skipped** — the exact 0.99.19 floor (329/6785/10) plus `c8c608f4`'s 12 measured-red-first pins (2 signed-master WIP + 10 URL-contract); `vue-tsc --noEmit` exit 0; `eslint .` exit 0.
- Red-first/mutation evidence (lane-measured at `c8c608f4`, carried into this record): the URL-contract pins ran against the parent tree's src measured **6 failed / 107 passed** red-first; mutation kills: stripping the advertised preference reddens **exactly 4** (the consumption pins, zero collateral), restoring whole-URL surgery reddens **exactly 4** signed-shape pins (2 signed-master + un-advertised derivation + the mutation-toothed LAW sweep asserting every emitted URL-with-a-query carries `_master.m3u8` strictly before the `?`), unsigned pins untouched.

### playback: pinned-quality loads use the server-advertised playlist_url (URL-contract law) (2026-11-06)

- **`loadVariantPlaylist` consumes the signed rung URLs the server now mints.**
  phlix-server `f4f01949` grew the wire contract: every playable variant on the
  transcode `start`/`status` response carries its own signed mini-master index as
  `playlist_url` (and the signed bare rung as `url`). `parseVariants`
  (src/components/player/transcode.ts) now carries both fields (`playlistUrl`,
  snake/camel-tolerant, non-empty strings only; a predating entry parses WITHOUT
  the keys so 'advertised vs older server' stays decidable), `setVariants`
  resolves them against the API base once at the boundary (same law as
  `setSubtitleTracks`) into an internal mirror that outlives the post-load
  `resetLevelState` clearing of the public ref, and `loadVariantPlaylist` uses
  the rung's advertised `playlistUrl` VERBATIM for the probe + load, the
  advertised bare `url` for the L1 'absent' fallback — no client-side surgery on
  a server-signed URL, ever.
- **The 2026-11-06 hub.phlix "can't play" incident class is structurally dead.**
  The v0.99.19 client appended `_master.m3u8` to the SIGNED master URL's whole
  string — the filename landed inside the `sig=` query VALUE, the request path
  lost its extension, and every pinned-quality pick 404'd. A rung the ladder
  never advertises (older server, or a pick off the wire list) still derives —
  but only via the PATH-scoped helpers (`derivedRungIndexUrl` /
  `derivedRungLegacyUrl`): split at the first `?`, rename inside the path,
  re-append the master's query verbatim (the prefix-scoped signer authorises the
  master's token for every file under `/hls/{job}`).
- **Tests**: red-first measured **6 failed / 107 passed** on the two files before
  the src cure (the four advertised-consumption composable pins + two
  `parseVariants` field pins; the PATH-scoped-derivation and LAW sweep pins
  stayed green at parent by design — they guard the WIP split cure). New law
  pins: advertised URL loaded verbatim with its OWN signature (a distinct
  per-URL token proves it is read, not re-appended — the master's token must
  never ride a rung URL), decisive-404 → advertised bare url verbatim,
  consecutive picks keep the advertised ladder across the state reset,
  late-arriving status-poll variants are advertised sources too, un-advertised
  ids fall back to the PATH-scoped derivation, and a mutation-toothed sweep: in
  EVERY emitted URL carrying a query, the `_master.m3u8` filename must sit
  strictly before the `?`. Mutation kills: stripping the advertised preference
  reddens **exactly 4** (the consumption pins, zero collateral); restoring the
  whole-URL surgery reddens **exactly 4** signed-shape pins (2 WIP signed-master
  + the un-advertised derivation pin + the LAW sweep), unsigned pins untouched.
  Full serial battery at this tip: `vitest --no-file-parallelism` = **329 files /
  6797 passed / 10 skipped** (floor 6785 + 2 signed-master pins + 10 new
  URL-contract pins); `vue-tsc --noEmit` exit 0; `eslint .` exit 0.
- **dist** rebuilt in this commit; determinism proved ×2 from the same tree
  (`diff -r` exit 0). Aggregate md5 (repo recipe `find dist -type f | sort |
  xargs md5sum | md5sum`) = `7bdeaeda3a15f1b82dd75e40cf1060b4` (886 files, still
  stamped 0.99.19 — the version bump is the release cut's job); content-only
  aggregate (`sort | xargs cat | md5sum`) = `8996ef7e09ea74c0e05613ae87ff0884`. Carriers rotate
  `dist/PlayerPage-kwMAZlDu.js` → `dist/PlayerPage-BUnWXFam.js`
  (675faa2a6427c3fd7413fa2aebbec15e), `dist/PlayerPage-DAswZ8i8.cjs` →
  `dist/PlayerPage-DFDk18x-.cjs` (46bc42c2f3d0b43281e4968c5e06155c);
  `dist/phlix-ui.js` e9d65424a588f04ba567e6101bbad3b8, `dist/player.js`
  32f56ff007e9b877bfb1e491f29ee23d. Law greps green in both new carriers +
  player.js: `playlist_url` wire parse, `_master.m3u8`, fallback warn
  `rung mini-master unavailable`. Declaration surface (additive):
  `dist/components/player/transcode.d.ts` Variant gains `url?`/`playlistUrl?`;
  `dist/composables/useHlsTranscode.d.ts` unchanged surface. `dist:check` green
  once dist rides this commit.

## 0.99.19 - 2026-11-06

### Release — 2 commits since the `v0.99.18` cut (`2158564a`): the player me-safety pair and its review cure. `3174b805` — **L1**: a rung mini-master index 404 (a server older than the phlix-server `1035e7de` contract) HEAD-probes before attach and degrades to the legacy bare `media_v{id}.m3u8` exactly once per pick with a warning naming both URLs, instead of hard-failing to the loud error state; any other probe outcome keeps the mini-master and the loud hls.js path (a 500 is never silently retried). **L2** owner ruling — audio-bearing sources with zero selectable tracks show exactly one highlighted "Original" entry (muxed-audio titles previously rendered an empty audio menu). `7e221f2e` — review-v2 Major: the audio menu can no longer show stale renditions after a legacy fallback — `syncAudioTrackState()` now runs beside `syncAudioPresence()` on every `MANIFEST_PARSED`/`LEVEL_LOADED`, so a bare `-an` rung empties the menu instead of leaving the previous manifest's renditions as dead clicks, and silent-stays-hidden stays honest (no synthesized entry for audio that does not exist); plus the `defaultProbeRungPlaylist` export with five fetch-shape pins and the corrected fallback warn prose (review minors m1/m2). Folded verbatim from the pending Unreleased lane blocks below (house TW-ui law: bodies untouched, lane headers demoted `## Unreleased` to `###`). No dependency-pin changes at this cut: contracts `#v0.5.6` and syncplay `#v0.1.7` held (lock diff = the two own version echoes only). `dist/` rebuilt in the release commit carrying the M-UI-23 `0.99.19` stamp into the shipped bundles consumers vendor into `/app` (both fix lanes rebuilt dist bundle-substantive in their own commits; this cut re-stamps — churn vs `7e221f2e`'s committed dist is exactly the 4 stamp-bearing entry bundles).

- Measured suite counts at this tip (full serial battery, settled tree with the rebuilt dist): `vitest --no-file-parallelism` = **329 files / 6785 passed / 10 skipped** — the exact 0.99.18-era floor (329/6738/10) plus `3174b805`'s 37 and `7e221f2e`'s 10 measured-red-first pins; `vue-tsc --noEmit` exit 0; `eslint .` exit 0.
- Red-first/mutation evidence carried into the release record (lane-measured; at `3174b805` reviewer-attested by independent reproduction, register `.reviews/2026-11-06/REVIEW-ui-me-safety.md`): the L1/L2 lane's new test instances run against the parent tree's src measured **36 new instances RED / 421 green** — the green-at-parent instances are deliberate unchanged-behaviour law pins ('legacy never probed', '-an stays hidden', 'real tracks win', 'no-entries hidden'). Mutation kills: fallback-strip in the absent branch reddens **exactly 1** (the 404 pin); absent→unknown inversion reddens **3** (404 pin + both non-404 loud-path pins, zero collateral); CaptionsMenu gate revert (>0→>1) reddens **exactly 5**. `7e221f2e` (lane-measured, commit message): red-first **2 failed / 56 passed** on `useHlsTranscode.test.ts` before the composable cure; deleting the two added sync lines reddens **exactly the two staleness tests** (2 failed / 64 passed), zero collateral. Floor rise across the cut: 6738 → **6775** → **6785**, skips held at **10**.
- Forward-record correction (m1, reviewer-mandated, re-measured independently at this cut): the `3174b805` lane entry below states its dist aggregate md5 as `3d653198cc416498403153ca57d3fa6d`; the committed dist at `3174b805`, re-extracted from that commit (`git archive 3174b805 dist`) and measured with the repo recipe (`find dist -type f | sort | xargs md5sum | md5sum`, 886 files), is `c2b217ae4e9d5b5d313ab0f2567d7b00` — matching the reviewer's figure. Determinism itself held (×2 identical; rebuild byte-equal to committed; `dist:check` 0); the historical line stands as written per the verbatim-history law.

### player: stale-audio-menu cure after legacy fallback + probe-shape pins (2026-11-06)

- **Major (review v2): the audio menu can no longer show stale renditions after a legacy
  fallback.** On a pre-mini-master server a pinned quality on a multi-audio title HEAD-probes
  the rung index, gets 404, and loads the legacy bare video-only playlist. hls.js 1.7.4 answers
  that master→bare reload by clearing its audioTracks controller and announcing the change via
  `AUDIO_TRACKS_UPDATED` only — `AUDIO_TRACK_SWITCHED` never fires — and the composable synced
  the store's `audioTracks` exclusively on the switched event plus the attach seed. The store
  therefore kept the PREVIOUS manifest's renditions while nothing on the bare rung could honour
  a selection: a menu of dead clicks. `syncAudioTrackState()` now runs beside
  `syncAudioPresence()` on every `MANIFEST_PARSED` (onReady) and every `LEVEL_LOADED` tick, so
  the rung-reload truth (empty on a bare `-an` rung; filled when a group appears without a
  switch) lands in the store either direction. Silent stays hidden, honest stays shown: the
  post-fallback bare rung yields zero tracks and zero `CODECS` audio declaration, so no
  synthesized 'Original' entry is presented for audio that does not exist. New law tests drive
  the exact hls.js event sequence (`audioTracks` emptied WITHOUT any switched event, then
  manifest re-parse + level load) through the real composable and pin the store empty/-1; the
  reverse direction pins a group that fills without a switched event surfacing off the same
  ticks. Stripping either sync line reddens exactly those two tests (mutation-proven).
- **Minor m1**: `defaultProbeRungPlaylist` is exported and pinned directly — five new tests
  prove the shipped fetch shape one HEAD request per probe, `Authorization: Bearer <token>`
  derived from the master-URL origin, no header when the token getter is null, 404 → absent as
  the ONLY decisive verdict, every other status (401/403/500/503) and any throw → unknown.
- **Minor m2**: the fallback `console.warn` said multi-audio titles would "play WITHOUT
  selectable audio" — after the menu fix the bare rung is silent with the menu HIDDEN. Prose
  corrected to the honest shape (both URL names kept — the 404-warning pin asserts them).
- **Composable docs**: the `onReady`/`LEVEL_LOADED` handler docblocks and the controller
  `audioTracks`/`hasAudio` contract prose now state the rung-reload law (the track list is
  re-read on every manifest parse, not only settled switches).
- **Tests**: full serial battery `vitest --no-file-parallelism` = **329 files / 6785 passed /
  10 skipped** (the 0.99.18-era floor 329/6775/10 plus 10 new measured pins; red-first
  measured 2F/56P on `useHlsTranscode.test.ts` before the composable fix); `vue-tsc --noEmit`
  exit 0; `eslint .` exit 0. Mutation killed: deleting the two new sync lines reddens exactly
  the two staleness tests (2 failed / 64 passed).
- **dist** rebuilt in this commit; determinism proved ×2 from the same tree
  (`diff -r` empty; content-only aggregate md5 — files sorted, concatenated —
  `5b998d4bbeac7a290bc77d2ae35b538d` ×2 identical). Carriers rotate
  `dist/phlix-ui.js` e6db248b→14d7432a, `dist/player.js` 757435be→b3f389d0;
  `dist/composables/useHlsTranscode.d.ts` gains the `defaultProbeRungPlaylist` export
  (declared consumer type surface — additive). `dist:check` green on the committed tree.

### player: mini-master 404 fallback + muxed-audio Original entry (2026-11-06)

- **L1 — rung mini-master 404 now degrades to the legacy bare rung playlist.** `loadVariantPlaylist`
  (src/composables/useHlsTranscode.ts) HEAD-probes the per-rung `media_v{id}_master.m3u8` before
  attaching it: an explicit HTTP 404 loads the legacy bare `media_v{id}.m3u8` exactly once per pick
  with a `console.warn` naming both URLs (very old servers pinned under a hub proxy, or a job dir
  whose server-side self-heal races, play silent-quality as they did pre-RUNGMASTER instead of
  hard-failing). Any other probe outcome (2xx, non-404 status, network throw) keeps the mini-master
  and the loud hls.js path — a 500 is never silently retried. The probe verdict is invalidated on
  cleanup/reset and by a superseding quality pick (stale verdicts can never double-load). The
  legacy URL is never itself probed. `probeRungPlaylist` is injectable for tests; the default
  carries the bearer token against the resolved master-URL origin only.
- **L2 — owner ruling: audio-bearing sources with zero selectable tracks show exactly one
  highlighted "Original" entry.** Muxed-audio titles (single-audio sources: the mini-master
  declares no `EXT-X-MEDIA` group and hls.js reports zero audioTracks; also direct-play
  single-stream sources) previously rendered an empty audio menu. The player now synthesizes a
  single non-interactive "Original" radio entry, checked, selecting it is a no-op. Sources with no
  audio at all keep the menu hidden entirely. Presence is derived per path: the HLS path via the new
  `HlsHandle.hasAudio()` (rendition group present, or the manifest level's `CODECS` attribute
  declares an audio entry — `codecStringCarriesAudio`), refreshed on `LEVEL_LOADED` via the new
  `onLevelLoaded` handle seam and surfaced as the controller's `hasAudio` ref; the direct-play path
  via the playback-info single audio stream. Native/<video> enumeration (Safari) outranks
  synthesis and reports truthfully; where presence is unknowable the menu stays hidden
  (conservative). Multi-track real-track rendering is byte-unchanged; CaptionsMenu's audio gate
  moved `> 1` → `> 0` so the synthesized entry (and a real single native track) can surface.
- **Composable handle seam** (`src/components/player/hls-playback.ts`): `HlsHandle` gains
  `onLevelLoaded(cb)` and `hasAudio()`; exported helper `codecStringCarriesAudio`. The native
  fallback handle answers `hasAudio() === false` (Chrome exposes no audioTracks API — presence
  unknowable there by design).
- **i18n**: new key `player.audioOriginal` across 7 locales ('Original' en/de/es/fr/pt_BR;
  'Originale' it; 'オリジナル' ja); `UNTRANSLATED_OK` de/es/fr/pt_BR admit `player.audioOriginal`.
  Catalog leaf-count prose rotated 523-key → 524-key (src/i18n/errors.ts, errors.test.ts, README).
- **Tests**: full serial battery `vitest --no-file-parallelism` = **329 files / 6775 passed /
  10 skipped** (the 0.99.18 floor 329/6738/10 plus 37 measured pins); `vue-tsc --noEmit` exit 0;
  `eslint` exit 0. Mutations killed: fallback-strip (legacy→mini in the absent branch) reddens
  exactly the 404 pin; probe-outcome inversion reddens 8; CaptionsMenu gate revert reddens 5.
- **dist** rebuilt in this commit; determinism proved ×2 from clean trees, aggregate md5
  `3d653198cc416498403153ca57d3fa6d` (×2 identical, diff-empty).

## 0.99.18 - 2026-11-06

### Release — 1 commit since the `v0.99.17` cut (`b958fb57`): the pinned-quality mini-master audio cure (RUNGMASTER — a pinned quality no longer plays silent on multi-audio titles; the client-side half of the 11-06 no-audio incident, paired with the phlix-server per-rung `media_v{id}_master.m3u8` mini-master emitter already origin-bound at `1035e7de`), folded verbatim from the pending Unreleased lane block below (house TW-ui law: bodies untouched, lane header demoted `## Unreleased` to `###`). No dependency-pin changes at this cut: contracts `#v0.5.6` and syncplay `#v0.1.7` held (lock diff = the two own version echoes only). `dist/` rebuilt in the release commit carrying the M-UI-23 `0.99.18` stamp into the shipped bundles consumers vendor into `/app` (RUNGMASTER had already rebuilt dist bundle-substantive in its own commit; this cut re-stamps).

- Measured suite counts at this tip (full serial battery, settled tree with the rebuilt dist): `vitest --no-file-parallelism` = **329 files / 6738 passed / 10 skipped** — the exact 0.99.17-era floor (329/6732/10) plus RUNGMASTER's 6 measured-red-first pins; `vue-tsc --noEmit` exit 0; `eslint .` exit 0.

### pinned-quality mini-master audio cure 2026-11-06 (RUNGMASTER)

### Fixed

- **A pinned quality ('Original' / an off-ladder resolution rung) no longer plays
  silent on multi-audio titles.** `useHlsTranscode.loadVariantPlaylist` loaded the
  bare `media_v{id}.m3u8` playlist, and hls.js 1.7.4 parses that shape with NO
  `EXT-X-MEDIA` support — while the server's multi-audio video rungs are `-an`
  (video-only) by design. Result: zero audio tracks and a dormant audio menu on
  the pinned-quality path (the 2026-11-06 no-audio symptom). The load now targets
  the rung's **mini-master index** `media_v{id}_master.m3u8` — the master-shaped
  file the companion phlix-server lane writes beside each rung in
  `src/Media/Transcoding/TranscodeManager.php::writeVodPlaylists()` (aud-group
  `EXT-X-MEDIA` lines + one `EXT-X-STREAM-INF` with `AUDIO="aud"`). The suffix is
  one in-file constant (`RUNG_MINI_MASTER_SUFFIX`) carrying the wire-contract
  anchor; underscore form is the contract (the server name regex admits only
  `\w`). Deliberately NO fallback to the bare playlist: against a server older
  than the contract the 404 rides the existing fatal-error path to the loud
  'error' state — silence was the bug. The 'auto'/master attach path is
  byte-unchanged. Prose carried to the new filename in `Player.vue`,
  `hls-playback.ts` and `quality.ts` docblocks.

- Tests: 6 red-first pins in a new `RUNGMASTER` describe (mini-master URLs for
  `original`/`720p` with a never-the-bare-playlist negative; audio group
  populates with the DEFAULT rendition active after the manifest settles; tracks
  survive a pinned 720p→480p switch — the second load is also mini-master-shaped;
  the auto/master path never loads a source directly; un-attached load is a safe
  no-op). Measured red pre-src: exactly 3 URL-law carriers (`media_v*.m3u8`
  bare delivered); mutation-tooth re-proven post-green (suffix reverted → the
  same 3 reds, zero collateral). Disclosure: no prior test pinned the derived
  URL at all — the silence shipped through that gap; the harness now records
  `loadSource` and captures the `AUDIO_TRACK_SWITCHED` subscriber. `dist/`
  rebuilt in this same commit (src-substantive).

## 0.99.17 - 2026-11-06

### Release — 2 commits since the `v0.99.16` cut (`4d89b3a7`): the autoplay-mute stickiness cure (PLAYERMUTE — one `NotAllowedError` no longer silences the whole SPA session; the audio-path browser-side half of the 11-06 playback incident, client-side) plus the wave-5 routeGate fixture regen #36 re-vendor (W5UIGATE, which rode untagged after the v0.99.16 cut), folded verbatim from the pending Unreleased lane blocks below (house TW-ui law: bodies untouched, lane headers demoted `## Unreleased` to `###`). No dependency-pin changes at this cut: contracts `#v0.5.6` and syncplay `#v0.1.7` held (lock diff = the two own version echoes only). `dist/` rebuilt in the release commit **bundle-substantive, not stamp-only**: the PLAYERMUTE lane changed app src (`Player.vue` + `usePlayerStore.ts`) without rebuilding the committed dist — the S176-class drift its own `dist:check` would catch — and this rebuild carries that cure plus the M-UI-23 `0.99.17` stamp into the shipped bundles consumers vendor into `/app`.

- Measured suite counts at this tip (full serial battery, settled tree with the rebuilt dist): `vitest --no-file-parallelism` = **329 files / 6732 passed / 10 skipped** — the exact 0.99.16-era floor (329/6723/10) plus PLAYERMUTE's 9 measured-red-first pins; `vue-tsc --noEmit` exit 0; `eslint .` exit 0. Forward-record under the verbatim-history rule: the PLAYERMUTE commit message's "748-test player suite" figure matches no measurable cut (reviewed register: real cuts 725/712/764/6732); the entry below stays verbatim, this line is the correction.

### autoplay-mute stickiness lane 2026-11-06 (PLAYERMUTE)

### Fixed

- **One `NotAllowedError` could no longer silence the whole session.** On a
  deep link / reload / SPA entry, `Player.vue`'s autoplay fallback wrote
  `player.muted = true` straight onto the session-long store singleton, and
  `onLoadedMetadata` re-pushed that `muted` onto EVERY subsequent source — so
  a single policy rejection left every later direct-play title without audio
  (symptom: silent playback estate-wide until reload, only a small mute icon
  showing why). The mute is now two-state: `muted` plus `autoplayMuted` in
  `usePlayerStore` records WHY it is on. `muteForAutoplay()` (the sole write
  from the fallback, replacing the direct ref assignment) marks the mute as
  forced for THIS source only; `setCurrent` — the media-change path the store
  already owns — releases a forced mute so the next item retries autoplay
  unmuted first, and re-forcing on a fresh rejection stays lawful. A user
  action (`toggleMute`, or any `setVolume` above zero) adopts the mute as the
  user's own: it persists across items and the forced flag never outlives
  `muted`. The muted-retry sequence itself, the element mirrors (Player.vue
  store→video watch, `onLoadedMetadata`, MiniPlayer) and `prefs.defaultVolume`
  behavior are untouched. Brief coordinates were phantom-derived (the file is
  `src/components/Player.vue`, not `components/player/Player.vue`; the cited
  commit `78f21e4` does not exist in this repo — disk truth: fix lands atop
  the v0.99.16-era tip). 9 pins: 5 store-level (release-on-load, user-mute
  immunity, force-nothing-when-muted, unmute clears the flag, re-force
  per-source) + 4 component-level (next item's FIRST `play()` observed
  unmuted via a policy-faithful stub, item-2 re-force, user mute survives
  navigation, pre-muted attempt never flags) — all measured RED at the parent
  before the fix, green after.

### wave-5 routeGate fixture re-vendor 2026-11-04 (W5UIGATE)

- **The owed regen #36 re-vendor lands: `src/api/test/server-route-manifest.json` is now the
  `@phlix/contracts#v0.5.6` tag tree's `dist/server-route-manifest.json` BYTE-IDENTICAL**
  (md5 `90b79e35…`, 415 tuples, content-derived at phlix-server `58530ec2…`; proven
  byte-for-byte against a codeload download of the tag AND the installed node_modules copy —
  never hand-edited). Regen #36 adds three tuples, removes zero: `GET /api/v1/me/history`,
  `GET /api/v1/servers/{id}`, `GET /api/v1/users/me/history`.
- **Pin rotations in the same commit** (measured red at the un-rotated fixture first —
  exactly 3 convictions: md5 / size / provenance-total — then green): `routeGate.api.test.ts`
  `VENDORED_MANIFEST_MD5` + `VENDORED_MANIFEST_SERVER_SHA` + length + currency docblock
  (identity is current-tag again; the v0.99.16 decoupling ruling stays verbatim in the
  entry below), `routeGate.harness.test.ts` size title/pin + provenance total + the union
  source split (375/48 → 376/50), `routeGateServer.ts` header prose (re-vendor no longer owed).
- **The W18 law fired exactly as written:** `routeGate.admin.test.ts`'s negative pin
  `GET /api/v1/servers/{id}` reds the moment the server registers the route — it did at
  regen #36 (xrepo__server-ui cure: the server answers ONLY its own id and 404s every
  other). The method moved from the unserved partition into the gated set: the
  `AdminServersApi` drive now pins 2 distinct urls (`GET /api/v1/servers` +
  `GET /api/v1/servers/{id}`), with header/docblock prose recording the move.
- **Dist INERT — proven, not asserted.** The fixture and every gate file live under
  `src/api/test/**`, which `tsconfig.build.json` excludes and no app entry reaches; a full
  `npm run build` after the re-vendor left `git status --porcelain dist/` at ZERO entries
  and `npm run dist:check` exit 0. No bundle or declaration moves.
- Battery: the 8-file targeted gate set (`routeGate.{api,harness,enumeration,app,admin,hub}`
  + `contractsPin` + `admin/webhooks`), serial `--no-file-parallelism`: 95/95 pass at BOTH
  the parent cut and this tip — zero test-count delta. Full 329-file battery not re-run:
  every moved line is inside files the targeted set covers exhaustively, and the manifest's
  importer set is mechanically pinned by `routeGate.enumeration.test.ts`; eslint exit 0 on
  the modified files.
- This rides UNTAGGED ahead of `v0.99.16`: consumers pin tag-form (`#v0.99.16` / the tag
  tarball), so no consumer resolves these bytes until the next cut — zero cascade impact.

## 0.99.16 - 2026-11-04

### Release — pin-advance cut: the single content change is `@phlix/contracts` `#v0.5.5` → `#v0.5.6` (github TAG pin); `@phlix/syncplay` `#v0.1.7` verified already-current (untouched). No Unreleased blocks pending — nothing folded; history below verbatim.

- Tag pin ls-remote-verified at this cut: contracts `v0.5.6` = tag object `9f04fc50…`
  peeling to `c89c8420cd4d50e51f232885754cb74c92a9e05c…` (= contracts origin master at
  the cut). v0.5.6 is the wave-5 contracts cut: the route-manifest regen #36 re-vendor
  (412→415 tuples, content-derived at phlix-server `58530ec2…`) plus the WAVE-3/WAVE-4
  errors.ts cite-currency docblock waves — payload-and-comment only: the registry
  (`dist/error-codes.json`) bytes are HELD md5-identical (`5d1783a7…`, 205 codes /
  37 domains), so the `ErrorCode` union is byte-held and NO consumer TS2741 blast
  radius exists at this pin.
- **Lock** surgical via `NPM_CONFIG_USERCONFIG=/dev/null npx --yes npm@11 install
  --package-lock-only`: 5+/5− — 2 own version echoes (0.99.15→0.99.16), 1 root
  dependency-spec echo, the contracts node's `version` + `resolved` (peel `c89c8420…`),
  zero unrelated churn; git-dep nodes carry no integrity line in the npm11 lockshape.
  Materializing install removed the package directory first (v0.99.15 venue lesson:
  npm's git cache can reuse stale bytes) and is proven: the installed `dist/` compares
  byte-identical (`diff -r` exit 0) to the `v0.5.6` tag tree; trio md5s error-codes
  `5d1783a7…` (HELD) / route-manifest `90b79e35…` (moved) / mcp-scopes `8c92c070…` (HELD).
- **Era rotations measured red at the pin, then cured (S447 guard 3 reds → 4/4):**
  `contractsPin.test.ts` advanced its tag-pin regex, peel anchor and version anchor to
  `v0.5.6` / `c89c8420…` / `0.5.6` (its single-resolution law untouched, green before
  and after); the `errors.test.ts` registry-parity title, `LoginForm.test.ts` registry
  comment and README.md pin prose rotated for currency — every assertion in those files
  (205-code parity etc.) stayed green UNMODIFIED, the registry bytes being unchanged.
- **Vendored route-manifest deliberately NOT re-vendored here.** The gate fixture
  (`src/api/test/server-route-manifest.json`, 412 tuples, regen #35) keeps its md5/sha
  pins green — the contracts plan ruling decouples those bytes from the npm pin (they
  track the cs-cascade, not the tag). v0.5.6's tag tree moves the payload (regen #36,
  415 tuples); the re-vendor is a separately scheduled wave. The routeGate docblocks now
  say that honestly instead of claiming current-tag identity.
- `dist/` rebuilt in the release commit — the M-UI-23 version stamp embeds the version
  string, so the bundles move with any version bump (the stamp's 2 reds measured between
  bump and rebuild are the law working, cured by the rebuild, not by rotation). The
  contracts payload itself is NOT bundled into the ui dist (type-side consumption only);
  the version literal is the only semantic change. Build ×2 deterministic (aggregate md5
  `find dist -type f | sort | xargs md5sum | md5sum` = `eb3aea77c89a6314b000c42094304f8d`,
  886 files); 8 dist paths modified, zero chunk renames.

## 0.99.15 - 2026-11-04

### Release — 42 commits since the `v0.99.14` cut (`a437b995`): the review→fix campaign's ui tail — the webux behavior wave (W6/W7/W8: wire-error survivors, Input number-clearing, ToastHost truth + docblock, optimistic-toast catalog, optimistic-rollback server truth, bounded toast stack M18, retry-wired MusicAlbumPage m21, honest library-delete scope m26, confirmed SyncPlay leave m25), the copy/docs cure lanes (W4CURE disclosure, W5 wire truths + aria naming + volume-seed pins, MIN1/MIN2W/MIN3W hardening, escape-completeness, auth-listener lifecycle), the behavior-minors wave (m19/m27 cluster) and the docs-minors + info batch — folded verbatim from the pending Unreleased lane blocks below (house TW-ui law: bodies untouched, lane headers demoted `## Unreleased` to `###`; the category headers inside the 2026-11-04-era blocks stay `###`, matching the 0.99.12-era fold), plus the D1 pre-release dependency step: `@phlix/syncplay` `#v0.1.6`→`#v0.1.7` (block below). `dist/` rebuilt in the release commit (the M-UI-23 version stamp embeds the version string; the syncplay bump is independently bundle-affecting).

### Dependency pins — D1 pre-bump: `@phlix/syncplay` `#v0.1.6` → `#v0.1.7` (github TAG pin); `@phlix/contracts` `#v0.5.5` verified already-current (untouched)

- Tag pin ls-remote-verified at this cut: syncplay `v0.1.7` = tag object `fe687f27…`
  peeling to `1a80b1d1cbb6d63aa4d3dce0001ff21ac5e85b4d…`. v0.1.7 is the review→fix
  vein atop v0.1.6: the lib guard wave (boundary frame law — malformed frames DROP
  at the decoder instead of folding fabricated defaults into typed state; additive
  `onFrameDropped` / `destroy()` seams, host-eviction `onMemberLeft`), the tooling
  wave (true-UMD dual-format dist, ES2017 target, types-first exports), and three
  SPEC/README prose waves. **The wire surface toward server/hub is unchanged** —
  zero frame-type or error-code deltas, so no contracts-registry or TS2741 hazard
  class exists at this pin (the public surface grew additively only); the ui-side
  behavior defaults hold (`onFrameDropped` is opt-in), but the bundled decoder code
  moves, making this rebuild independently bundle-affecting.
- **Lock** surgical via `NPM_CONFIG_USERCONFIG=/dev/null npx --yes npm@11 install
  --package-lock-only`: 5+/5− — 2 own version echoes (0.99.14→0.99.15), 1 root
  dependency-spec echo, the syncplay node's `version` + `resolved` (peel
  `1a80b1d1…`), zero unrelated churn; git-dep nodes carry no integrity line in the
  npm11 lockshape. Disclosed venue catch: the follow-up materializing install
  initially REUSED stale v0.1.6 bytes from npm's git cache despite the lock
  recording `0.1.7`/`1a80b1d1` — cured by removing the package directory and
  re-installing, then proven: the installed `dist/` compares byte-identical
  (`diff -r` exit 0) to the `v0.1.7` tag tree.
- **Era rotation: none required, measured.** A repo-wide grep (excluding the
  verbatim CHANGELOG history and the lock) finds zero `0.1.6`/`0816877…`
  references in src/, tests/, scripts/, README or docs — unlike the contracts
  S447 guard, the syncplay pin carries no version-pinning test.
- Full serial gates on the settled tree: vitest `--no-file-parallelism`, vue-tsc,
  repo eslint, `dist:check`, and a twice-built byte-identical `dist/` — figures in
  the release commit record.
### webux behavior tail lane 2026-11-04 (FIX-UI-W8.md, U3)

### Changed

- **U3 — leaving a SyncPlay room now confirms first (UI-m25, review
  ui__webux: "Leave room is one click, no confirmation").** One click used to
  tear the session down instantly while every other consequential action in
  the app gates behind the shared `<ConfirmDialog>`. The button now arms a
  danger-styled confirmation: "Leave “{room}”? Others lose sync if you
  host." — a new `syncplay.leaveConfirm` catalog key carried by ALL SEVEN
  locales (522→523; the prose trio errors.ts / errors.test.ts / README.md
  rotated FROM the tripwire's measured red, per house law). The session-
  without-room edge gets the bare action caption — an honest degenerate,
  never an empty-quoted ghost.
  **Behavior disclosure (rotated pins):** three existing leave laws were
  RE-WIRED behind the gate, not weakened — media-API-base handoff + full
  teardown, the no-room guard (still asserted on the CONFIRMED leg so the
  page's guard stays the subject), and exactly-once dispatch all now run
  click→confirm; the one-click flow is deliberately no longer the law.
  4 red-measured convictions at the parent (2 new + 2 rotated shapes,
  4F/39P), including a cancel leg proving the dialog's `v-if` genuinely
  removes the teleported panel.

### webux behavior tail lane 2026-11-04 (FIX-UI-W8.md, U2)

### Changed

- **U2 — library-delete confirm matches its own sub-op's honesty (UI-m26,
  review ui__webux: "Library-delete confirm copy thinner than its own
  sub-ops").** 'Delete all items' spells out "EVERY item … all watch
  progress, favorites and ratings" while library-delete — which destroys
  strictly more (rows AND library) — said only name + 'cannot be undone'.
  The server's `GET /api/v1/libraries` enriches rows with `item_count`
  (omitted when the count rail is unwired), so the modal now states the
  scope: with a row count it reads "and all 4,213 of its items"; without
  one it says "and every item it contains" — never a fabricated number
  (guarded integer check against the index-signature `unknown`). Both
  branches carry the delete-all consequence voice. 2 red-measured pins
  (count stated / count never invented, 2F/97P at parent). Copy stays raw
  English literals per the admin page's documented inline convention.

### webux behavior tail lane 2026-11-04 (FIX-UI-W8.md, U1)

### Changed

- **U1 — MusicAlbumPage's error state gains a WIRED retry (UI-m21, review
  ui__webux: "error state is a dead end — message with no retry").** The
  failure branch rendered icon + message inside the `role="alert"` div and
  stopped there, so a transient album-load rejection stranded the reader.
  It now carries `<Button variant="outline" size="sm">` labeled
  `t('common.retry')` (already catalogued in all seven locales) wired to
  `loadAlbum()` — which resets `error` itself, so a recovered server clears
  the state and renders the album. Red-measured pin at the parent: the new
  test flips the fetch stub from reject to a resolved album and asserts the
  retry clears `.album-page__error` and renders the header — the message-only
  parent is convicted at the retry-existence assertion (1F/18P targeted).

### bounded toast stack lane 2026-11-04 (FIX-UI-W7.md, ui-w7 U3)

### Changed

- **U3 — the toast stack is bounded, holdable, and action-safe (UI-M18, review
  ui__webux — deferred-3 from FIX-UI-W2; its test contract landed as a dead
  lane's WIP and was adopted from disk).** Three laws, one commit:
  (1) at most `MAX_VISIBLE_TOASTS = 5` toasts are visible; over the cap the
  OLDEST is evicted, and eviction kills its timer so a dismissed toast can
  never fire against a survivor — error bursts (failing poll loops, offline
  retry storms) no longer stack forever. (2) `hold(id, source)`/
  `release(id, source)` freeze and resume a countdown, refcounted per source
  (`pointer` | `focus`); <ToastHost> wires them to pointerenter/leave and
  focusin/out, so reading or tabbing onto a toast stops its clock and the
  resume grants exactly the remaining time (WCAG 2.2.1 Timing Adjustable).
  (3) a toast carrying an action REFUSES auto-dismiss entirely — an Undo
  button cannot evaporate mid-interaction; it leaves when clicked or closed.
  **Behavior disclosure:** the one actionable toast in the shipped UI
  (PlaylistPickerModal's "Delete empty playlist" recovery, 10s) now stays
  until acted on or dismissed — the intentional shape of law 3.
  Pins: the dead lane's contract (14 convictions: 10 store + 4 host, all
  measured RED at the parent: `store.hold is not a function` / cap absent /
  timers unfrozen) adopted with ONE disclosed repair — the WIP referenced the
  `MAX_VISIBLE_TOASTS` binding without importing it (TypeError-red whole file);
  the named import added. 47+12 across the toast suites green, zero collateral.

### optimistic-rollback server-truth lane 2026-11-04 (FIX-UI-W7.md, ui-w7 U2)

### Fixed

- **U2 — a failed optimistic write now rolls back to the last value the SERVER
  confirmed, not the flip's own pre-op snapshot (UI-m48, review ui__webux).**
  Every toggle in `useUserItemDataStore` snapshotted the value it was about to
  leave and restored that snapshot on failure. With overlapping toggles the
  snapshot can be two writes stale: A(true→false) fails after B and C have
  landed, and the cache reverts to a value the server never held in that
  window — divergent until the next hydrate. Cure: a non-reactive
  last-known-server map fed by `hydrate` (the server's own payload) and by
  every successful toggle; the failure path restores it, falling back to the
  old snapshot ONLY where the server has never spoken about the item (the
  pre-existing law, pinned). Profile-scope swaps (S82) and `reset()` clear the
  truth map together with the cache — server records cannot outlive the scope
  they were written in either.
  Pins: 2 convictions measured RED at the parent (favorite triple-overlap;
  like_level overlap — one boolean field + one numeric field, the watched arm
  shares the code path), plus 1 disclosed GREEN-at-parent golden pinning the
  absent-truth fallback; 35/35 suite, 649/649 across the nine consumer
  suites, zero collateral.

### optimistic-toast catalog lane 2026-11-04 (FIX-UI-W7.md, ui-w7 U1)

### Fixed

- **U1 — the store's optimistic write-failure toasts route through the catalog
  (UI-m49, review ui__webux).** `useUserItemDataStore` shipped three raw English
  literals — `Failed to add to favorites: …`, `Failed to mark watched: …`,
  `Failed to set rating: …` — the only untranslated user-visible strings in the
  i18n center itself, shipped verbatim into all six locales it serves. Cure: five
  `itemActions` keys (`favoriteAddError`/`favoriteRemoveError`/
  `markWatchedError`/`markUnwatchedError`/`ratingSaveError`, 'Couldn’t …' voice
  per the m24 deprecation law, 'my list' wording per the group's own vocabulary)
  in ALL SEVEN locale files, with the store resolving them through the same
  `useMessages()` seam useAuthStore adopted under M-UI-10. The appended
  `errMessage` detail stays on the raw channel — that estate-wide class is its
  own registered wave (INFO-UI-33), deliberately not folded here.
  Pins: 4 committed failure-toast assertions were bug-encoding/loose
  (they asserted the English literal or a substring surviving both voices) —
  rotated IN PLACE to exact catalog strings, all 4 measured RED at the parent
  implementation, plus 1 new unwatched-arm pin (5 reds total, zero collateral);
  catalog grows 517→522 keys and the measured prose trio
  (`errors.ts`/`errors.test.ts`/`README.md`) rotated from the tripwire's own red.

### ToastHost doc-truth lane 2026-11-04 (FIX-UI-W6.md, ui-w6 U3)

### Fixed

- **U3 — ToastHost's header no longer claims an aria-live region it does not
  render (UI-m22).** The docblock promised "the region is aria-live=polite so
  additions are announced" while the wrapper ships only role=region +
  aria-label; the real announcement channel is each toast's own role
  (`alert` for errors, `status` otherwise) — already pinned structurally. The
  prose now names that channel honestly, and a tripwire pin asserts the
  wrapper carries NO aria-live so docs and DOM cannot re-diverge.
  src/** moved (SFC script comment edits ARE bundle-affecting): dist rebuilt
  in this commit, deterministic x2 (aggregate md5 113506b5).

### Input number-clearing lane 2026-11-04 (FIX-UI-W6.md, ui-w6 U2)

### Fixed

- **U2 — clearing a `<Input type="number">` field no longer lands a phantom 0
  on the parent (UI-m23).** The emit was `Number(target.value)` for the number
  type, and `Number('') = 0`: backspacing an optional cap replaced the
  placeholder with a rendered 0, and RequestsPage's own `formSeason !== ''`
  guards — written for an empty-string contract the component never honored —
  silently sent `season: 0` / `episode: 0` on the wire after a typed-then-
  cleared field. `onInput` now emits the empty STRING when a number field is
  cleared (digits still emit numbers; the `v-model.number` consumer is
  unaffected — Vue's toNumber passes '' through untouched), and the two
  `parseNumericInput` docblocks in ParentalControlsPage (consumer side) and its
  S201 test block (emitter side) now state the three shapes honestly. Pins:
  Input.test.ts x3 (clear→'', typed→number held, text passthrough held) and
  RequestsPage.test.ts x2 (typed-then-cleared season absent from the POST
  body; cleared TMDB field renders blank, not "0") — 3 measured RED on the
  parent. src moved: dist rebuilt in this commit, deterministic x2 (aggregate
  md5 6d001c5c).

### Settings-family wire-error survivor lane 2026-11-04 (FIX-UI-W6.md, ui-w6 U1)

### Fixed

- **U1 — the Settings family stops rendering raw server error text
  (REVIEW-UI-MIN2W survivor follow-on).** SecuritySettingsPage (credentials
  card, delete toast, register-failure toast), admin SettingsPage (loader
  card + mirrored toast, restart toast, the save fall-through arm),
  admin TranscodingSettingsPage (loader card, save fall-through toast) and
  ProfileImageSettings (upload/remove toasts) now classify through the shared
  `src/utils/wireErrors.ts` seam: a registered contracts code localizes at the
  configured locale, a code-less `ApiError` gets the surface's generic line
  (relay/SQL-flavored server prose never survives to the screen; the response
  stays in the server log), and non-`ApiError` throws keep each site's prior
  arm verbatim. The admin save fall-through previously declared "genuine
  failures keep their raw message" — superseded by the estate wire-error law.
  13 pins, all measured RED on the parent (raw-`SQLSTATE` convictions); four
  bug-encoding pins ROTATED to the new law (admin 500-raw + restart-403-raw,
  Transcoding load-raw + save-raw). Surfaces inspected and documented clean:
  MusicPlayerPage renders only `t('music.streamError')` off the store error
  channel; the member SettingsPage is a localStorage-only editor with no
  network failure path. src moved: dist rebuilt in this commit, deterministic
  x2 (aggregate md5 0958d205).
### wire-error survivor-class disclosure lane 2026-11-04 (FIX-UI-W4CURE.md, ui-w4cure U2+U3)

### Fixed (disclosure only; no src/** or dist changes)

- **U2 — `11dde554` landed a user-visible behavior change with no CHANGELOG
  entry; this is that entry (REVIEW-UI-W4.md, Minor #2).** The commit promoted
  the browse/search error classifier to `src/utils/wireErrors.ts` (the
  clone shape at the 3rd adopter) and changed what users SEE on five pages:
  BrowsePage rails and the remove toast, ExplorePage, AuditLogsPage,
  FederationPage and FederationSharesPage now render registered wire error
  codes as localized catalog copy at the configured locale, replacing raw
  server English error text; typed client errors keep their own copy
  verbatim. The lane register disclosed "no CHANGELOG touched" as a decision;
  the repo's own top-pend law (CHANGELOG.md:5) and every sibling behavior-fix
  in the chain (ac10db7a, d6420130, 936e695d, ed797ed1 — each carries one)
  contradict it. Forward-fixed by this entry; `11dde554` itself is not
  rewritten (verbatim-history law; same class as the `0.99.14` consolidated
  entry-less forward-disclosure, and the de19413e/b11c1f28 precedents).
  In the same breath: `801c59f8` (README bundle-size kB→KiB labels) shipped
  entry-less the same way — disclosed here, docs-prose class, named by the
  same review (REVIEW-UI-W4.md, Minor #2 parenthetical).
- **U3 — phantom figure forward-correction (REVIEW-UI-W4.md, Minor #1).**
  The `11dde554` commit message claims "15 core + 12 per-page pins". Disk
  truth is **14 core**: `src/utils/wireErrors.test.ts` carries exactly 14
  `it` blocks (re-verified this lane on the `git show 11dde554:` blob; the
  review's C3 vitest run reports 14), so the promotion shipped 14 + 12 = 26
  pins, never 15 + 12 = 27. The figure is pinned at 14 here; the commit
  message and the original register are immutable history — corrections
  ride new notes on top.

### ServerDetail hub-wire-truth lane 2026-11-04 (FIX-UI-W5.md, ui-w5 U3)

### Fixed

- **U3 — ServerDetailPage reads the hub wire as the hub actually sends it
  (UI-M22 / FIX-XHUB2 P2+P6).** `relay_session.opened_at` was typed `string`
  and piped through `new Date(isoStr)`; `ServerDetailController::unixSeconds`
  ships UNIX SECONDS (int|null) — an honest int fixture printed a January-
  1970 date (the client-code-old law: the wire contract is authority, the
  fixture had been fabricating the ISO). opened_at/last_frame_at now type
  `number | null`, render through `formatRelativeTime` with an em-dash null
  fallback, and `formatIsoDate` is deleted unused. `TlsStatus.fqdn` never
  existed on the wire (tls_status carries exactly five keys) — dropped from
  the interface; the Domain row renders `server.fqdn`, the card's own gate.
  Fixtures restored to wire honesty (int opened_at, five-key tls_status).
  Three pins red-at-parent (1970-absence, null em-dash, Domain-from-server).
  src moved: dist rebuilt in this commit, deterministic ×2 (aggregate md5
  7305c31e). Report-only: heartbeat `received_at` nullability (controller
  docblock says int|null; page types number) — untouched, out of this unit.

### search accessible-name lane 2026-11-04 (FIX-UI-W5.md, ui-w5 U2)

### Fixed

- **U2 — the primary search field is now named, not just hinted (ui__webux
  m27).** SearchPage's `input[type=search]` carried a placeholder only; a
  placeholder is a hint and assistive tech announced the field as unlabelled.
  The name comes from the message catalog — new `search.inputLabel` key in
  all seven locales (en/es/fr/de/it/ja/pt_BR, each in its own search idiom) —
  bound as `:aria-label` on the input. Pin asserts the WIRING (aria-label
  equals the catalog value), not a duplicated English string. The catalog-
  size prose tripwire rotated 516→517-key measured (errors.ts /
  errors.test.ts / README.md). src moved: dist rebuilt in this commit,
  deterministic ×2 (aggregate md5 50c5e956).

### volume seed refusal pins lane 2026-11-04 (FIX-UI-W5.md, ui-w5 U1)

### Tests

- **U1 — the volume-seed typeof branch gets its pins.** `d6420130` shipped
  `normalizeVolume`'s `typeof v !== 'number'` refusal and pinned the NaN /
  ±Infinity shapes (both are typeof number, so the non-finite arm covered
  them); a persisted `defaultVolume` arriving as a STRING or NULL — foreign
  JSON: a hand-edited blob, a key-cleared write — refused correctly but
  UNPINNED (trio review, Info). Two new seed pins close the gap. Disclosed
  green-at-parent: the behavior already exists; teeth proven by mutation —
  replacing the guard with a raw coerce-and-clamp reddens exactly the five
  refusal pins (3 pre-existing + 2 new), zero collateral. Test-only commit;
  dist unchanged (specs are not bundled).

### player-error catalog rail lane 2026-11-04 (FIX-UI-MIN3W.md, ui-min3 U3)

### Fixed

- **U3 — PlayerPage's generic load-failure card now routes a REGISTERED
  wire error code through the contracts catalog.** The 403/429 arm already
  localized via `playbackBlockingMessage` (W4), but the general catch stored
  `e.message` — the server's English debug text — straight into the
  member-facing `EmptyState` description, breaking the error-code doctrine
  the adjacent comment itself cites (components localize the stable code,
  never the server text; same law as `browseErrors`/`AcceptInvitePage`).
  A new pure `mediaLoadErrorMessage` (the `playerErrors.ts` sibling, unit-
  testable without the heavy SFC) consults the catalog for registered codes
  and keeps pre-existing behavior verbatim for everything else — unregistered
  code, network `TypeError`, non-Error throw — so every existing raw-text
  pin in the 56-case PlayerPage suite stayed green untouched. Disclosed
  one-line improvement: a message-less `Error` previously stored `''` (the
  error card silently vanished); it now falls back to the page's own string.
  5 pins, 5 measured RED on the parent: 4 unit (catalog routing, unknown
  passthrough, TypeError passthrough, page fallback) + 1 mount conviction
  asserting the catalog sentence renders and a `RAW-SERVER-DEBUG-TEXT`
  sentinel does NOT.

### escape-completeness lane 2026-11-04 (FIX-UI-MIN1.md, ui-min3 U2)

### Hardening

- **U2 — every local `escapeHtml` now escapes BOTH quote families, pinned
  at the source.** The two SFC helpers (admin `LogsPage`, `MetadataMatch
  Modal`) fed `v-html` strings while omitting the apostrophe — inert today
  (all call sites are text position) but one future single-quoted attribute
  interpolation of an attacker-influenceable log path would wake it
  (review ui__secaudit, UI-m19; the review's premise also UNDERSTATED
  `LogsPage`, which was missing `"` as well — both gaps closed). DOM-level
  tests cannot observe the cure (entity serialization decodes back), so
  the law is pinned where it lives: a new grep-gate tripwire
  (`__tests__/escape-html-quotes.test.ts`, the s241/3a152e07 posture)
  enumerates every `escapeHtml` body under `src/` from disk and demands
  all five entities — a non-compliant copy reddens CI, an empty corpus is
  itself a failure. 3 pins: 2 measured RED on the parent (one per helper,
  attributed by path), 1 corpus-size anti-vacuity pin. Both components'
  existing suites re-ran green — no text-position rendering change.

### auth-listener lifecycle lane 2026-11-04 (FIX-UI-MIN1.md, ui-min3 U1)

### Fixed

- **U1 — the `phlix:auth-expired` binding now follows the LIVE store.**
  `useAuthStore` registered its window listener on EVERY store instantiation
  with no detach path anywhere in the estate, so hosts that re-create Pinia
  (profile switch, re-auth, TV remount) accumulated one closure per dead
  store — each pinning its stale refs and firing on every dispatch
  (review ui__fedev, UI-m41). A module-level latest-wins sentinel plus the
  `onScopeDispose` arm (the `usePreferencesStore` pagehide-pairing idiom)
  now own the binding: a fresh instantiation detaches its predecessor
  first, and `disposePinia`/app-unmount removes the last one. 3 new pins:
  2 measured RED on the parent (a superseded store survives the dispatch;
  disposal performs the `removeEventListener`), 1 green-at-parent law pin
  that a dispatch on the live store still clears `isLoggedIn` — disclosed
  as a preservation pin, not new behavior.

### volume-finiteness lane 2026-11-04 (FIX-UI-MIN2W.md, ui-min2w)

### Fixed

- **U2 (landed, coordinates corrected from disk) — non-finite input can
  never poison `volume`.** The lane brief cited a 'volume control cap +
  NaN guard in useKeyboardControls, clamp 0..100 (ui__webux/ui__fedev
  minors)'. Verified false as cited: no such register row exists in either
  review file, no `useKeyboardControls` file exists, and volume is a 0–1
  scale whose clamp already ships. Verified real from source: `setVolume`
  clamped with `Math.min(1, Math.max(0, v))` — which **propagates NaN** —
  and `seedFromPreferences` assigned `prefs.defaultVolume` verbatim,
  bypassing even the clamp, while `readStoredPreferences` shallow-spreads
  the persisted blob verbatim over defaults. A corrupt `phlix.prefs`
  (`{"defaultVolume": 5}`, `null`, a string) therefore flowed seed →
  `volume` → `<video>.volume` raw (Player.vue pushes it on metadata load;
  browsers throw IndexSizeError on out-of-range/non-finite) and was
  persisted back by VolumeControl's watch. One `normalizeVolume` parse
  channel (refuse non-finite, keep last good; clamp finite) now feeds both
  writers — the volume twin of audit #14's resume-blob law and of
  `setCurrent`'s duration guard. 6 pins: 4 measured RED on the parent
  (NaN, ±Infinity, seed refusal, seed clamp), 2 green-at-parent pins of
  the existing laws (finite clamp, well-formed seed) disclosed as pins,
  not new behavior. U1 (Input.vue focus-visible + reduced-motion) and U3
  (timeSecs NaN) were skipped ALREADY-CURED: both treatments ship at tip
  (c5a3a66a's error-channel block; `setCurrent`'s isFinite duration
  guard, already pinned) — evidence in FIX-UI-MIN2W.md.

### behavior-minors wave 2026-11-04 (FIX-QUEUE UI-M6 / UI-m27)

### Fixed

- **UI-M6 — SearchPage errors now classify through the contracts error
  catalog** (ui__webux): the catch assigned the thrown `Error.message` verbatim
  into the EmptyState description, so a hub-relay 503 rendered raw SQLSTATE /
  HTTP debug text as the user's headline, English-only. New
  `src/pages/searchErrors.ts` mirrors `browseErrors.ts`: the `{error, code}`
  envelope is read off `ApiError.body`, registered codes localize title + body
  via `errorCodeTitle`/`errorCodeMessage` at the app-configured locale, and
  code-less failures keep the pre-existing generic "Search failed" card + own
  message byte-for-byte. 10 pure-module tests + 4 page-wiring pins (the two
  classification pins measured RED on the pre-cure SFC; the single-card law is
  pinned as a regression guard, disclosed as such).
- **UI-m10 + UI-m40 (dup pair) — `buildWsUrl` windowless half-guard closed**
  (ui__crossfe / ui__fedev): the legacy derivation guarded `window.location
  .hostname` with `typeof window` while the very next line dereferenced
  `window.location.protocol` unguarded — a windowless execution (SSR
  prerender, bare harness) threw `ReferenceError` instead of taking the
  documented `localhost` fallback. One window check now feeds both reads, the
  same SSR-safe law `socketHint.ts:82` and `hubRelay.ts` `defaultHubHost`
  already follow. New pin measured RED on the committed source (exactly 1
  failure) before the cure; `hubRelay.ts` needed no change (verified guarded).

### docs-minors wave-1 lane 2026-11-04 (FIX-QUEUE UI-m15 / UI-m11 residual / UI-m39)

### Fixed (README truth pass; no src/** changes)

- **UI-m15 — Quickstart discloses cross-origin transport reality** (ui__newcomer):
  the opening snippet points `apiBase` at a foreign origin while the README said
  nothing about CORS or the auth flow. A new "A note on transport" paragraph
  states that Phlix hosts never emit a wildcard `Access-Control-Allow-Origin`
  (server `CorsManager` reflects an allow-listed origin with credentials; hub
  `CorsPolicy` grants nothing cross-origin until configured — verified against
  both repos' sources), that auth rides the login-minted bearer token (custody
  swappable via the `tokenStore` seam), and that same-origin hosting —
  `apiBase: ''` — is the zero-config path, as server and hub themselves serve
  the bundle under `/app`.
- **UI-m11 (residual) — dual-entry caveat figures re-attributed** (ui__docmaint):
  the figures were rotated to the v0.99.14 bytes by the copydocs lane (9c571bfa)
  but the attribution still pointed at the `vite.player.config.ts` head comment,
  which contains no figures at all. The parenthetical now says the numbers are
  measured from the committed `dist/` and cites the config comment only for the
  mechanism, under the DUAL-ENTRY heading that actually documents it.
- **UI-m39 — Preferences table completed to the full contract** (ui__docmaint):
  the intro claimed the `AppearanceSettings` panel "exposes them all" and the
  table carried 14 of the 23 `DEFAULT_PREFERENCES` fields (disk truth; the
  review's title said seven, its own parentheses listed nine). The intro is
  re-scoped — the table IS the complete persisted contract, the panel exposes
  most of it, and the Notes column names other-or-no writers — and the nine
  omitted fields landed with defaults verified against the store:
  `defaultAudioLang`, `subtitlePreferenceSet`, `tv`, `showMarkerTimeline`
  (no surfaced control yet — `Player.vue` only reads it), `crossfadeDuration`,
  `crossfadeFadeIn`/`crossfadeFadeOut`, `gaplessEnabled`,
  `preferredAudioQuality`. `data-tv` joins the `useTheme()` reflection list
  (it is written there).

### copydocs CURE lane 2026-11-04 (review FINDINGS on the copy/docs lane)

### Fixed (review 2026-11-04 FINDINGS — REVIEW-UI-COPYDOCS.md F1-F4)

- **F1 — the 4 surviving inline 'Nothing to play yet.' toasts are routed**
  (copywriter review F1): ExplorePage :125/:131 and RecommendationsPage :81/:87
  still called toasts.info with the raw English literal while their six
  Browse/MediaDetail/WatchHistory siblings rendered through the existing key
  library.nothingToPlay — the same toast was catalog-backed on three pages and
  hardcoded on two. All four now call t('library.nothingToPlay'); both pages
  already imported useMessages (their detailsUnavailable lines used it). Four
  new source-level pins (two per page test) — routed-count equality 2 and a
  no-raw-copy assertion — measured red on the pre-fix sources (0 routed,
  literal present) before the cure. No catalog value moved.
- **F4 — the Title Case survivors inside the catalog are sentence-cased**
  (copywriter review F4): 'My List' and 'For You' stayed Title Case while
  0a435412 sentence-cased the rails the reviewer named. The whole noun family
  moved together — itemActions.{watchlist,inFavorites,addFavorite,removeFavorite,
  addedToList,removedFromList} + the season group's four echoes → 'My list' /
  'In my list' / 'Add to my list' / 'Remove from my list' / 'Added “{name}” to
  my list.' / 'Removed “{name}” from my list.', and shell.recommendations +
  recommendations.title + the RecommendationsPage h1 → 'For you' — so rail,
  button, toast and page title agree (a watchlist-only flip would have left
  the rail saying 'My list' under buttons saying 'Add to My List', reproducing
  the same-class-split defect F1 was about). The m9 brand exception in
  pageTitles.test.ts is RETIRED (empty allow-list; the mechanism stays for a
  future honest case). Non-en locales already carried sentence-case values
  ('Mi lista', 'Für dich', …) — parity held, no mirror churn. 32 measured-red
  pins rotated across nine test files (PhlixApp/MediaCard/MediaDetail/Player/
  MiniPlayer/SeriesDetail/BrowsePage/SeasonPage/pageTitles) + two truthful
  fixture/selector cases; src/dev/mockups untouched (design-time artifact,
  config-ignored, still carrying pre-0a435412 casing).
- **F3 — the catalog-routing grep-gate now exists** (copywriter review F3): the
  reviewer's recommended mechanical enforcement of 'catalog-backed sentences
  appear only via t()' shipped as src/i18n/catalogRouting.test.ts — 20 tests
  scanning eight reviewed surfaces for (1) any quoted literal or static-h1 text
  that exactly duplicates a multi-word DEFAULT_MESSAGES value, and (2) the
  routed call-site counts this batch established, closing also the
  detailsUnavailable ×4 zero-pin gap the review named (the substring-only
  toContain('matching') pin has no teeth against re-inlining; the routing pins
  do). Limits documented in its own header: a scoped TRIPWIRE, not a whole-repo
  i18n law — exact multi-word matches only (the 'Failed to' voice is banned
  from the catalog, so the ~200 documented errMessage fallbacks can never
  collide), single-word values excluded as collision-prone, interpolated
  templates are the documented-skip class, and the ALLOW-LIST is explicit +
  self-auditing (a stale or reasonless exception reddens the meta-test; today:
  the two static-h1 headings, pageTitles' own surface). Teeth proven by
  mutation: re-inlining one 'Nothing to play yet.' reddened exactly the
  sentence-duplication test and that page's routing pin (2 reds), restored after.
- **F2 — claim/ID drift forward-correction (new note; the artifacts below stay
  verbatim).** Truthful mapping of the copy/docs lane's citations against the
  finding register (FIX-UI-COPYDOCS.md) and the review's heading numbering
  (ui__copywriter.md): (a) commit 89686327's message and its CHANGELOG bullet
  say 'five' toast sites — the diff converts SIX (Browse ×2, MediaDetail ×2,
  WatchHistory ×2); the remaining four survivors (Explore/Recommendations) are
  the F1 cure above. (b) commit 16d88de6 cites 'ui__copywriter Minor-2' for the
  dead-`t(??)`-fallback deletion — that finding is Minor-1 (first Minor
  heading); Minor-2 is coming-soon. (c) commit 026a6bf2 cites 'Minor-3' for
  coming-soon — it is Minor-2. (d) the copy/docs lane CHANGELOG bullets label
  the same two items 'copywriter M2' (dead fallbacks) and 'copywriter M6'
  (coming-soon); in this register the M-class prefix means Major — the truthful
  mapping is Minor-1 (m1) and Minor-2 (m2) respectively. The fix-lane ledger
  itself (FIX-UI-COPYDOCS.md) maps m1/m2/m3 correctly; the mis-cites lived only
  in the commit/CHANGELOG artifacts.

**Gates (this lane, close 2026-11-04):** FULL serial vitest 326 files /
6,615 passed / 10 skipped — the copy/docs-era 324/6,583/10 baseline plus the
previously-landed webux lane (+1 Input.test.ts file / +8 tests, disclosed in
its own block) plus THIS lane's +4 F1 pins / +20 F3 gate tests; vue-tsc 0
errors; eslint clean on every touched file (this gate even ate its own dogfood:
the first draft's 'site(s)' title tripped the repo's no-hand-rolled-plural
rule and was reworded). No dist rebuild in this lane (release batch owns it;
src/** moved — F1/F4 copy paths — so the endgame re-vendor is REQUIRED before
consumers render the new strings).

### webux majors lane 2026-11-04 (ui__webux)

### Fixed — webux M19 (Input accessible error channel)

- **Input.vue gained the inline-error channel the auth form already shipped**
  (webux M19): the generic text field rendered no validation message and set
  no `aria-invalid`/`aria-describedby`, so field failures could only surface as
  a toast disconnected from the control. The primitive now takes an `error`
  prop and mirrors AuthField exactly: invalid border + focus ring on the
  `--error` tokens, `aria-invalid`, `aria-describedby` wired to an `aria-live`
  polite message line under the field. Four new pins
  (src/components/ui/Input.test.ts), measured red on the old component.
  Consumer adoption (McpTokensPage / RequestsPage / ParentalControlsPage
  field-validation paths) is page work that follows this primitive cure.

### Fixed (review-round 2026-11-04)

- **Search results said nothing about the cap** (webux M5): `SearchPage` typed
  the wire `total` and then bound the grid to `items.length` — a 25-of-400
  result set rendered as if it were the complete answer. The grid now receives
  the server total (final-length virtualized sizing), and when the page holds
  only part of the matches a new catalog line says the cap out loud —
  `search.showingOf` ('Showing {shown} of {total} results'), true translations
  across all seven locales (catalog 515→516 keys / 25→26 groups; the prose
  trio — errors.ts docblock, errors.test.ts margins note, README identity
  claim + groups claim — rotated from the measured reds). An absent or
  non-numeric wire `total` degrades to null, never `NaN`.

### copy/docs review lane 2026-11-04 (ui__copywriter + ui__writer + ui__pm)

### Fixed (review-round 2026-11-04)

- **Error-voice SSOT compliance** (copywriter M1): the five catalog keys still
  rendering the m24-deprecated 'Failed to ….' voice re-cut to 'Couldn't …'
  (invite.failed, invite.revokeFailed, shares.revokeFailed, settings.groupSaveError,
  settings.loadFailed); the reviewer's mechanical law added to the copy-law
  tripwires (no DEFAULT_MESSAGES value may open with 'Failed to'). Locale mirrors
  are true translations — no cascade churn. One measured-red pin rotated
  (ManageSharesPage.test.ts revoke-failure toast).
- **Sentence-case law** (copywriter M3): Title Case rail/modal titles that violated
  the file's own Copy Law 1 re-cut — Browse rails 'Continue watching'/'Next up'/
  'Most watched' (also fixing the aria-label announcements), PlayerPage
  'Can't start playback' (reviewer-preferred, matches the transcode-heading voice),
  'New media request', LiveTv 'Schedule recording'/'Add series rule' (+ hub help
  link), 'Initiate hub pairing', plus same-class uncited drifts 'New MCP token'
  and 'Select a photo library'; visual-harness rail fixtures follow. 16 measured
  reds rotated (BrowsePage/LiveTvPage tests; props('title')/indexOf/findBtn
  comparisons). 'Request Queue' deliberately NOT renamed (registered page name).
- **Catalog routing of duplicated literals** (copywriter M4/M1-tail): five 'Nothing
  to play yet.' sites, FederationSharesPage 'Share revoked.', SettingsPage and
  inline revoke fallbacks now render through their existing catalog keys; two
  pages gained the useMessages import their sibling lines already used. No value
  moved, pins held.
- **Dead `t(…) ?? literal` fallbacks deleted** (copywriter M2): seven branches
  seeding wording that contradicts the keys they fall back from (the R15-20
  empty-vs-failure confusion). t() is total; no rendered change.
- **Micro copy drifts** (copywriter M5/M7/I1): 'Loading…' ellipsis + 'All
  libraries' case (InviteLinksPage); shell.primaryNav gains the landmark noun
  'Primary navigation' across all seven catalogs (de already complied);
  ServicesPage comma splice. One measured-red pin rotated.
- **Empty-state truth** (copywriter I3): syncplay.noRooms drops the post-M-UI-14
  'public' lie; library.unknownError becomes a human sentence ('Something went
  wrong.') per the errors.ts doctrine. Seven-mirror value edits.
- **music.matching whole-phrase** (copywriter M3-min): value carries the query
  with per-locale typographic quotation (fr « », de „“), curing the template's
  straight-quote Copy Law 2 breach the value-walk tripwire could not see;
  template interpolates {query}. Key count held, toContain('matching') pin green.
- **New key `common.detailsUnavailable`** (copywriter M6 / pm m1): the four
  'coming soon' toasts (a permanent host property, not a roadmap promise) become
  one honest degraded-copy sentence shipped across all seven catalogs; four call
  sites route through t(). **KEY-COUNT CHANGE: 514→515** — prose identity trio
  (README :388, errors.ts, errors.test.ts) rotated from the measured red; dist
  rebuild deferred to the release batch (lane bans build work).
- **README release currency** (writer M1 / pm M1-M2): Status stamp, install pin,
  era reference and bundle figures rotated to v0.99.14 with re-measured bytes
  (391,443 B ≈ 382 kB raw / gzip 95,824 B ≈ 94 kB; player.js 422,965 B ≈ 413 kB —
  the dual-entry caveat's ≈421 kB was stale even against its own comparison).
  pm's tripwire automation is flagged for the release batch (new test infra).
- **README/code truth pass** (writer m1-m3 / pm m1-m3): four git-tag consumers
  stated (server/hub SPA re-vendor + Tizen/Windows bundle re-vendor); admin.ts
  docblock lists re-derived from the arrays beside them; README admin citation
  points at the public handle (the old one cited a module-private const);
  player-entry claim scoped to playback.ts; MediaGrid rAF exemplar re-anchored to
  the current architecture; Card/Input internal note added; /app/mcp-tokens
  annotated hub-only (app === 'hub'); ConnectCandidate un-rooted disclosure.

**Correction (new note, per the never-rewrite law):** the folded lane header at
`### ui deferred lane m21 2026-11-04` (writer m4) carries the day AFTER its
0.99.14 (2026-11-03) release stamp; commit 4dad88dd is authored 2026-11-03. The
folded body is history and stays verbatim.

**Gates:** vitest --no-file-parallelism 324 files / 6583 passed / 10 skipped
(6582-era baseline + exactly this lane's new voice-law test); vue-tsc 0 errors;
eslint clean on all touched files (dev/visual harnesses are config-ignored).
No dist rebuild in this lane (release batch owns it).

## 0.99.14 - 2026-11-03

### Release — phase-3 cascade cut: the `@phlix/contracts` `#v0.5.5` registry cohort (one new RESERVED word `not_found`, localized across all seven catalogs; 204→205 pins rotated from measured red), plus the review-campaign deferred lanes m21/m15/M13 and the fix-lane cluster m10-m13-m26 / m23-m25 / m22 / c1 — the seven pending Unreleased blocks below fold verbatim (bodies untouched, headers demoted `## Unreleased` to `###`), and the disclosed CHANGELOG fold debt for five entry-less review-fix batches lands here as its scheduled consolidated forward entry. `dist/` rebuilt in the release commit because the M-UI-23 version stamp embeds the version string.

### Dependency pins — cascade lane: `@phlix/contracts` `#v0.5.4` → `#v0.5.5` (github TAG pin)

- Tag pin ls-remote-verified at this cut: contracts `v0.5.5` = tag object `122d0acb…` peeling to
  `e21598166a…` (contracts push CI green at that sha — run 41731582115). The registry trio moves
  together-or-not-at-all: `dist/error-codes.json` md5 `40c1da48…`→`5d1783a7…` (204→205 codes;
  domains hold at 37 — the new word joins the existing `common` group), while
  `dist/server-route-manifest.json` (`91579683…`) and `dist/mcp-scopes.json` (`8c92c070…`) are
  byte-identical across the two tags (re-measured at both tags, not inherited from the release note).
- The single new wire word is the bare `not_found` — **RESERVED: minted, no producer yet.** The
  contracts ruling mints it for the hub's two prose-only 404 envelopes; the emitter flips are the
  hub's own C1 leg and land when the hub re-pins. Until then nothing on the wire carries it — the
  catalog rows are the discipline's usual ahead-of-traffic localization (same posture as the
  syncplay dotted-twins block, whose section header the EN reserved-disclosure comment mirrors).
- **The ⚠ seven-site TS2741 cohort the contracts release entry names:** the re-pin reddened
  `vue-tsc` with exactly 7 `TS2741` errors — `src/i18n/errors.ts` `EN:47`, `ES:336`, `FR:602`,
  `DE:837`, `IT:1074`, `PT_BR:1308`, `JA:1542`, all `Record<ErrorCode, string>` catalogs the
  compiler forces exhaustive. Cure measured-from-red: seven `not_found` rows inserted at the
  registry-declaration position (after `not_server_owner`, before the federation block) in every
  locale; the EN sentence is the hub ruling's own shipped sentence verbatim
  (`The requested resource was not found.`), and the six translations mirror each locale's
  existing `*_not_found` "could not be found" idiom.
- Count pins and census prose rotated from the 9 measured suite reds (not predicted):
  `errors.test.ts` parity-test title + both `toBe(204)` assertions → 205, header census
  `204×6`→`205×6` and `204-key`→`205-key`; `errors.ts` header `~204`→`~205`; README
  `204 codes … #v0.5.4`→`205 codes … #v0.5.5` (37 domains unchanged).
- Lock surgical: root dependency echo + the contracts node's `version`/`resolved` (tag → sha
  `e21598166a…`), proven idempotent under a real npm 12.0.2 install with a scoped
  `allow-git=all` userconfig. One repair disclosed: the committed lock's own version echoes were
  stale (`0.99.12` since the v0.99.13 cut bumped `package.json` without a lock sync); the install
  synced them and this release carries them to `0.99.14`.
- Gates on the settled tree: vue-tsc 0 (inside the release build), FULL serial vitest
  (`--no-file-parallelism`) **324 files / 6582 passed / 10 skipped — held to the m21-era floor to
  the last digit** (zero losses, zero additions: the cohort is data rows + pin rotations, no new
  tests), repo-wide eslint 0, `dist/` rebuilt twice byte-identical (aggregate md5 `f13454eb`,
  sorted file-list method), `dist:check` green post-commit.
- Downstream cascade duties (server/hub byte-copy fixtures and their `40c1da48` "frozen" prose,
  the client note-docs) belong to the other cascade lanes — enumerated in
  `.reviews/CONTRACTS-WAVE-RESULT.md`; this entry records only what ui itself moved.

### Consolidated forward entry — five review-fix batches that shipped entry-less (batches `5698bbce`, `d20faae2`, `7aa4a137`, `5a1a5da7`, `848265b5`, 2026-11-03): the fold-debt disclosure named by the deferred-lane close audit is retired here; the historical commits are untouched (forward-record law), and the four small fixes m9/m11/m12/m16 that were silently absorbed into `5a1a5da7` from shared-tree WIP keep their from-disk addendum credit

- `5698bbce` (M4, M5, M6 + fedev m1-m3): network-unknown `fetchUser`, module-scoped store-keyed
  refresh single-flight with rotation-aware expiry, best-effort `leaveRoom` teardown,
  leave-before-close, refresh timeout, write-verb signals; dist rebuild; 479-key catalog mirrors.
- `d20faae2` (M11, M12): pipe-plural `startsIn`/`subtitleDownloads` gain the `Starting…`
  hand-off word; dev-speak guard copy routed through the catalog
  (`missingMediaId`/`missingSeasonId`/`passkeyNotCreated`, 483-key mirrors ×7, pt_BR loanword
  allow-list).
- `7aa4a137` (M8 + webux m13): ConfirmDialog gates for invite-link and share revocation; revoke
  toasts routed through the catalog (`invite.*` +4; new `shares` group; 483→491; the README
  24-group claim rotated).
- `5a1a5da7` (M7): buffering cue — video `@waiting`/`@stalled`/`@playing` bound, Spinner
  `role=status` pill, player chrome pinned visible through a stall (`player.buffering` ×7
  mirrors; 491→492 trio).
- `848265b5` (README currency cluster): store count 13→15 with named internals, player-entry
  export truth + dual-instance caveat, v0.99.13 stamp/pin + release checklist, `fonts.css`
  wording, pin-era prose, `cardSize` 200, engines-vs-build-floor note, href lint law, measured
  sizes, American spelling, sentence-case + TOC, optionality sentence.

### ui deferred lane m21 2026-11-04 (review writer m9): production file headers get real summaries

- **M21 (production sweep).** The boilerplate first-line docblock summary
  `Source file.` — a generator artifact that told a reader nothing — is
  replaced with a real one-line summary (path-role + what the module owns,
  S-number where the file's own prose carried one) across all **106**
  production files that had it: 105 first-line headers plus `src/version.ts`,
  whose stray trailing `Source file.` line (it already had a real summary) is
  deleted. The measured repo split was 357 residue files = 106 production +
  251 test files; the test-file headers are inert to every shipped artifact
  (d.ts emit excludes `*.test.ts`/`src/test/**`) and stay queued as their own
  mechanical pass — this item's "~102 files" subject is the production set.
- **Cosmetic-only, proven (not asserted).** Rebuild after the sweep changed
  exactly 205 dist files, and the churn is confined to comment carriers:
  ZERO `.js`/`.cjs` chunk bytes changed (their content hashes didn't even
  rename), 93 `.d.ts` + the rest of the `.map`s compare byte-identical after
  JS-comment stripping (validated stripper: collapses comment-only diffs,
  still detects code diffs, respects string literals). The four main-entry
  maps (`phlix-ui.js/.umd.cjs`, `player.js/.umd.cjs`) do NOT fully collapse:
  VLQ decoding pins the residue to a single module — `version.ts`, referenced
  at exactly −2 source lines, the two deleted stray lines — a line-position
  artifact of the map's `sourcesContent`, coherent with unchanged generated
  code. Zero type or behavior churn: vue-tsc 0, eslint 0, FULL vitest serial
  held 324 files / 6582 pass / 10 skip to the last digit, dist det ×2 (agg
  `59a8a3a8`), dist:check green post-commit.
- **Law-pin check ran first:** no suite anywhere counts `Source file.`
  residues (the three test-file grep hits are their own unfixed headers), so
  nothing rotated; no golden moved.

### ui deferred lane m15 2026-11-03 (review ui__secaudit m2): safeHref becomes an allow-list

- **M-UI-15 (allow-list conversion).** `safeHref` rejected an enumerated set of
  bad schemes (`javascript:`/`data:`/`vbscript:`) and passed everything else —
  `blob:`/`file:`/`about:`/`ftp:`/`mailto:`/`tel:`/protocol-relative `//host`
  passed purely because nobody had listed them. It now admits exactly
  `{http, https}` plus relative forms (`/`, `./`, `../`, bare paths, `#`, `?`,
  empty) and denies the rest — parse-don't-validate: an unenumerated scheme is
  the default-deny case, so inventing a scheme no longer laps the guard. The
  L6 control-char strip, the identity (never-rewrite) return contract, the
  `undefined`-renders-inert caller contract and the eslint sink-census law are
  carried unchanged; classification runs on the stripped probe while the
  ORIGINAL bytes are what survives.
- **Disclosed behavior change:** `mailto:`/`tel:` now return `undefined`
  (inert anchor) where they previously passed. Estate-wide census
  (2026-11-03, recorded in this lane's ledger): `@phlix/shared` settings schema,
  server/hub help-link data, all vendored `/app` + widget bundles and every
  consumer source contain ZERO producers of either scheme reaching an
  `:href`/`window.open` sink, and ZERO call sites of safeHref outside this
  package — the pass-through was documented capability, not used capability.
  Protocol-relative `//host` denial follows tizen's `lanDiscovery` allow-list
  precedent on the same data class.
- **Tests:** the two mailto/tel pass-through pins flipped to denial and 29 new
  law-pins (denied-scheme, obfuscated-denied, protocol-relative, and
  exact-admitted-set lookalike datasets — `httpx:`/`httpsjavascript:`/
  `http-javascript:`) were measured RED against the old blocklist before the
  conversion landed. Two honest-positive pins keep RFC semantics visible:
  colon-less `https` and percent-encoded `java%09script:x` are relative paths
  and pass, as the browser agrees.
- **Cascade note (phase 3).** Bundle-affecting; dist rebuilt det ×2 (agg
  `57af5857`). server/hub/tizen/windows vendored copies update at the owner's
  phase-3 re-vendor wave.
- Gates: FULL vitest serial 324 files 6582 pass/10 skip (+35 additions only),
  vue-tsc 0, eslint 0, dist det ×2, dist:check green post-commit.

### ui deferred lane M13 2026-11-03 (review copywriter M5, option A): ParentalControlsPage routes through the catalog

- **M13 option A (executed).** The `parental` catalog group existed but the
  page never called `t()` for it, so overriding the group changed nothing on
  screen — the catalog advertised adoption it didn't have. Every member-facing
  sentence the group already covered now resolves through it: the h1, the tab
  labels, all three error-empty-state titles, the empty-state pair per section,
  the profile gate, every form label/placeholder, the modal titles, the
  confirmation sentences (catalog interpolation, `profiles.deleteConfirm`
  precedent — the `<strong>` around the name is gone, one interpolated
  sentence is what a translator can actually translate), the success toasts,
  and the three Retry buttons (`parental.retry`, not `common.retry` — the
  group's own key gets its adopter). All 24 orphan keys now have real adoption
  sites; zero keys deleted.
- **Six new keys** (`scheduleSaveError`, `scheduleDeleteError`, `tagAddError`,
  `tagRemoveError`, `streamLimitsSaveError`, `profileLoadError`), ×7 catalogs
  (EN + 6 mirrors, per-locale typography). These complete the half of copy
  m24 deliberately deferred INTO this item: the page's remaining "Failed
  to …"/"Could not …" error fallbacks move to the catalog's "Couldn’t …."
  voice. Disclosed copy moves: three error-empty-state titles gain the
  sibling-carried period; two form labels drop the "(HH:MM)"/", optional"
  suffixes (the placeholders and `maxBandwidthPlaceholder` carry the hint);
  catalog surface grows 508→514 keys (prose trio re-pinned from measured red).
- **Rejected alternatives (disclosure).** Option B — delete the orphan group
  and keep inline copy — would shrink the public catalog surface but strand
  the router meta title (`parental.title` is a live adopter via
  `createPhlixApp.ts`) and undo the localizer promise instead of honoring it.
  Option C — status quo — leaves a finding whose whole defect is a promise the
  catalog breaks on itself. Option A is the only one that makes the documented
  law true.
- **Residuals named (out of this item's cited scope).** Form-validation strings
  (the review's own "inline validations exist only outside the seam"
  observation), generic action labels (Cancel/Edit/Delete/Update/Create/
  Remove), the S203 "Unidentified profile #…" badge, the keyboard-hint words,
  the eyebrow, and the Tabs aria label stay inline; the two dead
  `settings.loadFailed`/`settings.loadErrorTitle` keys (M5's second clause)
  keep zero adoption sites — the honest-promise sentence in `messages.ts`
  still names them as the exception class pending their own call.
- **Cascade note (phase 3).** Bundle-affecting copy; dist rebuilt det ×2
  (agg `a934c79c`). The server/hub `/app` re-vendor rides the owner's phase-3
  tag wave — NOT cascaded here. The two `pageTitles.test.ts` static-file pins
  for this page were rotated red-first: the h1 is no longer a literal, and the
  law is carried by the catalog pin + the page suite's rendered-h1 pin.
- Gates: FULL vitest serial (counts held), vue-tsc 0, eslint 0, dist det ×2,
  dist:check green.

### ui fix lane m10-m13-m26 2026-11-03 (review i18n m10, m13 + docs m26): page chrome routes through the catalog

- **m10 (MediaCard).** The card's aria-labels and tooltip texts were hardcoded
  English while the component already held a translator: `Play`, the mark
  watched/unwatched tooltip pair (the `itemActions.markWatchedAria`/
  `markUnwatchedAria` keys existed but were never called), `More info`,
  `More actions`, `Match metadata`, and the `Resume {name}` aria (folded — same
  class, uncited in the review) now all resolve through `t()`. Four new
  `itemActions` keys back them.
- **m13 (LibraryPage, McpTokensPage, syncplay store).** Library toasts, the
  poster-updated notice, the remove-failure envelope, the load-titles error
  title and the item-count badge — a new `library` group (9 keys, the count
  badge gaining true pluralization via a `{count}`-selected pipe form with a
  separately formatted `{total}` display param, per the MusicPager precedent).
  McpTokensPage's revoke success/failure toasts moved to `mcpTokens.revokeSuccess`/
  `revokeFailed` (status labels like 'Revoked' stay out of scope). The
  syncplay store's undelivered-command error becomes `syncplay.commandNotDelivered`;
  its two law pins (actions suite + M-UI-12 error-channel suite) rotated to the
  canonical voice, measured red at the old literal first.
- **Catalog 492→508 keys / 24→25 groups** across EN and all six mirrors;
  key-count prose trio (errors.ts, errors.test.ts, README) and the README
  group-count line re-pinned from the measured red.
- **m26 (docblock).** `src/index.ts`'s Admin-port note counted "all 16" admin
  pages while `defaultAdminPages` holds 21 and counting; the sentence now says
  "every page" — de-numbered, drift-proof.
- **Dist.** Rebuilt twice deterministically (identical aggregate hash) and
  committed in-lockstep; `dist:check` green.

### ui fix lane m23-m25 2026-11-03 (review copywriter m7, m8, m9): one voice, one punctuation policy, one segment name

- **m23 (punctuation).** Same strings had drifted to two forms: `parental.loadErrorTags` and
  `parental.loadErrorStreamLimits` gained the sentence period their sibling
  `loadErrorSchedules` always carried — across EN and all six locale mirrors (the mirrors
  had replicated the defect verbatim; ja ends in `。`). `syncplay.joinedRoom` — a success
  toast among period-carrying toast siblings — became `'Joined {name}.'` in all seven
  catalogs. SecuritySettingsPage rendered 'Passkey registered successfully' as a status
  line and '…successfully.' as a toast at the same moment; both now carry the period.
  Four toast-message pins rotated to the new casing of the same law (measured red at the
  old literals first).
- **m24 (voice).** Three voices had described one failure class — "Sign in failed." /
  "Failed to create the room." / "Could not load that page." against the canonical
  "Couldn't …." family. The catalog now speaks one: `auth.signInFailed` → 'Couldn't sign
  in.', `syncplay.errorCreate/errorJoin/errorLeave` → 'Couldn't …  the room.', and
  `music.pageLoadFailed` contracted to "Couldn't …". No mirror edits: de/es/fr/it/ja/pt_BR
  already carried genuine translations of these keys (fr 'Impossible de', ja
  '〜できませんでした' were always the 'Couldn't' voice — English was the outlier).
  The ParentalControlsPage inline-'Failed to' half of this finding FOLDS INTO the deferred
  M13 decision: the page's whole copy strategy (orphan catalog group vs wiring) is the
  open design call, and half-flipping its eight inline strings would double that work.
- **m25 (naming, credits half).** One marker segment answered to 'outro', 'End credits'
  and 'Skip credits' inside a single control cluster; the plain-language name won:
  `player.skipOutro` → 'Skip end credits' (button), joining the existing 'End credits'
  labels — the wire's `'outro'` marker type keeps its server-side name. The finding's
  other half ('Recommended for You' h1 vs 'For You' nav) landed with m22 in `cfb0393d`.
- `dist/` rebuilt in-lockstep (determinism ×2, aggregate md5 `8e4fc65b`); `dist:check`
  green post-commit. Full vitest 324 files / 6547 pass / 10 skip serial (counts held —
  copy moves, no new tests), vue-tsc 0, eslint 0. Catalog key count and group count
  unchanged (492/24 claims hold).

### ui fix lane m22 2026-11-03 (review copywriter m6): sentence-case headings + enforcement tripwire

- **m22 (copywriter).** Twelve surfaces shipped Title Case against the catalog's own law
  ("Titles and headings are not exempt", `messages.ts` header): the catalog pair
  `music.title`/`parental.title` plus ten inline page h1s ('Manage Shares', 'Federation
  Library Shares', 'Invite Links', 'Media Requests', 'Shared With Me', 'My Servers',
  'MCP Tokens', 'Passkey Settings', 'Library Scanner', 'Audit Logs', 'Parental Controls')
  now render sentence-cased ('Manage shares', 'MCP tokens', …). The recommendations h1
  lands as 'For You' — one surface, one name with the nav rail (the m9 fold; its 'Skip
  outro'/'End credits' twin awaits the naming sweep). Cross-references to renamed surfaces
  follow verbatim (`PageHint`/`hubHelpLinks` prose, ServerDetailPage's back button, the
  create-modal h2 'New invite link'); code comments quoting the new labels were corrected.
- **Tripwire.** `src/pages/pageTitles.test.ts` scans every static page h1 with a
  title-level predicate (capitals allowed at position 0 and inside short all-upper
  initialisms only — a per-token check would let 'Shares' slip), teeth-tested in both
  directions, with 'For You' on a documented brand exception list. Verbatim pins lock the
  landed strings so a future re-capping reddens CI.
- Catalog value moves touch EN only — the six locale mirrors carry translated titles.
  Key count unchanged (492 trio held); no group added, so README's 24-group claim holds.
- `dist/` rebuilt in-lockstep (determinism proven ×2, aggregate md5 `e4c25e5d`);
  `dist:check` green post-commit. Full vitest 324 files / 6547 pass / 10 skip serial
  (+1 file, +5 tests — the tripwire), vue-tsc 0, eslint 0.

### ui fix lane c1 2026-11-03 (review C1, C2): Tracks column header + platform-true palette chord

- **C1 (copywriter).** `MusicTracksPage` rendered the page-name key `music.title` ('Music Library')
  as the track table's title-column header, so every locale read "Music Library" over the title
  column. New catalog key `music.titleColumn` ('Title' + six locale mirrors) is wired at the one
  wrong reference; the adjacent artist/album/duration keys were already correct. Catalog leaf count
  rotates 477→478 — the `locales.test.ts` prose tripwire drove the rotation in `errors.ts`,
  `errors.test.ts` and the README.
- **C2 (copywriter).** The palette trigger's accessible name was `Open command palette (⌘K)` on
  every platform while the hotkey fires on `metaKey || ctrlKey`; Windows/Linux users (and the
  phlix-windows-client shell) were told to press a key their keyboards lack. The message now
  interpolates `{chord}` and new `commandPaletteChord()` resolves `⌘K` on Apple UAs and `Ctrl+K`
  elsewhere, falling back non-Apple when no UA is visible (SSR-safe, injectable for tests).
  `PhlixApp.test.ts`'s literal pin rotates to the jsdom (non-Apple) form.
- `dist/` rebuilt in-lockstep (S176 gate green; determinism re-proven ×2).

## 0.99.13 - 2026-11-02

### Fix — Select.vue: internal dropdown ref `open` → `isOpen` (vue/no-dupe-keys cure); public `v-model:open` API unchanged

- The owner's blanket dependency refresh (`a6464f47` — package-lock churn + rebuilt `dist/`,
  zero src changes since the `v0.99.12` cut `1f0046c5`) landed the eslint-plugin-vue 10.12
  era, which now flags the collision between `src/components/ui/Select.vue:54`'s internal
  ref `open` and the `defineModel<boolean>('open')` key as `vue/no-dupe-keys` — the sole
  `static`-job error on ui-ci run 41498471713 (the same source was green under the 10.5-era
  plugin at `1f0046c5`).
- The internal open/closed state is now `isOpen` at every script and template site, with a
  comment marking the two `open`s distinct by design. The model key `'open'`, the `openModel`
  binding, the `watch(openModel)` sync logic, the emits, and `defineExpose({ toggleMenu })`
  are unchanged — the public contract consumed by `QualityMenu.vue` (`v-model:open`) is
  byte-identical, verified by the unchanged serial suite (322 files / 6525 passed / 10 skipped,
  identical to the parent `a6464f47` measurement).
- `dist/` rebuilt in the release commit: toolchain-era bundle from the refreshed lock plus this
  cure; the M-UI-23 version stamp now embeds `0.99.13`.

## 0.99.12 - 2026-11-02

### Release — 38 commits since the `0.99.11` bump (`53c3c2c5`); last PUBLISHED tag is `v0.99.10` (`v0.99.11` was never tagged): the review-campaign reel — riders R-UI-01..R-UI-10, minors W-min185..W-min192, majors M-UI-02/03/06/07/08/10/11/12/13/14/15, theme-sample cohort (M02/M04), and the CI `static` audit re-green — folded verbatim from the pending Unreleased lane blocks below (TAGWAVE-MATRIX P2: bodies untouched, headers demoted `## Unreleased` to `###`; `dist/` rebuilt in the release commit because the M-UI-23 version stamp embeds the version string).

### Dependency pins — tag-wave C10: `@phlix/contracts` `#v0.5.3`→`#v0.5.4`, `@phlix/syncplay` `#v0.1.5`→`#v0.1.6`

- Both are github TAG pins, ls-remote-verified at this cut: contracts `v0.5.4` = tag object
  `eb649cd9…` peeling to `c491985317…`; syncplay `v0.1.6` = tag object `24e51a95…` peeling to
  `081687742…`. The contracts registry trio ships byte-identical across the two tags
  (`dist/error-codes.json` `40c1da48…`, `dist/mcp-scopes.json` `8c92c070…`,
  `dist/server-route-manifest.json` `91579683…`) and syncplay `v0.1.6` is dist-neutral — the
  wire vocabulary, the 412-tuple manifest and the bundled payloads do NOT move; this is pin
  hygiene riding the estate-wide tag wave (TAGWAVE-MATRIX C10).
- **Lock** surgical via `npm@11 install --package-lock-only`: 8+/8− — 2 own version echoes,
  2 root dependency-spec echoes, 2 dep nodes × {version, resolved} (git-dep nodes carry no
  integrity line in npm11 lockshape); zero unrelated churn. `@phlix/tokens` stays `#v0.2.1`
  (v0.2.2 cut deferred — docs-only delta, re-pin cost; matrix decision).
- **Era rotation**: the S447 guard `src/api/test/contractsPin.test.ts` re-anchors its peel and
  version literals to `v0.5.4` (SKEW LINEAGE history prose kept verbatim); v0.5.3 cites in the
  i18n/LoginForm/routeGate test docblocks that describe the CURRENT pin rotate to v0.5.4 — the
  manifest bytes themselves are unchanged between the two tags.

### ui-regreen lane 2026-10-31 (CI `static` re-green): `npm run audit` becomes the allow-list gate — registry-drift advisories glob GHSA-3g3m-2fjr-6pw4 + minimatch GHSA-g3hv-75wg-m249 documented, package.json/lock UNTOUCHED, dist byte-ident

- **The red (premise, origin-derived).** The `static` job's "Dependency audit" step
  reddened on runs 41158854334 / 41160835182 / 41162674204 (tips 11477e9e / 3690a764 /
  ee40a516) — the SOLE failed step in each — while the lock stayed byte-identical to the
  last green run 41145382221 (b663310a). Both advisories published 2026-10-30T23:09Z
  (gh api), severity medium: pure registry-side waterline drift; two independent reviewer
  lanes had exonerated the repo.
- **Lock-only path exhausted, measured.** `npm@11 update` across every flagged axis at pin
  moves only typescript-eslint 8.65.0→8.72.1 (its ts-estree still declares minimatch
  ^10.2.2 → 10.2.6 = top of the 10.x line, flagged); the re-audit reports the SAME 16
  package keys / 2 advisory ids. Registry tops of line (verified 2026-10-31): minimatch
  3.1.5 / 9.0.9 / 10.2.6 vs first-patched 11.0.1 (no backports, `<11.0.1`); glob 10.5.0
  vs first-patched 14.0.2 (band `>=9.0.0 <=14.0.1`). Even riding the deliberately-refused
  majors is no escape: eslint 10.14.0 still declares minimatch ^10.2.6, and in-range
  `@vue/test-utils` 2.5.1 lands js-beautify ^2 → glob ^13.0.6 = 13.0.6, still in-band.
- **The cure (website d096ab9a/a4858d87 design, windows 74fc744 lineage).** New
  `scripts/audit-gate.mjs`: the SAME strict `npm audit --json --audit-level=low` spawn, but
  the verdict is an EXACT-SET documented allow-list — unknown ids at ANY severity exit 1,
  a structurally broken audit exits 2, and only clean-or-allowed-only exits 0. Strictly
  stronger than the bare step it replaces. `package.json` gains exactly one line change
  (`"audit": "node scripts/audit-gate.mjs"`); dependencies, overrides and the lock are
  untouched; dist/ rebuilds byte-ident (no flagged package is a bundle input — all three
  are dev-toolchain-reachable only, proven by `npm run build` + `npm run dist:check`).
- **Teeth.** `src/test/ci-audit-gate.test.ts` era 2: run-line + no-neutering pins kept;
  new pins for the byte-exact script swap, the `'--audit-level=low'` spawn constant (count-
  checked, downgrades rejected), the exact 2-id set, per-entry proof apparatus, the real
  decide()/collectAdvisoryIds() behavior matrix against the measured at-pin report, and an
  ANTI-ROT lock cross-check — an allow-listed advisory whose installed resolutions all move
  past the patched line reddens the suite and orders its own removal.

### R-W10 riders lane 2026-10-31 (R-UI-10): `PhlixAppConfig.tokenStore` — the token custody seam the Windows DPAPI vault is blocked on

- **The ask.** Rider R-UI-10 (upstream report M-WINDOWS-11__fix, windows tip d48e039):
  the Windows client shipped a DPAPI `SafeStorageTokenStore implements TokenStore`
  but could not flip custody onto it — `PhlixAppConfig` had no `tokenStore` seam and
  `createPhlixApp`-constructed clients hardcoded `LocalStorageTokenStore`. The vault
  adapter sat UNUSED; credentials stayed in cleartext `localStorage`.
- **The cure.** `PhlixAppConfig.tokenStore?: TokenStore` registers a host store into
  a module-level custody registry via the new `setDefaultTokenStore` export
  (mirrors the `setDefaultApiHeaders` boot-registry precedent: module-level so the
  ~30 scattered `new ApiClient(...)` paths need no wiring). `ApiClient` now resolves
  the default **dynamically per request** (`explicitTokenStore ?? defaultTokenStore()`
  getter), so clients constructed at import time — the module-singleton `api` —
  track the store registered later at boot, while an explicit construction store
  stays pinned (tests, `useAuthStore`'s shared writer/reader instance).
- **Custody is global or it is theater.** Every explicit `new LocalStorageTokenStore()`
  re-statement — the guarded options in `themes.ts`/`libraries.ts`/`syncplay.ts`, the
  direct reads in `claimServer.ts`/`useAuthStore`/`useHlsTranscode` (incl. segment
  `xhrSetup` and the SyncPlay WS token), `getWsToken`, and 27 SFC admin/component
  sites — now flows through the registry; the SSR no-window case collapses into the
  registry's no-op fallback (the per-site `typeof window` guards retired with them).
  A registered vault therefore custodies headers, 401 refresh rotation, sign-in/out,
  WS tokens and HLS auth end to end. Zero wire-behavior change for consumers that
  omit the config (localStorage default, now memoised); `@phlix/contracts` pin
  untouched; no new wire codes; i18n catalogs untouched.
- **Teeth.** New `src/app/tokenStoreSeam.test.ts` (7 pins): configured-store reads win
  over seeded localStorage; a client constructed BEFORE registration picks up the
  later store (kills constructor-time capture — measured: mutating the getter back to
  a construction-time capture reddens exactly that pin, `ls-token` where `late-vault`
  expected); explicit store wins over configured; `setDefaultTokenStore(null)`
  restores localStorage custody; `createPhlixApp({tokenStore})` registers boot-wide
  and config-omission re-registers the default; `useAuthStore().setTokens` writes the
  vault and leaves localStorage keys null.
- **Gates.** vue-tsc 0 / eslint 0 on the 39 touched files; full serial suite
  322 files / **6510 passed** / 10 skipped (the +7 are this lane's pins; baseline held);
  `README.md` config table gained the `tokenStore?` row (pinned by the
  `phlixAppConfigDocs` guard); `dist/` rebuilt twice — byte-identical aggregate md5
  `84abcae03603085816dafa6125ab30d3` — committed with src (dist-in-master), `dist:check`
  green at the commit.
- **Deferred (owner-gated, out of repo).** The windows boot() flip rides the v0.99.12
  tag wave; the `TokenStore` interface and `LocalStorageTokenStore` export stay as-is.

### R-W9 riders lane 2026-10-30 (R-UI-09): the no-raw-wire-href template-handler walk stops being an unpinned arm

- **The ask.** Rider R-UI-09 (upstream report M-UI-11__r3 note N2): the rule's
  template-event-handler `window.open` walk (`eslint-rules/no-raw-wire-href.cjs:246-250`)
  is live-working — the r3 reviewer planted `@click="window.open(props.link.url)"` in a
  scratch SFC and eslint reddened it `unsafeWindowOpen`, and the `safeHref(…)` swap
  passed — yet the RuleTester suite carried ZERO cases exercising it: every
  `window.open` case (V6–V9, H4–H6) binds through SCRIPT scope (`@click="go"` →
  function). An arm that guards a real sink family with no test is exactly the
  silent-shrink hazard the S346 inventory pattern exists to prevent.
- **The cure.** Test-only, two cases into the length-pinned inventories:
  (V10) `CENSUS_TRUSTED_SHAPES` gains `@click="window.open(safeHref(link.url))"` —
  the r3 live-probe's cure shape, the walk's PASS side (trusted pin 6→7);
  (H9) `CENSUS_HOSTILE_SHAPES` gains `@click="window.open(props.link.url)"` — the
  r3 planted probe itself, the REPORT side (hostile pin 8→9). The file header's
  shape vocabulary names both classes. The rule itself is byte-untouched — r3 §2
  proved its teeth on disk; what was missing was the pin, not the logic.
- **Teeth.** Measured in a `/tmp/opencode/fix-ui09/ui-mut` scratch copy, live tree
  never mutated. GAP PROOF FIRST: MUT-A — delete the cjs:246-250 arm — against the
  PRE-FIX 31-case suite passed **31/31 green** (the exact hole N2 describes);
  against the new inventory the same mutation reddens exactly (H9)
  (`Should have an error but had none`). MUT-B — bypass the proof check so every
  template `window.open` reports — reddens exactly (V10)
  (`Should have no errors but had 1`, `unsafeWindowOpen` text), proving the valid
  case is not an accident of leniency. Targeted serial run 31→**33** (30 RuleTester
  cases + the 3 inventory-guard its, N1-truthful wording).
- **Evidence.** Full serial vitest battery (`--no-file-parallelism`) on the final
  tree: **321 files / 6503 passed / 10 skipped** — the tip (11477e9e) era measured
  321/6501/10, so the delta is exactly this lane's two cases. `eslint .` and
  `vue-tsc --noEmit` exit 0. Zero `src/**` files touched (`git status --porcelain`
  listed one file pre-CHANGELOG), so the dist rebuild/determinism duty is inert —
  reported, not performed.
- **Scope note.** No rule behavior change, no wire surface, no copy or catalog keys
  (i18n mirror law inert), no contract pins touched, no tags.

### R-W7 riders lane 2026-10-31 (R-UI-07): the SyncPlay room gate mirrors the pick instead of ratcheting

- **The ask.** Rider R-UI-07 (upstream report M-UI-14__r1 item 2): within ONE open modal
  session `requiresPassword` only escalated — after a locked listing pick or a 400
  wrong-password refusal, selecting an UNLOCKED room still gated `canJoin` on a non-empty
  credential the chosen room does not need. The review rated it "functionally harmless"
  (the server ignores credentials on unlocked groups) and asked for "a reset in
  `selectRoom()` for `room.isPublic` picks (tidier)".
- **The cure.** `selectRoom()` now MIRRORS the picked room's known lock state —
  `requiresPassword.value = !room.isPublic;` replaces the one-way
  `if (!room.isPublic) requiresPassword.value = true;` ratchet. A locked pick still
  requires the credential up front (M-UI-14's law unchanged); an unlocked pick clears a
  stale escalation from an earlier locked pick or 400 refusal in the same session. The
  typed `roomPassword` text deliberately stays (dirty-state law; the server ignores it
  on unlocked groups), and the cross-session boundary is untouched — the reopen watcher
  still clears both the credential and the flag.
- **Tests.** +2 in `SyncPlayModal — locked rooms (M-UI-14)`: an unlocked pick
  de-escalates a locked pick in the same open modal (and the join then emits `joined`
  with an empty credential), and an unlocked pick clears a 400-refusal escalation.
  Mutation-toothed: reverting the assignment to the old ratchet reddens exactly the two
  new legs (36 others green); hard-coding `false` reddens the pre-existing locked-pick
  pin. Targeted serial run 38/38 (36 tip-era + 2 new).
- **Evidence.** Full serial vitest battery (`--no-file-parallelism`) on the final tree:
  **321 files / 6501 passed / 10 skipped** — the tip (b663310a) era measured
  321/6499/10, so the delta is exactly this lane's two tests. `vue-tsc --noEmit` and
  repo-wide `eslint .` exit 0. `dist/` rebuilt from scratch twice, byte-deterministic
  (aggregate md5 `43df5e1cdbc98809519bbb93f3661829` on both builds); the rebuilt
  `SyncPlayModal` chunk carries the mirror assignment and zero ratchet form (the SFC
  comment edits are bundle-affecting per the scope-id doctrine, so the rename set ships
  with the src change).
- **Scope note.** Modal-internal behavior only: no wire surface, no copy or catalog keys
  (i18n mirror law inert), no new error codes; contracts fixtures untouched.

### ui minors lane 2026-10-30 (W-min186 r2): the last named Title Case island closes, and the M-UI-05 closure claim becomes true

- **M-UI-05 (copywriter, rework r2).** Forward-correction, not a rewrite: the W-min186 entry
  claimed "the eight photo-page EmptyState titles move to the estate's sentence-case law" —
  seven moved. `src/pages/PhotoAlbumPage.vue:146` (the `!album` EmptyState,
  `title="Album Not Found"`) survived its own sweep; the independent review re-measured the
  repo-wide offender regex (`EmptyState[^>]*title="[A-Z][a-z]+ [A-Z]"`) and found EXACTLY this
  one hit at the r1 pin. It now reads `title="Album not found"` — the same in-place case-flip
  its seven accepted siblings received (the photo pages render inline copy today; wiring them
  onto catalog keys is the documented m10-class program, and the only existing `albumNotFound`
  key belongs to the `music` domain, so it was not borrowed). The new value matches
  `music.albumNotFound`'s sentence-case form exactly. Measured with the reviewer's own sweep:
  1 hit at parent `9901dd4b`, 0 hits here — the island is now closed as claimed.
- Verification: vue-tsc 0; eslint 0; vitest full serial 321 files / 6 499 passed / 10 skipped
  — zero pins moved (no test referenced the literal anywhere), floor held vs the W-min192
  staircase exactly (re-measured, not copied); build determinism ×2 (aggregate md5
  `fbf627d5a4921c77a38a0e2653ecfb1a` both runs); `dist/` rebuilt and committed in the same
  commit (5 files: both bundles + both maps + `style.css`, the SFC edit rehashing its
  `data-v-` scope id); zero `Album Not Found` bytes remain in the shipped bundles.

### ui minors lane 2026-10-30 (W-min192): the hub surface gets its gate, and the webhook picker stops being a mirror of itself

- M-UI-24 (fedev m4): the named W18 follow-up lands. `claimServer`, `invite-links`
  and `mcp-tokens` now drive through the same 404-discipline route harness as the
  server-facing modules, against a byte-pinned vendored copy of the hub's
  `openapi.yaml` (the contract hub's own `OpenApiSpecMatchesRouter` CI gate keeps
  truthful against its router). New `routeGate.hub.test.ts` pins the vendored md5,
  the mechanical tuple extraction (130 tuples / 104 paths over the pinned bytes),
  all 9 hub-addressed urls, the not-a-server-route partition law, a clean 9-URL
  drive and a hub-side 404 control. `expectGateClean` generalised from the server
  manifest to the served route set — identical semantics for every existing drive
  (all 7 gate files stay green, 73 tests unchanged).
- M-UI-21 (fedev m1): the webhook event picker's self-referential pin retired.
  `webhooks.test.ts` now pins the vendored `phlix-shared/schemas/webhook-events.json`
  bytes (md5) and mirrors the picker's five schema groups against it — type, label
  and whole-schema coverage, so a server-side catalog addition reddens instead of
  silently skewing; the User group stays a declared ahead-of-schema superset whose
  re-absorption is guarded by its own test.
- Verification: vue-tsc 0; eslint 0; vitest full serial 321 files / 6499 passed /
  10 skipped (+1 file, +10 tests exact vs W-min191 baseline: 6 hub-gate + 4
  schema-pin); build determinism ×2. dist UNCHANGED (aggregate md5 stays
  62f3b92f…): `tsconfig.build.json` excludes `src/api/test/**`, so the harness
  change emits no bundle or `.d.ts` delta — the new files are test-venue only.

### ui minors lane 2026-10-30 (W-min191): remotes press buttons, dead tokens die honest

- **Cross-device verb (M-UI-06):** `settings.resetConfirm` — all 7 registries — swaps the mouse-only
  "Click" for "Press" ('Press again to confirm the reset'; es Pulsa / fr Appuyez / de drücken /
  it Premi / ja 押して / pt_BR Pressione): the library ships to Tizen remotes and touch shells, and
  a remote never clicks (AppearanceSettings.test's two pins rotate as follows).
- **One voice for play-pressed-empty (M-UI-08):** MediaDetailPage's series/season shuffle toasts
  ('No episodes to play yet.') joined the estate-wide 'Nothing to play yet.' — the review's own
  context-variant carve-out keeps the legitimate siblings ('No missing episodes.', the
  `season.noEpisodes` EmptyState description, query-scoped 'No results for …').
- **Reader-facing error envelopes (M-UI-11):** `user.not_found` no longer speaks of "the user for
  this session" in the third person about its reader → 'Your account could not be found.' (×7
  locales, family grammar with 'That account no longer exists.'); `auth.missing_credentials` means
  what it says → 'Enter your password to link this account.' (×7; es contraseña / fr mot de passe /
  de Passwort / it password / ja パスワード / pt_BR senha). The `quota.exceeded` citation is
  stale-on-arrival (c15b7163's R-UI-02 reword beat the review); `csrf.invalid_origin` stays
  operator-terse per the review's own blessing.
- **A dead session dies immediately (M-UI-26):** when a token refresh fails DEFINITIVELY — no
  refresh token, a non-2xx answer, or a payload without an access_token — `ApiClient` now clears
  the token store and fires a `phlix:auth-expired` window event, and `useAuthStore` mirrors it into
  its reactive state: `isLoggedIn` drops the moment the back end proves the pair dead, not on the
  next page reload (previously dead credentials sat in localStorage and the store kept rendering
  logged-in). A network-level failure is unknown, not rejected — tokens survive for the next
  retry (deliberate asymmetry, docblocked). Six new pins (client ×5, store ×1) cover both arms,
  the event's once-per-failure cadence, and the full mid-session scenario.
- Verification: vue-tsc 0, eslint 0, full vitest serial green (exact counts in fixlog W-min191),
  build ×2 deterministic, dist:check clean (src touched → dist moves by design).

### ui minors lane 2026-10-30 (W-min190): every toast ends like a sentence, the card menu joins the watched vocabulary, and the phantom tokens finally resolve

- **Toast punctuation law (M-UI-01):** 67 inline `toasts.*()` copy strings across 16 components/pages
  gained the terminal period that the catalog and `errors.ts` already kept — measured at tip, the
  split was 35 static-literal offenders plus 32 interpolated-template ones (the review-era figure of
  "21 of 133" predated the wave's surfaces). Ellipsis endings (`Preparing download…`) already comply;
  one `${reason}`-terminated string cannot take a static period and is disclosed-skipped; a trailing
  space in the admin restart-timeout message was trimmed. Catalog half: `player.subtitleAdded` /
  `subtitleAddedGeneric` perioded in all 7 registries (ja gains `。`). EmptyState **titles** stay
  bare per the title/label role law (M-UI-35 family). All ~25 golden-toast assertions across 10 test
  files rotated as mechanical follows — permanent disclosed re-pins.
- **Validation register unified (M-UI-03):** the 9 imperative form-validation toasts dropped
  "Please " to join the dominant bare-imperative voice ('Fix the highlighted values before saving.',
  'Select a server.', …). Retry guidance ('… Please try again.') and catalog session copy keep the
  courteous form deliberately — the law bans interleaving within one form, not the word.
- **One vocabulary for the watched state (M-UI-07):** `mediaItemMenu.ts` `markPlayed`/`markUnplayed`
  renamed (keys + values) to `markWatched: 'Mark watched'` / `markUnwatched: 'Mark unwatched'`,
  matching the catalog (`itemActions.markWatched`), the `Marked “…” as watched` toasts and the
  Continue-Watching rail — the menu is label-dispatched, the switch cases follow in MediaCard and
  MediaDetail.
- **Phantom design tokens cured (M-UI-29):** the three fallback-less CSS variables that render as
  transparent inheritance (`--text-primary` ×7, `--text-secondary` ×8, `--color-destructive-subtle`
  ×1 — defs=0 in the shipped bundle) replaced with the real names `--text`, `--color-text-secondary`
  (the tokens alias the review pointed at) and `--error-bg` across SyncPlayPage, ParentalControlsPage
  and admin/UpdateAvailableBanner. New tripwire `src/test/phantom-tokens.test.ts` keeps the names
  from returning and proves the replacements are defined in `dist/style.css`. A generic census found
  a further ~24 fallback-less var names (plausibly theme/runtime-injected palette vars) — logged as
  an unadjudicated rider for a theme-contract pass, not touched here.
- Verification: vue-tsc 0, eslint 0, full vitest serial green (see fixlog W-min190 for exact counts),
  build ×2 deterministic, dist:check clean (dist moves: catalog values, inlined page styles).

### ui minors lane 2026-10-30 (W-min189): the build floor gets pinned, the bundle gets a name tag, and the audit gate finally arrives

- **M-UI-22 (fedev m2).** Both Vite configs now pin `build.target: 'es2021'`
  explicitly. Until now the committed bundle's syntax floor silently tracked
  Vite's rolling `baseline-widely-available` default — a Vite minor bump could
  move what `/app` browsers must support with zero diff in this repo. The pin
  matches the measured shipped reality (`||=` 281× in `dist/phlix-ui.js`) and
  any newer syntax is now downlevelled at build time instead of raising the
  floor. README "Compatibility & notes" gains the baseline statement — JS
  ES2021, and the honest CSS truth on top: `style.css` uses `color-mix()` with
  zero `@supports` blocks, so the true prebuilt floor is ~Chrome/Edge 111+,
  Firefox 113+, Safari 16.2+. `src/test/build-pins.test.ts` pins the literal
  `target: 'es2021',` line in both configs.
- **M-UI-23 (fedev m3).** The bundle now carries its build version as a
  literal: a `__PHLIX_UI_VERSION__` define (fed from `package.json` at config
  load, both entries) surfaces as `phlixUiVersion` (exported from `@phlix/ui`
  and `@phlix/ui/player`) and as `window.__PHLIX_UI_VERSION__`, stamped by
  `createPhlixApp`. A vendored `/app` copy that drifted from its claimed tag —
  the S176 class `dist:check` guards at build time — is now observable in the
  field. `src/__tests__/dist-version-stamp.test.ts` proves the literal is
  physically in the shipped JS (main graph + player entry).
- **M-UI-27 (seceng MIN-3).** The S440 estate standard lands: `npm run audit`
  (`npm audit --audit-level=low`, full tree) gates in CI's `static` job, with
  `src/test/ci-audit-gate.test.ts` as the anti-neutering guard (byte-exact
  script string, step run-line, no `continue-on-error` / `|| true` / `if:` —
  mutation-proven: appending `|| true` reddens the guard). First measurement
  at the base tip found the full tree NOT clean: one HIGH via vite 8.2.0
  (launch-editor ×3 + Vite dev-server advisories, patched ≥8.2.3; 8.2.3 was
  never published, so the bump is to 8.2.4). `vite` moves `^8.0.16 → ^8.2.4`
  — the range floor IS the security statement — and the lock follows vite's
  own requirements (rolldown ~1.2.4 family → 1.2.16, postcss ^8.5.26 →
  8.5.32, @oxc-project/types + nanoid patch-follows, emnapi/napi-rs wasm
  binding subtree pruned by rolldown 1.2.16, one new platform-binding node);
  all dev-only nodes, production tree was already 0. Full-tree audit after
  the bump: **0 vulnerabilities at `--audit-level=low`**. This repo's dist is
  vendored by server/hub/tizen/windows/console/roku hosts — auditing the
  build toolchain is the point of the gate, not an extra.
- **Dist movement, disclosed.** `dist/` rebuilt (×2, deterministic — the
  aggregate hash is in the W-min189 fixlog): vite 8.2.4's rolldown + the
  ES2021 pin + the version literal all move bytes by design.
- Verification: vue-tsc 0 errors; eslint 0; vitest full suite serial; build
  determinism ×2; `dist:check` green on the clean tree; `npm run audit`
  executed green.

### ui minors lane 2026-10-30 (W-min188): the invite page joins the catalog, "registration" retires, and README's headline facts finally match the shipped library

- **M-UI-34 (writer m3).** `AcceptInvitePage.vue` — a new member's first
  contact with the portal — shipped its ENTIRE copy English-inline, bypassing
  `DEFAULT_MESSAGES` on a fully localized surface. All eleven strings now ride
  a new `invite:` catalog group across the seven registries (11 keys × 7 =
  77 values): `title` (h1 and accept button unified — one concept, one key),
  `accepting`, `granted` (exclamation dropped per the W-min185 period/
  exclamation law), `viewShared`, `lead`, `needAuth`, `notFound`, `expired`,
  `sessionExpired`, `invalidToken`, `failed` (the redeem-path fallbacks, the
  same M-UI-10 last-resort-lane class). The two auth CTAs stop minting
  synonyms — `Log In`/`Sign Up` (Title Case, third-noun) become the estate
  `auth.signIn` 'Sign in' and `auth.createAccount` 'Create account'. Test
  button-lookup names rotated to follow; the prose substrings the tests
  assert ('granted access', 'Session expired', 'was not found', 'expired or
  been exhausted') still match unchanged.
- **M-UI-39 (writer m8).** `auth.signupFailed` said 'Registration failed.' —
  a third noun for the act the screen calls 'Create your account'. Reworded
  'Couldn’t create your account. Please try again.' (typographic set + the
  house 'Please try again.' error-close), mirrored in all six bundles with
  each locale's own account-creation vocabulary (es cuenta / votre compte /
  Konto / account / アカウント / conta) instead of translating "registration".
  `SignupForm.test.ts` pin rotated to follow.
- **M-UI-15 (docmaint m2).** README's locale-bundle section claimed 'same 16
  groups'; `DEFAULT_MESSAGES` measures 23 (incl. the new `invite:`). Rotated
  to the measured number AND pinned: a second copy-law tripwire in
  `locales.test.ts` now derives the group count from the catalog itself and
  reddens README prose that drifts — the M-UI-12 key-count mechanism,
  extended. The leaf-count claims the M-UI-12 tripwire owns rotated 466→477
  (the eleven invite keys; errors.ts / errors.test.ts / README).
- **M-UI-40 (writer m9, group).** Of the five stale headline facts the review
  counted, three were already cured in-lane at this point: '~57 kB' entry
  bundle → honest 371 kB raw / 91 kB gzip (M-UI-18, W-min185), 'four Pinia
  stores' → thirteen (M-UI-14, W-min185), 'exact 412-key' → measured and
  tripwired (M-UI-12, W-min187). This stroke cures the fourth: 'Node ≥ 18 is
  required to build' contradicted the README's own Vite 8 toolchain line —
  now 'Node ≥ 20.19 (or ≥ 22.12)', the engine floor Vite 8 ships. The fifth
  (`Status: v0.99.10` + install pin `#v0.99.10`) is ORIGIN-truth — the
  v0.99.11 tag remains owner-push-gated (majors M-UI-04/05 precedent) and
  README rotates with the push wave, deliberately left.
- **M-UI-43 (writer m12).** Two catalog-internal doc claims contradicted
  their own file: the header asserted 'every key here is backed by a real
  adoption site' three lines above documented dead weight — now qualified
  ('…except keys explicitly marked `@deprecated`… they render nothing'); and
  the admin note claimed server-settings labels come from the schema 'not
  from this catalogue at all' while `admin.transcoding.*` renders four labels
  on `TranscodingSettingsPage.vue` — scoped to 'the server-SETTINGS page's
  labels' with the transcoding page's own chrome named as the exception that
  motivated the check.

Gates: vue-tsc 0, eslint 0, vitest 316 files / 6472 passed / 10 skipped
(baseline 6471 +1 = the new group-count tripwire, exact), build
determinism ×2 (aggregate dist md5 moves with the catalog by design),
dist:check clean.

### ui minors lane 2026-10-30 (W-min187): the copy law gets its teeth — one typographic set across every catalog and every inline title, the last-resort error lanes finally speak catalog, and "the 412-key catalog" is now a number that cannot rot

- **M-UI-04 / M-UI-36 (copywriter m4, writer m5).** The apostrophe split is
  closed with the typographic set as the single house convention: eleven
  straight-apostrophe values swept in the English catalogs (the nine
  `Couldn't`/`Who's`/`You're` chrome keys — the review's "errors.ts EN is
  all-curly" claim was itself drifting: the two relay-tunnel values carried
  `isn't`/`can't` too), and every locale bundle was verified clean at value
  level (their remaining straight hits are comment prose). The inline half —
  the same word rendered straight next to a catalog curly on one TV screen —
  is swept across the pages' EmptyState titles, help popovers, toasts and
  template prose (123 lines: `toasts.*` interpolations to `“…”`, the
  `Couldn’t load …` title family across 48 files). A tripwire walk in
  `locales.test.ts` now pins the law where it can actually be checked: every
  string VALUE in all ten shipped registries is scanned; a straight `'` or `"`
  anywhere reds the suite. (Code-context quotes — CSS `url("…")`, `codecs="…"`,
  selector templates — are deliberately out of scope: they are wire syntax,
  not copy.)
- **M-UI-10 (copywriter m10).** The ladder's last missing rung: store
  last-resort copy now resolves through the message catalog.
  `useAuthStore`/`useSyncPlayStore` build a translator on the same
  `PhlixAppConfig.messages` seam components use (English defaults outside an
  app context), so the fallback for a failed sign-in is literally
  `t('auth.signInFailed')` — the product's only stray "login" string is gone —
  and the SyncPlay create/join/leave fallbacks carry their catalog periods.
  The photo pages' `:title="error"` inversion (dev-speak `e.message` rendered
  as the headline of a 7-locale surface) is fixed to the shape the review
  asked for: a friendly sentence-case title plus the raw detail in
  `EmptyState`'s description lane (its Retry buttons move to the `#actions`
  slot, matching the BrowsePage idiom); the three `Failed to remove "X":
  ${e.message}` splice-toasts split into title + detail the way the W-min186
  `withLabel` contract intends. Disclosed pin rotation: the syncplay
  join-fallback literal in `useSyncPlayStore.actions.test.ts` (period, via
  key). The two refresh-command fallbacks keep literals (no catalog keys
  exist; they now carry their periods and a rider row).
- **M-UI-12 (copywriter m12).** "the 412-key UI-chrome catalog" was three
  mentions of a number that stopped being true two catalogs ago; measured
  truth at tip is **466**, and the three prose sites (`errors.ts` header,
  README, `errors.test.ts`) now carry it. The same test file refuses to let
  the class recur: the size tripwire walks `DEFAULT_MESSAGES` and requires
  the measured count to appear verbatim in all three files — drift either way
  is red, never silent. (The route-manifest's 412 tuples are a different 412
  and were left exactly where they belong.)
- **M-UI-35 (writer m4).** The capitalization law is now DECLARED, not implied
  — the `DEFAULT_MESSAGES` header states sentence case with the two named
  exception families (initialisms, brand theme names) and points at its teeth.
  The residual islands the W-min186 sweep left go with it: `explore.title`
  reads its preferred 'Explore similar titles', the whole 'Watch History'
  label family (user menu key, admin nav, page heading, help copy) and
  'Now Playing' (card heading + help text) sentence-case, the two remaining
  `ParentalControlsPage` modal titles follow, and the photo pages' `Go Back`
  buttons close. Disclosed re-pins: `UserMenu`/`AdminLayout`/`admin` menu
  expectations, `DashboardPage` card-heading assertion — bug-encoding of the
  old case, rotated to the law (R15's per-key sweep finally made per-surface).
- **M-UI-37 sibling.** `syncplay.errorLeave` was the one status line in the
  create/join/leave trio that never closed its sentence in the W-min186
  sweep — perioded in all seven locales (ja `。`), now that M-UI-10 made the
  key user-visible.
- Verified-stale alongside (fixed earlier, re-proven at tip): M-UI-33 (the
  German register split — closed by the majors M-UI-03 wave: de.ts is du
  throughout incl. `Bist du sicher?`, and the errors.ts DE-block doc-comment
  tells the truth) and M-UI-38 (the plural-branch period — closed by the
  W-min186 M-UI-37 cluster). Parked for owner: M-UI-32 (room vs. watch-group
  vocabulary — the naming ruling the estate owes; see the M-UI-01 precedent).

### ui minors lane 2026-10-30 (W-min186): the copy-law cluster — toasts stop swallowing their labels, SyncPlay roles speak wire truth, the Title Case islands sentence-case, status/error lines close their sentences in all seven locales, and the CHANGELOG gets its H1, its format law, and its honest headers

- **M-UI-28 (webux).** `toasts.error(label, { message })` — the shape ten call
  sites naturally reached for — silently DROPPED the positional label: the helpers
  spread `opts` after `message`, so only the raw error string ever rendered. The
  four convenience helpers now parse the intent: when `opts` carries its own
  `message`, the positional becomes the `title` (an explicit `opts.title` still
  wins); nothing a caller passes is discarded. Three store-level pins ship with
  the law; the ten call sites stay untouched — their intent now survives.
- **M-UI-05 (copywriter).** The Title Case label island is closed: eleven catalog
  values (`parental.createSchedule/editSchedule/addTag/updateLimits/streamLimits`,
  `music.allTracks/playAll`, `mcpTokens.title`, the three
  `admin.transcoding.*` labels) and the eight photo-page EmptyState titles move to
  the estate's sentence-case law; the orphan-inline duplicates in
  `ParentalControlsPage.vue` and the `mcpTokensMenuItem` nav label flip with them
  (both pages render inline copy today — wiring them onto their catalog keys is
  the m10-class program, noted). Locales keep their own casing law (German nouns
  stay nominal). Disclosed re-pins: `ParentalControlsPage.test.ts` (label
  lookups + prose), `createPhlixApp.test.ts` ×2, two photo test literals.
- **M-UI-31 (webux).** `SyncPlayPage` hardcoded English left its own `t()`-using
  page: `Current Room`, `You're not in a SyncPlay room`, and the create/join hint
  are catalogized (`syncplay.currentRoom/notInRoom/notInRoomHint`, seven locales).
  `getRoleLabel` misrepresented the wire vocabulary — `editor` rendered as
  'Moderator' and `contributor` was indistinguishable from `none` (both 'Member');
  every `SyncPlayRole` now carries its own honest label (`roleEditor`,
  `roleContributor` — the orphaned `roleModerator` key is retired from all seven
  catalogs and the de English-echo allow-list). The four-row it.each dataset that
  encoded the lossy mapping is a disclosed permanent re-pin. `PlaylistDetailPage`'s
  bare `Couldn't load this playlist` headline rides the new `playlist.loadError`
  group (first playlist key — the page gains its `useMessages` import). The
  composed delete-confirm markup and the picker's documented inline-copy opt-out
  stay (policy islands named in the review). 'room' wording follows the existing
  catalog (owner room-vs-watch-group ruling pending — values rename in one sweep).
- **M-UI-37 (writer).** The end-punctuation law closes its sentences in one
  voice: six status/error keys (`syncplay.errorCreate/errorJoin`,
  `settings.groupSaveError/loadFailed`, `season.loadError`,
  `parental.loadErrorSchedules`) gain their period in ALL seven catalogs (ja gets
  `。` per its own peers' precedent — the mirrors' perioded siblings prove the law
  carries per-locale), the plural-branch split (`subtitleQuotaRemaining`: singular
  branch bare, plural perioded, en plus five locales inherit it) closes with
  one-branch-one-period, and UserRatingPicker's `Rating saved`/`Failed to save
  rating` toasts finish their sentences. Disclosed re-pins: two dataset rows in
  `UserRatingPicker.test.ts`; substring pins (`SeasonPage`,
  `useSyncPlayStore` fallback literals) verified to absorb the delta unchanged.
- **M-UI-19 (docmaint).** The primitives catalog is whole: `ConfirmDialog`,
  `Menu`, `HelpPopover`, `HelpText`, `PageHint` join the README list and the
  under-counted `~20` becomes the measured 26 (24 `src/components/ui/` + `Icon`
  + `AppBackdrop`).
- **M-UI-20 (docmaint).** The page-family half went stale at the majors wave
  (M-UI-07's enumeration completed it — re-measured at this tip, all cited pages
  are covered); the true residual was the component families: new
  `### Components` section documents `ThumbRating`/`RatingBadge`/`UserRatingPicker`
  (the S263 trio), `ProfileImageSettings`, `SourcePriorityEditor`,
  `MetadataMatchModal`, `AppLayout` — the seven root exports the README named zero
  of.
- **M-UI-41 (writer).** Partial, disclosed: the file gets its `# Changelog` H1 +
  a format law at top; the mid-file bare `## Unreleased` (shipped 0.99.2–0.99.6
  work) gets an honest era header + bisect instructions instead of fabricated
  per-tag bullet attribution (the verbatim-history law forbids rewriting shipped
  entries); the duplicate `### Fixed` under `0.99.1` merges; and a stray embedded
  `# Changelog` + boilerplate template found mid-file at the 0.80.x region is
  removed (pre-existing artifact, zero changelog content lost). Section-order
  variance in the ancient 0.98.x entries stays as history.
- Gates: vue-tsc 0, eslint 0, vitest 316 files / 6 469 passed / 10 skipped
  (= baseline 6 466 + 3 new toast pins, every other delta absorbed); `dist/`
  rebuilt committed; `dist:check` green. M-UI-09 stays parked: the
  `window.confirm` survivor is a documented adjudication (cae2a41ae, review #3,
  2026-10-15) — conversion needs an async route-leave bridge, owner-reel row.

### ui minors lane 2026-10-30 (W-min185): copy/ARIA/doc-inventory cluster — the InviteLinks exclamations join the period law, the Explore heading rides its catalog key, the picker switcher becomes a real radiogroup, and the README finally counts its stores, routes, admin pages, and bundle honestly

- **M-UI-02 (copywriter).** `InviteLinksPage.vue` carried the product's last five
  exclamation-mark toasts (`Invite link created!` …) while every sibling clipboard
  surface (MCP tokens, redirect URLs, admin password, update command) states the same
  fact with a period. All five move to the period law; the four test literals pinning
  them rotate with the strings (disclosed re-pins).
- **M-UI-13 (copywriter).** `ExplorePage.vue` hardcoded its `<h1>Explore Similar</h1>`
  even though `explore.title` exists and is the key the document-title resolver already
  uses — a consumer override renamed the browser tab but not the page. The heading now
  renders `t('explore.title')`: one seam, one name, both surfaces.
- **M-UI-30 (webux).** The picker's Existing/New switcher was a half-implemented tablist
  (`role=tablist` + `aria-selected`, no tabpanels, no `aria-controls`, no roving
  tabindex) — the exact defect class the sibling `SyncPlayModal` documented as L1 and
  cured. The switcher is now the same honest radiogroup: `role=radio`, `aria-checked`,
  roving tabindex, arrow keys moving selection AND focus. Three test selectors re-pinned
  from `[role="tab"]` to `[role="radio"]` (disclosed re-pins — they encoded the defect).
- **M-UI-14/16/17/18 (docmaint).** The README's inventories had drifted wholesale: it
  claimed "four Pinia stores" while the root exports thirteen (the table now covers all
  thirteen with honest responsibilities), omitted `Tasks` from the 21-page admin
  enumeration, listed 6 mounted routes when `createPhlixApp` mounts nineteen named
  routes + a 404 catch-all (the playlists/explore/recommendations/history/syncplay/
  music/parental/profiles/connect/MCP waves all post-date the sentence), and repeated a
  "~57 kB" entry-bundle claim against a committed artifact that is measured here in raw
  + gzipped bytes.

### ui majors lane 2026-10-30 (M-UI-10): media-scoped calls finally ride the mediaApiBase — the app-own-base and raw-singleton violations are gone

- **The ask.** ui__fedev M-UI-10: the repo states its own law (`useApiBase.ts`):
  `apiBase` is for the app's OWN endpoints and "must NEVER be proxied to a paired
  server", while `mediaApiBase` re-points every media fetch when the hub selects a
  different server. Yet exported components broke it twice over: MediaCard/MediaDetail
  ran `getDownloadUrl`/`getMissingEpisodes`/`shufflePlay` through the raw `api`
  singleton (baseUrl `''`, never re-based → hub-hosted mounts hit the hub origin where
  `/api/v1/media/{id}/…` isn't registered), and seven user-item store writes
  (MediaCard×3, MediaDetail×3, MiniPlayer) + Player's `apiBaseForUserData()` threaded
  the APP-OWN base — server-scoped per-profile state mislabeled as host state.
  Both bases coincide on the server SPA, so everything was green while the hub path
  was silently wrong (optimistic flips rolling back against 404s).
- **The cure.** `useMediaApiBase()` becomes the single source for all of it: a
  re-based `mediaScopedClient()` (BrowsePage's favoritesClient idiom) replaces the
  singleton in both menu paths; every store write threads `mediaApiBase.value`;
  SeriesSeasons' manual `${props.apiBase}/api/v1/…` singleton prefix becomes a
  per-fetch `new ApiClient({ baseUrl: props.apiBase || mediaApiBase.value })` (explicit
  consumer prop still wins); UserRatingPicker's setup-time app-own-base client (POST
  `/api/v1/media/{id}/ratings` — a MEDIA root) becomes a per-submit media-scoped one;
  and the two `:client="api"` injections into PlaylistPickerModal (MediaCard,
  MediaDetail) are dropped so the modal's own compliant `useMediaApiBase()` fallback
  actually runs. Beyond the review's enumerated sites (disclosed class-sweep additions):
  Player's userData writes, UserRatingPicker, and the modal-client overrides.
- **Test law moved (permanent re-pins, disclosed).** `vi.spyOn(api, method)` became
  `vi.spyOn(ApiClient.prototype, method)` ×14 (MediaCard 12 + MediaDetail 2 — the
  component now calls instances, not the singleton); the SeriesSeasons `api`-singleton
  module mock became a constructible `ApiClient` class stub with a shared `get` spy
  (probed honestly: `vi.fn().mockImplementation(arrow)` is NOT new-able); and the
  store-write mounts mirror the REAL production provide surface (createPhlixApp
  provides both `phlixConfig` and the `apiBase` key — MediaCard×4, MediaDetail×1,
  MiniPlayer helper×1) so the '/api-host' argument pins keep their meaning.
- **Behavior delta:** none on server-hosted mounts (bases coincide there by
  construction); hub-hosted mounts move from hub-origin 404/rollback to the relay-proxy
  base the law prescribes. fedev's optional "delete the raw singleton's media reach"
  is NOT done — architectural, owner-scheduled.


### ui majors lane 2026-10-30 (M-UI-02): the saved-items feature finally has ONE name — My List (all 7 catalogs)

- **The ask.** ui__copywriter M-UI-02: one feature, three names. The Browse rail
  heading said "My List" (hardcoded), the card/detail toggle said "Watchlist"
  (`itemActions.watchlist`), its filled state said "In favorites", the aria/tooltip
  pair said "Add to / Remove from favorites", and four pages toasted
  `Added "{name}" to your favorites`. Locally: IT 'Da vedere' vs preferiti, JA
  ウォッチリスト vs お気に入り. Verified at tip.
- **The cure (values, not identifiers).** Every catalog's `itemActions` + `season`
  label VALUES now carry one noun family: EN My List, DE Meine Liste, ES Mi lista,
  FR Ma liste, IT La mia lista (was 'Da vedere'), JA マイリスト (was ウォッチリスト),
  PT_BR Minha lista — 4 values × both groups × 7 catalogs. New
  `itemActions.addedToList/removedFromList` keys ({name}-interpolated, curly-quoted
  per catalog law) replace the hardcoded toasts in BrowsePage/MediaDetailPage/
  RecommendationsPage/ExplorePage; BrowsePage's rail heading now renders
  `t('itemActions.watchlist')` instead of hardcoded English; MediaCard's tooltip +
  aria and Player's favorite aria moved from hardcoded 'Add to favorites' to the
  catalog keys (t() wired into the four files that lacked it — MediaCard, Browse,
  MediaDetailPage, Recommendations, Explore).
- **Back-compat law (disclosed).** The `watchlist` component-EVENT name and the
  KEY names (watchlist/inFavorites/addFavorite/removeFavorite) intentionally stay —
  they are code surface, not user-facing copy; renaming them breaks slot users.
- **Test law moved (permanent re-pins, disclosed).** 8 suites pinned the old words
  as selectors/assertions (aria 'Add to favorites' ×17 sites, /favorites/i toast
  regexes, 'In favorites' text) → re-pinned to the My-List family; measure-at-red
  first: 21 targeted failures, exactly those files, zero unexplained.
- **The guard.** New `src/i18n/oneWordList.test.ts` (15 tests): every locale's four
  action labels must contain ITS list-noun family, no group value may resurrect the
  old favorites/watchlist words (per-locale banned tokens incl. ウォッチ — the guard
  is teeth-proven against a ウォッチリスト mutation), and the delivery toasts must
  interpolate `{name}` in all 7 catalogs.


### ui majors lane 2026-10-30 (M-UI-03): German now speaks Du everywhere — the error catalog's formal-Sie island is gone

- **The ask.** ui__copywriter M-UI-03: `locales/de.ts` runs a consistent informal-Du
  policy (27 Du forms measured in the review), but the ConfirmDialog default said
  `Sind Sie sicher?` and the SEPARATE error-catalog layer (`src/i18n/errors.ts`,
  `const DE`) answered every failure in formal Sie — 42 lines measured in the review,
  45 lines (50 Sie/Ihr-family forms) re-measured at this tip, since the M-UI-13 lane
  had added four more. On a German TV: the app greets you with "dein Kino", the dialog
  addresses you formally, every toast reverts to Sie. Verified DE-only (ES tú / FR
  vous / IT tu / pt_BR você / JA polite all hold one register).
- **The cure.** All 45 DE error-catalog lines and the 5 `de.ts` Sie lines converted to
  the established Du register (`Versuche es erneut`, `Melde dich … an`, `Du hast …`,
  `dein/deine` possessives; `Sind Sie sicher?` → `Bist du sicher?`). The `const DE`
  docblock that claimed "formal Sie address, matching de.ts" — false prose about both
  files — now states the Du policy it actually matches.
- **The guard.** New `src/i18n/deRegister.test.ts` walks the REAL data structures
  (`DE_MESSAGES`, `ERROR_MESSAGES.de`, `ERROR_TITLES.de`, `GENERIC_ERROR_MESSAGE.de`)
  and fails on any capitalized Sie/Ihr/Ihnen-family word, with a hostile-fixture leg
  proving the walker bites — the sweep cannot silently re-pollute.
- **Evidence.** Zero tests re-pinned (no test asserted a German Sie string — grepped);
  the M-UI-15 semantic pins hold untouched; i18n suites 139 green; full battery +
  dist determinism disclosed in the fixlog.


### ui majors lane 2026-10-30 (M-UI-08): the README PhlixAppConfig table now covers all 23 shipped fields

- **The ask.** ui__docmaint M-UI-08: the `Configuration — PhlixAppConfig` table
  presented itself as the complete field reference ("Every field is optional except…")
  but documented only 12 of the 23 fields declared in `src/app/types.ts` — omitting the
  R12-02 socket seams (`wsUrl`/`wsPath`), `home`, `hubRelay`, `defaultTv`, `locale`,
  `deviceHeaders`, `requireConnection`, `onConnectionChange`, `connectScan`, and
  `playerHlsConfig`. A host integrating native/TV shells had no documented route to the
  connection-gating or device-identity fields.
- **The cure.** The eleven missing fields are documented with types and honest purposes
  drawn from the interface's own docblocks.
- **The guard.** A new test, `src/app/phlixAppConfigDocs.test.ts`, mechanically parses
  the `PhlixAppConfig` interface and the README table and asserts two-way completeness —
  no shipped field undocumented, no documented field phantom, and a floor asserting the
  interface still exposes >=23 fields (tripwire against parser rot). Verified teeth:
  deleting the `wsUrl?` table row reddens exactly the completeness test.

### ui majors lane 2026-10-30 (M-UI-07): the README drops AuditLogsPage from its directly-exported list and completes the page enumeration

- **The ask.** ui__docmaint M-UI-07: the Component catalog listed `AuditLogsPage`
  among "the directly-exported consumer pages", while `src/index.ts` NOTE (H0) says
  the opposite in code — it is a lazy admin chunk owned by the hub admin registry
  (`hubAdminPages` / `buildHubAdminRoutes()`), and a static root re-export would
  re-merge it into the main bundle (Rollup `INEFFECTIVE_DYNAMIC_IMPORT`). The
  adjacent blockquote already stated that every admin page is NOT re-exported —
  the README contradicted itself two lines apart.
- **The cure.** `AuditLogsPage` left the exported list; a dedicated blockquote now
  names the lazy admin-chunk reality and points at NOTE (H0). The same sentence
  claimed an enumeration of the exported consumer pages yet omitted eight real
  exports (`ServerDetailPage`, `FederationSharesPage`, `SharedWithMePage`,
  `RequestsPage`, `InviteLinksPage`, `AcceptInvitePage`, `SecuritySettingsPage`,
  plus the Photo/Audiobook families that appeared nowhere in the catalog) and
  blurred `SearchPage`'s lazy-factory shape; the list is now complete and matches
  `grep "from './pages/" src/index.ts` exactly, with the `Music*` pages kept under
  their own section.
- **Evidence.** README copy only; no src/dist delta in this commit.


### ui majors lane 2026-10-30 (M-UI-06): the README stops promising the Player surface on the package root

- **The ask.** ui__docmaint M-UI-06: the Component catalog header says "Everything below
  is a named export from the package root", yet the `### Player surface` section lists
  `Player` · `MiniPlayer` · `Scrubber` … which `src/index.ts` explicitly moved to the
  secondary entry (`@phlix/ui/player`, `src/player.ts`) and which `package.json#exports`
  publishes only under `"./player"`. A consumer following the README writes a root import
  and gets an unresolved name at build time. The stale parenthetical in the `src/index.ts`
  building-blocks note ("Player + player/* parts … ARE exported") repeated the same lie.
- **The cure.** The catalog header now declares its one exception; the Player section is
  titled with its real entry point and shows the import form; the CSS seam is stated
  honestly (`player.css` is a subset of `style.css`, load one not both); the component
  list matches `src/player.ts` exactly (`SubtitleSearch`, `TranscodePreparing`,
  `SkipButton` were missing) and the helper list names only what the entry actually
  exports (`quality.ts` is internal; `transcode.ts`/`hls-playback.ts`/`useHlsTranscode`/
  `usePlayerStore` ship on the entry). The `src/index.ts` comment tells the same truth.
- **Evidence.** Docs/comment copy only; the committed barrel behavior is unchanged
  (`dist:check` law holds at this commit).

### R-W6 riders lane 2026-10-30 (R-UI-06): the orphaned `syncplay.publicRooms` key is swept from all seven catalogs

- **The ask.** Rider R-UI-06 (upstream report M-UI-14__r1 item 1): when M-UI-14
  renamed the join-listing heading to `syncplay.availableRooms` (locked rooms now
  ride the listing, so "Public rooms" would lie), the old `publicRooms` entry
  stayed behind in `DEFAULT_MESSAGES` and every locale mirror — dead catalog
  weight carried by seven files and the shipped bundles, with no reader left.
- **Orphan proof.** At tip 2929206d a token scan for `publicRooms` across
  `src/ e2e/ scripts/ eslint-rules/` found exactly three shapes: the seven
  catalog lines themselves, the historical comment at
  `SyncPlayModal.vue:117` (kept — it narrates why the filter died), and
  `syncplay.routes.test.ts` uses of the *API method* `listPublicRooms()` — a
  wire-contract name, not a catalog lookup. No `t('syncplay.publicRooms')` /
  `syncplay.publicRooms` read path exists anywhere: dead, not dormant.
- **The cure.** Deleted the single `publicRooms:` line from all seven catalogs —
  `src/i18n/messages.ts` plus the es/fr/de/it/ja/pt_BR mirrors — atomically, so
  the `satisfies PhlixMessages` compile-time key identity and the
  `locales.test.ts` runtime key-set-parity law stay true by construction. The
  `availableRooms` docblock at messages.ts keeps its "Public rooms" prose
  (narrative about the rename, not a reference to the key).
- **Evidence.** Zero tests moved — the full serial vitest battery held the
  golden era exactly (313 files / 6443 passed / 10 skipped), because no count
  literal or golden ever pinned this key; vue-tsc and eslint exit 0; the i18n
  suite (4 files / 139 tests) is green on the new key set. `dist/` was rebuilt
  deterministically (two consecutive builds, aggregate md5
  `b48cf8a5616cfee0f936441d7b150e99`), and a baseline rebuild of untouched
  2929206d in a scratch worktree reproduced the previously committed dist
  byte-for-byte (aggregate `362d43b0fe44182fdf701c9f4e000949`), so every one of
  the 244 hash-chain renames in this diff is attributable to the i18n payload
  shift alone — leaf chunks show only the rotated `useMessages-*.js` import URL.
  `publicRooms` appears zero times in the rebuilt entry bundles.
- **Scope note.** Copy/catalog hygiene only: no wire surface, no behavior, no
  new error codes; contracts fixtures untouched. Rider R-UI-03 (webauthn tab)
  stays parked for the owner tag-wave — this sweep never touches SettingsPage.

### R-W5 riders lane 2026-10-30 (R-UI-05): the focus-ring contrast law moves into the CSS boundary

- **The ask.** Rider R-UI-05 (upstream report M-THEME-JADE__r1 item 3b): webux M2
  measured jade's shipped `--accent-ring: rgba(80, 200, 120, 0.45)` compositing
  to 2.68:1 on its own `--bg` and 2.71:1 on its `--surface` — under the 3:1
  WCAG 1.4.11 floor for the focus indicator, the app's primary keyboard
  affordance. Only that theme's bespoke TokenContrastTest caught it; every
  theme repo guards its own pixels and nothing guarded the seam a hostile or
  careless theme crosses at runtime. The rider: "a ui-side composited-ring
  ≥3:1 law in applyThemeTokens would generalize webux M2 beyond per-theme
  pinning."
- **The cure.** The law now lives in `src/composables/themeTokens.ts`:
  `FOCUS_RING_MIN_CONTRAST` (3.0), `RING_GROUND_KEYS` (`--bg`, `--surface`,
  `--surface-2` — the same graded set the static token lock uses; `--surface-3`
  is a transient hover ground and is scoped out by that existing decision),
  `parseThemeColor`, `compositedContrastOver` (8-bit source-over composite +
  0.04045-linearised WCAG ratio — deliberately its own implementation, score-
  identical to every estate guard, NOT the 0.03928 ink heuristic in
  `color.ts`), and `focusRingLawViolation`. `applyThemeTokens` — the single
  place a theme value becomes CSS — computes the violation once and, for a
  PROVEN failure, drops only the `--accent-ring` entry with a `console.warn`
  naming the measured ratio and ground. Dropping is the module's existing
  doctrine: the cascade paints the base theme's certified ring. Unmeasurable
  forms (hsl, translucent grounds) are never denied — the law fires only on a
  measurement, not a suspicion. The five law symbols and the parsed-colour
  type are exported from `@phlix/ui` so theme-repo guards can converge on this
  SSOT.
- **Teeth.** Full serial suite (default reporter, `--no-file-parallelism`): baseline measured on the clean tip at be521ff5 = 313 files, 6424 passed / 10 skipped; after = 313 files, **6443 passed / 10 skipped** — +19 exactly, every one a new pin in `themeTokens.test.ts` (130→149 file tests); zero pre-existing goldens moved, skip count unchanged. `vue-tsc --noEmit` 0, eslint 0 on the changed files (prettier is not an adopted gate in this repo — bare `npx prettier --check` flags untouched files too). `npm run build` re-emitted the theming chain (main bundles + two page-chunk renames from the new export names, 22 dist entries) byte-reproducible x2, aggregate md5 `362d43b0fe44182fdf701c9f4e000949`; `dist:check` green on the committed tree, dist/ landed as its own commit under the riders dist law.
- **Fleet check.** A pre-flight probe measured every shipped plugin theme
  (11 repos × bg/surface/surface-2): the lowest passing composite is
  sample-theme's 3.09 on its `--surface-2` (next spectral-dusk 3.12) — the
  law drops NOTHING that ships today.
- **Scope note + Seam.** The user-picked accent override
  (`deriveAccentVars`, applied by `useTheme` directly via `setProperty`)
  bypasses `applyThemeTokens` and is NOT law-gated — its derived ring is
  computed from the user's own accent against the ACTIVE theme's ground by
  the existing blend logic, and generalising the law over it is a separate
  decision. Seam: rides the v0.99.12 tag-wave reel; no tag or consumer
  cascade created here. Theme repos converge their bespoke guards on the
  exported SSOT helpers at their own pace.

### R-W4 riders lane 2026-10-30 (R-UI-04): AuthField placeholders join the shared placeholder tier

- **The ask.** Review theme-jade `__r1` observation 3a (endorsed cosmetic-but-
  recurring): `AuthField.vue` bound `.authfield__input::placeholder` to
  `--text-faint` while `Input.vue` and `Combobox.vue` bind their placeholders
  to `--text-subtle` — auth screens rendered ghost text one tier dimmer than
  every other field in the same design system.
- **The cure.** One-line binding alignment: the placeholder color now reads
  `var(--text-subtle)`, the tier the other two field components already share
  (and which the AA-cure re-pin at fed7fa5a left intact). `--text-faint`
  remains the disabled/faint tier elsewhere; the tokens contrast lock
  (`src/tokens/contrast.test.ts`) scopes faint out by design and needed no
  pin rotation — grep census found zero tests encoding the old binding.
- **Teeth.** Full serial suite green unchanged: 313 files, 6424 passed /
  10 skipped — exact R-W2 floors, zero goldens moved. `npm run build`
  re-emitted the AuthField chunk with deterministic ×2 aggregate md5 and
  `dist:check` is green on the committed tree.
- **Seam reported (owner-gated, NOT taken by this lane).** Rides the v0.99.12
  wave reel; no tag or consumer cascade created here.

### R-W2 riders lane 2026-10-30 (R-UI-02): the quota.exceeded copy stops claiming bandwidth it never gated

- **The ask.** M-HUB-05's fix closeout filed rider R-UI-02 against this repo:
  the `quota.exceeded` catalog rows were cut in the bandwidth-quota era and
  read as if the code meant only monthly bandwidth exhaustion. The hub emits
  the same code with three distinct meanings — collaborator cap on share/
  invite redemption (`LibraryShareController.php:132`,
  `InviteLinkController.php:296`, 409), per-account server cap on claim
  (`ServerClaimController.php:286`, 409) and the monthly bandwidth refusal
  (`ServerProxyController.php` `quotaRefusal()`, 429). Under the ratified
  doctrine the server's English message is a DEBUG FALLBACK and the catalog
  row is the primary member-visible string, so the umbrella copy must be
  true for every emitter at once.
- **The cure.** Rotated the seven locale rows (en/es/fr/de/it/pt-br/ja) in
  `src/i18n/errors.ts` to neutral account-or-server quota wording that names
  no specific quota kind. No wire change, no new codes; tests reference the
  copy symbolically (`en[code]`) so zero pins rotated.
- **Teeth.** Full serial suite green unchanged: 313 files, 6424 passed /
  10 skipped — exact W1 floors, zero goldens moved. `npm run build`
  re-emitted the shared-chunk cascade (entry artifacts plus the hash-renamed
  page chunks that import the changed shared module) and `dist:check`
  (S176 rebuild-and-compare) is green on the committed tree.
- **Seam reported (owner-gated, NOT taken by this lane).** As with R-UI-01,
  the fix is unreachable to consumers until the next ui tag wave (v0.99.12
  reel entry); no tag or consumer cascade created here.

### R-W1 riders lane 2026-10-30 (R-UI-01): the AcceptInvitePage redeem fallback speaks the contracts catalog

- **The ask.** M-HUB-05's closeout filed a residual against this repo
  (rider R-UI-01): flip `extractError` precedence (message-first + non-empty)
  and wire the errors.ts code catalog into AcceptInvitePage's raw-`errMessage`
  fallback arm. Half one was ALREADY cured upstream — R12-06 reversed the
  `ApiClient.extractError` precedence (message-first with non-empty guards +
  the `isMachineToken` split-brain arm, re-pinned by name in
  `src/pages/ProfilesPage.test.ts`); verified live at this lane's base
  `fed7fa5a`, so the rider re-edits nothing there.
- **The cure (half two).** The redeem catch's else-arm rendered the server's
  raw text for every status outside {401, 404, 410} — the hub's bare-snake
  invite codes (`invalid_invite`, `missing_token`, `invite_expired_or_exhausted`
  …) never took the localized rail. The arm now mirrors the ratified W4
  doctrine of LoginForm/SignupForm: a registered wire `code` (read off
  `ApiError.body` at the boundary, non-empty string only) resolves through
  `errorCodeMessage(code, config?.locale, …)`; an unregistered or absent code
  degrades to the pre-cure `errMessage` arm VERBATIM as the fallback, which is
  why the existing 'server exploded' / 'boom' pins stayed green untouched.
  `phlixConfig` is injected (nullable; null locale → `en` by the resolver's
  law).
- **Teeth.** +2 tests in `src/pages/AcceptInvitePage.test.ts`: registered
  `invalid_invite` renders catalog copy and never surfaces the raw token;
  unregistered `not.registered.anywhere` keeps the server message (precedence
  pin). Full serial suite green: 313 files, 6424 passed / 10 skipped (my +2;
  zero other deltas, no goldens moved). eslint exit 0; `npm run build`
  re-emitted the five affected bundle artifacts and `dist:check` (S176
  rebuild-and-compare) is green in the same commit.
- **Seam reported (owner-gated, NOT taken by this lane).** This lands on
  master above the last PUBLISHED tag (`v0.99.10` on origin; the package
  version is 0.99.11 with its tag still uncut). Consumers cannot receive the
  cure until the next ui tag wave (v0.99.12 reel entry) — tag/cascade
  deliberately not created here.

### theme-sample cohort lane 2026-10-29 (M-THEME-SAMPLE M04): the faintest ink reaches AA and the high-contrast variant stops inheriting it

- **Second golden rotation, same week.** Upstream raised `--text-faint`
  `#465061`→`#6e7d94` (2.39:1 placeholder ink → ≥4.5:1 on every ground the
  host renders it on) and added it to the high-contrast variant
  (`#93a1b8`, HC 8→9 tokens). Golden re-vendored byte-for-byte from the
  server, `GOLDEN_MD5` → `5fd7fad51225d66345e564c6d25e63b4`, variant-own
  count pin 8→9, merged chain still 28 (all 9 overrides overlap dusk keys —
  the flattening law is untouched). Two md5 rotations in one wave is the pin
  doing its job, not noise: every payload change must cross both repos'
  thresholds together.

### theme-sample cohort lane 2026-10-29 (M-THEME-SAMPLE M02): the cross-repo themes golden re-pinned against the byte-identical vendored sample payload

- **What moved.** phlix-server re-vendored
  `examples/plugins/phlix-plugin-sample-theme/` byte-identically to the
  published `detain/phlix-plugin-sample-theme` — the vendored copy had rotted
  into a 37-token payload still setting the 9 dead `--color-*` aliases. The
  `GET /api/v1/themes` wire golden regenerated (dusk 28 tokens, HC 8,
  built-ins 53 unchanged) and the md5 re-pinned here (`src/api/themes.test.ts`
  `GOLDEN_MD5` → `f8a33eac15f111797cc9f01da27d447d`) in lockstep with the
  server twin; `src/test/fixtures/themes-with-sample-plugin.golden.json`
  re-vendored byte-for-byte from the server. Consumption assertions moved
  37→28 with the merged plugin→plugin→built-in chain count (28, all 8 HC keys
  overlapping) — the SPA's flattening law itself is untouched: the wire still
  never flattens and the LIST response still supplies every chain link.

### review-fix lane 2026-10-29 (M-UI-15): the German error catalog stops lying about a server fact — signups-disabled is about the ACT of registration, not account state

- **The mistranslation.** `auth.signups_disabled` shipped as
  `'Neue Konten sind auf diesem Server deaktiviert.'` — "new accounts ARE
  DISABLED on this server", a statement about the state of accounts. The
  server fact (`phlix-server/src/Auth/AuthManager.php:879-883`: `register()`
  throws `SignupDisabledException` BEFORE any user row exists) is that the
  ACT of registration is closed — no account is created, and no account,
  new or otherwise, is disabled. The other six locales all named the act
  (es *registro*, fr *créations de compte*, it *registrazioni*, pt_BR
  *cadastros*, ja *登録*); DE was the lone inversion. Cure:
  `'Die Registrierung neuer Konten ist auf diesem Server deaktiviert.'`
- **New law: server-fact semantic pins.** Structural parity (key identity,
  no English echo, diacritical bars) cannot see a fluent-but-false sentence,
  so `errors.test.ts` gains `SERVER_FACT_SEMANTICS` — a table of per-code,
  per-locale STRUCTURED claims (`mustName` subject noun/verb + `mustNotClaim`
  false reading), HostRoleTerms-style vacuity-proofing. Seeded from the
  full 204-code EN↔DE sweep of this review (the signups inversion was the
  ONLY hit) plus the blocked-vs-slow (`server.relay_unavailable`/`server.no_tunnel`
  de must say *online*, never *offline*), retry-vs-fatal (`rate_limited` de
  keeps *erneut*), and who-is-blocked (`syncplay.group_full` de is a capacity
  fact, not a policy) families. 11 rows; the de-signups row was RED on the
  parent catalog and green on this cure — measurement-from-red recorded.
- **Sweep verdicts.** All 204 DE entries now table-audited against EN +
  server behavior (pairs dump reviewable): one inversion (cured here). Two
  DE nations of style, NOT mistranslation, logged for the minors queue
  (no behavior change): `mcp_token.no_valid_scopes` uses "Keiner der …
  Token-Berechtigungen" (feminine plural would be "Keine der"), and
  `share_exists` generalizes "that collaborator" to "diese Person".
  es/fr/it/ja entries for the cured code verified faithful — no other
  locale touched.
- **Bundle.** `errors.ts` ships in the library chunks, so the entry/shared
  chunks rehash: dist delta is 264 renamed chunk+map pairs (cascade from the
  rehashed shared `client`/`useAuthStore` chunks' import specifiers) + 6
  modified fixed-name files (`phlix-ui.js/.umd.cjs`, `player.js/.umd.cjs` +
  player maps); old DE string present in 8 HEAD-committed dist files, gone
  from every new one. Determinism ×2: aggregate md5
  `8dedcd2bdea8daaeaba33fb226d48259` identical across consecutive builds.
  `dist:check` green after this commit (it fails-dirty pre-commit by design).
- **Gates (measured).** vitest full serial (`--no-file-parallelism`): parent
  313 files 6421 tests (6411 pass / 10 skip, +1 red = the new pin on the
  unfixed catalog — captured) → tip 6432 tests (6422 pass / 10 skip / 0 fail,
  +11 exact = the new law). `vue-tsc --noEmit` 0, `eslint .` 0.

### review-fix lane 2026-10-29 (M-UI-14): password-locked SyncPlay rooms become reachable from the web surface — create can lock, join can unlock

- **The structural unreachability ends.** A locked SyncPlay room was, from this
  library, permanently unjoinable and un-creatable: `SyncPlayModal` create mode
  sent only `name`, join mode only the room id, and the room listing FILTERED
  locked rooms out of sight entirely. The server has always supported the gate
  (`SyncPlayManager::groupPasswordGate()` — SPEC `password_hash` digest with a
  legacy plaintext `password` arm; mobile sends it), and `@phlix/syncplay`
  v0.1.5 `createGroup`/`joinGroup` accept the digest today — so this was a
  pure UI cure, no lib rider owed.
- **Create mode: the gate is back where it was real.** An optional Password
  field (show/hide reveal toggle per the AuthField idiom) rides the REST
  create body verbatim; whitespace-only means "no gate" and omits the key —
  the wire has no set-empty-gate concept. S288's removal of `isPublic`/
  `description` stays (no server counterpart ever); `password` always had one,
  which is exactly what the S288-era docblocks and the type-pinning test
  wrongly folded into "the modal can never lock a room".
- **Join mode: both rails, faithful.** The REST join gets the plaintext
  credential (that rail parses no digest); the `GROUP_JOIN` WebSocket frame
  gets the unsalted SHA-256 hex `password_hash` (SPEC §4), computed by a new
  dependency-free `src/utils/syncplaySha256.ts` — a port of the mobile
  primitive, pinned by the same NIST/Node known-answer vectors — because the
  frame is built synchronously in `socket.onopen`, `crypto.subtle` is
  Promise-only and absent in plain-http LAN deployments and jsdom alike. The
  digest rides every reconnect rung (a blip no longer demotes you to a
  locked-out stranger) and is cleared by an explicit close. Custody: the
  plaintext lives only in the form ref and the two REST bodies — never the
  store, never localStorage, never a URL, never a log; the WS module only
  ever sees the digest.
- **Listing truth.** The join picker now lists EVERY visible room and flags
  locked ones with a `lock` icon (accessible name "Password-protected"),
  requiring the credential up front for a locked pick; heading
  "Public rooms" → "Rooms" because the old name would now lie. A refused join
  (REST 400) re-prompts inline: the copy comes from the registered
  `syncplay.invalid_password` catalog (all 7 locales — the M-UI-12 machinery),
  the server's raw sentence never renders, and the typed value survives for
  the retry (dirty-state law). WS-side refusals already rode the M-UI-12
  toast listener; the fake server's join arm now models the gate AND the
  server's already-a-member bypass.
- **Red→green measured.** New `syncplaySha256.test.ts` (13 legs incl. the
  node:crypto oracle cross-check), +5 `syncplay.ws.test.ts` credential frames
  (carry/omit/reconnect-survival/close-clears/room-switch-quarantine),
  +7 `SyncPlayModal.test.ts` legs (create locks, wrong-password prompt
  localization + no server-string echo, right-password join with the digest on
  the frame and no plaintext anywhere, whitespace gate, locked-pick gating,
  reopen clears, mixed-listing flip), +3 store legs, +1 type pin
  (`JoinRoomInput.password` assignable; the old pin that REJECTED it flipped
  to the new law). Three S288 tests flipped to the M-UI-14 law — they encoded
  the unreachability as the contract. Full serial vitest 6382→6411 passed
  (+29 exact), 10 skipped unchanged, files 312→313. vue-tsc 0 errors, eslint
  0 (incl. the it-bundle loanword allow-list carried honestly). dist rebuilt;
  deterministic across two rebuilds (js+css aggregate md5
  59e5e2a0c4ad939ecec01059da94d92d).

### review-fix lane 2026-10-29 (M-UI-13): auth-lockout 422 rejections visible with actionable copy + honest form state

- **The invisible-save cure (`src/pages/admin/SettingsPage.vue`).** A settings PUT
  rejected by phlix-server's auth lock-out guards (`AuthMethodPolicy`: R1
  `all_methods_disabled`, R2/R2-bis `admin_lockout`) answers 422 with a machine
  `reason` and English wire-debug text (`auth.method_lockout: at least one sign-in
  method must stay enabled`). The page toasted that raw sentence — unlocalized,
  often machine text — and nothing inline, so turning the last sign-in method off
  "appeared to do nothing" until the value snapped back on reload: the worst
  failure-UX class.
- **Reason → copy mapping.** A new `describeSaveRejection()` maps the known 422
  reasons to actionable catalog copy (`admin.settingsRejectAllMethods`,
  `admin.settingsRejectAdminLockout`), echoes it inline on every touched field
  (keyed off the envelope's `errors` map — the page keeps its no-per-setting-key
  rule: only the wire's `reason` vocabulary is keyed, the server stays the
  authority), and the machine sentence never leaks into the primary toast string.
  Unknown-reason 422s and 400s without an `errors` map fall back to the localized
  generic `admin.settingsRejected` with the server detail appended only after
  `wireDetailForDisplay()` sanitizes it — C0/C1 control and format characters
  stripped, whitespace collapsed, 200-char cap — and 403/409 get dedicated copy
  (`admin.settingsForbidden`, `admin.settingsConflict`). Genuine failures (5xx,
  transport, non-`ApiError`) keep the old raw-message diagnostic branch. Toast
  text lands in `ToastHost`'s interpolated `{{ t.message }}` slot, so hostile
  markup from the wire renders as literal text — DOM-pinned per the mob13
  responder law (`querySelector('img')` stays null).
- **Honest form state.** The save path already applied server truth only after the
  PUT resolved (no optimistic pre-mutation); new pins prove the corollary — after
  a rejection the draft stays dirty, Save stays armed, and no success toast ever
  fires: nothing that failed can look saved.
- **i18n law held.** Five new `admin.*` keys in `DEFAULT_MESSAGES` mirrored into
  all six locale bundles with real translations (de/es/fr/it/ja/pt_BR = 7 locales;
  catalog parity, placeholder and no-English-leakage tests green).
- **Red→green measured.** 8 new `SettingsPage.test.ts` legs + 1 flipped law (the
  400-without-errors raw toast → localized generic + sanitized detail) went red
  against the parent page code (9 failed | 109 passed) before the cure and green
  after; the file moved 110→118 tests. Full serial vitest 6374→6382 passed
  (+8 exact), 10 skipped unchanged, 312 files. vue-tsc and eslint clean (the
  sanitizer uses `\p{Cc}\p{Cf}` property escapes to satisfy `no-control-regex`).
  dist rebuilt; deterministic across two rebuilds.

### review-fix lane 2026-10-29 (M-UI-12): SyncPlay host-command failures surface via toast with honest state

- **The silent-drop cure (`api/syncplay.ts`, `useSyncPlayStore.ts`, `SyncPlayControls.vue`).**
  A synced play/pause/seek click used to be fire-and-hope: `sendSyncPlayCommand()`
  was a `void` no-op whenever the socket was not OPEN (mid-reconnect, room-switch
  race, dead link), so `sendCommand()` returned exactly like a success, the three
  `catch` arms in `SyncPlayControls.vue` were unreachable for the REAL failure
  shape (only the synthetic `socket.send()`-throw could trip them), and the
  component emitted its optimistic local `play`/`pause`/`seek` anyway — the
  finding's false "synced" state: the local transport dances, the group never
  hears. Now `sendSyncPlayCommand()` returns an honest delivery `boolean`
  (guards false; a positionless seek/sync false; an OPEN-socket frame true; a
  socket throw still propagates), and the store turns non-delivery into a
  recorded `error` channel entry plus a typed `SyncPlayCommandNotDeliveredError`
  (carries the command `type`, no baked user-facing text). The component's catch
  arms — now genuinely reachable on both failure shapes — surface the failure
  through the estate `ToastHost` (`toasts.error`) and only `emit` after actual
  delivery, so optimistic local state never outruns the wire.
- **Server refusals reach the user too.** `syncplay_error` frames — the server's
  async "no" for a command that DID leave the device (`SyncPlayManager.php:1071`
  `NOT_HOST` et al., legacy SCREAMING codes per SPEC.md:306) — previously died
  in the R12-07 host-silent lifecycle logger. A new module-slot seam
  (`setSyncPlayWireErrorListener`, same injectable shape as `setSyncPlayLogger`;
  no listener = old log-only posture, no host regresses) routes them to
  `SyncPlayControls.vue`, which localizes through the EXISTING `src/i18n/errors.ts`
  W4 catalog (registered code → 7-locale text, unknown code → the localized
  generic) — the server's English debug text is never echoed, and the listener
  is scope-disposed with the component (`onScopeDispose`).
- **i18n law held.** Two new chrome keys (`syncplay.commandFailed`,
  `syncplay.commandRejected`) added to `DEFAULT_MESSAGES` and mirrored into all
  six locale bundles (de/es/fr/it/ja/pt_BR = 7 locales, catalog parity test
  green); zero new error-catalog codes — `NOT_HOST`/`NOT_IN_GROUP`/
  `NOT_AUTHENTICATED` were already registered and 7-locale complete, reused
  per doctrine.
- **Red→green measured.** 13 targeted tests red on the parent law (console-only
  pins + the silent-drop legs) before the cure. The suites gain +17 tests
  (+9 `SyncPlayControls.test.ts`: transport-throw→toast pins, the socket-down
  no-emit/no-throw-honesty legs, the wire-error surfacing legs incl.
  server-text-never-leaks and listener scope; +3 store legs incl. the typed
  throw and the pinned silent no-session arm; +5 `syncplay.ws.test.ts`
  listener-seam legs) and every `sendSyncPlayCommand` ws pin now asserts the
  delivery answer. Full serial suite: **312 files / 6374 passed / 10 skipped,
  exit 0** (parent era 6357 + these 17; clears the 6291-era floor by +83).
  `vue-tsc` 0 errors; `eslint` 0 across all changed files (the new
  `phlix-href/no-raw-wire-href` rule included). `dist/` rebuilt and committed —
  the SFC comment/docblock churn rehashed `data-v-` scope ids (507 dist
  entries: 244 new / 244 deleted / 19 modified, 9 of them declaration files:
  the boolean return, the new seam, the error class and the two i18n keys are
  the consumer type contract moving); determinism proven by ×2 aggregate md5
  `7b6d744db62bfcf2ff7a875d676a1548` over two clean builds.

### review-fix lane 2026-10-29 (M-UI-11 r2): the sink census gets its mechanical guard, safeHref becomes public API

- **The M-UI-11 census law is now machine-enforced (`eslint-rules/no-raw-wire-href.cjs`).** The
  parent fix (2d53754e) wired every dynamic `:href`/`window.open` in `src/**` through
  `safeHref(...)` or an `EXPLICITLY TRUSTED` census comment, and its utility header claimed the
  law was "mechanically checkable" — the r1 review proved it was only greppable by a human:
  planting `:href="p.repo"` (raw plugin-catalog wire data) in PluginsPage left `npx eslint` at
  exit 0. This ships the missing guard: an ESLint rule reporting any dynamic `:href` binding
  or `window.open()` destination whose expression cannot be PROVEN to flow through
  `safeHref(...)` — arm-strict (a `cond ? safeHref(a) : raw` declarator stays red), identifier-
  resolving through the declaration map (a raw-rooted alias chain stays red, a
  sanitizer-rooted chain is a greppable proof), with the two sanctioned exemptions being the
  law's own words: a marker attached to the defining declaration/call statement, or a
  template HTML comment immediately preceding the bound element (whitespace-tight gap, so a
  stale marker cannot bless the next binding). Registered over `src/**` in `eslint.config.js`
  as plugin `phlix-href`; teeth pinned by `eslint-rules/no-raw-wire-href.test.ts` (31 RuleTester
  pins: the reviewer's exact probe, marker-deletion and HTML-comment-deletion look-alikes, the
  raw-arm smuggle, the raw-rooted alias, the aliased-import name law — plus an S346-pattern
  inventory guard so the trusted/hostile inventories can only move together with their
  length-pins). Mechanism note: ESLint core never traverses vue-eslint-parser's template
  AST, so the rule runs one deterministic `Program:exit` walk of script + `templateBody`.
  Red→green proven against the reviewer's probe before commit: planted raw binding reports
  at the exact site; restoring it greens the file; the committed census passes untouched
  (all 17 live sites exempt through their original class — zero new markers were needed,
  which is itself the census' completeness proof).
- **`safeHref` is finally public API (`src/index.ts`), making the parent commit body's claim
  true of the shipped artifact.** The r1 review found the barrel export had been dropped
  undisclosed: consumers (tizen/windows/server/hub surfaces) could not reuse the sanitizer.
  One-line barrel addition beside the other shared utils (imageSrc/sortTitle/plural/debounce
  precedent), `dist/phlix-ui.js` + `dist/index.d.ts` rebuilt committed per the dist law —
  the root-bundle export is the importable shape; the `./dist/*` wildcard's `dist/utils/`
  path was and stays a declarations-only side effect of the build, moot for consumers.
  Header truth pass while open: the "Allows http(s)/mailto/tel/…" prose becomes the
  blocklist it is (blob:/file:/about: survive by design), and the `location.href =`
  config-surface redirects (useAuthStore/api/client loginPath, api/admin/services constant
  OAuth paths) are named as the separate class outside the `:href`/`window.open` law.
- **Cascade stays deferred by design.** Consumer pins (`@phlix/ui#v0.99.11`-era) pick the
  export up at the next tag window (v0.99.12 wave); today's security posture is unchanged —
  the export widens reuse, the rule hardens the in-package law. Suite floor moves +1 file /
  +31 tests; `vue-tsc`, `eslint` (with the new rule over all of `src/**`), `dist:check`
  hold at zero.

## 0.99.11 - 2026-10-15

### Release — 22 commits since `v0.99.10` (excl. the release-bump commit): the review-fix program — socket seam, error-envelope precedence, member playlists (+ manageability gating), one-voice UX, webhook User group, copy truth

- **The `__PHLIX__.wsUrl` / `wsPath` socket seam is consumed (`7c0bfd79`).** Hub
  (`phlix-hub 6175184`) can inject an explicit WS authority (env `HUB_WS_URL`)
  and path (env `HUB_WS_PATH`) into `window.__PHLIX__`; `buildHubRelayUrl` and
  syncplay's `buildWsUrl` now prefer a valid hint over the hardcoded `:8804` /
  `:8097` derivations, falling back byte-identically when absent, null or
  malformed (new `src/api/socketHint.ts` grammar, SSR-safe). https pages with
  no seam still escalate to `wss:`. The embedded syncplay client no longer
  writes to the host's console — all eight lifecycle logs route through an
  injectable `setSyncPlayLogger()` (default no-op, R12-07).
- **Error-envelope split-brain closed (`38c4fb8f`, re-pin `aa3c6d69`).**
  `extractError` no longer lets a machine token in the `error` slot
  (`missing_identity_id`, `profile.last_profile`, …) outrank human text: with
  both slots present `message` wins; a code-shaped token first tries the
  contracts catalog (W4 localization doctrine), then `message`, and only then
  surfaces raw. The S465 "show the code verbatim" pins in
  ProfilesPage/useProfileStore flipped to the new law (zero runtime consumers
  branch on the surfaced string).
- **Member playlists go live (`86fdb906`).** `/app/playlists` list + detail
  (rename, remove item, delete-with-confirm), a nav entry, and a shared
  `PlaylistPickerModal` — the MediaCard add-to-playlist flow is now
  pick-existing-or-create with an undo path for the create→add leg-2 failure
  (R13-01/R13-10).
- **Playlist MANAGEABILITY gating + picker footer nav (`92090d0a`, review
  findings #1/#2).** The server's Option-A law says visibility ≠ modifiability:
  members see own rows plus legacy `created_by IS NULL` heritage rows, but
  writes (update/delete/item add+remove) are owner-or-admin only — NULL rows
  are admin-manage-only and foreign/unowned writes 404. The SPA had ignored
  `created_by`: Delete/Remove rendered on heritage rows and the picker offered
  them as add targets (guaranteed dead-end clicks). New pure
  `src/utils/playlistPermissions.ts` (`canManagePlaylist`) is the single rule;
  the detail page hides both affordances behind it (with an honest read-only
  note and gated empty-state copy), and the picker renders unmanageable rows
  as DISABLED “(shared — read-only)” options — visible, never selectable,
  never pre-selected, refused locally with zero requests. The picker footer
  gains the “Manage playlists →” RouterLink (rendered only when the route is
  registered), making `/playlists` reachable from the surface that created the
  need; the `createPhlixApp` route comment now names the real entry points.
  Admin `SettingsPage` leave-guard keeps `window.confirm` by documented
  decision (finding #3): the shared ConfirmDialog is event-driven, and
  grafting it into `onBeforeRouteLeave` would need a pending-resolver state
  machine for a dialog seen once; the synchronous native primitive matches
  the guard's shape and the existing spy pin.
- **Confirm/danger/one-voice UX sweep.** Shared `ConfirmDialog` replaces every
  remaining `window.confirm` on user pages; profile/peer deletes and the
  one-click LibrariesPage "Prune removed" gained naming confirms; eleven
  destructive confirm buttons across nine admin pages moved to the `danger`
  variant (R13-04/05/06/13/14, `abc1de32`, `074ace39`). Login/signup show
  their failure once — the duplicate error toast is gone (R13-15, `94a2007b`).
  Admin SettingsPage guards dirty edits (route-leave + beforeunload) and
  rejects empty/NaN numerics before the wire (R13-02/11, `11231c1a`);
  UsersPage unifies Enter/Save through one validated submit (R13-09,
  `c8916e8c`); the catch-all route renders an honest 404 with deep-link-safe
  back navigation (R13-08, `d83589bb`); dead media chips stop faking
  clickability (R13-12, `a12a3213`); the CollectionsPage create form picks a
  library from the store instead of a prefilled raw id (R13-07, `f3d26add`);
  passkey registration dropped its `cross-platform` lock-in, explains
  cancellations, uses the real user identity, and nicknames credentials
  (R13-03, `37f942b8`).
- **Webhook event picker gained the User group (`09095f55`).** The server
  emits through one canonical vocabulary pinned by
  `Phlix\Webhooks\WebhookEventCatalog` (`phlix-server 88f557a8`); the three
  live user-dot events (`user.login`, `user.logout`, `user.created`) are
  surfaced so operators can subscribe — catalog pins moved 7 → 10 subscribable
  events and 5 → 6 groups (`webhook.test` stays excluded).
- **Copy truth and polish, mirrored per locale law (`5473a42c`, `f81dd587`).**
  `player.subtitleQuotaRemaining` no longer claims "limit reached" while
  reporting remaining downloads; the parental-controls hint reads like help,
  not a URL spec — both across en + de/es/fr/it/ja/pt_BR with the CLDR
  plural-segment law. R15 sentence-case/article/US-spelling sweep
  (`Skip credits`, `Direct stream — …`, 'authorize'), `player.startsIn`
  spells out seconds (the `music.crossfadeSeconds` slider badge keeps the
  compact form by design), syncplay fallback errors gained articles, and
  `invalid_payload` says 'request data' instead of 'payload' across all
  seven catalogs.
- **README status/pin tag corrected (`bdfaf2fc`, docs only).** Install pins
  moved `v0.99.1` → `v0.99.10` and the SWR-cache run-on was split (R6-20).
- **Artifacts.** `dist/` is regenerated and dist-current at this tag
  (re-cut lane: `20fcf52b` covers the manageability fix `92090d0a` on top of
  the earlier `1baec2e3` (`86fdb906..bdfaf2fc`) build — playlist/SFC chunks
  rehashed: 68 entries moved, 42 renames / 11 new / 10 deleted / 5 modified).
  Two clean-tree builds were byte-identical (aggregate dist md5
  `d91f116ddf6ddca4f3790cbd3cf8767d`) and `dist:check` reports zero drift at
  this commit (880 tracked files, 9 published entry points); the committed
  bundles embed no version string, so the version-field bump changes no
  artifact byte.
  Suite baseline at tag: **6 277 passed | 10 skipped** (309 files) —
  `+75` exact vs `v0.99.10`: socketHint, playlist pages + picker,
  ConfirmDialog, 404 page, the webhook catalog 18-in-suite pins, the
  extractError precedence re-pin, the copy re-pins, and the manageability
  law (+14: `playlistPermissions` truth table ×6, detail-page gating ×4,
  picker gating + footer-nav ×4).
- **Cascade arming.** Tagging `v0.99.11` makes the hub S181 ui-pin grader
  report the four `@phlix/ui` pinners (server, hub, tizen, windows) STALE-1.
  This release carries the socket seam, playlist pages and webhook User group
  into the server/hub `/app` SPA bundles via the re-vendor that rides this
  cascade.

## 0.99.10 - 2026-10-14

### Release — 4 commits since `v0.99.9`: plugin themes go live in the hosted Appearance picker

- **The hosted SPA never fetched `/api/v1/themes` — plugin themes could not
  appear in the Appearance picker on any server/hub mount until now
  (`c81480b9`, dist `37d8d554`).** Server and hub inject `apiBase: ''`
  deliberately to mean "same-origin, use relative URLs"
  (`phlix-server SharedUiController`), and the shared `ApiClient` already
  resolves `'' + path` correctly — which is why `useLibrariesStore` and
  friends work hosted. `useThemesStore` was the estate's only store
  conflating `''` with "API absent": its `load()` early-returned on `''`
  and `useTheme`'s `watchEffect` carried the same `apiBase.value === ''`
  arm, so the themes request never fired and plugin (token-map, S84-S86)
  themes never surfaced. New law, pinned in three bug-encoding tests:
  `''` is a VALID base — the relative `/api/v1/themes` fetch MUST be
  attempted (each test asserts the exact URL the fetch receives); the
  genuine "no API configured" signal is an explicit `null` —
  `load(apiBase: string | null)` no-ops ONLY on `null`, and `useApiBase`
  never resolves to `null`, so real mounts always fetch when signed in;
  the `!auth.isLoggedIn` arm stays (endpoint is auth-gated; 401 already
  degrades non-fatally through the store's recorded-failure path).
- **CI housekeeping (no artifact bytes).** `ubuntu-26.04` runner pin ahead
  of the `ubuntu-latest` rollover (`5c6dfd28`) and the S459 shard-gate
  `upload-artifact` v4→v7 pin rotation (`3ad14f43`).
- **Artifacts.** `dist/` is regenerated and dist-current at this tag
  (`37d8d554` covers `c81480b9`; the themes store/composable ship inside the
  lazily-loaded Settings/Security page chunks, so the fix rehashes those
  chunk names, the main `phlix-ui.{js,umd.cjs}` bundles, `style.css`, and
  the two declaration files carrying the widened
  `load(apiBase: string | null, ...)` consumer type contract) and verified
  fresh by ui-ci at tip; the committed bundles embed no version string, so
  this version-field bump changes no artifact byte. Suite baseline at tag:
  **6 202 passed | 10 skipped** (303 files) — `+1` exact vs `v0.99.9`: the
  store suite gained one case (`''` fetch + `null` no-op replace one
  no-request case); the flipped `useTheme` and picker cases stay 1:1.
- **Cascade arming.** Tagging `v0.99.10` makes the hub S181 ui-pin grader
  report the four `@phlix/ui` pinners (server, hub, tizen, windows)
  STALE-1. This release carries the themes same-origin fix into the
  server/hub `/app` SPA bundles via the re-vendor that rides this cascade.

## 0.99.9 - 2026-10-03

### Release — 6 commits since `v0.99.8`: 'Add to playlist' honors the server create contract, contracts `v0.5.3` catalog, `library_id` wire-truth pass

- **The member-facing 'Add to playlist' flow was broken against the server
  create contract for every role — this release fixes it (`09bf8248`, dist
  `7792546c`).** `createPlaylist` POSTed `{name, media_id?}` to
  `/api/v1/playlists`, but the server's create handler
  (`CollectionController::create`) REQUIRES a non-empty `library_id`
  (400 `library_id is required` without it) and never reads `media_id` —
  so the flow 400ed unconditionally, and even a fixed create left the item
  un-added (the endpoint adds no item). `createPlaylist(name, libraryId)`
  now sends EXACTLY `{name, library_id}` (deep-equal pinned), the declared
  `{id,name}` return is finally true — parsed from the server's
  `{collection:{...}}` 201 envelope with fail-loud `ApiError`s (status 200,
  `getCurrentUser` precedent) for a missing collection object or an id-less
  collection — and a successful create chains `addToPlaylist` (existing
  client method, first real callers: `POST /api/v1/collections/{id}/items/{mediaItemId}`)
  so 'add to a NEW playlist' lands the item. Items without a usable
  `library_id` fail loud with an honest toast instead of firing a
  guaranteed-400 request. Per-leg error UX: create fail → 'Failed to create
  playlist'; add fail → 'Playlist created, but adding the item failed'.
  Six client pins + four component pins (happy chain, first-leg fail never
  adds, second-leg fail surfaces honestly, missing `library_id` = no
  request) — all RED against the pre-fix src.
- **`@phlix/contracts` re-pinned `#v0.5.2` → `#v0.5.3` (`af8f4631`, dist
  `db114905`).** Error catalog 202 → 204 codes: the `leaf_hub_id_already_bound`
  + `syncplay.queue_limit_exceeded` twins (both RESERVED at pin time) answered
  in all 7 locales of the total `Record<ErrorCode,string>`; the route-manifest
  harness vendored byte-for-byte from the tag (412 tuples @ srv `758f9149`,
  md5 `91579683`, cs#47 hold closed).
- **`library_id` wire-truth pass (`398a0061`, dist `06b1253b`).** The
  playlist-fix review caught the grid `createPlaylist` path INERT on server
  ground: `MediaItemShaper::shape()` dropped `library_id` from the LIST
  whitelist, so the MediaCard fixture's 'every row carries library_id' claim
  was fabricated provenance. Server `c42e166a` has since added `library_id`
  to `shape()` — this pass re-anchors the fixture/type-doc/call-site prose to
  the verified coordinate (`MediaDetail.library_id` now documented on both
  shapes; `isMediaDetail` noted as dead-as-shipped against live grid rows).
  No payload or runtime change.
- **Artifacts.** `dist/` is regenerated and dist-current at this tag
  (`db114905`/`7792546c`/`06b1253b` cover `af8f4631`/`09bf8248`/`398a0061`
  respectively) and verified fresh by ui-ci at tip; the committed bundles
  embed no version string, so this version-field bump changes no artifact
  byte. Suite baseline at tag: **6 201 passed | 10 skipped** (303 files);
  error catalog holds at 204 codes × 7 locales.
- **Cascade arming.** Tagging `v0.99.9` makes the hub S181 ui-pin grader
  report the four `@phlix/ui` pinners (server, hub, tizen, windows)
  STALE-1; their re-pins ride this release cascade. This tag carries the
  playlist create-contract fix into the server/hub `/app` SPA bundles and
  the vendored windows/tizen bundles.

## 0.99.8 - 2026-09-30

### Release — 15 commits since `v0.99.7`: bearer-subprotocol WS carrier, one-time invite-token DTO, `player.css` surface, paths-guard hardening

- **The SyncPlay `:8097` handshake flipped to the bearer-subprotocol carrier
  (`be9a5fc5`, `c0b6af04`, distilled in `324b4122`).** Estate policy
  `WEBSOCKET_URL_QUERY_REFUSED` (server law `phlix-server 424c14d0`, SSOT
  `SyncPlayAuthMiddleware::resolveHandshakeToken()`): the JWT now rides the
  two-entry subprotocol `['bearer', <jwt>]` — the exact carrier
  `hubRelay.ts:233` already presents to hub `:8804` — and `buildWsUrl()`
  emits a credential-free URL (`room=` stays as a non-credential param).
  The signed-out dial passes **no** protocols at all (`undefined`, not
  `['bearer','']` — the WHATWG constructor throws `SyntaxError` on an empty
  entry; adversarially verified on Chrome 153 + undici), the constructor is
  wrapped in the `hubRelay`-house try/catch posture so a corrupt-token throw
  routes through `handleWsClose()` into the budgeted reconnect ladder, and
  `FakeWebSocket` gained real WHATWG token-production validation so any
  regression to an illegal offer goes red in every dial pin. This retires
  the last `?token=` WS-URL producers in the estate tree.
- **Invite links became one-time secrets, mirroring hub `779fc7f`
  (`fe126795`, dist `ac39d08c`).** `InviteLink.url` is typed `string|null`
  (listed rows carry `url:null` — the plaintext exists only in the create
  response), `CreateInviteLinkResponse` gains `token`, the row-level
  Copy-URL button hides on redacted rows, and the create modal swaps to a
  shown-once result view with copy affordances and a one-time warning
  instead of auto-dismissing.
- **The player CSS surface was corrected (`1bb6e0b8`, dist `6230ea09`).**
  `vite.player.config.ts` pins `cssFileName: 'player'` — the old
  package-default `dist/ui.css` (65 KB, unreachable via `exports`, 454
  selectors all duplicated from `style.css`) ships instead as
  `@phlix/ui/player.css` for player-surface-only consumers; `./player.css`
  joined the exports map. Same wave: `tsconfig.build.json` excludes
  `src/api/test/**` so test-harness `.d.ts` files stop leaking into `dist/`,
  `vite.player.config.ts` is now type-checked, and vue/pinia/vue-router
  moved to devDeps (they remain declared peers — dual-Vue-instance hazard
  under strict installers).
- **L-4 paths-redaction hardening (`5c9cf4ed`, dist `25173764`, pins
  `7dcc13fa`).** Server `b3aece4e` strips the absolute-filesystem `paths`
  key from library payloads for non-admin callers; `Library.paths` is now
  `paths?: string[]` on the wire type and every payload read in `src/` is
  guarded (`LibraryScanPage.vue` v-if/template, `LibrariesPage.vue`
  openEdit + Paths cell — admin-visible text byte-unchanged). The guards
  are mutation-pinned on a redacted-row fixture (all four reverts go red;
  the scan-page `?.join` line is a documented equivalent mutant behind its
  `v-if`).
- **Audit-fix waves landed across presentation, build and core logic
  (`4c4fe969`, `1c075ae9`, `4767cc38`, `dac0135c`, `738be915`).** Highlights:
  overlay-aware keydown guards (Command Palette no longer loses z/Space/Esc
  to photo pages), bucket multi-value serialization fixed (`genres[]`
  collapsed to the last value via `Record` assignment — now
  `URLSearchParams.append`), photo path ids `encodeURIComponent`-ed, claim
  errors carry the server machine code for localization, stale-response
  supersession tokens in media-store appends / transcode attach / photo
  paging, `useResumeSync` listener refcounting, syncplay `play` pins
  `playbackRate` (a joined-while-paused member extrapolated drift at 0×),
  hubRelay/socket closure-identity guards, `safeHref` control-char strip
  closing the `java\x09script:` blocklist bypass, six locale bundles widened
  with the adopted `connect`/chrome keys, and mini-player HLS generation
  guarding.
- **Artifacts.** `dist/` is regenerated and dist-current at this tag
  (`25173764` covered `5c9cf4ed`/`7dcc13fa` render guards; `324b4122`
  covered the bearer flip; `6230ea09`/`ac39d08c` covered the CSS rename and
  invite DTO) and verified fresh by ui-ci at tip; the committed bundles
  embed no version string, so this version-field bump changes no artifact
  byte. Suite baseline at tag: **6 192 passed | 10 skipped** (303 files);
  error catalog holds at 202 codes × 7 locales.
- **Cascade arming.** Tagging `v0.99.8` makes the hub S181 ui-pin grader
  report the four `@phlix/ui` pinners (server, hub, tizen, windows)
  STALE-1; their re-pins ride a separate lane. This tag carries the bearer
  + invite-DTO + `player.css` + paths-guard chunks into the vendored
  windows/tizen bundles — the last `?token=` WS-URL producers estate-wide
  retire with that cascade.

## 0.99.7 - 2026-09-25

### Changed — version-field alignment ONLY (`0.99.4` → `0.99.7`) — shipped content untouched

- **This release kills a documented version skew at the source.** The `v0.99.5`
  and `v0.99.6` tags shipped ahead of the `package.json` `version` field, which
  still read `0.99.4` in both tagged trees — so tag-pinned consumers
  (`phlix-server`/`phlix-hub` on the `…/archive/refs/tags/vX.tar.gz` form,
  `phlix-tizen-client`/`phlix-windows-client` on the `github:detain/phlix-ui#vX`
  form) installed metadata that disagreed with the tag they pinned. This release
  aligns the field to the published tag line: **`version` `0.99.4` → `0.99.7`
  (lock self-refs `0.99.4` → `0.99.7` with it), and nothing else is semantic** —
  no component, composable, store, i18n catalog or type contract changed.
  Precedent: `@phlix/contracts` v0.5.2 (contracts #83), the same alignment move.
- **Catalog/content unchanged since `v0.99.6` (`98a5bf38`).** The only commits
  merged on master since that tag are #426 (`.gitattributes` LF shield for
  byte-pinned artifact integrity — repo hygiene, not shipped content) and #427
  (re-pin `@phlix/contracts` `#v0.5.1` → `#v0.5.2`, itself a docblock-only
  contracts release: the dependency `version` field was the thing that got
  aligned there, and its `dist/error-codes.json` is byte-identical across that
  tag). Both are prose/pin/test-title-only: `git diff 98a5bf38..master` touches
  10 files with zero `src/i18n/` catalog delta (`errors.ts` and `messages.ts`
  byte-identical), and the single committed-`dist/` change is a one-line docblock
  comment in `dist/api/test/routeGateServer.d.ts`. The error catalog holds at
  **202 codes × 7 locales**; the message bundles hold at their v0.99.6 keys.
- **Artifact byte-identity pin.** The committed bundles embed **no** version
  string — a whole-tree census of `0.99.4` hits only `package.json`, the two
  `package-lock.json` self-refs, and honest historical CHANGELOG prose (kept
  as-is). A full CI-faithful `npm run build` (node 24, npm 11.19.0, in-root
  `node_modules`) on this release PR re-derived `dist/` **byte-identically**: all
  863 committed `dist/` files md5-stable pre/post, `dist:check` drift 0, suite
  baseline exact. Downstream estate pins of the ui bundles (server/hub web-ui
  parity receipts, tizen `package/` zero-content receipt) stay valid across this
  tag.
- **Cascade arming (next pin-batch, not this release).** Tagging `v0.99.7` makes
  the hub S181 ui-pin grader report the four `@phlix/ui` pinners (server, hub,
  tizen, windows) STALE-1; their re-pins ride a separate lane.

## v0.99.2 – v0.99.6 era — collected under a bare `## Unreleased` (W-min186 header correction)

_Bullets below are verbatim; they shipped across tags v0.99.2…v0.99.6 (the section sits between the
`0.99.1` and `0.99.7` entries and opens with the v0.99.4 release note). Per-tag attribution was NOT
reconstructed — the verbatim-history law forbids rewriting shipped entries; bisecting integrators map
bullets with `git log v0.99.1..v0.99.6` and the per-tag steps `v0.99.1..v0.99.2` … `v0.99.5..v0.99.6`._

- Release @phlix/ui v0.99.4 — version bump + rebuilt committed artifacts

### Added

- **The wire error-code localization layer ships: `src/i18n/errors.ts` (UI W4, error-code doctrine).** The registry lives in `@phlix/contracts` (147 codes / 31 domains at the `v0.5.0` pin — exposed through the main entry as `ERROR_CODES`/`ErrorCode`; the package `exports` map still blocks the `dist/error-codes.json` subpath import, so the typed const is the parity surface and `errors.test.ts` pins the set at runtime against it). This layer maps every registered code to a short user-facing sentence in all seven shipped locales (`en` + es/fr/de/it/pt_BR/ja), each catalog typed `Record<ErrorCode, string>` so a contracts re-pin that adds or removes a code is a COMPILE error until every locale answers. Deliberately a SEPARATE map, NOT `errors.*` keys folded into `DEFAULT_MESSAGES`: the six bundle locales are exact 412-key-identity objects and tizen/windows pin bundle↔installed equality at `#v0.99.5` — registry-adjacent data must not churn every equality pin, and the error layer versions with the contracts pin instead. Accessor `errorCodeMessage(code, locale?, fallback?)` resolves locale catalog → `en` → caller fallback (the server's English debug text) → per-locale generic label, parsing untrusted input at the boundary and never throwing; `errorCodeTitle()` serves the three Browse EmptyState headlines. Active locale arrives config-time like `messages` — `PhlixAppConfig.locale?: PhlixErrorLocale` (additive). Three defects fixed by the doctrine: `LoginForm` showed the server's English on EVERY auth failure in every locale (`auth.error ?? t(...)` put the fallback last) — banner + toast now resolve `auth.errorCode` (new store ref parsed from the `ApiError` body through the existing useLibrariesStore idiom) first, with the code-less server-text path byte-preserved for today's pre-W2 responses; `browseErrors.ts` hardcoded English for `server.relay_unavailable`/`server.no_tunnel`/`server.offline` — now catalog lookups with the former strings shipped VERBATIM as the `en` values (existing pins pass untouched); `PlayerPage` string-matched pseudo-codes in the `error` TEXT field — extracted to pure `playbackBlockingMessage(body, locale?)` reading `body.code ?? legacy text-match`, correct before AND after the server W2 wave emits real codes (legacy `AccessSchedule`/`StreamLimitExceeded` matches stay until W2 lands). Public surface: `ERROR_MESSAGES`, `ERROR_TITLES`, `GENERIC_ERROR_MESSAGE`, `errorCodeMessage`, `errorCodeTitle`, `isRegisteredErrorCode`, `PhlixErrorLocale`, `PhlixErrorCatalog` from the main index. `src/i18n/errors.test.ts` (49 pins) mirrors the locale-bundle law suite: registry parity per locale against `ERROR_CODES`, static-advice law (no `{token}`, no `|`), zero English leakage with an EMPTY bidirectional allow-list, ja CJK everywhere, the same diacriticals floors (measured margins es 97/fr 85/de 68/it 61/pt_BR 137), titles/generic completeness, and the full accessor degradation matrix including a sweep proving every registered code beats a fallback in all 7 locales; a real LoginForm mount test proves `{error:'Invalid credentials', code:'unauthorized'}` under `locale:'es'` renders the Spanish catalog sentence, not the server text. Era law: zero server change, zero contracts change, zero new subpath build entries. Suite 300 → 302 files, 6 072 → 6 131 passed / 10 skipped (+59, 0 regressions, 0 pins weakened); `dist/` changes by design — rebuilt committed, `dist:check` drift 0.

- **Six complete locale bundles make `@phlix/ui` the estate i18n source of truth (i18n build-out, owner directive 2026-09-23).** The config-time `PhlixAppConfig.messages` seam shipped untranslated; this adds translated catalogs for es / fr / de / it / pt_BR / ja — every group, every key of `DEFAULT_MESSAGES`, each bundle typed with `satisfies PhlixMessages` so a missing or extra key vs the English catalog is a COMPILE error. Plurals follow each language's CLDR cardinal category count (two segments for es/fr/de/it/pt_BR, ONE for ja — Japanese does not pluralize, so pipe-form English collapses to counter-phrases like `{count} 曲`), every `{placeholder}` is preserved verbatim, and the resolver/merge semantics are untouched: a bundle is just a full `PhlixMessages` fed to the existing seam, so `mergeMessages`/`createTranslator`/`useMessages` behavior is byte-identical for every existing consumer. Public surface: `ES_MESSAGES`…`JA_MESSAGES` + the `LOCALE_MESSAGES` registry + `PhlixLocaleCode` export from the main index (repo convention — tizen already imports the i18n types from `@phlix/ui`; no new subpath/build entry). `src/i18n/locales.test.ts` (50 pins) enforces at test time what the types cannot fully express: recursive key-set identity vs the catalog, `{x}`-token parity per message, the segment law (English pipes keep the locale's category count; NO `|` anywhere in ja; the one whitelisted additive plural is `player.subtitleDownloads`, where English hardcodes its plural while every call site already passes `count`), a bidirectionally-pinned English-echo allow-list per locale (brands, `you@example.com`, `SDH`, and true cognates like fr `Pagination` / de `Moderator` / it `Password` — stale allow-entries fail too), a ja CJK-rendering check with its exact Latin-only exception set, aggregate diacriticals floors for the five Latin-script bundles, `mergeMessages(bundle) === bundle` (zero English survives the merge), and separator-free `createTranslator` plural resolution at counts 0/1/2/7. README gains the structure / 7th-locale recipe / plural-segment-rules-table section. `dist/` changes by design (new shipped modules + widened barrel) — rebuilt committed. Era law: zero server change, zero contracts change, seam semantics untouched.

- **Overlay layers now remember their own opener, and an orphaned close parks on a defined anchor (W115 S534 — AD-9 ui focus-memory, the named adopt-leg of S526's tizen half).** Focus used to forget the stack: `useFocusTrap` kept a private per-instance `prevFocus` and restored it only if it was still in the DOM, so closing a layer whose opener had been removed leaked focus silently to `document.body`, and nothing anywhere could answer "how many layers are open?" or tear the memory down at once. Every active trap now holds ONE slot on a shared LIFO `LayerFocusStack` — push what held focus as the layer opened, pop it on close; closing an inner layer restores ITS opener while outer layers' slots survive (Modal-over-Sheet pinned both ways), and an active trap that unmounts mid-flight releases exactly its own slot non-LIFO — pop & stash & re-push through the stack's four ops, never stealing focus from the layer above. When the LAST layer closes over an orphaned opener, focus parks on a defined spatial anchor instead of dangling: an explicit `[data-focus-anchor]` (hosts mark their top bar) wins, else the first live entry of the focusable registry — both TV-opt-in, so a desktop app that registers neither sees the pre-S534 posture byte-identically, including the silent null/body-opener paths (single-layer live-opener restore is pre-existing behavior, NOT re-built — the shipped delta is the stack accounting, the orphan park and the teardown clear, and this bullet says so). The mechanism is synchronous park-on-close; the study's 50 ms orphan-SWEEP alternative was deliberately not shipped — one mechanism, never both. `src/composables/layerFocusStack.ts` is a shape-match port of the tizen client's `createLayerFocusStack` (identical `push/pop/depth/clear`), not an import: the dependency direction is phlix-tizen-client consuming `@phlix/ui`, and a source-lock grep pin holds zero `phlix-tizen-client` imports in this repo — convergence into one shared source is a future pin-batch discussion, documented, never pre-built; the module is pure bookkeeping (a DOM-free unit spec proves the four ops over opaque string nodes; a second pin greps the source for engine tells — no lifecycle, keys, geometry or DOM access — so it can never rot into a second spatial-nav engine). `useSpatialNav`'s handle gains the additive layer seam `layerDepth()` / `clearLayerFocus()` (passthrough only — gating, the `[data-focus-trap]`-yield and the typing-target-yield are untouched and still pinned by their existing suites, zero pins weakened). Honest remainder: the AD-9/TN-7 legs NOT adopted here are the `PhlixApp.vue` `<KeepAlive>` route-caching increment and per-route `lastFocusedKeyByPath` screen memory — this block is the overlay/modal layer leg the owner directive named; the tizen consumer's benefit of the shared shape rides the next `@phlix/ui` pin-batch (ui-only PR, S532/S533 precedent). Era law: zero new server routes, zero contracts change, zero server delta. Covered by 21 new pins (pure stack ops incl. null-slot order integrity and instance isolation; no-fork + no-engine + shape source-locks; push/pop depth; Modal-over-Sheet per-layer restore + outer survival; non-LIFO unmount; anchor park; registry-fallback park; no-anchor desktop silence; live-opener-wins-over-anchor; clear-then-close safety; spatial-handle layer-seam passthrough); suite 298 → 299 files, 6 001 → 6 022 passed / 10 skipped (+21, 0 regressions, 0 pins weakened); drift-proven red: disabling the park call reddens exactly the three park tests. `dist/` changes by design (two shipped modules changed) — rebuilt committed, `dist:check` drift 0.

- **A dev-only TN-6 subtitle-budget bench now rides the visual-harness rails (W114 S533).** The open question it exists to answer: does an entry-level Tizen TV have frame budget for custom ASS subtitle rendering, or should subtitles stay on the native WebVTT path — decided by MEASUREMENT, before anyone commits to (or rejects) the AD-7 renderer. New `src/dev/visual/subsBench.html` + `subsBench.ts` (a pure, side-effect-free core: capability probe, mode planner, frame-time statistics, and hand-rolled ASS/VTT parsing — including the karaoke `\k` sweep decomposition and the &HAABBGGRR colour-order trap) + `subsBench-boot.ts` (dev-shell mount, kept out of the core so the worker can import the parser without touching CSS-injection) + `SubsBenchHarness.vue`: a scripted run (default 60 s, seek stress every 2 s) with a rAF frame-time sampler reporting avg fps / p99 frame-ms / PerformanceObserver long-task count across three paint paths side-by-side — main-thread parse+paint (the worst case priced), worker-parse + main-paint, and the plain-UA-captions baseline floor. Shipped fixtures: an ASS clip with an 8-style 16→96 px font table, multilingual glyph runs (EN/JA/RU/AR/HI/ZH/KO), karaoke sweeps and multi-line blocks, plus a mirrored WebVTT file for the UA leg. `run-subsbench.mjs` boots the SAME Vite dev toolchain and a headless Chromium and stamps machine identity into the JSON artifact; modes the platform cannot service are enumerated skipped-WITH-REASON and never produce numbers — and the honesty clauses are structural: the Tizen 6.5-emulator and entry-level real-TV legs are reported UNREACHABLE at this venue (no SDK, no paired TV), so the numbers this merge publishes are LOCAL-CHROMIUM, labelled as such in the artifact, never dressed up; the raw-ASS delivery gap (the server normalizes sidecars to WebVTT, so production never ships raw ASS to a renderer) is documented in the artifact, not papered over. Zero production coupling is PINNED, not promised: `src/dev/**` is outside the lib build, and a gate test greps EVERY committed `dist/` bundle for any `subsBench` string (zero hits) and `package.json` for `jassub` (absent) — this step ships a measuring instrument, not a renderer. The S241 base-awareness gate gains two classified exceptions (a local fixture byte-stream and a `blob:` caption track in a dev-only component — neither is ever a media-server payload). Vitest scope follows the survey-b honesty caveat (stated in the test header): capability-gate + fallback logic + parse/statistics math only — jsdom has no compositor or media pipeline, so frame numbers come only from the browser driver. Covered by 19 new pins; suite 297 → 298 files, 5 982 → 6 001 passed / 10 skipped (+19, 0 regressions, 0 pins weakened). `dist/` is byte-identical — verified by building over the change: 0 drift entries.

- **The Connect screen can now offer host-discovered servers (W114 S532).** Typing a LAN address with a TV remote is the worst possible input method, and the estate already has a LAN discovery engine — on `phlix-tizen-client`, where it currently has zero production callers. This step wires the CLIENT SEAM, not a second engine: `PhlixAppConfig` gains an optional `connectScan?: () => Promise<ConnectCandidate[]>` (new exported `ConnectCandidate = {url, label?}` type), and the Connect page renders a "Scan your network" button + the bounded candidate list it yields, natively focusable rows so the D-pad reaches them. A picked row prefills the address field and commits through the page's EXISTING `commitWithGuards` gauntlet — the plaintext-http public-host warning and the one-time new-origin token-send confirm stay fully in force, and `withScheme` still owns the scheme law, so a hostile or malformed candidate can no more silently become the API base than a typed one can. Honesty boundaries: no candidate is re-probed (the host already verified what it yielded — probe construction lives ONLY in `useConnectionStore`), nothing is rendered the host didn't yield (no ui-side subnet guessing), and with no scanner injected the entire affordance is absent from the DOM (zero dead UI, pinned). This PR is ui-only BY DESIGN: the tizen shell rides the seam in the next pin-batch (its `lanDiscovery` module exposes `sameSubnetCandidates`/`discoverServers`/`buildConnectSuggestions` — the `connectScan` closure will adapt them; documented here because the seam is dead surface until then). A source-lock test pins the absence of any second engine (`/health` construction, discovery-engine names) inside the page. Five new i18n strings join the `connect` group. Era law honored: zero new server routes, zero contracts change. Covered by nine new pins (hidden-without-scanner, as-is rendering, guarded commit with a throwing fetch double proving no re-probe, already-confirmed straight-through, reject → honest note, empty → empty note, malformed candidate refused at the boundary, source-lock, token self-pin); suite 297 files, 5 973 → 5 982 passed / 10 skipped (+9, 0 regressions, 0 pins weakened). `dist/` changes by design — and churns WIDELY this time for a real reason: the new i18n strings move the shared `useMessages` chunk, whose content hash every page chunk embeds, cascading renames across nearly the whole graph (216 new / 216 deleted / 9 modified); a second consecutive build reproduces the identical name set, confirming determinism.

- **The hub media-requests portal gained a debounced search/filter and a late-arrival-safe reload (W111 S519).** `RequestsPage` already rendered the full `GET /api/v1/me/requests` list but gave no way to narrow a long list, and every create/delete reload raced whatever load was already in flight. It now has a 500 ms debounced title search plus an immediate status filter (Pending/Approved/Available/Rejected), with a distinct "No matching requests" empty state and a one-click Clear when nothing matches. The debounce is a new shared `src/utils/debounce.ts` primitive — one timer source whose re-invoke supersedes any pending fire — so a keystroke burst recomputes the list exactly once with the latest query rather than once per character (the AD-16 "no boolean soup/flicker" contract). The util ships as NEW shared surface, not a replacement sweep: `RequestsPage` itself had no timer pair to replace, and the repo's existing hand-rolled `clearTimeout`/`setTimeout` sites (`SearchPage.vue`, `FilterBar.vue`) are untouched by this step — migrating them onto the shared primitive is a queued follow-up. The list reload is now sequence-guarded with the estate's established drop-late-arrivals discipline: a reload superseded by a newer one discards its result instead of clobbering the fresher list or re-flashing rows the user just acted on. Honest re-derivation of AD-17: there is **no `caches.open`/CacheStorage artwork layer in `@phlix/ui`** — the browser-image-cache premise does not exist in live source — and the one bounded ui cache, `useMediaItemCache` (the perf-claim-5 SWR JSON cache), is deliberately untouched; no request-list store was fabricated. Filtering is purely client-side over the already-loaded rows, so **no new server surface** and no API contract change. Covered by new `debounce` util tests (trailing collapse, cancel/flush, pending flag, argument pass-through, the 400–600 ms window) and six new `RequestsPage` pins (toolbar appears only when populated; applies after the window and not on keystroke; burst collapses to the last query; status filters immediately; no-matches + clear; and a resolve-ordering test proving a late superseded reload is dropped). Suite 294 → 295 files, 5 936 → 5 954 passed / 10 skipped (+18, 0 regressions, 0 pins weakened); `dist/` changes by design (shipped component + new util changed).

- **A constrained device downlink now caps the initial transcode quality rung (W110 S514).** A transcode ladder always opened at the same profile regardless of the bandwidth the device actually reported, so a phone on a thin link still asked the server for the full 1080p rung before hls.js could notice and thrash down. The player now reads `navigator.connection.downlinkMax` at the transcode boundary and derives a conservative target (0.7× to leave headroom, since `downlinkMax` is an optimistic ceiling), then maps that to an **existing** server `?profile=` hint — lowering the rung only (`mobile-high` when it fits 4M, `mobile-low` as the floor). It NEVER raises above the `web` baseline a browser already gets. When the Network Information API is absent, reports `Infinity` (unbounded — the honest reading on many wireless links), NaN, or a non-positive value, no profile hint is sent at all and the request is byte-identical to today. Pure, DOM-free cap math lives in the transcode helpers; the browser read is isolated to the component boundary. No server change — this consumes only the `?profile=` parameter the transcode start already honored. Covered by pure tests (conservatism factor, every absent/unbounded path → no hint, mobile-high and mobile-low derivations, never-above-baseline) plus component pins asserting the exact `tc.start()` argument through a stubbed `navigator.connection`. `dist/` changes by design (shipped component changed).

- **The player now escalates an unplayable source by re-asking playback-info with the right constraints (W110 S513).** A fatal decode error, or a source that starts but never renders a frame, already fell through to the transcode rung — but the retry carried no information about *why*, so the server could hand back a ladder that still offered the exact thing the browser had just proven it cannot play. This is the caller-side half of the server's constraint inputs: at both decision points, before the give-up surface, the player now re-requests `playback-info` with `forceTranscode=1`, and additionally `excludeHevc=1` when the source's own video stream is HEVC-family (classified through the same codec table the direct-play guard uses, never a second spelling list). A started-but-stalled source gets a single 30-second watchdog — deliberately the estate's existing first-byte budget, not a new number — armed once on `play` and cancelled the moment frames advance, so a healthy start never escalates and repeated play events never stack. When the API is absent (a first load) neither param is sent and the request is byte-identical to before. Covered by pure tests on the param derivation and the stall predicate, and by component tests with a fetch double asserting the exact retry URLs on the HEVC and non-HEVC fatal paths, the once-per-media guard, the escalation after a real stall, and that advancing playback fires nothing. No server change. `dist/` changes by design (shipped component changed).

- **Hidden chrome is now focus-contained (W110 S512).** Auto-hiding the OSD only faded it — the metadata row, the center play/pause and the whole bottom control cluster were still tab-focusable, so a D-pad could park on a control the viewer could not see. Native `inert` would fix it but requires Chrome 102, above this app's build floor, so the portable mechanism is blur + `tabindex="-1"`: when the chrome hides, the focused control blurs (focus moves OUT, not merely covered) and every focusable inside the surviving clusters is pulled out of the tab order, with each element's own `tabindex` snapshotted and restored verbatim the moment the chrome shows again. The ±10s skip targets need no handling here — they have been DOM-removed while hidden since the center transport landed; this step simply extends that same hidden-≠-focusable law to the rest of the chrome. Covered by new targeted tests driving the real auto-hide timer and jsdom's real focus model: a focused control is blurred on hide, the hidden controls carry `tabindex="-1"`, and both attributes are gone once any reveal gesture brings the chrome back. `dist/` changes by design (shipped component changed).

- **The final seconds of playback are now reported on quit / teardown (W109 S506).** The cross-device resume writer checkpointed position on a 15s throttle and on each play/pause flip, but nothing flushed on unmount — so everything watched between the last checkpoint and closing the player (route-leave, or the mini-player's close) never reached the server, and the next device resumed up to fifteen seconds behind. `useResumeReporter` now retains the freshest in-band position on every reportable tick and exposes `reportFinal()`, a forced flush that posts that position regardless of the throttle. It prefers the live store position and falls back to the retained checkpoint, so it is correct whether it runs before or after the store is cleared; like `finish()` it never spins up a session just to report the tail, so a title under the 30s resume floor is left untouched. The full `Player` flushes on `onBeforeUnmount`, and the persistent `MiniPlayer` flushes both on its close (before `closePlayer()` nulls the item) and on component teardown. The client 30s min-playtime gate is unchanged — this only closes the client tail gap. Closing live-stream ids on unmount is n/a here: the resume session is idempotent per device id, not per stream, so there is no per-stream session to tear down and the final-position flush is the whole quit contract. Covered by new targeted tests pinning that the flush sends the last retained position after the store is nulled (not a zeroed read), sends the live sub-throttle tail when the store is intact, no-ops without a session or when logged out, swallows failures, fires from both the full player and the dock on unmount / quit, and — order-sensitively — that the dock's close reads a still-live store at the instant it flushes, so reordering the flush after `closePlayer()` reddens the test. `dist/` changes by design (shipped composable changed).

- **Center-cluster ±10s transport (W109 S505).** The play/pause button at the middle of the player stood alone: skipping ten seconds was reachable only from the keyboard J/L chord or a remote, never from the pointer or a D-pad focus stop (the bottom row's skip-back/forward icons navigate EPISODES, not the timeline). The center cluster is now a three-button transport — replay-10 · play/pause · forward-10 — each skip invoking the same `seekBy` action the shortcuts already drive, so the position is clamped to the media exactly as the scrubber and keyboard already are. The two skip targets render only while the chrome is up, so a hidden overlay leaves them out of the DOM entirely rather than focusable-but-invisible (AD-11: hidden ≠ focusable, so a D-pad can never strand on them), and each carries a numeric `10` badge over a rotate glyph. Two new English strings, `player.seekBackward` / `player.seekForward`, back the accessible labels. Covered by new targeted tests pinning that both buttons render when the chrome is shown, move the playhead by exactly ∓10s (and clamp at the boundaries), reuse the shared `seekBy` action, and disappear when the chrome auto-hides. `dist/` changes by design (shipped component changed).

- **"Who's watching?" — the self-service profile store, gate and manager (S82).** The ten AuthMiddleware profile routes S81 shipped finally have a client half: `useProfileStore` owns the list (`GET /api/v1/profiles`, active-first, hydrated rows), the localStorage active-id MIRROR (`phlix.active_profile` — a first-paint hint only; the server's `is_active` row is adopted on every load) and the switch handshake, which goes to the REAL `POST /api/v1/profiles/{id}/switch` and adopts everything that response IS — re-minted access/refresh pair through `useAuthStore.setTokens`, the `user` payload, the new active id — so no read ever rides a token from the previous profile (a local-only flip would have rendered the old profile's favorites under the new name; AC-3's "no local-only lie"). `PhlixApp` mounts the `WhoIsWatching` overlay (role=dialog, tile grid, its own loading/error/Retry states) whenever `gateOpen` holds: loaded + MORE THAN ONE profile + no choice yet — single-profile accounts land directly in the app, and a failed PASSIVE read opens no gate nobody can pass — but an explicit "Switch Profile" click ARMS the surface (`arming`), so its loading/error + Retry panes stay reachable rather than the click being dead — and re-activating the already-active row closes the gate without a round-trip. Cache honesty is one signal: `epoch` bumps only on a real id→different-id swap, and `useUserItemDataStore` (per-item favorite/watched flags), the Browse rails (favorites / Next Up / Recommended / resume — NOT the global Most-Watched leaderboard) and `WatchHistoryPage` all clear and re-read on it. UserMenu gains "Switch Profile" (re-arms the gate — and user-initiatively retries a failed boot read) and "Manage Profiles" (new `/app/profiles` route on `ProfilesPage`: inline rename via PUT, create via POST, delete via DELETE with the server's 409 last-profile refusal surfaced verbatim and the client guard disabling delete at one row). `AdminUsersApi` grows the five self-service methods beside the admin ones (the route gate now drives 31 distinct urls for that class); the vendored server manifest is untouched — this step adds NO new server routes. 40+ new tests across store/both screens/shell/menu, each AC pinned at its layer; mutation-proved: deleting the `>1` clause reddens exactly the named single-profile tests. Suite 290 → 293 files; CI-verbatim suite at the #378 merge: 5 872 passed / 10 skipped; `dist/` changes by design (new shipped components).

- **The update card now TRIGGERS a check — S273 ui half.** phlix-server shipped `POST /api/v1/admin/updates/check` (`1e14b539`); the honest S78-era read-only button ("Check update status", card prose literally said "there is no endpoint that forces one") became a lie at that server commit, so the label, the prose and the wiring move together: `AdminUpdatesApi.check()` posts the trigger (empty body, abort-signal forwarding, the 202's persisted-at-response status parsed through the SAME `parseCoreUpdateStatus` as the status read) and `TasksPage` renders from it; feedback lines now begin "Check dispatched." Four API tests + three rewritten page tests pin the trigger path (constant AND literal), the no-extra-GET shape, and the failure-reason passthrough; the route gate drives both methods and pins the distinct set `GET …/status` + `POST …/check` against the vendored 401-tuple manifest. `dist/` churns by design this time — the shipped card copy changed.

- **All NINE sibling `disabled` guards are now pinned by raw `dispatchEvent` tests, each mutation-proved (S320).** `MusicPager.test.ts`'s post-mortem showed Vue Test Utils' `trigger()` short-circuits on disabled controls, so trigger-driven "disabled" tests are green no-ops — the trap that let eight guards be deleted with the suite green. The follow-up it named said SEVEN sites; the live count at this tip is NINE `props.disabled`-style early-returns across six files — the two extra keydown-path guards (`Select.openList` beside `Select.onTriggerKeydown`; `Combobox.openList` beside `Combobox.onKeydown`) pin real behaviour too and are pinned equally: `ThumbRating.onUp`, `ThumbRating.onDown`, `Switch.toggle`, `Chip.onMain`, `Select.openList`, `Select.onTriggerKeydown`, `Combobox.openList`, `Combobox.onKeydown`, `Tabs.select`. The vacuous disabled tests in `ThumbRating.test.ts`, `Tabs.test.ts` and `Select.test.ts` were rewritten to raw dispatch with an ENABLED raw-dispatch control test per file proving the route is not inert; new `Chip.test.ts`, `Switch.test.ts` and `Combobox.test.ts` cover the components that had none (no test file existed for them at all). The keydown guards are pinned independently of the open-list guards by reaching the handler with the list ALREADY open on a component disabled afterwards — the only route that sees deletion of one guard without the other masking it — and also pin that a disabled control must not even call `preventDefault()`. `Switch`'s `<label>` carries the same handler with NO native `disabled` attribute, so there the JS guard is the only barrier — pinned. Every guard: delete → named test reddens → restore → md5-identical → re-green. Suite 286 → 289 files, 5 808 passed / 10 skipped (+18 tests, 0 regressions); `dist/` byte-identical (test-only + comment-only changes).

### Changed

- **`@phlix/contracts` re-pinned `#v0.5.2` → `#v0.5.3` (estate contracts v0.5.3 cascade) — this time NOT pin-only: the additive registry is CONSUMED, and the vendored route manifest moves with it.** The v0.5.3 annotated tag (object `eb90e6db`, peels to `430981e3`) mints 202 → 204 codes — `leaf_hub_id_already_bound` (hub `FederationController.php:378` bind-conflict 409, split off the `invalid_request` generic) and `syncplay.queue_limit_exceeded` (srv `SyncPlayManager.php:1230` playback-queue cap, split off the stretched `syncplay.group_limit_reached` site) — both RESERVED (deferred-mint pattern: not yet emitted, registered for the emit-switch rides). Every catalog in `src/i18n/errors.ts` is a total `Record<ErrorCode, string>`, so the expansion is a COMPILE error until every locale answers — all seven locales now carry all 204 codes (14 new sentences authored to the W4 content laws: short honest user-facing sentences from the registry's per-code emit-site semantics, no `{placeholder}`/no `|` anywhere, zero English leakage both directions against the empty allow-list, ja fully CJK, diacriticals floors 50/50/50/15/50 held with measured margins es 137 / fr 129 / de 96 / it 96 / pt_BR 191 — measured at runtime on the final tree, floors never relaxed; `ERROR_TITLES` untouched: both new codes are `Partial`-surface, no EmptyState rendering). THE MANIFEST MOVES: regen #35 (412 tuples, CONTENT re-derivation at phlix-server `758f91496c068551b310f1078093335f79c20e04` — the M-6 book-progress pair closing the cs#47 hold) is vendored as a byte-copy of the tag's `dist/server-route-manifest.json` (md5 `06ce7ec9…` → `91579683…`), with `routeGate.api.test.ts`'s `VENDORED_MANIFEST_MD5`/`SERVER_SHA`/length pins, the `routeGate.harness.test.ts` size + provenance pins (total 412, sources split 375 Application + 48 WebPortal, shared 11) and both stale `(402 routes)` header counts re-truthed to 412; the `routeGateServer.ts` vendoring claim is rewritten to the surviving gate (the contracts `exports` map still ships only `.` + `./package.json`). Guards advance honestly: `contractsPin.test.ts` (tag regex → `#v0.5.3`, `PINNED_CONTRACTS_PEEL` → `430981e3…`, version field `0.5.3` — alignment HELD, SKEW LINEAGE NOTE kept truthful), `errors.test.ts` registry-count pin 202 → 204 + law-doc margins, pin-naming cites re-truthed in `LoginForm.test.ts` and the README registry line (204 / 37 domains / `v0.5.3`). The main entry `dist/phlix-contracts.js` churns md5 `6cd0a00e…` → `43267ee2…` (the widened registry rides the bundle — additive, nothing at this boundary consumes the new constants' values yet). Lock diff minimal (4 lines: spec echo ×2 + `version` field + `resolved` peel); installed-tree dist md5s verified against the tag (registry `40c1da48…` 204 codes / manifest `91579683…`). `dist/` churns by design (widened error catalog rehashes the `errors` chunks + declarations) — regenerated in the follow-on commit, `dist:check` drift 0, rebuild idempotence proven. Suite 303 files, 6 192 passed / 10 skipped (6 202 total — delta 0 test count: the parity suite derives from `ERROR_CODES`, so the two new codes × 7 locales ride the existing pins without any new test body; zero regressions, zero pins weakened); npm 12.0.2 + `--allow-git=all` install.

- **`@phlix/contracts` re-pinned `#v0.5.1` → `#v0.5.2` (estate contracts v0.5.2 re-pin cascade) — and the version-FIELD SKEW ENDS: the lock entry moves `0.4.7` → `0.5.2` honestly.** The v0.5.2 annotated tag (object `9676874e`, peels to `7afb6a91`) is a PIN-CARRIER release for this repo: everything ui actually consumes measures byte-identical across the bump — `dist/error-codes.json` md5 `b919685d…` UNCHANGED (202 codes / 37 domains, census re-run on the fresh `npm ci` tree), the main entry `dist/phlix-contracts.js` byte-identical (md5 `6cd0a00e…`), and `dist/server-route-manifest.json` byte-identical at md5 `06ce7ec9…` — still exactly the vendored `src/api/test/server-route-manifest.json` copy, so the `routeGateServer.ts` vendoring claim survives the bump unchanged (vendoring persists for the same reason: the contracts `exports` map still ships only `.` + `./package.json`). The tag's `dist/errors.d.ts` churns by +858/−617 lines but is DOCBLOCK-ONLY: comment-stripped, v0.5.1's and v0.5.2's declarations are string-identical (machine-proven) — the contracts errors-coordinate re-sweep (#79–#81: ticket CI gates, `verify:cites` tripwire, `server.not_found` reuse-target registration) simply rides the declarations, consuming nothing new at this boundary. THE KEY EVENT: the estate release-identity precedent had frozen contracts' package.json `version` FIELD at `0.4.7` through BOTH the v0.5.0 and v0.5.1 tag trees (tag NAME = release identity; ui mirrored it at v0.99.5); v0.5.2 finally advances the field to `0.5.2`, so the lock entry records `"version": "0.5.2"` for the first time in the aligned era, and the #421-era SKEW NOTE at the guard is REWRITTEN as a SKEW LINEAGE NOTE — history kept (v0.4.7 → v0.5.0/v0.5.1 skew era → v0.5.2 alignment), with the equality-era rule named: the new lock `version`-field assertion (`PINNED_CONTRACTS_VERSION = '0.5.2'`) holds ONLY while field and tag agree and must be relaxed again if a future release re-skews — the tag-pin and peel anchors never depend on it. `contractsPin.test.ts` advances honestly with the pin (tag regex → `#v0.5.2`, `PINNED_CONTRACTS_PEEL` → `7afb6a91…`, titles, plus the new fourth assertion); the pin-naming cites re-truth `v0.5.1` → `v0.5.2` in `errors.test.ts` (registry-count pin stays 202 — the census is the proof), `LoginForm.test.ts`, `routeGateServer.ts` (and its committed `dist/api/test/routeGateServer.d.ts` — the ONLY dist delta in this PR, a comment string), and the README registry line. Lock diff minimal (3+/3−: spec echo + `version` field + `resolved` peel). Suite 302 files, 6 143 passed / 10 skipped (6 153 total; +1 = the new equality-era assertion, zero regressions, zero pins weakened); `dist:check` drift 0 after committing the rebuilt tree; build idempotence proven (863-file md5 census identical across consecutive rebuilds); npm 11.19.0 CI-faithful install, `npm ci --allow-git=all`.

- **`@phlix/contracts` re-pinned `#v0.5.0` → `#v0.5.1` (estate contracts v0.5.1 re-pin cascade — the Wave-1b registry expansion, consumed).** The v0.5.1 annotated tag (peels to `e3c14f07`) expands the error-code registry 147 → 202 codes across six NEW domains (`claim`, `access`, `identity`, `provider`, `oauth`, `ldap`) plus additions to existing ones (auth +5, hub +2, server +1, stream +1, profile +1, alexa +14; 31 → 37 `ERROR_DOMAINS`) — PURELY ADDITIVELY: the installed `dist/error-codes.json` diff vs v0.5.0 measures 55 added / 0 removed / 0 changed and the main-entry `ERROR_CODES` measures 202. Lock diff stays minimal (spec echo + `resolved` peel move); the version FIELD keeps `0.4.7` — the deliberate skew documented by the #421 SKEW NOTE still applies (the v0.5.1 tag tree's own package.json reads `0.4.7`; the tag NAME is the release identity). Guards advance honestly with the pin: `contractsPin.test.ts` tag regex + `PINNED_CONTRACTS_PEEL` → `e3c14f07…` + titles; `errors.test.ts`'s registry-count pin 147 → 202; the `routeGateServer.ts` vendoring cite is re-truthed and its claim HOLDS (v0.5.1's `server-route-manifest.json` measures byte-identical — md5 `06ce7ec9…` — to v0.5.0's and the vendored copy), so the vendoring persists for the same surviving reason (the contracts `exports` map still blocks the JSON subpath import). THE REAL DELTA IS i18n: every catalog in `src/i18n/errors.ts` is a total `Record<ErrorCode, string>`, so the expansion is a COMPILE error until every locale answers — now all seven locales carry all 202 codes (385 new sentences, authored to the W4 content laws: short honest user-facing sentences from the registry's per-code emit-site semantics, no `{placeholder}`/no `|` anywhere, zero English leakage both directions against the empty allow-list, ja fully CJK, diacriticals floors held not relaxed with widened margins es 135 / fr 128 / de 94 / it 95 / pt_BR 189 — measured, floors 50/50/50/15/50). README's registry citation line re-truthed (202 codes / 37 domains / `v0.5.1`). Suite 302 files, 6 138 passed / 10 skipped (6 148 total — delta 0: the parity suite derives from `ERROR_CODES`, so it covers 202 codes × 7 locales without any new test body); `dist/` churns by design (widened error catalog + guard comments in declarations) — rebuilt committed, `dist:check` drift 0; build idempotence proven.

- **`@phlix/contracts` re-pinned `#v0.4.7` → `#v0.5.0` (estate contracts v0.5.0 re-pin cascade).** The v0.5.0 annotated tag (peels to `8ef65d3`) lands the ERROR_CODE registry — `src/errors.ts` (147 codes / 31 domains) and the `dist/error-codes.json` emit — PURELY ADDITIVELY over v0.4.7: every pre-existing export is byte-unchanged, and this repo consumed zero of the new surface, so the bump is pin-only with zero source adaptation (typecheck/lint/build/test all green on the new types with no edits outside the guard). `contractsPin.test.ts` advances honestly with the pin: the tag regex, the `PINNED_CONTRACTS_PEEL` integrity anchor (`625a5625…` → `8ef65d30…`) and the test titles. VERSION-FIELD SKEW (deliberate, documented at the guard): the v0.5.0 tag tree's package.json `version` FIELD still reads `0.4.7` — the tag NAME is the release identity, mirroring ui's own v0.99.5 precedent — so the lock entry keeps `"version": "0.4.7"` and the guard anchors only tag name + resolved peel, never the version field. `routeGateServer.ts`'s vendoring cite is re-truthed for the new tag: the claim it made ("v0.4.7 PREDATES the provenance regen") does not survive the bump — v0.5.0's `dist/server-route-manifest.json` measures byte-identical to the vendored copy (md5 `06ce7ec9…`) — but the vendoring itself stays sanctioned because the contracts `exports` map (only `.` + `./package.json` subpaths) still blocks the JSON subpath import the drop-the-vendored-copy plan needs; the rewrite names that as the real remaining gate. `dist/` churns in exactly the cite's own `routeGateServer.d.ts` (comment embedded in declarations); contracts' new types compile to zero runtime delta. Suite 300 files, 6 072 passed / 10 skipped (6 082 total, unchanged); `dist:check` drift 0; build idempotence proven (rebuild → clean worktree).

- **Admin JS is now genuinely droppable for consumers that never mount it (W113 S528).** `createPhlixApp.ts` statically imported `adminPageLabel` from the admin barrel for one route-title lookup, so the whole page-descriptor registry stayed live in the graph of every consumer — the lazy `() => import('../pages/admin/X.vue')` closures remained reachable and bundlers emitted every admin page chunk no matter what (the S517 tizen receipt measured exactly this leak: the TV-admin ternary could drop the layout chunk while 19 page chunks survived "because the shell statically imports the admin registry for label lookup"). The fix is a new side-effect-free seam, `src/app/admin-registry.ts` (`setAdminLabelResolver` / `adminLabelFor`): the shell imports ONLY that, and `buildAdminRoutes` self-registers the label resolver as its first line — a host that mounts admin routes gets identical `Admin · <label>` titles with ZERO consumer API change, while a host that mounts none can drop the barrel entirely. `admin.ts`'s module top level is now pure literals as well (the eager `Object.fromEntries` label map moved into a lazy memo inside `adminPageLabel`), because a module-scope function call is what made even a conservative bundler retain the module. Measured on the REAL tizen app built with its own vite 7.3.6/classic-rollup toolchain with `VITE_PHLIX_TV_ADMIN` unset: **19 admin page chunks / 651,017 B → 0 / 0 B; total app JS 68 chunks / 2,572,509 B → 35 chunks / 1,828,937 B — −743,572 B (−28.9% of built app JS)**; with the flag ON the same build still emits all 19 page chunks + layout, so admin-bearing consumers' byte-shape is unchanged. Honest limits: (a) the CSS half does NOT ship — `cssCodeSplit:false` is a UI-3.3 requirement (lib-mode async-chunk CSS emits as `/* empty css */` and is never runtime-injected, so split admin CSS would be inert), and carving an `admin.css` out would break the single-stylesheet contract for consumers pinned at `#v0.99.4`; measured by build subtraction, admin CSS is 98,192 B of the 434,329 B `style.css` (22.6%), recorded as a known limitation for a consumer-bump era. (b) The repo's own vite 8.2.0/rolldown synthetic harness shows the same drop (−399,155 B) but keeps 7 fully unreferenced page chunks — rolldown conservatism, disclosed. No public API moved: `adminPageLabel` remains exported from `./admin`; the registry seam is internal, and `index.ts` exports are unchanged. Covered by new `adminLazy.test.ts` (unregistered seam → null title, registration through the REAL `buildAdminRoutes()` path, hub-builder delegation, source lock forbidding a static `./admin` import in the shell) plus the existing page-title admin cases now registering via the real mount path; suite 296 → 297 files, 5,967 → 5,973 passed / 10 skipped, 0 regressions. `dist/` changes by design (the shipped shell changed) — including a byte-size-identical `style.css` reorder (434,329 B both sides, one rule's position moved) and patch-level `.d.ts` regeneration drift from the fresh npm-ci toolchain rebuilding an older-toolchain-committed dist; all committed as-built, `dist:check` drift 0.

- **The two named SearchPage/FilterBar debounced-search pairs now ride the shared `debounce` primitive (W112 S524 — the migration S519's changelog bullet explicitly queued).** `SearchPage.vue` (fixed 300 ms window, shared by `@input` and `@submit`) and `FilterBar.vue` (window read from the public `searchDebounce` prop — default 250 ms — at every keystroke, with `onBeforeUnmount` cancelling the pending fire) each carried their own `let timer` + `clearTimeout`/`setTimeout` pair; both pairs are gone, replaced by `src/utils/debounce.ts`'s one-timer supersede trailing wrapper with the call-site's own ms passed explicitly. Zero behavior drift was the law: each site's current timing semantics were captured as pins FIRST at the pre-migration tip (exact 299/300 and 249/250 boundaries, burst-collapse to the latest query, cross-trigger re-arm of the same timer, FilterBar's unmount cancel and the re-read-on-every-input prop delay, and the honest status-quo facts — SearchPage has no unmount cancel at all, its pending fire surviving teardown is pinned as-is rather than "fixed", and FilterBar's clear button never cancelled the in-flight timer so a `change` re-emit on the cleared value is pinned too), then the migration commit re-ran the identical pins green. FilterBar's per-input prop read is preserved by re-arming the wrapper inside `onSearchInput` (cancel previous → build with current `props.searchDebounce` → call), because a primitive configured once at setup would have frozen the delay — drift. The primitive needed no capability additions; `src/utils/debounce.ts` is untouched. Scope honesty: `debounce.ts`'s own docblock names further timer sites (the media/preferences stores, the URL-sync composable) — this step migrated exactly the two pairs the S519 follow-up named, and source-scan tests now lock `setTimeout(`/`clearTimeout(` out of both migrated components. Covered by the new pin suite + 4 source locks (9 + 4 tests); suite 295 → 296 files, 5 954 → 5 967 passed / 10 skipped (+13, 0 regressions, 0 pins weakened). `dist/` changes by design (both shipped components changed).

- **Route-manifest CONTENT regen + currency re-pin — cs#47 currency cascade (2026-09-16), NOT pure.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #34 against the current phlix-server master tip — the quick-connect pairing / client-heartbeat server additions). This span is a genuine route change, not a provenance-only re-pin: the union rises from 404 to 410 tuples (the Application guard count rises 367 → 373 with the six new quick-connect/telemetry tuples; WebPortal 48 and shared 11 hold), so route-content bytes move alongside the two provenance lines. Currency pins advance in the same commit — the full-file md5, full serverSha and contracts-tip cite in `routeGate.api.test.ts`, and, as at the last content regen, the tuple-count pin, the provenance-total pin, the union source split and the vendoring cite in `routeGate.harness.test.ts`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.7` pin tracks tags and this wave is untagged. No new token home in this repo — the cs#47 token stays in its single contracts code home and this repo's existing cs#46 code-line constant holds. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0).

- **Subtitle lift is now measured, not a fixed 88px (W109 S504).** While the player chrome is up, the custom caption overlay raised itself by a hard-coded `88px` above its resting line — the wrong number for every control cluster taller than a bare scrubber + button row, so the MarkerTimeline and quality rows could sit under the captions. The Player now hands the control cluster (scrubber + marker timeline + button row) to `CaptionOverlay` as `controlsRoot`; the overlay measures that element's real height with a `ResizeObserver` and binds it to a `--phlix-sub-offset` custom property, and the lifted state translates up by exactly that amount (a `0px` default keeps captions seated until a height is measured). The offset collapses to `0` the moment the chrome hides, so the captions reset; the observer is disconnected on unmount. `ResizeObserver` only — no `MutationObserver` — and it is guarded so jsdom/SSR (where it is undefined) degrades to a seated overlay rather than throwing, which is the custom render path's behaviour regardless (native `::cue` never mounts this component). Covered by new targeted tests pinning measure→offset, the re-measure on a resize, the reset when hidden, the no-`ResizeObserver` fallback and the unmount disconnect. `dist/` changes by design (shipped component changed).

- **Route-manifest provenance re-pin — cs#46 currency cascade (2026-09-15), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #33 against the current phlix-server master tip — route purity re-proven in-lane before vendoring: the vendored-vs-canonical diff is EXACTLY the two provenance lines, `serverSha` + `generatedAt`, every route-array byte unchanged, both sides measuring 404 tuples); the currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cite advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.7` pin tracks tags and this wave is untagged. The wave token gains a code home in this repo: `routeGate.api.test.ts` exports it as a code-line constant adjacent to the pins (comment-strip-proof; adds no test case). Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0).

- **`routeGateServer.ts` stale contracts-pin cite + code-resident survival pin (S497, doc-only).** The vendoring rationale still cited `@phlix/contracts#v0.4.5` while the install pin moved to the `#v0.4.7` tag (the `contractsPin.test.ts` truth since the W85 retag); the sentence's claim survives the bump unchanged — `v0.4.7` still predates the untagged provenance regens, exactly why the copy stays vendored — so only the tag literal advances, in `src/api/test/routeGateServer.ts` and its committed `dist/api/test/routeGateServer.d.ts`. The wave's survival token lands on a CODE line (`export const S497_DOC_PIN_TOKEN = 'S497DOCPINX9P7';`) because the merge-gate comment-strip defense removes prose tokens from `--token-in` sources before the survival check. Test-only helper: nothing shipped changes; `dist/` churns in exactly this helper's own `.d.ts` (cite line + the new declaration), rebuilt and `dist:check`-proven at drift 0.

- **`contractsPin.test.ts` prose + identifier honesty pass — S491, XS hygiene.** The W85 retag hardening re-pinned this guard's VALUES to the `#v0.4.7` contracts tag truthfully, but left two prose-layer artifacts: the JSDoc still cited the PREVIOUS tag's peel (a stale shortened hash) as the pinned tag's resolution — provably false against the lockfile's single `0.4.7` resolution — and the constant holding the correct peel was still named after the old tag, a misnomer that would mislead the next reader (the retag engine keys on VALUES, not identifiers, so renaming is safe). The docblock now names the constant instead of quoting a hash — provenance-neutral, so it cannot go stale on a future re-pin; the constant is the single source of the peel literal. The constant is renamed to `PINNED_CONTRACTS_PEEL` at both sites (declaration and the template-literal reference); the peel VALUE stays byte-identical and every assertion stays behavior-equivalent — the tag-pin regex, the exactly-once resolution check and the fail-fast throw are untouched. Test-only change; `dist/` byte-identical after a full rebuild (drift 0); suite counts unchanged (this file 3/3, full-suite before/after tallies in the lane journal).

- **Route-manifest provenance re-pin — cs#45 currency cascade (2026-09-13), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #32 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is a bundle-only web-ui re-pin, an empty diff under `include/` and `src/` and on the two route-bearing guard-constant files, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 404 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cite advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.7` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#44 currency cascade (2026-09-13), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #31 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is a bundle-only web-ui re-pin, an empty diff under `include/` and `src/` and on the two route-bearing guard-constant files, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 404 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cite advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Music lookup migrates to the S240 query-param rails + route-manifest CONTENT regen — cs#43 currency cascade (2026-09-12).** S240 promoted the by-name music lookups to query-param GET rails (`GET /api/v1/music/artist?name=` and `GET /api/v1/music/album?name=[&artist=]`, additive — the legacy `/music/artists/{mbid}` and `/music/albums/{mbid}` paths are still served). `ApiClient#getArtist` and `#getAlbum` in `src/api/client.ts` now build the query rail (the album artist disambiguator rides `&artist=`), with their JSDoc route cites moved to match; the four page/API fixtures that pinned the old path form (`MusicArtistPage.test.ts`, `MusicAlbumPage.test.ts`, `MusicLibraryPage.test.ts`, `client.test.ts`) are re-pinned to the new form, and the route-gate EXPECTED set moves its two music detail tuples to the query rails (list tuples unchanged). This is the AC: the route gate and the URL-pinning fixtures RED if the client migration is reverted (proven by a temporary revert — 36 named tests redden across the four files, then re-green on restore). Because S240 ADDED routes, the vendored `src/api/test/server-route-manifest.json` is a CONTENT regen (not a pure re-pin): re-vendored byte-identical from `@phlix/contracts` master (untagged regen #30 against the current phlix-server master tip); the union rises from 402 to 404 tuples (the Application router's guard-constant count rises by the two new rails), so the full-file md5 and the serverSha currency pins in `routeGate.api.test.ts` and the size/provenance pins in `routeGate.harness.test.ts` all advance in the same commit, and the contracts-tip cites move. `dist/` churns by design — the shipped `client.ts` changed. Suite unchanged at 294 files (186 targeted music/gate tests re-green; full run passes). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **CI: the `test` job is now a 2-shard vitest matrix; typecheck+lint split to `static`; coverage merged from blobs (S459).** The single ~5.3-min `test` leg was the workflow's critical path, and 48-core box profiling showed the suite parallelises cleanly (19.2 s wall, `--no-isolate` FAILS 287/293 files — isolation stays ON). The split honours the S176/S231 anti-neutering gates literally: `dist-build-gate.test.ts` and `theater-geometry-gate.test.ts` parse `ui-ci.yml` as TEXT and pin the chromium install, `npm run build` → `npm run dist:check` and `npm run test:run` INSIDE the `test:` block, so every pinned step stays there on every shard leg (chromium installs on both legs — `--shard`'s file distribution is a Vitest implementation detail, and the gate's no-`if:` rule is what makes re-shuffling safe). The unpinned `typecheck`/`lint` moved to a parallel `static` job, and the Codacy lcov upload moved out of `test:` into the `coverage` job (each shard leg keeps `--coverage` on purpose — the guards require the pinned step verbatim, and the blob embeds the v8 payload, so the per-leg text report is harmless overwritten I/O). Each leg runs `npm run test:run -- --coverage --shard=N/2` with `--reporter=blob`; a new `coverage` job (`needs: test`) downloads both blobs, regenerates one report via `npx vitest --merge-reports`, and uploads the SAME lcov to Codacy — box-verified: merged `All files` percentages are byte-equivalent to a single unsharded run, shards measured 38–42 s at 4-worker emulation vs 65–77 s unsharded. Two pins added against a hazard the prototype review surfaced: the vitest step MUST stay an unnamed single-line `- run:` step (a named/`>-`-folded form makes the S231 gate's `indexOf('- run: npm run test:run')` anchor return −1 and its continue-on-error check silently vacuous), pinned by new `src/test/ci-shard-gate.test.ts` (7 tests, single code home for the lane token — including a pin that the shard blob output dir `blob/` stays gitignored, a review-surfaced local-`dist:check` footgun). Suite 293 → 294 files, 5 872 → 5 879 passed / 10 skipped; `dist/` byte-identical (workflow + test-only change, drift 0). **Ops note:** branch-protection required-check `test` no longer exists as a name — re-point to `test (shard 1/2)`, `test (shard 2/2)` and `static` after merge.

- **Route-manifest provenance re-pin — cs#42 currency cascade (2026-09-12), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #29 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is four commits of SyncPlay bridge/worker/room and WebSocket plumbing work, a catalog-pin bump and an AGENTS.md theming paragraph, with an empty diff on the two route-bearing guard-constant files, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#41 currency cascade (2026-09-12), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #28 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is one merge confined to the parallel-suite junit-merge tooling, two new guard tests and changelog/release-journal prose, with an empty diff under the route-surface directories, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#40 currency cascade (2026-09-12), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #27 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is three merges confined to parallel-harness suite-runner plumbing, an ignore-rule tidy and changelog/release-journal prose, with an empty diff under the route-surface directories, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#39 currency cascade (2026-09-11), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #26 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is one packaging-and-installation merge confined to the install script, release-process and changelog journals, and one third-party clone pin-guard test, with an empty diff under the route-surface directories, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#38 currency cascade (2026-09-11), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #25 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is two commits confined to CI workflow definitions, docker example files, helm chart value files, three support test files and changelog prose, with an empty diff under the route-surface directories, and the route-array bytes of the vendored file measure literally unchanged old-vs-new — only the two provenance lines move); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` byte-identical after a full rebuild (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#37 currency cascade (2026-09-11), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #24 against the current phlix-server master tip — route purity re-proven before regenerating: the server span since the previous pin is two commits confined to CI workflow definitions, one CI prerequisite script and three test files, with an empty diff under the route-surface directories, and the provenance-stripped fence digest measures equal old-vs-new); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched (drift 0). No survival-token home in this repo — the wave token stays in its two verified code homes.

- **Route-manifest provenance re-pin — cs#36 currency cascade (2026-09-11), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #23 against the current phlix-server master tip — route purity re-proven before regenerating: the only server-side delta since the previous pin is a single test-only change (a transcoding test race fix plus changelog prose) that touches no route-registration file, and both generator-input guard blobs hash identically at both ends); 402 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched (drift 0).

- **Route-manifest regen with a route add — cs#35 currency cascade (2026-09-11), NOT pure.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #22 against the current phlix-server master tip). This span is a genuine route change, not a provenance-only re-pin: server change S73 registers a new WebPortal read for a person's photo, so the manifest total moves 401 → 402 tuples (Application 365 and shared 11 hold; only the WebPortal count and total shift) and the provenance-stripped route-content digest and sorted-tuple fence digest move as intended. Currency pins advance in the same commit — the full-file md5 and full serverSha in `routeGate.api.test.ts`, the tuple-count and provenance-total pins plus the union source split (WebPortal 47 → 48) in `routeGate.harness.test.ts`, and the surface-size cites in `routeGateServer.ts` (whose shipped declaration re-emits the doc comment, so `dist/api/test/routeGateServer.d.ts` moves with it) — together with the contracts-tip cites in both gate files. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged.

- **Route-manifest provenance re-pin — cs#34 currency cascade (2026-09-10), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #21 against the current phlix-server master tip — route purity re-proven before regenerating: the routing surface from the previous pin to the new target is byte-for-byte unchanged, the only server-side deltas since the previous pin sitting in the S256 static-analysis work under scripts/config/tests and the S72 person-keyed shared artwork cache under Media/Metadata and Media/Library plus CI workflow definitions, all touching no route-registration file, and both generator-input guard blobs hash identically at both ends); 401 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched.

- **Route-manifest provenance re-pin — cs#33 currency cascade (2026-09-10), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #20 against the current phlix-server master tip — route purity re-proven before regenerating: the routing surface from the previous pin to the new target is byte-for-byte unchanged, the only server-side deltas since the previous pin sitting in CI workflow definitions, changelog prose and test-support scripts with no route-registration files, and both generator-input guard blobs hash identically at both ends); 401 tuples unchanged, the provenance-stripped route-content md5 and the sorted-tuple fence digest measure equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched.

- **Route-manifest provenance re-pin — cs#32 currency cascade (2026-09-10), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #19 against the current phlix-server master tip — route purity re-proven before regenerating: the routing surface from the previous pin to the new target is byte-for-byte unchanged, the only server-side deltas since the previous pin sitting in media storage + the rebuilt asset bundle with no route-registration files, and both generator-input guard blobs hash identically at both ends); 401 tuples unchanged, the provenance-stripped route-content md5 measures equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched.
- **Route-manifest provenance re-pin — cs#31 currency cascade (2026-09-10), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master (untagged regen #18 against current phlix-server master tip — span from the previous pin re-proven route-zero before regenerating: the server `include` + `src` + `public` diff is empty and both generator-input guard blobs hash identically at both ends); 401 tuples unchanged, the provenance-stripped route-content md5 measures equal old-vs-new, only provenance bytes move. Currency pins in `routeGate.api.test.ts` (full-file md5 + full serverSha) and the contracts-tip cites in both gate files advance in the same commit; counts unchanged. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags and this wave is untagged. Test-only + vendored-JSON change; `dist/` untouched.

- **Route-manifest provenance re-pin — cs#30 era-2 (2026-09-09), PURE.** Server moved mid-wave (`32183f5b` → `5986b61d`, S210 #749 — docker boot-gate bounds only,
  route-zero re-proven: Router/Application/guard blobs and Routes/+FastPath/ trees byte-identical).
  Vendored `server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master
  `57a8528a` (era-2 regen; full-file md5 `cb53d53f` → `045c0984`, blob identity `dd0cbaca` verified
  against the contracts dist artifact; stripped route-content md5 `508a…` holds — 401 tuples).
  Gate pins advance in the same commit; counts unchanged..

- **Route-manifest provenance re-pin — cs#30 currency cascade (2026-09-09), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master `767146a8` (untagged regen against server master `32183f5b` — span `e15d9543`→`32183f5b` re-proven route-zero: S266 #747 + S171 #748, guard-test/`Router.php`/`Routes/`+`FastPath/` blobs/trees identical, `WebPortalRouter.php` comment-only (strip-whitespace md5 equal), deleted `public/index.php` carried zero route-wiring hits); 401 tuples unchanged, stripped route-content md5 `508a6415` old = new — only provenance moves. Currency pins in `routeGate.api.test.ts`: full-file md5 `27834ef4` → `cb53d53f`, serverSha `e15d9543` → `32183f5b`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `767146a8`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags, this wave is untagged. `dist/` byte-identical (build + `dist:check`, 0 drift entries).

- **Route-manifest provenance re-pin — cs#29 currency cascade (2026-09-09), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master `8697c099` (untagged regen against server master `e15d9543` — span `a5cde27e`→`e15d9543` re-proven route-zero: S211 #745 + S114 #746, route-authority blobs/trees identical, zero route-wiring hunks in `Application.php`); 401 tuples unchanged, stripped route-content md5 `508a6415` old = new — only provenance moves. Currency pins in `routeGate.api.test.ts`: full-file md5 `0331a2d8` → `27834ef4`, serverSha `a5cde27e` → `e15d9543`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `8697c099`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags, this wave is untagged. `dist/` byte-identical (build + `dist:check`, 0 drift entries).

- **Route-manifest provenance re-pin — cs#28 currency cascade (2026-09-09), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-identical from `@phlix/contracts` master `a1ca39d8` (untagged regen against server master `a5cde27e`); 401 tuples unchanged, route bytes unmoved — only provenance moves. Currency pins in `routeGate.api.test.ts`: full-file md5 `5c06306c` → `0331a2d8`, serverSha `afe54c7c` → `a5cde27e`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `a1ca39d8`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` pin tracks tags, this wave is untagged. `dist/` byte-identical (build + `dist:check`, 0 drift entries).

- **Route-manifest provenance re-pin — cs#27 currency cascade (2026-09-09), PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored verbatim from `@phlix/contracts` master `28000fa4` (regen against server master `afe54c7c` — seven route-zero server merges since `1e14b539`); all 401 tuples byte-identical (stripped route-set md5 `508a6415` old = new) — only provenance moves. Currency pins in `src/api/test/routeGate.api.test.ts`: full-file md5 `e3647899` → `5c06306c`, serverSha `1e14b539` → `afe54c7c`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `28000fa4`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` install pin tracks tags, this wave is untagged. `dist/` byte-identical (build + `dist:check` on the clean tree, 0 drift entries).

- **Route-manifest re-vendor — cs#26 currency cascade (2026-09-08), NON-PURE.** Vendored `src/api/test/server-route-manifest.json` re-vendored byte-exact from `@phlix/contracts` master `97c87f27` (regen against server master `1e14b539` — the S273 route add): 400 → **401** tuples, `POST /api/v1/admin/updates/check` joins the set. Currency pins in `src/api/test/routeGate.api.test.ts`: md5 `4f4dc687` → `e3647899`, serverSha `2746677e` → `1e14b539`, length 401; harness count/total pins and the `routeGateServer.ts` surface prose move 400 → 401; docblock contracts cites move to `97c87f27`. `contractsPin.test.ts` UNTOUCHED — the `#v0.4.6` install pin tracks tags, this wave is untagged. The `dist/` churn this commit carries is the S273 card copy, recorded in the Added entry above.

- **Route-manifest provenance re-pin — cs#25 currency cascade (2026-09-08).** Vendored `src/api/test/server-route-manifest.json` re-vendored verbatim from `@phlix/contracts` master `e837e31c` (regen against server master `2746677e`); all 400 tuples byte-identical — only provenance moves. Currency pins in `src/api/test/routeGate.api.test.ts`: md5 `b6acafdf` → `4f4dc687`, serverSha `df6aa8e5` → `2746677e`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `e837e31c`. `dist/` untouched. Untagged wave: no version or install-pin moves.

- **`@phlix/contracts` install-pin re-pin — `v0.4.5` → `v0.4.6` (S447).** `package.json` moved its `github:detain/phlix-contracts` dependency from the stale `#v0.4.5` tag to `#v0.4.6`, and `package-lock.json` re-resolved its single `@phlix/contracts` entry to the commit that tag peels to — the retirement of S442's accepted ui debt, re-numbered correctly. The premise of a stale *nested* copy was refuted on disk: the lock held exactly one resolution and that direct pin *was* the stale copy. A new pin guard test (`src/api/test/contractsPin.test.ts`) now asserts the tree resolves `@phlix/contracts` exactly once and to the `v0.4.6` tag peel, failing any re-introduction of the stale pin or a sha-pinned dependency string. The vendored server route-manifest and its currency md5 are deliberately untouched — those bytes track the cs-cascade, not this npm pin. `dist/` byte-identical (no runtime surface change; the `v0.4.5`→`v0.4.6` delta is declaration/provenance).

- **Route-manifest provenance re-pin — cs#24 currency cascade (2026-09-07).** Vendored `src/api/test/server-route-manifest.json` re-vendored verbatim from `@phlix/contracts` master `59fd9b02` (regen against server master `df6aa8e5`); all 400 tuples byte-identical — only provenance moves. Currency pins in `src/api/test/routeGate.api.test.ts`: md5 `e8b23b9b` → `b6acafdf`, serverSha `bab33ff2` → `df6aa8e5`; docblock contracts cites in `routeGate.api.test.ts`/`routeGate.harness.test.ts` move to `59fd9b02`. `dist/` untouched. Untagged wave: no version or install-pin moves.

- **Route-manifest provenance re-pin — cs#23 currency cascade (2026-09-06).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `bcd27df` (regen against server master `bab33ff2`; previous provenance `876d0ea`/`e4853f0f`). All 400 tuples byte-identical — only provenance moves — currency pins in `src/api/test/routeGate.api.test.ts` follow: md5 `791235d4` → `e8b23b9b`, serverSha `e4853f0f` → `bab33ff2`; docblock contracts cites in `routeGate.api.test.ts` and `routeGate.harness.test.ts` move to `bcd27df`. `dist/` untouched. Untagged wave: no version or install-pin moves.

- **The `vite.config.ts` timeout-budget rationale now names its own cost (S319).** The comment said only WHY the 30 s budget exists (jsdom instance-load contention); it now also says WHAT it hides — a genuine 5–30 s per-test slowdown (a leaked subscription re-rendering abandoned instances, a poller spinning) still finishes green, so speed regressions in that band surface only through timing triage, never as a suite failure. Prose only; the guard test deliberately remains a presence-check — a check derived from its subject self-adjusts.

- **Route-manifest provenance re-pin — cs#22 currency cascade (2026-09-06).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `876d0ea` (regen against server master `e4853f0f`; previous provenance `341fc6e2`/`e729d48a`). All 400 tuples byte-identical — only provenance moves — currency pins in `src/api/test/routeGate.api.test.ts` follow: md5 `7accd31d` → `791235d4`, serverSha `e729d48a` → `e4853f0f`; docblock contracts cites move to `876d0ea`. `dist/` untouched. Untagged wave: no version or install-pin moves.

- **Relay inbound ms→s conversion at the protocol boundary (finish-S293, S441).** Outbound positions have carried MILLISECONDS since S293 (SPEC.md:91) but inbound frames were consumed raw, so a host's 300 000 ms re-anchor landed as 300 000 seconds and dragged `video.currentTime` by 1000×. One decode — `wireMsToSeconds()` in `src/api/syncplay.ts` — now normalizes every inbound position to the UI-internal seconds at the three boundary legs: `onPlaybackCommand`, `onPlaybackSync`, and the REST join's `groupToSession()`. Store and Player stay seconds-consumers (zero math below the adapter); the wire fixtures in `syncplay.ws/.mappers/.routes/.anchor/.actions/.join` now feed ms frames and assert seconds, 1000×-sensitive both directions (mutation-proved). Send boundaries untouched.
- **Route-manifest provenance re-pin — cs#21 currency cascade (2026-09-06).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `341fc6e2` (regen against server master `e729d48a`; previous provenance `f2e284b3`/`f35a5742` — the cs#20 web-ui re-tag leg: zero route hunks). All 400 tuples are byte-identical — only provenance moves — and both currency pins in `src/api/test/routeGate.api.test.ts` follow: vendored md5 `05db9e75` → `7accd31d` and serverSha `f35a5742` → `e729d48a`; the docblock contracts cites in `routeGate.api.test.ts` and `routeGate.harness.test.ts` move to contracts `341fc6e2`. No route change, no source change: the gate's covered-URL pins are untouched and the built `dist/` stays byte-identical. Untagged wave: no version or install-pin moves.

- **Route-manifest provenance re-pin — cs#20 currency leg of the combined re-tag wave (2026-09-05).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `f2e284b3` (regen against server master `f35a5742` — the web-ui `@phlix/ui` v0.99.1 re-pin commit: zero PHP, zero route hunks; previous provenance `2250def2`/`3a253991`). All 400 tuples are byte-identical — only provenance moves — and both currency pins in `src/api/test/routeGate.api.test.ts` follow: vendored md5 `5bc7dd6d` → `05db9e75` and serverSha `3a253991` → `f35a5742`. No route change, no source change: the gate's covered-URL pins are untouched and the built `dist/` stays byte-identical. No new version tag ships with this wave — v0.99.1 is released and this currency lands untagged on master.

- **Four follow-ups to the S82 profile surface (S462–S465).** S462: the UserMenu "Switch Profile"/"Manage Profiles" arms now render only when the profiles feature is enabled — the flag (`features.profiles ?? app !== 'hub'`) moved from an inline `PhlixApp` expression into one shared helper (`src/app/profilesFeature.ts`) consumed by both; enabled behavior is pinned unchanged (default config keeps the arms) and new tests hide both arms under `features.profiles:false` and `app:'hub'` with the rest of the menu intact. S463: `useProfileStore.removeProfile` deleting the ACTIVE row previously nulled the scope (the epoch watcher bumps id→null) then adopted the survivor via null→id — a transition the watcher deliberately skips — so epoch-scoped listeners' last re-read happened on an anonymous scope, never for the healed one; adoption now bumps the epoch explicitly (mutation: removing the bump reddens the named test with "expected 1 to be 2"). S464: the active-profile localStorage key was ONE global `phlix.active_profile` — shared browsers leaked one account's first-paint hint to every other — and is now namespaced `phlix.active_profile.<account-id>` via exported `activeProfileStorageKey()`, writes skipped while the account is unknown, an account-arrival watch seeding a null mirror only (never clobbering a live scope, never bumping epoch). COMPAT = documented RESET: the legacy global key is removed on store boot and never fallback-read — the value is a non-authoritative paint hint (`load()` adopts server `is_active` truth within a request), so a fallback-read would re-import the exact cross-account leak; estate census: only `useProfileStore.ts`, its test and the `src/index.ts` re-export ever touched the key, zero hits in phlix-server/phlix-hub — no cross-repo follow-up. S465: the S82 test stubs emitted the 409 last-profile refusal with the machine code in `message` only, while the REAL server (`ProfilesController::delete`) answers 409 `{error:'profile.last_profile', message:'Cannot delete the last profile'}` and the client's `extractError` PREFERS `error`; stubs in `useProfileStore.test.ts` and `ProfilesPage.test.ts` now build both keys from new exported contract constants in `src/api/admin/users.ts` (`PROFILE_LAST_ERROR_CODE` / `PROFILE_LAST_ERROR_TEXT` / `LastProfileConflictBody`), and the ProfilesPage test additionally asserts the human text is NOT displayed (proves key precedence). The plan called this a "conflicting profile-switch/409" — the switch endpoint has NO 409 path server-side (400/401/404 only): code won, the estate's one profile-409 is the delete refusal. BrowsePage's favorites-rail assertion tightened from ≥2 to exactly 2 `favCalls` (mount read + epoch-swap re-read). Suite 5 879 → 5 889 passed / 10 skipped (+10 tests); `dist/` rebuilt and committed, `dist:check` green.
### Fixed

- **A released S76 changelog bullet lost under W110 editing is restored, and the chrome-focus watcher now names its parameter truthfully (W110 review repair).** A W110 step first inserted its entry over the S76 lead bullet under the released 0.98.37 section, and the follow-up that relocated that entry removed its own line but never gave the bullet back — so S76's ⚠ caveat, its “an error is not no-update” and its parser-defaults paragraphs sat orphaned under a bare `### Added`. The bullet is restored byte-exact from the pre-W110 file and the three paragraphs read as its continuations again. Same sweep: the `showChrome` watcher in `Player.vue` received the *showing* value in a parameter named `hidden` — the name contradicted the truth table its own branches honour, so it is renamed `visible`, behaviour untouched. Two double-blank seams left by the W110 insertions (`Player.vue` after the stall-watchdog canceller, `transcode.ts` after the profile-cap mapper) are collapsed. `dist/` changes by design (the shipped component changed — its scoped-style id moves with it).

## 0.99.1 - 2026-09-05

### Changed

- **Route-manifest provenance re-pin — cs#19 currency cascade (2026-09-05).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `2250def2` (regen against server master `3a253991`; previous provenance `e74cdc88` — S431 executable census, one commit, no route hunks). All 400 tuples are byte-identical — only provenance moves — and both currency pins in `src/api/test/routeGate.api.test.ts` follow: vendored md5 `9f69628d` → `5bc7dd6d` and serverSha `e74cdc88` → `3a253991`. No route change, no source change: the gate's covered-URL pins are untouched and the built `dist/` stays byte-identical. Un-tagged wave: the `@phlix/contracts#v0.4.5` install pin stays.

- **Route-manifest provenance re-pin — cs#18 currency cascade (2026-09-05).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `51ed6cd3` (regen against server master `e74cdc88`; previous provenance `4b620f59`). All 400 tuples are byte-identical — only provenance moves — and both currency pins in `src/api/test/routeGate.api.test.ts` follow: vendored md5 `81eeef82` → `9f69628d` and serverSha `4b620f59` → `e74cdc88`. No route change, no source change: the gate's covered-URL pins are untouched and the built `dist/` stays byte-identical. Un-tagged wave: the `@phlix/contracts#v0.4.5` install pin stays.

- **Route-manifest provenance re-pin — cs#17 currency cascade (2026-09-04).** The vendored `src/api/test/server-route-manifest.json` is re-vendored verbatim from `@phlix/contracts` master `55311c68` (regen against server master `4b620f59`; previous provenance `888a42b2`). All 400 tuples are byte-identical — only provenance moves — and both currency pins in `src/api/test/routeGate.api.test.ts` follow: vendored md5 `9727f2d3` → `81eeef82` and serverSha `888a42b2` → `4b620f59`. No route change, no source change: the gate's covered-URL pins are untouched.

- **The route gate re-adopted the canonical `phlix-contracts` route-manifest export (S280, W19).** The ui deleted its own generator and its generated TS (`scripts/generate-server-route-manifest.mjs` + `src/api/test/serverRouteManifest.generated.ts`) — two derivations of one truth is exactly the drift class S280 exists to kill. The canonical export is now vendored verbatim: `phlix-contracts` `dist/server-route-manifest.json` → `src/api/test/server-route-manifest.json`, md5 byte-identity verified against the contracts artefact at `09161041` (short form `cca4660d…`). The gate re-pinned **389 → 400 tuples** @ server `8f72faec…` (delta: 0 removed, 11 added — the ten S81 profiles self-service rails from server #707 plus `POST /auth/identities/link/hub`; the old set was verified a strict subset, so every per-module pin in the Added entry stands unchanged). Two currency pins were added — an md5 assertion and a full-provenance sha assertion — both mutation-proved red→green. The Application source count moved 353 → 364 and `shared: 11` is now pinned. The vendoring is the sanctioned interim: the ui pins `@phlix/contracts#v0.4.4`, which predates the deliberately-untagged export, and the contracts `exports` map blocks JSON subpath imports — this repo switches to the tagged import when the next tag lands. The `--server-sha` / `parseTuple` generator hardening now lives canonically in phlix-contracts (the ui-local copy lacked it). The app bundle is provably untouched: a full `npm run build` + `dist:check` is green with zero JS/CSS asset drift — only the two `dist/api/test/*.d.ts` declaration entries moved — and `test:run` reports 5778 passed / 10 skipped (+1 currency test).

- **`@phlix/contracts` pinned to v0.4.4 (S325 consumer bump).** The v0.4.4 tag carries the canonical snake_case parental-controls create shape (S234) and admits `dash_url` on the transcode shapes the server emits (S325). The SPA previously pinned v0.4.3. The bump is type-only for this repo: `vue-tsc` clean, `test:run` 5777 passed / 10 skipped (the existing set), and `npm run build` re-emitted `dist/` **byte-identical** (0 drift) — no source change was required for the new types.

### Added

- **Every URL the client issues is now pinned tuple-exact against the server's ROUTE_MANIFEST — the S280 route gate.** Until now nothing in any repo pinned what a client *requests*: `ROUTE_MANIFEST` pins only what the server *registers*, so a client could call a URL that never existed with every test in both repos green (the S264 `/members`, S279 tizen, and `/rooms` drift classes). The gate derives its expected set from phlix-server ONLY — since the W19 re-adoption (see the Changed entry above) via the canonical phlix-contracts route-manifest export vendored verbatim; W17 originally derived it repo-locally (ApplicationRouter 353 + WebPortalRouter 47, 11 shared → 389 tuples) from a committed ui-local generator that W19 deleted. `makeRouteGateServer` answers a real **404** to any url outside that set (the S276 prototype generalised; `{param}` matches exactly one segment — sibling-wildcard absorption is impossible) and the gate drives every request-issuing `src/api` module plus the stores/composables that mint URLs: no-404 + exact per-module covered-URL sets (client.ts 35, admin users 26, liveTv 21, plugins 18, remoteAccess 17, libraries 16, integrations 13, cast 11, collections 9, backup/maintenance 8/8, webhooks 5, syncplay 5×2, dashboard 5, photos 5, metrics/transcoding/history 4, dlnaServer/logs/settings/services 3, duplicates/networkHealth/servers 2, themes/recommendations/nextUp/mostWatched/libraries/letter-index/index-buckets/metadata-sources/updates 1, auth store 3, media store 2, resume reporter 3, user-item-data 5, hls transcode 2, music-player 1, series-seasons 1, trickplay 1, resume-sync 1). A mechanical enumeration gate scans `src/api` + stores + composables and asserts every request-issuing module is driven or explicitly partitioned — hub-addressed surfaces (claimServer, invite-links, mcp-tokens, users relay bandwidth, `servers/{id}`, hub dashboard summary) and known-unserved endpoints (transcoding accelerator setter, webhook delivery logs) are enumerated with a named **W18 follow-up** (contracts export + the other clients' gates + server-side fixes for the unserved pair).

### Fixed

- **`ApiClient.addToPlaylist()` called `POST /api/v1/playlists/{playlistId}/items` — a URL the server never registered** (the S280 gate caught it on the current tree). The server's playlist alias creates a **collection** (`POST /api/v1/playlists` → `CollectionController::create`), so item-add is the collection route: the method now calls the registered `POST /api/v1/collections/{id}/items/{mediaItemId}`.
- **`AdminLiveTvApi.scanTuners()` POSTed `GET /api/v1/admin/livetv/tuners/scan`** — the server registers the rail as a GET (S280 gate). The client now GETs it, and the page/API tests assert the corrected verb.
- **Card hover-lift on home rails is no longer clipped at the rail's top edge (S419).** `.media-row__rail`'s `overflow-x: auto` makes it a scroll container on both axes (CSS Overflow 3), and with zero top padding the 11.00px overhang of `MediaCard`'s hover lift — measured by S222's headless-Chromium probes, the defect S222 filed — was invisible on every rail. The rail now carries a 16px top clearance INSIDE its scroll box and gives the identical room back OUTSIDE via a negative-margin compensation in the same rule, so the cards' on-page position is pixel-unchanged and the inter-rail rhythm is untouched. Two-sided built-stylesheet guards pin the mechanism, the bottom gutter, the head rhythm partner, and the lift transform itself (reverting any single lever turns its named test red).

- **The hub relay's `pending_command` now has a real consumer: "Alexa, play X" can reach an open app (S298).** New `src/api/hubRelay.ts` opens a socket to the hub's SyncPlay relay (`ws(s)://<hub>:8804/syncplay/{server_id}`) with the token on the `Sec-WebSocket-Protocol: bearer, <token>` subprotocol — the only carrier a browser WebSocket can present (S237 removed the query-string carrier the old sockets relied on). The socket opens at app boot (via `PhlixAppConfig.hubRelay`), NOT inside a SyncPlay room join — the hub delivers to an authenticated (user, server) socket regardless of room membership, which is the primary "no room open" case. It survives with a capped reconnect ladder that re-reads the token each attempt (relay tokens expire hourly) and rebinds cleanly when the app switches servers. Only `pending_command` / `play_media` frames are consumed (`parsePendingCommandFrame` at the boundary); every other relay frame is ignored.
- **`SyncPlaySession.currentMediaId` is now carried through `groupToSession()` and has a caller (S298).** The mapper previously discarded the wire's `current_media_id`; it now maps to `currentMediaId` (`null` when absent). The store's new `applyPendingPlayMedia()` — the hub-consumer path — writes the delivered media id into a live session, and Player.vue's load path consumes it, so the field is produced and read by real code. (The server-side `GroupState::setCurrentMedia()` zero-production-caller gap is a phlix-server item; the wire value maps faithfully until a server lane wires it.)
- **Player.vue gained a load-a-new-title path (S298).** The SyncPlay watcher was transport-control-only (play/pause/seek on an already-loaded element). A delivered `pending_command` now resolves its media id through the new `resolvePendingMedia` prop, `setCurrent()` loads the title, `play()` starts it, and the store slot is consumed; without a resolver the command is surfaced once via the new `pending-media` event for the host to route. A stale resolution (a newer command landing while the first is still resolving) is discarded, and a rejecting resolver falls back to the event.

- **SyncPlay positions are now converted to MILLISECONDS — the wire unit per `phlix-syncplay/SPEC.md:91` — at the phlix-ui send boundaries (S293).** The ui previously forwarded its internal SECONDS value untouched (`localPlaybackPosition` → `reportPosition`; `sendCommand()` → `sendPlay`/`sendPause`/`sendSeek`/`reportPosition`), while Roku — the only spec-compliant client — sends milliseconds, so in a mixed room a ui host's 300 s seek read as 0.3 s on Roku and a Roku host's 300000 ms read as 300000 s here. The seconds→ms conversion now happens at exactly the two send boundaries in `useSyncPlayStore.ts` (`reportLocalPosition()` and `sendCommand()`), each asserted with a 1000×-sensitive value and mutation-proved (removing the conversion reds a named test). The receive side is untouched — inbound wire values are consumed exactly as before, preserving the ui's internal seconds model end to end — and the server (stores the payload raw, unit-agnostic) and Roku (already compliant) are not touched.

## 0.99.0 - 2026-08-24

### Fixed

- **The S33 "Automatically generate collections from TMDB box sets" toggle was rendered only for `type === 'movie'` libraries, so `video` and `series` libraries — whose scans DO reach the S33 gate via the server's main scan path — had no control at all (S327).** `LibrariesPage.vue`'s visibility gate showed the toggle solely for `'movie'`; photo, book and audiobook libraries were equally invisible. The toggle is now exposed for every library type whose scan reaches the S33 gate — movie / series / video / photo / book / audiobook — via a single `AUTO_COLLECTIONS_LIBRARY_TYPES` set shared by the visibility gate and both persistence gates (create + edit), so a controllable type can never lose its persisted flag; music stays excluded (its scan path never reaches the gate). Cross-repo: the server half (phlix-server) now honors the stored flag on the photo/book/audiobook scan paths, which previously ignored it. Tests: the movie-only test now enumerates the full reach set, and new video-visibility, video-edit and photo-create persistence tests all fail on the pre-fix gate.

- **S19's no-backdrop ambient scrim was theme-INVARIANT while the hero text is theme-FOLLOWING, so it made the light (Daylight) theme worse (S326).** The scrim's 0%/35% gradient stops were fixed `rgba(0,0,0,0.55)` / `rgba(0,0,0,0.35)` — only the 100% stop followed `var(--bg)` — so on Daylight a fixed dark wash sat behind DARK `--text`/`--text-muted` hero text. Settled by rendering the real `MediaDetail` in headless chromium and measuring the COMPOSITED pixels behind the title/meta/overview (9 samples per element per theme): Daylight meta measured **2.40:1** against the required **4.5:1** — the exact opposite of S19's "keep the hero legible" goal. Every stop is now theme-derived — `color-mix(in srgb, var(--bg, #000) 55%/35%, transparent)` for the 0%/35% stops on BOTH the ambient scrim and the backdrop scrim it mirrors — so the scrim darkens on Nocturne/Midnight (near-identical to before) and LIGHTENS toward the page on Daylight. Post-fix rendered minima: Daylight title **11.77:1** (≥3 large text), meta **4.84:1**, overview **5.26:1**; Nocturne 16.53/8.62/8.74; Midnight 16.50/7.70/7.83 — all ≥ their WCAG thresholds. The meta row's `.media-detail__type` chip was also measured at 4.18:1 on Daylight (it used `--text-subtle`, which passes its token lock on plain surfaces but not over the hero scrim) and now shares the row's `--text-muted`. The two comments that claimed the opposite (the S19 title-shadow comment and the test's "theme-following" comment — true of the 100% stop only) are corrected. Pinned by a new in-suite chromium render test (`src/test/ambient-scrim-contrast.browser.test.ts`, theater-geometry pattern — real pixels, real `@phlix/tokens` stylesheet, worst text color per box, every sample printed) plus a source guard that fails on the pre-fix fixed stops, both wired into the anti-neutering gate.

- **The music count lines were hand-rolled plurals that the repo's own lint rule could not see (plan_updates.md — S346).** Eleven ternaries of the shape `count === 1 ? t('music.XTotalOne') : t('music.XTotal', { count: n.toLocaleString() })` — across `MusicAlbumCard.vue`, `MusicArtistCard.vue`, `MusicAlbumPage.vue`, `MusicArtistPage.vue` (×2), `MusicArtistsPage.vue` (×2), `MusicLibraryPage.vue` (×2) and `MusicTracksPage.vue` (×2) — are now single pipe-form calls `t('music.XTotal', { count: n.toLocaleString() })`. The four `*One`/`*` catalogue pairs in `src/i18n/messages.ts` were collapsed into their pipe-form templates (`artistsTotal`, `albumsTotal`, `tracksTotal`, `tracksOnPage`) and the `*One` keys deleted. `createTranslator` → `selectPlural` (driven by `Intl.PluralRules` since S134) picks the right form; a pre-grouped count string like `'2,197'` degrades to the last (plural) part, so the rendered output is byte-identical to before ('1 album', '2,197 artists', '1 track', '0 tracks').

  **The rule's blind spot was structural.** `isStringish()` stops at `CallExpression`, so a ternary whose branches are `t()` calls was invisible to `plural/no-hand-rolled-plural`. A targeted check now fires when a conditional compares something to 1 AND both branches are bare `t()` calls — the keys ARE the strings being selected, routed through the translator. It is deliberately narrow: accepting any `CallExpression` branch was measured to produce six false positives (`MediaGrid.vue:288`, `player/ambient.ts:88+101`, `DashboardPage.test.ts:329`, `MetadataMatchModal.test.ts:180`, `MusicLibraryPage.test.ts:675`), so the check requires the exact `t` identifier and both branches. `src/utils/plural.ts` is unchanged — the pipe-form machinery already existed; only the call sites, the catalogue and the rule moved. Rule tests grew from 54 to 67.

- **The Libraries admin page knows the 9th `library_scan_jobs.type` member — `media_assets` (S341).** Migration 101 (S284) appended `media_assets` to the server ENUM, but `SCAN_JOB_TYPES` in `src/api/admin/libraries.ts` still carried 8 members, so `ScanJobType` was a wrong type and the Type cell in the scan history fell back to the raw snake_case value. `media_assets` is now APPENDED last (append-only — MySQL stores ENUMs by index, inserting in the middle re-numbers existing rows), `SCAN_TYPE_LABELS` in `LibrariesPage.vue` renders it as "Media assets" (`Record<ScanJobType, string>` stays compile-complete: a missing label is a compile error), and the literal pin in `LibrariesPage.test.ts` grew its 9th member. The pin stays deliberately literal (a check derived from its own subject self-adjusts), so the decay is closed on the SERVER side: phlix-server's `ScanJobsEnumMigrationTest` parses the real migration 101 through `MigrationRunner::splitStatements` and asserts `ScanJobRepository::ALLOWED_TYPES` equals the parsed ENUM, naming this repo's `SCAN_JOB_TYPES` as the mirror in its failure message — the next member addition goes red instead of rendering a bare label.

- **The Libraries admin page can now trigger S284's media-asset regeneration (S348).** `AdminLibrariesApi` shipped 8 maintenance methods (`scan` … `delete-all`) and no `regenerateAssets`, so an install scanned before the trickplay-producer fix could never re-prime chapter thumbnails / trickplay sprite / Roku BIF short of a full rescan — the admin UI simply had no way to call the server route `POST /api/v1/libraries/{id}/regenerate-assets`. The 9th method is added consuming the same `ScanQueuedResult` 202 shape (its `status` union is now `'queued' | 'already_queued'` — a second request while the `media_assets` job is active is an idempotent SUCCESS, not an error), the Libraries row's overflow menu gains "Regenerate media assets" (non-destructive, so no confirm dialog) with a matching help-disclosure entry, and the API + page tests cover both arms. The hand-written method list is no longer the only guard: the decay is closed on the SERVER side — phlix-server's `LibraryMaintenanceRoutesUiMirrorGuardTest` parses the production route table, extracts the library-maintenance POST-route set, and asserts it equals this class's method list in both directions, naming `AdminLibrariesApi` as the mirror to update when a maintenance route is added without a UI method.

- **The Search results grid finally wires the admin ⋯-menu metadata actions (S324).** `SearchPage` rendered `<MediaGrid>` with no `@edit-metadata` / `@explore-data` listeners and mounted neither `MetadataMatchModal` nor `ItemDataInspector` — the one `MediaCard` host S15's In-scope list omitted, so an admin's "Edit metadata" and "Explore item data" ⋯-menu items were dead on `/app/search` (the menu is built by `MediaCard` itself, with no host gate). The grid now binds all three ⋯-menu-emitted events (`@edit-metadata` / `@refresh` → the shared metadata-match modal, `@explore-data` → the read-only inspector) plus the admin-gated "Match" quick action, mirroring the five wired hosts. Because `SearchPage` is the one long-tail page that statically imported a deferred surface, its `src/index.ts` export became a `defineAsyncComponent` factory — the `MetadataMatchModal` chunk stays out of the eager boot graph (UI-3.1 GAP 1) and the page matches the R6.1a lazy-route precedent. A new runtime host enumeration (`hosts-admin-actions.test.ts`) scans `src/pages/**/*.vue` for every emit-capable media component and fails on any host missing the listeners or either modal, printing the 6-page host set it examined; wiring `@refresh` on `ExplorePage` / `RecommendationsPage` (the same dead item there) closed the last two menu items. Covered by RED-on-unwired tests in `SearchPage.test.ts` plus sibling `@refresh` tests on the other two hosts.

### Added

- **Admin → Tasks: the four absent sections from S78's eight-section brief are now each decided by name, and the three owned by no step carry honest no-endpoint notes (S330).** The AC audit found S78's In-scope list named eight sections while only four shipped, and that an AC narrower than its own In-scope list is a mis-specified step. Three of the four missing sections were owned by nothing (scan-all, recompute-similarity, newsletter send-now — "check for updates NOW" is S273-owned). S330 closed each by name with a written reason rather than leaving it silently missing: **scan-all** (no server-wide scan service; per-library scans on the Libraries page are the bounded path — the existing honest note stays), **recompute-similarity** (similarity is computed per item in the background as media is scanned by the live `SimilarityWorker`; a server-wide recompute is O(N²) per library and unwanted — the page now says so), **newsletter send-now** (the newsletter is sent on the server's weekly schedule; a send-now is unwanted — the page now says so). No new buttons, no new API methods and no `MAINTENANCE_TASK_NAMES`/`MAINTENANCE_ENDPOINTS` changes ship — a button that 404s is worse than an absent one, so the honest copy is the deliverable. Cross-repo: phlix-server's new `AdminMaintenanceRoutesUiMirrorGuardTest` pins the route surface against this repo's `AdminMaintenanceApi` lists in both directions, so a future server route added without a UI mirror (or vice versa) goes red.

- **`RatingBadge`, `UserRatingPicker` and `ProfileImageSettings` are exported — they were unshipped work, not dead code (S263).** All three lived in `src/components/` with no `src/index.ts` export and no importer, and were therefore **tree-shaken out of every published artefact**: `rating-badge`, `user-rating-picker` and `profile-image-settings` each occurred **zero** times in `dist/phlix-ui.js`, `dist/ui.css` and `dist/style.css`, while exported siblings `phlix-icon` and `thumb-rating` occurred once each — the control that makes that zero a result rather than a search that never ran. No consumer could reach them even by deep path: `files: ["dist"]` ships no SFC source, so the only artefacts that shipped were three orphan `dist/components/*.vue.d.ts` type declarations describing runtime modules that did not exist. Exporting is therefore **purely additive** — nothing could have been importing them, so nothing can break.

  **Deletion was the other option and was rejected on evidence, not taste.** `ProfileImageSettings.vue` is the only caller in `src/` of `useAuthStore().uploadAvatar()` / `.deleteAvatar()`, which are in turn the only callers of `ApiClient.uploadAvatar()` / `.deleteAvatar()` — one complete, 100%-covered vertical slice with no UI entry point, whose deletion would have orphaned the two layers beneath it. `phlix-docs/docs/libraries.md` documents `<RatingBadge>` as a public `@phlix/ui` component. And four native clients have each hand-rolled a clone of the star pair (`phlix-tizen-client/src/components/{RatingBadge,UserRatingPicker}.vue`, `phlix-mobile-client/src/components/{RatingBadge,UserRatingPicker}.tsx`, `phlix-roku-client/components/RatingBadge.brs`, `phlix-console-client/src/Ui/{RatingBadge,UserRatingPicker}.php`) — the estate wants this surface; the shared library is where it belongs.

  **Their 100% coverage was NOT the evidence.** S182 took all three from `LH:0` to full line and function cover without wiring any of them up, so coverage here measures testedness and says nothing about reachability. The reachability sweep is what decided it, and it ran over the consumer repos, not just this one.

  Pinned by `src/index.test.ts` → *"S263 — the newly exported components"*, which **mounts** each binding taken from the barrel. A `toBeDefined()` would have caught the export being deleted but not the export being repointed; a `readFileSync`-and-match test would have caught neither, which is exactly how `ProfileImageSettings.vue` read as covered at `LF:73 LH:0` — `src/__tests__/s241-image-src-coverage.test.ts` reads it as **text**, putting it in the coverage tool's field of view without executing a line.

- **Admin → Tasks: the maintenance page (plan_updates.md — S78).** New `src/pages/admin/TasksPage.vue` plus `src/api/admin/maintenance.ts`, wiring S77's `/api/v1/admin/maintenance/*` endpoints — duplicate-path merge, storage snapshot, orphaned-stat cleanup, both job reapers — alongside "create a backup now" and the update-status read. Registered as `admin-tasks` in `src/app/admin.ts`, so it appears in the server sidebar (20 → 21 pages) with no separate wiring.

  **Only buttons whose endpoint exists.** The step listed eight sections; four named endpoints the server does not register, checked against `ApplicationRouterWirePathGuardTest::ROUTE_MANIFEST` (357 entries, an exact list of every composed route). There is no scan-all, no "recompute similarity", no newsletter send, and no endpoint that *forces* an update check — `GET …/updates/status` only reports the last background one. Those sections became either an honest link to the page that does own the capability (Libraries, Plugins, Settings-for-restart, Backup) or a plain sentence saying the capability is not there. A button that 404s is worse than an absent one.

  **Two server behaviours a UI gets wrong by default are surfaced, not hidden.** A repeat POST of a queued task replies `200 {created:false}` with the run already in flight — rendered as "already running — showing the existing job", wording deliberately chosen so it is not a substring of the fresh-submission message, and asserted against it in one test. And `dedupe-paths` defaults to a dry run needing a strict boolean `true` to act: the armed mode is a radio pair echoed into the button label and a warning line, Apply routes through a confirmation, and the typed client normalises `apply` with `=== true` so a truthy non-boolean cannot arm it.

## 0.98.38 - 2026-08-06

### Fixed

- **A failed schedule edit no longer DESTROYS the child's time restriction (plan_updates.md — S202).** The edit path was a DELETE followed by a POST. When the POST failed — validation, a network blip, an expired token — the DELETE had already committed, so the restriction was simply gone and the UI reported an error as though nothing had changed. Replaced with a single idempotent `PUT /api/v1/admin/profiles/{profileId}/schedules/{scheduleId}` via the new `updateProfileSchedule()`. ⚠ Two tests pinned the destructive behaviour as intended and had to be deleted for the fix to land — their reds looked like a broken fix, not a corrected one.

- **The theater-mode `100vh` fallback the minifier was deleting (plan_updates.md — S232).** The duplicate-property pair (`height: 100vh` immediately followed by `height: 100dvh`) is the standard fallback idiom, and lightningcss collapses it — so browsers without `dvh` got no height at all. Rewritten as `@supports not (height: 100dvh) { … height: 100vh }`, which lightningcss preserves. Asserted against the **built** `dist/style.css` via the new `src/test/builtCss.ts`, because a source-only test cannot see what the build does to a rule.

- **An aborted range fetch is now treated as superseded, not as a network failure (plan_updates.md — S224).** Fast scrolling cancels in-flight page requests by design; the handler could not tell an `AbortError` from a real failure and surfaced a spurious error state.

- **DLNA is startable from its own page again (plan_updates.md — S214).** S28 redefined what `enabled` means, and the DLNA page's start control was still reading the old sense, so the button was inert.

- **A long poster tooltip stays inside the card instead of clipping (plan_updates.md — S190).** `placement` is a *vertical* knob — it moves the tip above or below its trigger and does nothing about a tip wider than its container, so S20's acceptance criteria offered a remedy that could not work. Measured in real Chromium at a 160px rail width: **3 of 7 tooltips clipped**, by 1.2px, 51.9px and 46.3px. Now capped, wrapped and shifted at show-time against the nearest genuinely-clipping ancestor; non-clipping hosts render byte-identically.

  Two defects were found *by measurement* while building it, not by review. A reactive `:style` binding is **not flushed before the next statement**, so the re-measure read the unwrapped width and over-corrected — it still landed inside the card, which is exactly how it would have shipped unnoticed. And **jsdom does not expand the `overflow` shorthand into `overflow-x`**, which made `.media-card__poster` — the exact box this fix is about — invisible to every jsdom test. `Tooltip.vue` had no test file at all; it now has 18.

### Added

- **The Libraries admin UI surfaces `items_failed`, and renders all 8 scan-job types instead of 3 (plan_updates.md — S129).** The member list is read from the migrations (`027`, `030`, `081`, `084`), not from a TS union that could drift. The lost-file warning is a **sibling** of the error and progress branches, not a third arm: a job that loses files usually reports `status: 'completed'`, which takes neither existing branch.

  ⚠ A duplicated threshold made this defect briefly mutation-proof — `> 0` was written once in `failedCount()` and once in the template `v-if`, so breaking either copy left the other still hiding the badge. Collapsed to one source of truth.

### Internal

- **S21's structural acceptance criterion is now guarded (plan_updates.md — S221).** Moving both rail arrows inside `<ul class="media-row__rail">` — exactly the structure the criterion forbids — previously left the full suite byte-identically green, because every pre-existing assertion used `find()`, which matches at any depth. The arrows are now asserted to be siblings of the rail and not descendants of it at any depth, with the CSS half checked against the built stylesheet.

- **The `content-visibility` claim in `MediaRow.vue` is corrected and its placement pinned (plan_updates.md — S222).** Three comments in one file contradicted each other about what the containment does. Measured: paint containment **does** apply while the section is on screen, so "only applies while off-screen" was false — but the card hover lift is **not** clipped by it. A control with containment removed showed the lift still clipped, by the rail's own `overflow-x: auto`, which forces `overflow-y` to compute to `auto`. The containment is therefore **kept**; removing it would have cost the performance win and fixed nothing.

- **`.gitignore` no longer silently disables its own negations.** `.claude/` excludes the *directory*, and git never descends into an excluded directory, so every `!.claude/…` re-inclusion beneath it was inert. Now `.claude/*`.


## 0.98.37 - 2026-08-05

### Added
- **The admin console now surfaces core-update status, in both the server and the hub (plan_updates.md — S76).** New `UpdateAvailableBanner.vue`, mounted once in `AdminLayout.vue`, plus a small `src/api/admin/updates.ts` parser for `GET /api/v1/admin/updates/status`. This completes the S74 (server) / S75 (hub) / S76 (UI) trio.

  ⚠ **The step text said "consuming both status endpoints" from one mount, and that is not implementable — the banner does NOT fan out to two back ends.** The hub's only route to a paired server is the relay proxy, and `ServerProxyController` rejects every `/api/v1/admin/**` path with `403 proxy.scope_denied` *before* forwarding; the hub also stores no server version anywhere, and phlix-server exposes no hub-status endpoint. What S74 actually recorded as the intent is one **parser**, not one fetch. It works because `AdminLayout.vue` is mounted by `buildAdminRoutes()` and, by delegation, `buildHubAdminRoutes()` — so one component serves both consoles, each calling its own back end. Both DTOs emit the same seven camelCase keys (`currentVersion`, `latestVersion`, `updateAvailable`, `checkEnabled`, `lastCheckedAt`, `lastError`, `updateCommand`), verified byte-for-byte. No speculative `sources[]` prop was added: no consumer could supply a second source, so a multi-source predicate would have been production-unreachable code.

  **An error is not "no update."** Three distinct states render — update banner, warning banner (`data-variant="warning"`), or nothing — because silently collapsing a failed check into "you're up to date" is how this feature would become quietly useless. A warning shows when the service reports `lastError` **or** the request itself fails. Deliberately suppressed: **404** (the back end predates S74/S75, and `@phlix/ui` is repinned independently of back ends, so a permanent red banner there would get the feature deleted), **401/403**, and `checkEnabled === false` — which suppresses only the *warning*, never a found update. 5xx, timeouts and network errors do warn.

  Parser defaults are deliberately asymmetric: `updateAvailable === true` (strict — an unrecognised value must never imply an update) but `checkEnabled !== false` (defaults true).

## 0.98.36 - 2026-08-05

### Added
- **The `table` view mode now has a renderer, and it is virtualized (plan_updates.md — S70).** `ViewMode` has declared `'table'` since S67 and `FilterBar` has offered the button ever since, but no renderer existed: `LibraryPage`'s `#card` chain was three arms (`MediaListRow` / `MediaBackdropRow` / `MediaCard v-else`), so selecting `table` persisted the preference and changed nothing on screen. Confirmed live by the product owner — *"clicking it does nothing"*. The option was **not** normalised back to `'grid'`; it was written, persisted and hydrated verbatim, and the control was simply inert.

  New `MediaTableRow.vue` is the fourth arm. The `#card` slot renders one **detached cell per item** inside `MediaGrid`'s `display: grid` container, so it structurally cannot emit a semantic `<table>/<thead>/<tr>` hierarchy — this is therefore a compact ROW variant using `role="table"`/`row`/`cell` on divs, with the header rendered **outside** the grid. Header and body both derive `grid-template-columns` from the single `TABLE_COLUMNS` constant, so the two cannot be edited apart. `MediaGrid` gains a `gridRole` prop: it carried no ARIA-role prop at all, so the `role="rowgroup"` these semantics need did not exist, and its wrapper divs had to be flattened out from between the table and its rows.

  **Virtualized, per the acceptance criterion** — the arm feeds `columns: 1` + `computeFixedRowHeight(TABLE_ROW_HEIGHT)`, the same numbers the windowing math consumes; 4,000 items at `rowHeight: 204` in an 800px viewport put 9 rows in the DOM. The non-virtualized fallback the spec once offered was withdrawn and not taken.

  ⚠ **`TABLE_ROW_HEIGHT === LIST_ROW_HEIGHT` (both 180) is deliberate, not copy-paste.** Composing a full-action `MediaCard` pins a 120px poster floor, so this view's density comes from aligned columns, not a shorter row. A test names this so it is not "corrected" later.

  **Two test holes were found by mutation and closed rather than papered over.** (1) Nothing pinned that the mode comparison stays `===` — replacing it with `.includes()` was a **silent no-op across all 4,835 tests**, because no test had ever mounted a mode that is a *superstring* of a real one; both existing garbage modes were disjoint from the real values, and disjointness is precisely what makes the two operators indistinguishable. Closed with `'listicle'`/`'backdrop-hero'`/`'not-a-table'` arms asserted at **four** consumers of `tableMode`, not just the renderer. (2) Every geometry assertion was exact but **derived from the constant under test**, so changing `TABLE_ROW_HEIGHT` itself produced only one red. Closed with literal pins.

  A recorded and accepted ARIA wart: `MediaGrid`'s `loadingMore` `role="status"` and the back-to-top button transiently re-parent onto the `role="table"`. This is an `aria-required-children` validator violation, not an AT breakage — nothing becomes unreachable, and `aria-rowindex`/`aria-rowcount` are published explicitly so row navigation does not depend on DOM child counting. The permanent no-items case is gated, and unloaded placeholder cells inside the rowgroup during paging are `aria-hidden="true"`.

### Fixed
- **An A-Z jump landed ~25px off after switching between list and table view (S70 review, finding 1).** `MediaGrid` caches the sizer's **position** but its ResizeObserver only ever observes a **size**. Every transition that moves the sizer had always also resized it, so the observer was sufficient by accident — until this release introduced the first mode pair where it isn't. List and table both pass `columns: 1` and the same row height, so `totalHeight` and the sizer's own box are byte-identical across the flip and the element never remounts; nothing fires, yet the table's column-header row has just appeared above the sizer and pushed it down by its height. `throttledMeasure` then overstates `scrollTop` (sub-visual — overscan absorbs it and `padTop` stays consistent with `startIndex`, so there is no shear) and `scrollToIndex` lands the A-Z jump short.

  Fixed with one watcher keyed on `gridRole` **alone** — `columns`/`rowHeight` are inert across exactly this transition by construction, and a mutation re-keying the watcher to them leaves the new tests red, which is what pins the fix to the correct dependency rather than to the mere existence of a watcher. This was a latent `MediaGrid` limitation, not a regression: S70 was simply the first thing to reach it.

### Changed
- **The table view's `Rating` column is now labelled `Cert` (S70 review, finding 2).** It renders `item.rating`, typed `'G'|'PG'|'PG-13'|…|'TV-MA'` — the parental certificate, not a score. `src/types/media-item.ts` warns twice never to conflate `rating` with `user_data.rating`, and `Cert` is what every sibling already calls it (`.media-card__cert`, `.media-list-row__cert`, `.media-backdrop-row__cert`). A discriminating test now carries **both** `rating: 'PG-13'` and `user_data.rating: 9`; no fixture previously carried both, so a renderer that silently switched to the score would have rendered an em-dash and stayed green.

## 0.98.35 - 2026-08-04

### Added
- **The Next Up home rail's endpoint contract and error state: the two halves its tests never pinned (plan_updates.md — S37, AC audit 2026-08-03).** **S37 SHIPPED on 2026-07-23** as `9d0e883b` (#268) and is an ancestor of `master`; the rail is live in `BrowsePage.vue` (Continue Watching → **Next Up** → My List → Recommended → Most Watched), fed by `src/api/nextUp.ts`. This entry adds **no behaviour**: it is test-only, **not one byte of bundled source changes**, so `dist/` is untouched and `npm run dist:check` passes on the committed output (785 tracked files, 8 published entry points, 5/5 checks ran). The rail was re-verified against the **actual** S36 server route (`WebPortalRouter::getNextUp` + `WatchHistory::shapeNextEpisode`, `phlix-server` `3e3fe1fb` #544) and the client matches it exactly: path `GET /api/v1/users/me/next-up`, auth-required (401 without a userId), a **bare `{ items: [...] }` envelope — not `{success, data}`** — `limit` defaulting to 20, snake_case `MediaItemShaper` rows carrying `series_id`/`series_name` and `position_ticks`/`duration_ticks` = 0, and **no `user_data` key**, which is what makes the rail's `remember()`-not-`hydrate()` choice correct rather than incidental.

  **Two of the four shipped S37 assertions pinned nothing, each proven by a mutation the suite stayed green on.** (1) **The endpoint path was unpinned against a suffix append.** Both the `stubFetch` matcher and the "it hit the endpoint" assertion used `.includes('/api/v1/users/me/next-up')`, and `'…/next-up-MUTATED'.includes('…/next-up')` is `true` — so changing the production path in `api/nextUp.ts` to `/api/v1/users/me/next-up-MUTATED` left all 43 tests **green**, with the stub cheerfully serving items to a route that would 404 in production. Both sides now go through a shared `NEXT_UP_PATH` + `isNextUpUrl()`, which strips the query and requires the pathname to **END WITH** the exact path; that mutation is now red on 5 tests. A control confirms the old assertion was not wholly inert — a substring-*breaking* change (`/next-up` → `/nextup`) was already red.

  ⚠ **`endsWith`, not `===`.** Exact equality was tried first and is **wrong**: on the hub `useMediaApiBase` resolves to the relay-proxy base and the real request is `/api/v1/servers/{id}/proxy/api/v1/users/me/next-up`, so an equality matcher silently stops matching the moment a base is set, falls through to the empty default payload, and hides the rail *for the wrong reason*. Every pre-existing test mounts with base `''`, so not one of them could have caught it — the new reload test (which uses a non-empty base) is what exposed it.

  (2) **The error branch was guarded by nothing, and the obvious test for it is a false positive.** Deleting `!nextUpError.value` from `showNextUp` left the whole suite **green**. A first-load-failure test does *not* fix that: on a first failure `nextUpItems` is still `[]`, so the `length > 0` term hides the rail on its own and the error term stays redundant — that test passes with and without the mutation, and is kept only as a containment check (the rest of the page still renders), explicitly labelled as not pinning the error term. The terms diverge only on a **reload**: `loadNextUp` never clears `nextUpItems` on failure, so after a success followed by a failure the items are non-empty **and** the error is set, and the error term is the only thing keeping stale picks off screen. The new reload test drives BrowsePage's `watch(apiBase, load)` by flipping a ref-backed `apiBase` computed, asserts the reload actually re-hit the endpoint (so it cannot pass by nothing happening), and then asserts the rail is absent. It reds on the mutation.

  ⚠ **A second `stubFetch()` mid-test cannot reach an already-constructed client.** `ApiClient` binds `globalThis.fetch` **once, in its constructor** (`client.ts:499`), and BrowsePage memoizes `nextUpClient` — so re-stubbing the global fetch to inject a reload failure leaves the client calling the *first* stub, and the "failed reload" never fails. `stubFetch`'s `nextUpError` therefore accepts a **thunk**, evaluated per request, so one stub can succeed and then fail.

  **The other two S37 criteria were already genuinely guarded**, confirmed by mutations that do red master: removing the rail from the template (3 tests), swapping it after My List so it is no longer `Continue Watching + 1` (1 test, the ordering AC), dropping the `length > 0` empty guard (1 test, plus a Favorites ordering test that depends on the hide), and adding an `items.forEach(userItemData.hydrate)` to `loadNextUp` (1 test, the S32 state-wipe regression). Empty list and fetch error both resolve to **rail absent**, never an empty shell. Net suite: 4478 → 4480 passing, 239 files, 10 skipped.
- **The media-detail button hierarchy, the no-backdrop ambient scrim and the poster-action tooltips: the guards their acceptance criteria never got (plan_updates.md — S18 + S19 + S20, AC audit 2026-08-03).** **All three steps SHIPPED long ago** — S18 `6109f896` (#255), S19 `7a7e1865` (#256), S20 `e1106a0a` (#257) — and this entry adds **no behaviour**: it is test-only, **not one byte of bundled source changes**, so `dist/` is untouched and `npm run dist:check` passes on the committed output (0 drift entries, 785 tracked files, 5/5 checks ran). Every in-scope bullet of all three steps was re-verified against the current files and each one holds. What was missing is that all three acceptance criteria were written as a *manual per-theme visual check across Nocturne/Daylight/Midnight*, which cannot be discharged here — `test:visual` is not part of the deterministic gate, and vitest runs with `css` disabled (`vite.config.ts`), so **a scoped `<style>` block is never injected into jsdom** and `getComputedStyle` reads `''` for every rule these steps added.

  **Method: 25 mutations, each run against the FULL suite, with both sides recorded.** This branch changes no pre-existing test (the only removed line in the whole diff is an `import`), so one full-suite run per mutation says both things at once: a failing test that exists on `origin/master` means the criterion was **already guarded** and the new assertion is redundant for it; a failing test that is new here means it was **guarded by nothing**. Only the second supports a claim. The classifier itself carries a positive control (a master-only title), an escaped-apostrophe control (`thumb\'s`, which a naïve `grep` misses and reports as "new") and a negative control (a title only on this branch) — the first run of it was thrown away precisely because its corpus had failed to extract and it therefore reported every title as new.

  **S18 was the healthiest of the three: 5 of 7 hierarchy reversions were already caught on master.** Play `solid → outline`, **Match metadata `outline → ghost`** (the exact inconsistency updates.md #18 reported), the ⋯ trigger back to a raw `<button>`, the theme-mute `IconButton` to `solid`, and ThumbRating's `var(--text)` back to the hardcoded `rgba(255, 255, 255, 0.92)` each red a master test. Three real gaps closed, each proven by a mutation master stays green on: `Back` must stay `ghost` and Play must be the only solid button in the **whole component** (`Back → solid`: master green, 1 new test red); **no raw `<button>` may survive in the hero action row** — every one must carry `phlix-btn` / `phlix-iconbtn` / `thumb-rating__btn`, with the fully-populated row's 6/3/2 composition pinned (adding a hand-rolled `<button class="media-detail__share">`: master green); and every icon-only hero control must stay on the `ghost` tier with no `.phlix-iconbtn--solid` in the row — master scanned `.phlix-btn--solid` and never its icon-button twin, so adding an `<IconButton variant="solid">` to the row was invisible to all 4,464 tests.

  **S19's CSS half was guarded by nothing at all.** The three shipped S19 tests assert only that the scrim ELEMENT renders — deleting the element is red on master, but **deleting the entire `.media-detail__ambient-scrim` rule is not**, and neither is deleting just its `background`: a scrim div that paints nothing, i.e. exactly the pre-S19 state the step exists to fix, with the whole suite green. The same was true of every hero `text-shadow`. Now asserted from the SFC source: the ambient scrim mirrors `.media-detail__backdrop-scrim`'s `background` and both spellings of `backdrop-filter` (the step's wording is "the same scrim treatment the backdrop already has", so the assertion is *equality with the backdrop scrim*, never a hard-coded gradient literal), it matches the wash's `inset`/`height`/`z-index`/`mask-image`, it is `pointer-events: none`, and — since both layers sit at `z-index: 0` — the DOM order that makes it paint *above* the wash. Title, meta and overview must each declare a real black-halo `text-shadow` with a non-zero blur and at most a 1px offset (soft, not embossed). Five mutations, master green on every one: delete the rule, delete the `background`, `height: 60vh → 40vh`, swap the two divs, and the three shadows (title deleted / meta `none` / overview `blur: 0px`). The parser strips comments and every at-rule block first, so a declaration that exists only inside `@media (…)` can never satisfy an assertion about the unconditional rule.

  **S20's hover reveal was guarded by nothing either, and the reason is instructive: the primitive *was* tested, in a file named after a different component.** `Tooltip.vue`'s only tests are a `describe('Tooltip')` block inside `src/components/ui/Modal.test.ts`. They are not worthless — deleting `@focusin="show"` reds one of them, so "appears on focus" was already guarded at the primitive level — but both pass an explicit `delay` (200 / 0) on a synthetic `<button class="trg">`, so **the 300ms default was asserted nowhere and the hover path was asserted nowhere**: deleting `@mouseenter="show"` from `Tooltip.vue`, and changing the `delay: 300` default to `500`, each left all 239 files / 4,464 tests **green**. Both now fail — the first on 2 new tests, the second on 6. The reveal is asserted at the 299 ms/300 ms boundary on a `MediaCard` action *and* a `ThumbRating` thumb, on hover and on focus (hover is dispatched on the wrap, because `mouseenter` does not bubble; focus is dispatched on the BUTTON, which is what a Tab press hits, and reaches the wrap because `focusin` does), with the `aria-describedby` wiring and its release on leave/blur, and `delay === 300 && disabled === false` on all 8 tips. A per-card `:delay="0"` on Play or on the Like thumb is red; on master it was not.

  **The other half of S20's criterion — "the card action-row width math is unaffected" — is NOT measurable in jsdom and is not claimed to be.** `getBoundingClientRect`, `offsetWidth` and `offsetHeight` all report **0** (not `undefined`, so a `?? default` never fires), and no CSS is applied, so nothing here can show four 32px buttons fitting a 140px row. What is pinned is everything that math depends on: the row has exactly **7 flex items**, every one a `.phlix-tooltip-wrap` / `.thumb-rating` / `.phlix-menu` (an extra `<span>` around one button is red), plus the `max-width: calc(4 * 32px + 3 * var(--space-1))` and `:deep(.phlix-tooltip-wrap) { flex: 0 0 auto }` declarations — three mutations, master green on all three. The step's *conditional* `placement="bottom"` suggestion resolves to keeping the default `top`, and that decision is now pinned together with the two CSS facts behind it (`.media-card__poster { overflow: hidden }` + `.media-card__overlay { justify-content: flex-end }`), so flipping one without the other cannot pass silently. **Residual, and honestly unverifiable here:** a long tip ("Remove from favorites") is `white-space: nowrap` and centred on a 32px button inside that clipping poster, so on the narrow rail cards it can still be clipped *horizontally* — `placement` cannot fix that, and jsdom's zero-width measurements cannot demonstrate it either way.

  **What remains UNVERIFIED, stated rather than substituted.** Whether the three themes *look* consistent, and whether the hero text is legible over a light-poster vs a dark-poster ambient, are visual/contrast judgements that no jsdom assertion reaches; they need the visual gate or a human. One property is worth recording rather than changing: on the light (Daylight) theme both scrims paint a dark gradient under dark text — inherited from the pre-existing backdrop path, and S19 explicitly puts luminance-adaptive text colour out of scope.

- **A repo-wide test teardown, and coverage for the 0%-covered component the package publicly exports (plan_updates.md — S178 + S177, 2026-08-02).** Test/infra only — **not one byte of bundled source changes**, deliberately: a comment inside a *scoped* SFC rehashes its `data-v-` scope id and moves build artefacts, and `dist/` is separately stale on master (S176), so nothing here touches a bundled file.

  **S178 — no test file had auto-unmount, so components leaked DOM between tests.** `src/test/setup.ts` called only `vi.useRealTimers()`. `mount()` roots live in a detached div and are harmless, but teleported content is not: `Modal.vue:66` is `<Teleport to="body">` and `ItemDataInspector.vue:64` renders through it, so a component a test mounted and never unmounted left an open pane in `document.body` for every later test **in the same file** — and a later `document.body.querySelector(...)` could read a pane a *different* test opened and pass for the wrong reason. Measured, not hypothetical: during the S15 audit a 0-panes non-inertness control failed on its first run with `expected 2 to be +0`, because two earlier `LibraryPage.test.ts` tests opened the inspector and never unmounted. The whole 4,429-test suite was green throughout. `enableAutoUnmount(afterEach)` now lives in the shared setup.

  **The raw fallout was 1 failed suite and 0 failed assertions**, recorded before any fixing. `FilterBar.test.ts:90` already called `enableAutoUnmount` itself and VTU throws `cannot be called more than once`, so that file failed at **collection** time and its 30 tests never ran (4406 passed vs the 4434 baseline). The duplicate local call and its import were removed; the teardown was **not** weakened. Nothing else failed — so no test in 236 files was propped up by leaked DOM, and S178 was a latent *class* of bug with two live instances (both already fixed at source in the S15 audit) rather than a suite living on leaks. Moving the call did not weaken S118 either: `FilterBar.test.ts`'s own leak guard now pins the **shared** line, going red with `expected [ [Function onScroll], …(22) ] to have a length of +0 but got 23`.

  `src/test/auto-unmount.test.ts` is the recurrence guard and it is two-sided: a probe teleports into `<body>` and deliberately never unmounts, then the next test asserts both that a teardown **ran** (`probeTeardowns === 1`) and that the pane is gone, so it cannot pass vacuously if the probe ever stops teleporting. Both halves were proven red *before* the fix — `expected +0 to be 1` and `expected <div …(1)></div> to have a length of +0 but got 1` — and deleting the `setup.ts` line turns it red again alongside the FilterBar guard.

  **S177 — `HelpPopover.vue` measured `LF:47 LH:0`: 47 lines, zero ever executed, with no test file. DECISION: KEEP + TEST; the export stays.** It is on the public entry surface (`src/index.ts` → `export * from './components/ui'` → `components/ui/index.ts:36`) and ships as `dist/components/ui/HelpPopover.vue.d.ts`, so removing it would be a breaking API change rather than a cleanup — and **external non-use could not be established**, so per the step's own instruction the honest outcome is to keep it and cover it. `@phlix/ui` is **not on the npm registry** (404), so there are no download statistics, and `repos/detain/phlix-ui/dependency-graph/dependents` is 404 — a tarball or `github:` URL dependency is never recorded in a dependency graph anyway. Decisively, **the in-estate consumer list itself was wrong**: the step named two consumers, there are **four**, and they pin with two *different* syntaxes — `phlix-server/web-ui` and `phlix-hub/web-ui` on `…/archive/refs/tags/v0.98.34.tar.gz`, `phlix-windows-client` on the same form at **v0.81.0**, and `phlix-tizen-client` on `github:detain/phlix-ui#v0.98.33`. A public code search for the tarball form returned 8 hits and missed tizen entirely; searching the `github:` form surfaced tizen only in its docs, never its `package.json`. A method that misses a **known** consumer cannot establish the absence of an unknown one. This also matches this file's own precedent: the `canDecodeHevcInMp4` removal was justified as "not breaking for any pinning repo" *because* it was never on the public entry surface, and public symbols with no known consumer (`music.of`, the retained settings message keys) have been **deprecated rather than deleted**.

  So the 0% coverage was the defect, and 19 tests close it: trigger a11y state (collapsed `aria-expanded`, *absent* `aria-controls`, `Help` vs `Help for <field>`), open/close via click, close button, Escape and outside `pointerdown`, the `openPopover` early exit, focus into the panel and back to the trigger, link rendering through `HelpText`, listener teardown, and all four `updatePosition()` branches (below, flip-above, no-flip-when-above-is-worse, right-edge clamp). Seventeen mutations, each with a named killer. **Three of them survived the first draft and are the interesting ones:** deleting `if (open.value) return;` was invisible to a panel-count assertion (`open.value = true` is idempotent by itself), so the test now pins the `nextTick` block the guard skips — an unguarded re-open yanks focus from a panel link back to the close button. Deleting `closePopover()`'s `triggerEl.value?.focus()` was invisible **twice**: in the normal path `useFocusTrap.deactivate()` restores `prevFocus`, which *is* the trigger after a real click, and on a programmatic open the deactivate runs **last** and wins anyway — the line only decides when `prevFocus` has left the DOM (`document.contains(prevFocus)` false), which is the state the test now creates. And deleting `onBeforeUnmount`'s `removeEventListener` was invisible because Vue nulls template refs on unmount, so the stale `onDocPointer` still fires but bails at `triggerEl.value &&`; the handler is nonetheless attached for the life of the process, so the test now tracks live `pointerdown` subscriptions in a `Set` keyed by handler (the `FilterBar.test.ts` technique, because `watch(open)` also removes and a ±1 counter can be driven negative) and unmounts while still **open**, the one path where `onBeforeUnmount` is the only cleanup. Red on the broken tree with **8** abandoned `onDocPointer` handlers.

  Every positioning test stubs `getBoundingClientRect`/`offsetWidth`/`offsetHeight`, because jsdom returns **0** for all of them — and `0` is not `undefined`, so `panelEl.value?.offsetWidth ?? 320` never takes its default and the flip/clamp branches are otherwise **unreachable**. Raw `dispatchEvent` throughout, since the listeners are capture-phase on `document` where VTU's `trigger()` cannot reach them.

- **The subtitle default-track acceptance sentence, which nothing asserted, and the measurement that says which half of it a test can reach at all (plan_updates.md — S13, AC audit 2026-08-02).** Test-only — **not one byte of bundled source changes**, deliberately (see the `dist/` note below). S13 landed in `b702aee8` and **both of its production changes hold under mutation**: restoring `:default="st.default"` on the server-subtitle `<track>` is red on *renders a `<track>` per server subtitle track … (no native default attr)* (`expected '' to be undefined`), and removing `scheduleModeRecheck()` from `CaptionOverlay.rebind()` is red on three tests. Deleting the deferred `applyTrackModes` call, dropping the `if (next.length)` overwrite guard, dropping `clearRecheck()` from `unbind()` and dropping the `el.readyState !== 2` half of the load-listener gate are each red on exactly one test. `renderTextTracksNatively: false` — the reason hls.js is not a third owner of the track `mode` — is separately pinned (`false → true` is red on *keeps the phlix-ui defaults when no hlsConfig is given*).

  **What was not pinned is the step's own sentence.** S13's acceptance reads *"a manual load of a title with a server-flagged default subtitle shows captions without a manual toggle"*. `Player.test.ts` proved the **selection** half (`subtitleLang === 'jpn'` + `Captions (on)`) and `CaptionOverlay.test.ts` proved the **paint** half against a bare overlay; nothing joined them for the server-default path, so no single test said the sentence. Two Player-level tests now do, with zero user interaction — no click, no keypress, no `store.setSubtitle()`, only a `loadedmetadata` event. The second runs under **real timers** and models the failure the step exists to fix: a third owner stamps on the track mode *after* the overlay bound (`'showing'` from the native `default` attribute S13 removed, or `'disabled'` from hls.js's subtitle-track controller) while the cue that is already active fires no `cuechange`. It kills `scheduleModeRecheck()` and its inner `applyTrackModes` at integration level, which the existing fake-timer unit tests do not — a different SHAPE, not another count. The first is honestly a restatement rather than a unique killer: removing `player.setSubtitle` from `maybeApplyServerDefault` turns it red alongside three siblings.

  **A guard half that was covered by accident.** `rebind()`'s load-listener block is gated on two independent conditions — `!lines.value.length` **and** `el.readyState !== 2` — and the single test covering it held **both** false at once, so deleting `!lines.value.length` left all 4 423 tests green. It is now isolated at `readyState 1` with a cue already present, with the existing readyState-1/no-cues test standing as the non-vacuity control (same fixture, no cues, listener **does** attach).

  **The reachability claim is now a measurement, not folklore.** On **jsdom 29.1.1** a real `<video>` reports `readyState === 0` forever and `textTracks.length === 0` *even with `<track>` children*, and a real `HTMLTrackElement` reports `readyState === 0` (never 1/2) and `track === undefined`. So `trackElementFor`'s identity match (`el.track === track`) can only ever succeed against a double, and the whole `<track>` `load` branch — its `readyState !== 2` guard included — is **unreachable from any real-DOM mount**; every test that exercises it supplies a hand-rolled `fakeTrackEl`. `src/components/player/captions-jsdom-reachability.test.ts` pins those four numbers so the day jsdom implements the surface it goes red, which is the signal to revisit the warning now carried on `trackElementFor` and convert the doubles to real-DOM tests. **The browser half of S13's acceptance stays UNVERIFIED and cannot be closed from vitest** — jsdom never loads media, so nothing here can show a sidecar VTT painting on load; the manual steps are in `plan_updates_worklog.md`.

  **Why the warning above lives in the test file and not on `trackElementFor` itself.** It was written there first, then moved. A comment inside a *scoped* SFC rehashes that component's `data-v-` scope id, and the rebuild that follows changed `dist/player.js`, `dist/player.umd.cjs` and `dist/ui.css` — measured, not assumed: building this branch's source produced **58** `git status` entries under `dist/` against **55** for master's own source, the extra three being exactly those files. Since `@phlix/ui` ships a tracked pre-built `dist/`, a docblock is not free here; the knowledge went to `CaptionOverlay.test.ts` (never bundled) instead. **Separately, and pre-existing: those 55 entries mean the committed `dist/` is already stale against master's own source** — 20 tracked chunks deleted and rehashed (`MusicAlbumCard`, `MusicLibraryPage`, `PlayerPage`, `SecuritySettingsPage`, `SettingsPage`) plus modified `dist/index.d.ts`, `dist/composables/useTheme.d.ts`, `dist/stores/usePreferencesStore.d.ts`, `dist/phlix-ui.js` and `dist/style.css`. Declaration drift is the consumer-visible half of that. Not fixed here — rebuilding `dist/` inside a test-only audit would sweep five unrelated pages' output into this commit — and filed as a follow-up.

- **The two S118 fixes that nothing was guarding, and the machine that finds the next one (plan_updates.md — S118, AC audit 2026-08-02).** Test-only; no shipped code is touched. S118's stated acceptance — *"20 consecutive `npm run test:run` invocations pass on an unmodified tree"* — was **re-measured on master and holds: 20/20 PASS**, 38.1–44.1 s, median ~41 s, `228 files / 4 210 passed | 10 skipped` every run. Its second half — *"the tests still fail if the behaviour they cover regresses"* — also holds: breaking `FilterBar.vue`'s `stuck.value = window.scrollY > 24`, `admin.ts`'s `redirect: { name: pages[0].name }` and `usePreferencesStore`'s debounce `clearTimeout` turns 1 / 4 / 1 tests red respectively. **What was not true is that either result was protected by anything.**

  **`enableAutoUnmount(afterEach)` — S118's whole fix-at-cause — could be deleted with the entire 4 220-test suite still GREEN.** A leak costs *time*, not correctness, so nothing failed: `FilterBar.vue:322` subscribes to window `scroll` in `onMounted` and unsubscribes only in `onBeforeUnmount`, and with the line removed **23 abandoned FilterBar instances** are still subscribed by the last describe. Measured on the same box under the identical full parallel suite, from the JSON reporter: the sticky test goes **128 ms → 3 030 ms (23.7×)** and the whole file **7 229 ms → 9 836 ms**. 3 030 ms is 61 % of the 5 000 ms default the flake originally blew. `FilterBar.test.ts` now tracks live `scroll` subscriptions in a `Set` keyed by handler and asserts the set is empty in a final describe — a `Set`, not a counter, because `onBeforeUnmount` calls `removeEventListener` *unconditionally*, so a `sticky: false` instance that never subscribed drives a naive ±1 counter negative and hides the very leak it is meant to catch. It ships with the two-sided companion (`scrollSubscriptionsEverSeen > 1`) so it cannot go vacuous if FilterBar ever stops subscribing. Red on the broken tree: `expected [ [Function onScroll], …(22) ] to have a length of +0 but got 23`.

  **`src/__tests__/vitest-timeout-budgets.test.ts` — the recurrence guard for the hazard that already bit twice.** A global default raised to an override's own value silently deletes that override, and the only two times it has been caught it was caught by hand, weeks apart. Re-mutating `vite.config.ts`'s `testTimeout: 30000 → 120000` — which neutralises `MusicLibraryPage.test.ts`'s 120 000 ms test budget, its 60 000 ms describe floor, `dist-player-split.test.ts`'s 120 000 ms `afterAll` and both `admin.test.ts` describes at once — left the suite **green, exit 0**. So did adding `retry: 3` to the vitest config, i.e. the one fix S118's in-scope section explicitly forbids. The new spec reads the globals out of `vite.config.ts` (never a hard-coded copy), scans every `src/**/*.test.ts` for both spellings of an explicit budget — the options-object form `describe('…', { timeout: N }, …)` and the trailing-argument form `it('…', fn, 120_000)` / `beforeAll(fn, 300_000)` — routes each to the right global (`testTimeout` for tests, `hookTimeout` for hooks) and fails on any budget that is not **strictly greater** than it. The trailing form is anchored **forward from the opener** rather than backward from the `}, N);` line, because a backward scan cannot tell an `it`'s budget from the second argument of a nested `setTimeout(() => { … }, 3000)`, whose closing line is textually identical. The detector is proved non-inert by a *"the detector itself"* block: it must extract both forms, must distinguish a hook budget from a test budget, must **not** report `vi.waitFor(fn, { timeout: 3000, interval: 25 })` (a real occurrence at `MetricsPage.apex-registration.test.ts:150`) or a nested `setTimeout`, and it carries an inventory of the eight known budget sites keyed by file/owner/value so a change that makes a budget *invisible* to the scan fails here instead of quietly reducing the file to a no-op. It skips only itself — its fixtures are deliberately neutralised examples — and pays for that skip with an assertion that it declares no budget of its own. Red on each broken tree: 6 neutralised budgets listed under the global raise, and `expected … not to match /\bretry\s*:/` under the retry.

- **Regression guards for six Phase-0 quick wins whose acceptance criteria shipped TRUE but UNPINNED (plan_updates.md — S02, S04, S06, S08, S09; S03 and S07 audited and found already pinned).** Test-only; no shipped code is touched by any of it. The operating rule for the audit was *a criterion that is true today but has no test that would catch its removal is NOT MET* — "it works" and "it is pinned" are different claims and only the second survives the next refactor. Every verdict below was reached by mutating the production line and naming the command that goes red; nothing was closed on the strength of a commit message or a plausible-looking diff.

  **S08 + S09 were the worst: all five spacing decisions could be reverted at once and the full 4,207-test suite stayed GREEN.** `.library-page`/`.browse-page` `padding: 0` → `var(--space-6)`, `.library-header` `margin-bottom` `--space-3` → `--space-4`, `.media-row` `margin-block` `--space-6` → `--space-8`, and deleting `.filterbar`'s `margin-bottom` — i.e. the entire pre-S08/S09 state restored, with no red test. Both steps are pure CSS and jsdom never applies an SFC's compiled `<style>`, so no mounted-component test could ever have seen them. The new guards read the raw SFC (the `AppLayout.test.ts` / `Modal.test.ts` convention) and each one ships with the complement that makes it non-vacuous rather than a bare literal: the pages must declare a **literal** `padding: 0` *and* must not smuggle the gutter back as a margin or a one-sided padding; neither page may carry a `.shell__main` **selector** (S09's out-of-scope line requires the fix be page-scoped so Settings/Admin/Music/Search do not move — comments are stripped first, because both SFCs legitimately *name* `.shell__main` in prose and matching that would fail the assertion for the *right* code); the FilterBar gap must be `margin-bottom` and not the grid's `margin-top`, since a following sibling's `margin-top` collapses under a sticky bar; `is-stuck` must stay a strictly heavier `--shadow-3` against the resting bar's `--shadow-2`, or the pre-existing class-toggle test pins a class that changes nothing (that is the *"`is-stuck` still renders correctly"* half of S08's AC); and `.media-row`'s spacing must remain a **margin, never padding** — not a style preference, but because margins sit outside the `contain-intrinsic-size` box and padding sits inside it, so the swap silently falsifies S09's *"no first-paint jump"* claim. Thirteen mutations, one per assertion, all red.

  **S06's acceptance criterion says *every* secret input, and it could not have held.** The attributes were in fact all present in source (9 secret inputs across 6 admin pages), but three pages had nothing pinning them (`WebhooksPage` HMAC signing secret, `SyncPlayPage` create + join passwords) or only half (`PluginsPage` asserted `autocomplete` and not one of the four `data-*` hints), and `UsersPage`'s profile Set-PIN — the page's *second* secret input, two clicks deep — was never reached. Those are now guarded per page, each with a negative case so the hints are not blanket-applied to the non-secret field beside them. The load-bearing addition is `src/pages/admin/adminSecretInputs.test.ts`, the recurrence guard the AC actually needs: per-page tests can only pin fields that exist *today*, so a newly-added `type="password"` on any admin page would ship bare and every one of them would still pass. It scans the admin SFC source for every secret input — including pages with **no test file at all** (`TranscodingSettingsPage.vue`, `WebhookLogsPage.vue`) — and asserts `autocomplete="new-password"` plus all four password-manager opt-outs on each. Proven by adding exactly that: a bare `<input type="password">` on `TranscodingSettingsPage.vue` is caught by **one** test in the whole 4,203-test suite, and that test did not exist before this change. The scanner is itself proved non-inert rather than assumed — it asserts it found the 9 known inputs across the 6 known files, and a *"the detector itself"* block feeds it fixtures (bare input, the pre-S06 `autocomplete="off"`, each hint removed one at a time) and asserts it reports exactly the right violation. Its tag extractor is quote-aware on purpose: a naive `/<input[^>]*>/` truncates at the `>` in `v-if="len > 0"` and silently passes every attribute after it.

  **S02 was met for movies and completely unpinned for series.** A series renders `SeriesDetail`, not `MediaDetail`, so the merged metadata-match action has a second, independent copy of every binding — and three mutations survived green: `SeriesDetail.vue`'s `@refresh` re-emit, and both `@refresh="onMatch"` and `@match="onMatch"` on the page's `SeriesDetail`. The series ⋯-menu "Match metadata" entry and the series hero button could each stop opening the match modal with no red test. Their siblings `@edit-metadata`/`@explore-data` were pinned by S15; the S02 pair was skipped. The movie half *was* genuinely pinned (both bindings red under the same mutation), as was "one menu entry remains" (re-adding `{ label: 'Refresh metadata' }` and duplicating the single `matchMetadata` entry are both red).

  **S04's second AC bullet — *"existing `[open]` CSS applies correctly"* — was unpinned** while its first was fine. Deleting the whole `.admin-libraries__help[open] .admin-libraries__help-summary { margin-bottom: var(--space-3) }` rule left 4,205 tests green. That rule is precisely what S04 made load-bearing: before S04 the panel shipped collapsed so `[open]` was the exception, and S04 made it the default rendering on every page load. Guarded with its complement — the base summary rule must *not* carry the same margin, or the `[open]` rule is a no-op and "applies correctly" is vacuously true.

  **S03 and S07 needed no change and got none.** S03: re-adding `{ label: 'Like' }` to the builder is red, re-adding the `MENU_LABELS.like`/`.dislike` *keys* alone is separately red (both halves of the guard mutate), and unhooking `ThumbRating`'s `@cycle` from `setLike` is red in both `MediaDetail` and `MediaCard` — so "menu no longer offers Like/Dislike" and "thumb widget behavior unchanged" are each genuinely pinned; `UserRatingPicker.vue`/`RatingBadge.vue` still have zero importers, so the deferred-dead-code note remains accurate. S07: reverting the rail title to `"Favorites"` turns six `BrowsePage` tests red.

- **`MusicArtist`, `MusicAlbum` and `MusicTrack` are now named type exports of the package root (plan_updates.md — S144).** The barrel already re-exported every book row type (`BookDetail`, `BookListItem`, …) and every audiobook row type, but for music it carried only the four page envelopes (`MusicPageParams`, `MusicArtistsResult`, `MusicAlbumsResult`, `MusicTracksResult`) — so `import type { BookDetail } from '@phlix/ui'` worked while `import type { MusicAlbum } from '@phlix/ui'` failed with `TS2305: Module has no exported member`, and the README had to instruct readers to name a music row structurally as `MusicAlbumsResult['albums'][number]`. No type's shape changed; this is purely a widening of the exported surface to bring music to parity with the other two media families. The README paragraph that documented the old restriction has been corrected.

  **`dist/` was rebuilt in the same commit, and that is the load-bearing half.** `@phlix/ui` ships by tag tarball with `"files": ["dist"]`, a **tracked** pre-built `dist/`, and **no `prepare` hook** — so a consumer's `import type { MusicAlbum } from '@phlix/ui'` resolves against `dist/index.d.ts`, never against `src/index.ts`. An export added to source and not rebuilt typechecks inside this repo and still fails for every consumer, which is strictly worse than not adding it. `src/__tests__/dist-music-type-exports.test.ts` now reads the shipped declaration file and fails if the two ever drift apart again; it was written **before** the fix and was red against the then-current `dist/` (`expected [] to include 'MusicArtist'`), alongside the source-side `vue-tsc` failure the consumer would have seen.

  Two unrelated `dist/` deltas came along with that rebuild and are noted so nobody hunts them: `dist/style.css` is byte-for-byte the same length with the same 3 114 rules and differs **only** in `MediaBackdropRow.vue`'s scope id (`data-v-1cd4d615` → `data-v-d60cebf8`), and the `LibraryPage` chunk rehashed (`LibraryPage-BAZHzkdn` → `LibraryPage-COsOylYd`). Both are the committed `dist/` catching up with the 6-line `MediaBackdropRow.vue` change that landed in `dbc4cadc`/`61db3784` without a rebuild.

- **A `test:coverage` script (plan_updates.md — S139, the one in-scope item that release left unshipped).** S139's core — replacing the rotting `coverage.include` allow-list with a whole-tree `src/**/*.{ts,vue}` glob — shipped in 0.98.34's cycle as `96528ba0`. What did not ship was the script that makes the measurement reproducible without hand-typing flags, which is precisely how the Music pages came to be unmeasured for so long. Verified by execution rather than by reading the config: reproducing the **pre**-S139 allow-list verbatim and running the six `src/pages/Music*` test files gives 120 passing tests, **219 files in the report and zero `src/pages/Music*` among them** — silence, not an error; on the shipped glob, **272 files are measured** and every Music page carries real numbers (`MusicArtistPage.vue` 62/62 lines = 100 %, 36/39 branches = 92.31 %; `MusicLibraryPage.vue` 132/140 = 94.29 %; `MusicPlayerPage.vue` 38/60 = 63.33 %). No explicit `--testTimeout` is set on the script: the global `testTimeout` is already 30 s, which covers the ~10× instrumentation multiplier that otherwise makes vitest 4 suppress the entire coverage report when a single test times out.

### Fixed
- **The parental-controls page could not be opened for any real profile, because the client typed a `CHAR(36)` UUID as a `number` (plan_updates.md — S209, 2026-08-04).** `ParentalControlsPage.vue` gated the entire screen on `if (queryProfileId && !isNaN(Number(queryProfileId)))`. A profile id is a UUID — `user_profiles.id CHAR(36) PRIMARY KEY` (`phlix-server/migrations/002_user_profiles_and_parental_controls.sql:6`) — and `Number('a3f2c1d4-…')` is `NaN`, so the gate was `false` for every id that exists and `true` only for a bare integer, which no profile has ever had. The page rendered "No profile selected" and issued no request at all. The failure direction was **closed**, not unsafe: the screen was inert. The gate now checks **presence only** — one non-empty, non-array value.

  **The client must not re-derive a format rule, and the server proves why.** The three endpoints behind this page disagree with each other about what a profile id looks like: `AdminProfileController::get` accepts any string and 404s an unknown one, `ProfileTagController::parseProfileId` requires only a non-empty string, while `AccessScheduleController::parseProfileId` and `StreamLimitController::parseProfileId` both demand a canonical UUID via regex. A client stricter than the **loosest** of those would refuse ids the server would serve, which is the same mistake in a new spelling. A malformed id is therefore carried to the server and comes back as a named 404/400, which S203's "Unidentified profile #\<id\>" badge already renders with the reason — strictly more informative than the blank empty state the numeric gate produced, and still closed, since every write path re-validates server-side.

  ⚠ **The existing tests pinned the bug as the contract, and the FIXTURE is what made that survivable.** The S160 suite asserted "nothing is loaded without a valid **numeric** `?profile=<id>`" and listed `?profile=abc` and `?profile=7abc` among the inputs that must fail closed — but a UUID *is* a non-numeric id, so those rows asserted the exact rejection that broke the page. `?profile=0` passed for a reason unrelated to `0` being unreal: `Number('0')` is falsy, and the same accident rejected every UUID. Underneath all of it sat a single `const PROFILE = 7`, the one shape the broken gate accepted, so no assertion in 1,600 lines could see the defect. `PROFILE` is now a genuine 36-character UUID, which re-points the **whole file** at the real shape rather than adding one UUID test beside forty numeric ones: reinstating the numeric gate now fails **103 of 113** tests in the file, where before it would have failed none.

  **Each half of the new gate was mutated separately, and one half was found to be pinned by nothing.** Deleting the array guard reds 2 tests (a repeated `?profile=a&profile=b` arrives from vue-router as an array; there is no defensible way to pick one of two ids on an access-control screen). Deleting `&& queryProfileId.trim() !== ''` initially left **all 111 tests green** — `?profile=` sets the id to `''`, which is falsy, so every downstream `if (!profileId)` and `v-if="!selectedProfileId"` behaves exactly as if it were `null` and nothing on screen differs. The check is invisible, not useless: it holds the invariant that the id is `null` or a non-empty trimmed string, never `''`, and the value's job is to be interpolated into a URL — `getProfile('')` would request `/api/v1/admin/profiles/`, the **collection** rather than a member. It is now asserted on the state directly, the only way to reach a guard with no rendered consequence, and reds on that mutation.

  **The id shapes in `api/admin/users.ts` are MIXED, and each field was checked against its own migration rather than made consistent.** Corrected to `string`: `Profile.id` / `Profile.user_id` (migration 002:6-7), `AccessSchedule.profile_id` (061:9), `ProfileTag.profile_id` (062:10), and `User.id` (server `001_initial_schema.sql:5`, hub `001_users.sql:8` — the same column `UserBandwidth.user_id` has always typed as `string`). Deliberately left `number`: `AccessSchedule.id` (`INT UNSIGNED AUTO_INCREMENT`, 061:8), `ProfileTag.id` (062:9), and both `ProfileStreamLimit` fields (`INT UNSIGNED`, 063:8-9). Migrations 061/062/063 each carry a standing note that `profile_id` was *already once* corrected from `INT UNSIGNED` to `CHAR(36)`; the sibling `id` columns were not, and "tidying" them into agreement would have been worse than the bug. Every id-taking API method widened to `string | number` — a pure widening, so no caller breaks.

  **`User.id` carried no runtime defect and is corrected for a different reason.** Unlike the profile id it is only ever interpolated into a URL — never coerced, compared numerically or sorted — so nothing mangled it; the typecheck fallout was 5 lines in one local helper. It is fixed because it feeds `createProfile()` and `listProfiles()`, and leaving the owner id typed `number` while `Profile.user_id` is `string` would leave the next reader the same false clue that produced this gate. That claim is checked rather than asserted: a new `UsersPage` test drives the profiles modal with real UUIDs on **both** the user and the profile and asserts each URL whole, and reds when `listProfiles(userId)` is mutated to `listProfiles(Number(userId))`. The shared mock's own `\d+` route matchers were widened to `[^/]+`, since a harness that only matches digits would have thrown `unexpected GET` for a real id — the test double was encoding the same assumption as the code.

  Suite: 4760 → 4766 passing, 245 files, 10 skipped. **Two server-side defects found while verifying and NOT fixed here** (they belong in `phlix-server`): `AdminProfileController::createForUser` returns `'profile_id' => (int) $newId` where `UserProfileManager::create()` is typed `: string` and returns a UUID, so the create response ships `0` (`(int)` of a UUID) — inert only because no caller reads it, and the reason `createProfile`'s return is typed `string | number` rather than `string`; and the tag endpoints drift on both the id key and the body field (server returns `{ tag_id }` / `{ schedule_id }` where the client declares `{ id }`, and reads `type` where the client sends `tag_type`).
- **The up-next queue stranded `type:"episode"` rows that carry no parsed `episode_number` on the genre-similar queue, and the test guarding S12's race fix sampled the race with a timer instead of forcing it (plan_updates.md — S12, AC audit 2026-08-02).** S12's production fix itself is intact and now proven: `applyItem()` awaits `loadEpisodeNeighbours()` first and returns early once a next episode resolves, so the genre fallback never races it.

  **The residual is a predicate split that S12 created.** `loadEpisodeNeighbours()` — like `series-grouping.episodesOf()` — calls an item an episode when `type === 'episode' || episode_number != null`, but `applyItem()` tested `episode_number` **alone**. The server really produces the difference: `MediaItemShaper.php:279` shapes `episode_number` out of `metadata.episode` and emits **null** whenever the scanner or provider parsed no episode number, while `type` comes from the DB enum independently — and such a row **is** in the ordered playback list (`compareEpisodes` sorts a missing number last within its season). Before S12 the gap was masked, because `loadQueue()` carried its own `type === 'episode'` cache lookup; S12 deleted that lookup as redundant, which it was for every row the two predicates agreed on and was not for these. The effect was a silent downgrade: no Previous/Next buttons and an up-next queue of unrelated genre matches instead of the next episode. Both call sites now share one `isEpisodeItem()` helper. Narrowing it back is red on `treats a type:"episode" row with NO parsed episode_number as an episode`.

  **The race test could not have failed for the reason it claimed.** It delayed the genre response by `setTimeout(…, 40)` and re-read the queue after `setTimeout(…, 80)` — a timing window, i.e. a sample of the race rather than the race itself, and the estate has already recorded a race test going 15/15 green against known-broken code. It is now driven by a **deferred promise the test resolves itself**, so "the slow genre response lands *after* the episode-ordered write" is forced rather than hoped for. Its negative assertion is backed by a `CONTROL` case that runs the identical gate and URL matcher against a **movie**, where `loadQueue` is the rightful writer: the request is issued, the queue stays empty while the gate is held, and releasing it writes the genre rows through — so a mis-routed mock or a dead gate cannot produce a vacuous pass. Against the pre-S12 two-writer ordering the rewritten test fails with `expected [ 'q-g1', 'q-g2' ] to deeply equal [ 'q-e2', 'q-e3' ]`; the old timer-based one is the thing being replaced.

  **`loadQueue`'s deleted duplicate cache lookup is dead by measurement, not by assumption.** Restoring it verbatim leaves all 4 423 tests green, which on its own only says no test noticed. Restoring it *instrumented* — a `console.error` on branch entry and on each of its two outcomes — logs **zero hits across the whole 235-file suite**, and the same instrumentation under the pre-S12 ordering fires (`branch-entered`, `setQueue-taken`), so the detector is live rather than broken. That matches the structure: `applyNeighbours()` derives `nextEp` and the seeded remainder from the same array and index, so `nextEp` is truthy exactly when the remainder is non-empty, and the only way to reach `loadQueue` from an episode is with an empty remainder. Deleting `applyNeighbours()`'s own seeding line turns the race, binge-cache-hit and no-episode-number tests red together — that line, not the removed lookup, is what feeds the queue.

- **`admin.test.ts`'s two `{ timeout: 30_000 }` describes were literals granting nothing; restored to real budgets (plan_updates.md — S118, AC audit 2026-08-02).** Both were left alone by S118's completion pass as an *observation* — measured 4 558 ms against ~6.6× headroom, so changing them then would have been over-generalising a fix proven only for the site that failed. The audit closes them for a different reason: they are exactly equal to the global `testTimeout` that `39092c5d` raised to 30 000 ms, so the literals read as deliberate and grant **zero**. That the option is real was verified rather than assumed — dropping the same describe to `{ timeout: 1 }` times out all three of its tests — and the slowest test in it measures **2 227 ms** under the full parallel suite (`buildHubAdminRoutes`: 527 ms). Raised to `60_000`, twice the global and 27× the measurement, and both are now covered by the new budget guard: reverting either one to `30_000` is red.

- **A global `testTimeout` raise had silently deleted three deliberate per-site overrides, and one of them was already thin (plan_updates.md — S118, completion).** Test-only change; no shipped code is touched. S118's acceptance is *"20 consecutive `npm run test:run` invocations pass on an unmodified tree"*, and it did not hold: **18/20**, with two reds, both in `src/pages/MusicLibraryPage.test.ts > paging the library (S110)` and both `Test timed out in 30000ms`, on the two slowest runs of the twenty (77 s and 82 s against a 37 s median).

  **The cause generalises beyond this test.** `vite.config.ts`'s global `testTimeout` went 5 000 → 30 000 ms in `39092c5d` (2026-08-01) — *after* S118 (`9c646fa7`, 2026-07-27) had granted three specific sites an explicit `30_000`. A global default raised to an override's own value **deletes that override**: the literal still reads as deliberate in the source and grants exactly nothing. `MusicLibraryPage.test.ts:819` was one of the three, and its own comment still said *"a longer budget than the 5 s default"*.

  **Measured, not reasoned.** A full-suite `--reporter=verbose` run that **passed** put the heavy test at **19 960 ms of its 30 000 ms budget — 1.50× headroom**, thinner than anything S118 originally fixed. Its two casualties are different in kind: that test is genuinely ~20 s of work (97 real drill-downs, each re-rendering the 97-card grid), while the other red — *"an album request abandoned by a view change…"*, which measures **117 ms** — was collateral, because vitest runs a file's tests serially in one worker and the 20 s sibling starves whatever is executing when the clock expires. So the describe gets a **60 000 ms floor** and the one heavy test gets **120 000 ms**.

  **A/B at reproducible width**, 24 CPU spinners held across both arms — control = master's `30000`, treatment = the new budgets:

  | | control (30 000) | treatment (120 000 + 60 000 floor) |
  |---|---|---|
  | run 1 | **RED — 30 306 ms** | green — 19 745 ms |
  | run 2 | green — 20 574 ms | green — **50 748 ms** |
  | run 3 | green — 18 069 ms | green — **31 525 ms** |
  | run 4 | — | green — **47 912 ms** |

  The control crossed its budget by 306 ms. **Three of the four treatment runs exceeded 30 000 ms** and passed only because of this change; the worst observed cost is 50 748 ms, so 120 000 sits 2.36× above the worst measurement and 6.0× above the typical one, and matches the budget S118 itself chose for the same "the work is genuinely this expensive" class at `src/__tests__/dist-player-split.test.ts:113`. **Deliberately not generalised:** `src/app/admin.test.ts:134` and `:164` carry the identical neutralised `{ timeout: 30_000 }`, but their subject measures 4 558 ms under the full suite (~6.6× headroom) and neither went red in any of the 27 full-suite runs recorded for this change, so they are left alone and recorded as an observation.

- **`SeriesSeasons.test.ts`'s "opens every season when `openFirstOnly` is false" could not fail (plan_updates.md — S135).** Test-only change; no shipped code is touched. The assertion was `findAll('details').forEach((d) => expect(d.attributes('open')).toBeDefined())` — an aggregate over a collection that can be empty, so with no seasons the loop body simply never ran. Proven vacuous rather than argued: mounting the same test with `seasons: []` left the file at **17/17 pass**. It now pins the cardinality (`expect(details).toHaveLength(3)`) *before* the loop, and the identical mutation is red — `expected [] to have a length of 3 but got +0`. Mutating the component instead (`SeriesSeasons.vue:102` → `return index === 0`) is also red, so the loop half still gates the behaviour in the test's title. The pin is a literal `3` and not `seasons.length` deliberately: comparing the render against the same fixture would go vacuous again in lockstep if the fixture emptied.

## 0.98.34 - 2026-07-28

### Fixed
- **On a browser that cannot decode HEVC, every `.mp4` and `.m4v` the capability probe examined whose video and audio the browser could actually decode — 13,020 of the 16,731 `mp4`/`m4v` items in the current production library — was misclassified as needing a transcode and then hung on the "Preparing…" overlay instead of direct-playing.** (Whether the probe examined a given item at all was itself race-dependent on v0.98.33 — see *Changed*. HEVC capability scopes only the `.mp4` half: the 112 `.m4v` items in that 13,020 were misclassified on **every** browser, for the container-MIME reason below. The other **3,711** were flagged **correctly**: 368 real HEVC, 3,340 AC-3, 2 MP3, 1 MPEG-4 Part 2. They hung on the same overlay for the reason in the next bullet.) The R3.8 direct-play guard asked exactly one question — can this browser decode HEVC-in-MP4 (`canDecodeHevcInMp4()`) — and applied the answer to the **whole container**: `needsTranscodeWithCapabilities()` ran that probe for `ext === 'mp4' || ext === 'm4v'` and returned "transcode" on a negative, with **no reference at all to the codec actually inside the file**, so a plain H.264 mp4 the browser plays natively was judged by whether the browser can play HEVC. `.m4v` carried a second, independent copy of the same shape: the container MIME was built by concatenation (`video/${ext}`), and `video/m4v` / `video/ogv` are MIME types no browser knows, so every probe against them — including the audio probe, which runs first — answers `''` / `supported: false` for *every* codec and reads as "undecodable" (measured, Chrome 150 / Linux: `video/m4v; codecs="mp4a.40.2"` → `''` against `video/mp4; codecs="mp4a.40.2"` → `'probably'`).

  **Scope, stated honestly:** only the **HEVC half** of the guard was browser-conditional. It fired where the browser genuinely cannot decode HEVC — Chrome/Chromium/Firefox on Linux, Windows without the HEVC extension — and on Safari and on HEVC-capable Chrome that same probe answered "can decode" and it did not fire. **The other two halves fired regardless of HEVC support.** `video/m4v` is a MIME type *no* browser knows, so the audio probe — which runs first — read "undecodable" for all 117 prod `.m4v` items on every browser, HEVC-capable or not; and the audio veto is orthogonal to HEVC decode support, so on Chrome the 3,340 AC-3 and 2 MP3 `mp4` items were flagged whether or not that Chrome carried the HEVC extension. And *not* the root cause, recorded only so the next reader does not chase it: the bare `video/mp4` `decodingInfo()` call resolves `{ supported: false }` rather than throwing on an incomplete `VideoConfiguration`, but `canDecodeHevcInMp4()` was `if (result.supported) return true;` inside a `try` and otherwise **fell through to a `canPlayType` ladder** over four real HEVC codec strings — so a `{ supported: false }` resolve and a spec-compliant `TypeError` yield the identical verdict. The `decodingInfo` behaviour is immaterial to this regression; applying an HEVC answer to a container is the defect.

  **The misclassification did not produce a transcode — it produced nothing.** The capability path set `transcodeNeeded.value = true` and started no job (see the next bullet), while `videoSrc` computes to `undefined` the moment that flag flips, so direct play was torn down and `showPreparing` went true with `tc.state === 'idle'`: a permanent "Preparing…" overlay over a file the browser could have played natively.

  The guard is now a **decodable-codec allowlist keyed on the source's real video codec** (`videoCodecPolicy()`, reading the `stream_type === 'video'` row of the `streams[]` array that `GET /api/v1/media/{id}` carries) rather than a question about the container: an **unknown/absent** codec and **`h264`** (with its `avc` / `avc1` / `x264` spellings) resolve to `direct` with no probe at all; **`hevc` / `av1` / `vp9` / `vp8` / `theora`** are capability-probed with a real RFC 6381 codec string against the container's **true** MIME type (`containerMimeForExtension()` — never `video/${ext}`, because `video/m4v` and `video/ogv` are MIME types no browser knows and probe as undecodable for *every* codec, which was a second copy of the same bug); and **any other reported codec transcodes** without a probe. That last rule closes a silent-black-screen class rather than merely restoring direct play: measured on Chrome 150/Linux, an mp4 whose video stream is undecodable but whose audio stream is fine fires **no `error` event at all** — `video.error` stays `null`, `readyState` reaches 4, `canplay`/`playing` fire and the audio plays while `videoWidth` is 0 — so `isFatalMediaError()` / `onVideoError` never see it and there is no reactive recovery. A codec that cannot be positively cleared (MPEG-4 Part 2, MS-MPEG4, MPEG-1, MJPEG) must therefore be caught up front. **Net effect on the current production library: 13,020 items change playback path** — 12,908 `mp4`+`h264`+AAC and 112 `m4v`+`h264`+AAC items go from **stuck "Preparing…" overlay → direct play**. That total is the figure on a browser that cannot decode HEVC; on an HEVC-capable one the 12,908 `mp4` items already direct-played and only the 112 `.m4v` items change, because the `.m4v` half never asked an HEVC question in the first place. (16,362 items carry `h264` *video*, but that is a different population and not the direct-play gain: the audio veto runs after the video policy and is unchanged by this release, so the 3,340 `mp4`+`h264`+AC-3 and 2 `mp4`+`h264`+MP3 items among them transcoded before and transcode now — see the next bullet.) The only prod item that the "anything else transcodes" rule newly classifies `transcode` is a single `mp4` carrying MPEG-4 Part 2, and that is an improvement in both directions: on a browser without HEVC decode it was already being flagged (and hanging), while on an HEVC-capable browser it direct-played into exactly the silent black screen described above. The audio veto (E-AC-3 / AC-3 / DTS) is unchanged and still runs on every path that has not already decided to transcode, and `.mov` still does not newly direct-play in Chrome. **`unknown → direct play` is a deliberate, bounded risk rather than a safe default — see *Notes*.**

- **Anything the capability probe flagged never got a transcode job started, so it sat on "Preparing…" forever — the probe now starts the job.** This is the half that actually ends the stuck overlay, and it is not confined to the misclassified files above: a genuinely undecodable source — real HEVC video, or an E-AC-3 / AC-3 / DTS (or MP3-in-MP4) primary audio track — reached the same dead end. On the current production library that is the other **3,711** `mp4`/`m4v` items, the ones the guard flagged **correctly**: **3,342** whose primary audio the browser cannot decode (3,340 AC-3 + 2 MP3), 368 real HEVC, and the single MPEG-4 Part 2. The 3,342 are untouched by the video-policy change above — the audio veto is unchanged, so they were flagged on v0.98.33 and are still flagged now; what changes is that the job actually starts, so they transcode and play instead of hanging. The two synchronous starts (`onMounted` and `evaluateForCurrentMedia`) have both already run by the time an async probe resolves, and nothing watches `transcodeNeeded`, so the flag was terminal: direct play gone (`videoSrc` → `undefined`), the preparing overlay up, and no job in flight. The only other route to a job was a fatal `<video>` error, which — measured — never fires for an undecodable video stream alongside decodable audio. `evaluateTranscodeWithCapabilities()` now calls `beginTranscode(videoRef.value?.currentTime ?? 0)` itself.

- **Two tests no longer fail intermittently against Vitest's 5 s default `testTimeout` (plan_updates.md — S118).** Test-only change; no shipped code is touched. Both had been observed within a few hundred ms of the limit under the full 214-file parallel run, and `npm run test:run` has gated every push and PR since the `test` job was enabled on 2026-07-26 (`.github/workflows/ui-ci.yml:20-23`, `:44`), so an intermittent red there trains reviewers to re-run until green.

  **`FilterBar.test.ts` — fixed at the cause, not with a bigger budget.** `FilterBar.vue:322` subscribes to `window`'s `scroll` in `onMounted` and unsubscribes only in `onBeforeUnmount` (`FilterBar.vue:328`), and the file called `mount` 26 times against 2 `unmount()` calls — so by the last describe roughly 24 abandoned FilterBar instances were still subscribed. The single `window.dispatchEvent(new Event('scroll'))` in *"adds is-stuck once the window scrolls past the threshold"* woke all of them, and awaiting the flush re-rendered every one: 1506 ms of that test's 1585 ms in a solo run, and **4174 ms of the 5000 ms budget** under the full suite. The cost was **not** timer-related, which is worth recording because the obvious reading of the code says otherwise — `vi.getTimerCount()` returned **0** both before and after `vi.runAllTimersAsync()`, and replacing that call with a bare `nextTick()` moved the same ~1.3 s along with it. `enableAutoUnmount(afterEach)` leaves only the test's own instance subscribed: **3259 ms → 119 ms** under the full parallel suite, with all 25 tests in the file still passing.

  **`admin.test.ts` — a longer, explicit budget, because the work is real.** `router.push` makes vue-router resolve the matched records' lazy components, and `admin.ts:63` is a genuine `() => import('../pages/admin/DashboardPage.vue')` (733 lines) beneath `AdminLayout.vue`, transformed on first use. Measured: the first navigating test spent **1223 ms of its 1245 ms inside `push`**, while a second `push` through a freshly built router took **2 ms** — the entire cost is the one-time module load, so there is no timer to fake and no wall-clock wait to shorten. Under the full suite that first push was seen at **4558 ms**, leaving 442 ms of headroom. The two describes containing real navigations now carry `{ timeout: 30_000 }` (per-describe, so a newly added navigating test inherits it), matching the existing precedent at `MusicLibraryPage.test.ts:819`, which already sets `30000` for the same reason.

  **`dist-player-split.test.ts` — a third flake, found by the 20× loop and not named in S118.** One of 20 consecutive `npm run test:run` invocations went red with **all 3987 tests passing**: the failure was `Error: Hook timed out in 10000ms` in the `afterAll` at `src/__tests__/dist-player-split.test.ts:102`, which `rmSync`s a whole throwaway Vite build output. The `beforeAll` that produces that output already carried an explicit `300_000` (line 100); the teardown was simply left on Vitest's default 10 s `hookTimeout`, even though it deletes a tree the size of the committed `dist/` (28 MB over 782 files, most of it `.map` — `vite.config.ts` sets `sourcemap: true`) while the other 213 files still contend for the disk. It now carries `120_000`.

  **`usePreferencesStore > debounces rapid changes` — not slow, but it was vacuous.** The third test S118 names needed no timeout at all: it measured **3–29 ms** across full-suite runs. Mutation testing it (S118 requires proving each test still gates its subject) showed something worse than slowness — it passed with the debounce **deleted** and the store persisting synchronously, and passed again with the `clearTimeout` on `usePreferencesStore.ts:287` deleted, i.e. it verified neither half of the behaviour in its own title. Two facts made it vacuous: `watch(snapshot, debouncedPersist, { deep: true })` (`usePreferencesStore.ts:294`) does not pass `flush: 'sync'`, so ten assignments in one synchronous loop produce **zero** watcher calls before the next `await` and the mid-loop `localStorage` read returns `null` regardless of any debounce; and Vue then **coalesces** those same-tick mutations into one watcher call, so the `clearTimeout` that does the real coalescing never ran. The test now spies on `Storage.prototype.setItem` and asserts the count, and spaces its ten changes 10 ms apart (still inside the one 250 ms window) so the watcher fires for each. Both mutants now fail it — "expected setItem to not be called at all, but actually been called 10 times" and "expected setItem to be called 1 times, but got 10 times".

### Changed
- **The capability probe now runs unconditionally, which makes the verdict on 368 production HEVC items deterministic where before the probe might not have run at all.** The watch that drives it went `{ immediate: false }` → `{ immediate: true }`, both `tracks.length === 0` early returns in `Player.vue` are gone (the watch callback's and `evaluateTranscodeWithCapabilities()`'s), and inside `needsTranscodeWithCapabilities()` the `playbackAudioTracks.length > 0` condition that used to gate the **whole** probe block now gates only the audio probe — so the video decision is taken from the detail response's `streams[]` alone, before and independently of any audio-track data. It has to be: the old watch fired only if `playbackAudioTracks` **changed after mount**, and `PlayerPage` dispatches the detail and playback-info requests concurrently, so whenever playback-info won that race the tracks were already populated when `<Player>` mounted, the watch never fired, and the guard never ran at all. The verdict used to be conditional on that race in **both** directions. Visible consequence: on a browser that cannot decode HEVC the **368** prod `hevc` mp4/m4v items (363 `mp4` + 5 `m4v`) now take the transcode branch every time, where before they could slip past the guard entirely and direct-play into the measured black-screen-with-audio; where the browser *can* decode HEVC the probe clears them and they direct-play, as they should. That is the desirable direction, but it is a real behaviour change on HEVC content, not a no-op.

- **Three user-facing strings in the playback-failure notice were reworded so it no longer blames the file.** The heading is now **“Can’t start playback right now”** (was “Can’t play this file here”), and the body copy matches on both branches: `transcodeBodyTitled` reads *“We couldn’t start playback for “{title}” right now. Please try again later.”* and `transcodeBodyUntitled` reads *“We couldn’t start playback for this title right now. Please try again later.”* (the two were *“We couldn’t prepare a playable version of “{title}” right now. Please try again later.”* and *“We couldn’t prepare a playable version of this title right now. Please try again later.”*). The old copy asserted something about the container or the codecs, but `TranscodeNotice` is shown whenever the on-demand transcode **request** failed — including when the server refused it for a reason that says nothing about the media, e.g. a parental-control block answering 404 — so the heading actively misled the viewer. The message **keys are unchanged** (`player.transcodeHeading` / `player.transcodeBodyTitled` / `player.transcodeBodyUntitled`), so a consumer that overrides them keeps its own copy; none of the four pinning consumers overrides any of the three today, so the reword lands as soon as this tag is picked up.

### Removed
- **`canDecodeHevcInMp4()` is deleted** — the container-level HEVC-in-MP4 probe described under *Fixed* above, superseded by the internal `canDecodeVideoCodec(codec, containerMime)` (which builds a real RFC 6381 codec string) plus `videoCodecPolicy()`. **This is not a breaking change for any pinning repo:** `canDecodeHevcInMp4` was a module-level export of `src/components/player/playback.ts` but was **never part of the public entry surface** — neither `src/player.ts` nor `src/index.ts` re-exported it (both use explicit named lists, and the only two `export *` in the tree reach neither playback nor any player module), it appears in **no shipped runtime bundle** (0 occurrences in all four — `dist/player.js`, `dist/phlix-ui.js`, `dist/player.umd.cjs`, `dist/phlix-ui.umd.cjs` — it survived only as a `.d.ts` declaration and inside source maps), and it has **zero consumers estate-wide**: 0 hits for `canDecodeHevcInMp4` (and for the partials `canDecodeHevc` / `HevcInMp4`, which would catch an aliased re-export) across all nine sibling repos, including the four that pin `@phlix/ui` — `phlix-server/web-ui`, `phlix-hub/web-ui`, `phlix-tizen-client`, `phlix-windows-client` — none of whose source imports the `@phlix/ui/player` entry (or any `@phlix/ui/dist` deep path) at all. Hence the **patch** bump, per the `0.x` policy in `README.md` and the same-shape precedent in 0.93.0's Removed entry. Note for anyone grepping this file: `canDecodeHevcInMp4()` is also named in the 0.80.1 entry that introduced it (*"MediaCapabilities codec probing before direct play (UI-1.3)"*); that entry is accurate as history and is deliberately left as written — **this** entry is the one that records the removal. Its six tests were retargeted onto `canDecodeVideoCodec('hevc', 'video/mp4')` rather than dropped, so the regression assertion that the probe must carry a real RFC 6381 HEVC codec string is still enforced.

### Notes
- **Two start-once guards inside `evaluateTranscodeWithCapabilities()` — a hazard created *and* closed inside this unreleased branch, which is why it is recorded here and not under *Fixed*.** It could not happen on v0.98.33: the capability path started no job there, so there was no first job to double. Now that the probe does start the job, two orderings could double-start one session — a probe opened for one item resolving after the host had swapped in another (applying the verdict to the wrong source), and a probe resolving after `onVideoError` had already flipped `transcodeNeeded` and begun a job. The function carries an **invalidation token** bumped on every entry, so a superseded probe drops its verdict instead of applying it, **and** re-checks `transcodeNeeded` *after* the await, so the job starts exactly once. The two guards cannot cover for each other (in the stale-verdict ordering `transcodeNeeded` is still `false`; `onVideoError` does not bump the token), so each is pinned by its own test that suspends a probe in flight across the state change: removing either guard reddens exactly one test across the full 214-file suite.
- **`unknown → direct play` is a deliberate, imperfect choice, and it is the one residual black-screen class left in this change.** An item whose `streams[]` arrives empty resolves to an unknown codec and, if its audio also clears the veto, direct-plays; if that item really is HEVC the viewer gets a black screen with sound and — measured — no `error` event, so there is no reactive recovery. The full account is at `playback.ts:296-322`. No prod item reaches the policy with an unknown codec from **stored** data (the 18 NULL-codec video rows sit on 14 items, every one of which also carries a codec-bearing video row at `stream_index 0` — `hevc` 10, `h264` 3, `mpeg4` 1 — and mp4/m4v items with no codec-bearing video row number **0** of 16,731), so the live exposure is a first-play race: the server's `StreamProbeBackfill` runs on the playback-info request and **replaces** an item's stream rows (delete, then re-insert one at a time) while `PlayerPage` reads the detail concurrently, so a detail read landing inside that window sees `streams: []`. That is once per item for the **79,218 of 116,325** items whose `streams_probed_at IS NULL`. The alternative — unknown → transcode — would reinstate the bug this release fixes for every item that loses the race, so closing the window belongs on the server.

## 0.98.33 - 2026-07-27

### Fixed
- **A music library's `/app/library/{id}` no longer renders the generic grid — it goes to `/app/music` (plan_updates.md — S97).** The generic library grid was the wrong surface for music: it rendered a flat dump of `artist` + `album` + `track` rows sorted by a `metadata_json` path that is **NULL on every one of them**, because the music hierarchy lives in the server's `music_*` tables and not in `media_items`. S97 settled that those tables are authoritative (`media_items.parent_id` is never written for music), which makes `/app/music` — the paged UI shipped in 0.98.32 — the only surface that reads the real hierarchy. Sending music libraries there was chosen over teaching the library grid to list artists precisely because the alternative would leave **two music browse surfaces to keep in sync**, which is the duplication S97 exists to remove.

  The redirect is a `router.beforeEach` gate, not an in-page bounce, so `LibraryPage` never mounts for a music library and the wrong grid is never painted. It runs **after** the auth decision, so it can never bypass a login bounce or a `requiresAdmin` denial — an unauthenticated deep link still lands on login with the original `/app/library/{id}` preserved. Because a library's `type` is not known synchronously on a deep link, the gate awaits the (idempotent, in-flight-deduped) libraries store: **one** round trip per session on the success path, and every failure path — no id, failed load, unknown library, no registered music route — falls through to the existing generic grid rather than to a blank page. Loop safety is explicit rather than incidental: the redirect returns `null` both for its own destination and for any route that is not `library`.

  Scoping note: there is exactly **one** music library on the reference deployment, so redirecting to the global `/app/music` loses no scoping today; per-library music scoping is deliberately not built, and the code says so rather than claiming a second library is impossible.

## 0.98.32 - 2026-07-25

### Fixed
- **The Music library showed only the first 100 of 2,197 artists, and 77 of those 100 drilled down to an empty album list (plan_updates.md — S110).** Both halves are now closed, on **every** music surface rather than only the routed page. **Paging:** `MusicLibraryPage` (the `/app/music` drill-down) fired one unparameterised `listArtists()` and rendered a bare `v-for`, so a 2,197-artist library was indistinguishable from a 100-artist one — the music endpoints serve *bounded* pages (`?limit=` is clamped server-side to `MUSIC_PAGE_SIZE` = 100) and return the true row `total`, and neither was being used. Both of that page's listings are now offset-paged with the new shared `MusicPager`, and the header count renders the endpoint's `total` ("2,197 artists"), never `artists.length`. The same 100-row cap was fixed in the **exported** pages, which any consumer mounting them would otherwise re-create: `MusicArtistsPage` (whole-library artists grid), `MusicArtistPage` (per-artist albums — three artists on the reference library hold 142 / 109 / 104 albums, so that listing needs its own pager for those albums to be reachable at all), and `MusicTracksPage`, which hand-rolled both its request (a raw `client.get` with a duplicate track normaliser) and a bare prev/next readout and so had no random access to the 293 pages of a 29,245-track library. A pager with **first / prev / page-jump `<select>` / next / last** was chosen over infinite scroll on purpose: it matches the in-repo precedent, holds exactly one page of albums in memory (an album row embeds its tracks), and puts any of 22 artist pages **one interaction** away instead of 21 sequential loads. **Drill-down:** the album list was fetched as page 1 of `/albums` and filtered *in the browser*. `/albums` is ordered globally by artist then title, so page 1 spans only ~23 of 2,197 artists — which is why 77 of the 100 visible artists drilled into nothing. `listAlbums()` now sends **`?artist=`** and lets the server filter (exact, case-insensitive, trimmed; also ~140× cheaper — 0.95 ms vs 134 ms measured on the reference library, because it resolves through `music_albums.idx_artist`), and `MusicArtistPage` does the same. `listTracks()`'s equally-broken client-side `album` filter is **gone** (the endpoint has no album filter, so it returned nothing for any album outside page 1); the "album row carried no usable track list" fallback now goes through the album **detail** route, which is exempt from the list route's per-album embed cap and is the only way to see every track of an album that exceeds it — driven by the new `tracksTruncated` flag rather than by `tracks.length`. `getAlbum()` now passes the artist too, because album titles are shared between artists (2,622 of 5,091 on the reference library) while none repeat *within* an artist, so title alone silently resolved to a different artist's album. Regression tests pin the outcome against a fake server that reimplements the endpoints' documented contract (paging, `?artist=`, global album ordering, `total`, the per-row track cap): *"walks every artist page and covers all 2,197 artists exactly once"* walks all **22** pages and asserts 2,197 distinct artists in exactly 22 requests (offsets tiling with no gap and no overlap); *"every artist on the LAST page drills down to its own, correct albums"* performs **97 real drill-downs** and asserts none came back empty, each returned exactly its own albums, and all 97 requests carried `artist=`; *"page 1 of `/albums` spans a handful of artists — so client-side filtering CANNOT work"* pins the mechanism; and *"asks for one page and shows the DB total, not the page length"* pins the count line.
- **A failed page no longer became a dead end — a hazard the new pager itself introduced.** Discarding the rows on a failed page also zeroed `total`, which **removed the pager**, so an I/O blip on page 7 of 22 left an empty grid, no pager, and a false "No artists" with no way back. All four listings now share one policy: a failed page keeps its rows, its `total` **and** its `offset` and shows a banner above the listing, so the user stays exactly where they were and can retry or page away. A *first*-load failure is deliberately **not** uniform (three shapes, because each surface owns a different amount of the screen — a banner over a blank listing area on `MusicLibraryPage`/`MusicTracksPage`; the error *inside* the listing area with its own message on `MusicArtistsPage`, which is a whole route rather than one panel; and a whole-page replacement on `MusicArtistPage`, via a second ref so that an album-page blip stays a banner); the canonical note lives on `MusicLibraryPage.loadArtists` and the others point at it. In every shape the empty state yields to the error, so a failure never renders as "No artists" — a lie about the library.
- **A page the user navigated away from no longer writes its result into the view they moved to.** `MusicLibraryPage` clears the error banner synchronously on every view change, but a rejected request's `catch` runs *later*, so an album page still in flight when the user clicked Back re-armed the `role="alert"` banner over the healthy artists grid — and a late album-detail resolve could repopulate the track list of an album the user had already left. A per-instance navigation generation (bumped in the one function every navigator goes through) is captured before each `await` and re-checked before each write, so an abandoned load drops both its rows and its error. `loading` is deliberately left **unguarded** in the `finally` blocks — returning to the artists grid does not re-fetch, so a guarded reset would strand the skeleton there forever — which is safe because at most one load is ever in flight; that asymmetry is pinned by a test so a future "consistency" cleanup reddens instead of stranding a skeleton.
- **`MusicTracksPage`'s search count no longer reads like a library total.** That search box filters the **loaded page** (100 of 29,245 rows), not the library, but the count rendered "N tracks" — the same phrasing as the library total — so a 12-match page of a library holding hundreds of matches read as the whole answer. While a query is active it now says **"12 tracks on this page"** (new `music.tracksOnPage` / `music.tracksOnPageOne` keys); library-wide search remains `/app/search`.
- **Four music surfaces stopped inlining their own untranslatable pluralisation.** `MusicArtistCard`, `MusicAlbumCard`, `MusicArtistsPage` and `MusicArtistPage` each carried a variant of `album{{ n !== 1 ? 's' : '' }}` — untranslatable and unformatted. All four now go through the i18n catalog with thousands separators. (Other, non-music sites of the same pattern are untouched and tracked separately.)
- **`Icon.test.ts`'s "renders every registered icon" check was iterating a hand-copied list that had drifted.** 24 of the 79 registered names — including the two new pager chevrons — were never rendered by it, so the test's own title had been false long before this work touched the file. The name→component registry moved to a new `src/components/icon-registry.ts` (internal) and the test now derives from its `ICON_NAMES`, so a newly registered icon is covered the moment it is registered, with no second list to update. `Icon.vue` still re-exports `IconName`, so nothing importing it changes.

### Added
- **`MUSIC_PAGE_SIZE`** (100) is exported from the package index, so a consumer can size its own pager to the same clamp the server applies. Its docblock records why raising it is the *wrong* lever for reaching the rest of the library: the server embeds each album's tracks in its list row and mints one HMAC-signed `stream_url` per embedded track, so a whole-library album page would carry 29,245 of them.
- **Music page-envelope types** `MusicPageParams`, `MusicArtistsResult`, `MusicAlbumsResult`, `MusicTracksResult` are exported. They carry the rows plus `total` and the `limit`/`offset` the server actually **applied** (it clamps), and — on albums — an `artist` echo of the applied filter, which is how a client can tell a filtering server from one that silently ignored the parameter. Named `…Result` rather than `…Page` because `MusicArtistsPage` / `MusicTracksPage` are page **components** this barrel already exports.
- **`MusicAlbum.tracksTruncated`** — true when an album list row's embedded `tracks` is only a prefix (the server caps the tracks it embeds per row and flags the cap). Consumers must branch on this flag, not on `tracks.length`, and fetch `getAlbum()` for the whole list. **`MusicArtist.trackCount`** is also now typed, and `albumCount` / `totalTracks` carry docblocks marking them TRUE counts rather than the length of any embedded list.
- **18 new `music.*` i18n keys** for the paged listings: `artistsTotal[One]`, `albumsTotal[One]`, `tracksTotal[One]`, `tracksOnPage[One]`, `showingRange`, `pageOf`, `firstPage`, `prevPage`, `nextPage`, `lastPage`, `jumpToPage`, `pageLoadFailed`, `pagination`, `paginationOf`. Singular and plural are **separate keys** because the message resolver interpolates but does not pluralize.
- **Two Lucide icons**, `chevrons-left` / `chevrons-right`, for the pager's first/last controls.

### Changed
- **Signature change on three exported `ApiClient` methods.** `listArtists()`, `listAlbums()` and `listTracks()` now take an options object (`{ limit, offset }`, plus `{ artist }` on `listAlbums`) and return a page **envelope** instead of a bare array; `getAlbum(title, artist?)` gained the disambiguating artist; and `listTracks()`'s `album` argument was **removed** rather than deprecated, so the broken client-side filter cannot be reused. There were no callers outside this repo when this landed (checked against `phlix-server/web-ui` and `phlix-hub/web-ui`), but it is a breaking change in an exported class — pin an exact tag and read this entry before upgrading.
- **`music.of` is deprecated** (marked in the catalog, not removed): it existed for `MusicTracksPage`'s hand-rolled "N – M of TOTAL" readout, which the shared pager's `music.showingRange` / `music.pageOf` replaced. Overriding it now changes nothing; it is kept so an existing consumer override does not become a typecheck error.

### Notes
- **What is *not* verified.** The 2,197 / 5,091 / 29,245 / 142 / 2,622 figures are exercised against a **fake server that reimplements the endpoints' documented contract**, not against production or any real database — this is a browser package, and the reference library was mid-rescan. That is a strong contract test and a weak integration test: if the real server's `?artist=` or `total` behaviour differs from the documented contract, these tests will not notice. A click-through on `/app/music` after deploying the server-side half remains the only end-to-end confirmation.
- **The native clients are unaffected and still show the first 100 rows.** `phlix-tizen-client`'s music store calls `/api/v1/music/artists` and `/api/v1/music/albums` through its own raw `client.get` with no `limit`/`offset` and never reads `total`, so it does not consume these helpers and no tag can fix it for free; that is tracked as its own work item.
- **One known, deliberately unpinned guard:** `MusicPager`'s `if (props.disabled) return;` is not covered by any test, because Vue Test Utils' `trigger()` short-circuits on a `disabled` element — no test can deliver the click the guard exists to reject. In a browser the gate is the HTML `disabled` attribute anyway, so the JS guard is defence-in-depth; it is left uncovered rather than faked with an assertion that would pass for the wrong reason.

## 0.98.31 - 2026-07-25

### Added
- **Alternate library views: a full-width list row and a wide-backdrop hero strip (updates.md — S68, S69).** These are the first two `viewMode` renderers filling the seam S67 left in `LibraryPage`'s single `MediaGrid` mount. **Both keep exactly one `MediaGrid` mount** — pagination, virtualization and `need-range` are unchanged, and the windowing math is parameterized rather than overridden in CSS.
  - **`MediaListRow.vue` (S68)** — a full-width row: poster column left, title + meta strip (year · cert · runtime · genres) + clamped overview right. The poster column **composes a real `MediaCard`** (via a new `hideCaption` prop) so the row inherits the blur-up poster, badges, resume bar, stretched link and the whole hover action overlay (Play, rating, favorite, watched, info, ⋯ menu, admin Match) with no duplicated logic, and re-emits all ten `MediaCard` host events — necessary because filling `MediaGrid`'s `#card` slot bypasses its own wiring. `virtual-grid.ts` gains `computeFixedRowHeight()` + `LIST_ROW_POSTER_WIDTH` / `LIST_ROW_HEIGHT`, because a list row is **not** a 2:3 poster: `computeRowHeight()` applies `POSTER_RATIO` to the card width, which for a one-column row reserves a row ~10× too tall and desyncs `padTop` / `totalHeight` / `need-range`. `MediaGrid.vue` gains `columns` / `rowHeight` props that parameterize the windowing math **and** the inline grid template together, and a pinned row height also pins not-yet-loaded placeholder cells so a skeleton cannot outgrow its reserved row. `LibraryPage.vue`'s `v-else` `MediaCard` branch stays **unconditional** on purpose: `viewMode` is deliberately unsanitized, so it is the only branch that still renders items for an out-of-union persisted value.
  - **`MediaBackdropRow.vue` (S69)** — a horizontally-scrolling strip of wide backdrop cards with a caption overlay, an ambient wash sampled from the artwork, a narrow-viewport arm, and honest empty / loading / no-backdrop states (no fabricated placeholder that reads as real content). Backdrops are sourced at **row size** rather than reusing the full-size hero image, using the **endpoint-scoped** shape from S101's list contract (`MediaItemShaper`'s row-sized backdrop + srcset) rather than assuming the detail-view shape.

### Fixed
- **The S69 ambient bleed was silently clamped by the design system's own image reset.** `@phlix/tokens`' global `img { max-width: 100% }` made the strip's `calc(100% + 6px)` collapse back to the container width, so `left: -3px` won over `right` and the image ended **3px inside** the strip — the exact inverse of the intent, and invisible because the guard asserted only that the declaration was *present*. Fixed with `max-width: none; max-height: none;` on the filtered image, scoped to `.media-backdrop-row__img[data-v-hash]` (specificity 0,2,0), which matches **exactly one** element in the package — a decorative `alt=""` backdrop whose job is to exceed its box. Verified in Chrome 150: as-shipped `1366×306`, overhang `3/3/3/3`; with the fix reverted `1360×306`, overhang `3/−3/3/3`. The replacement guard asserts the **measured effect on all four sides** and is pinned by a cascade alarm that fires if `@phlix/tokens` ever starts clamping height.

## 0.98.30 - 2026-07-23

### Added
- **The admin Users page gains a per-user relay bandwidth-throttle + monthly-quota control (updates.md #50 — S41 deferred UI follow-up).** The S41/S42/S43 backend shipped the enforcement + the admin endpoints (`GET /api/v1/admin/users/{id}/bandwidth`, `PUT …/quota`, `PUT …/throttle`) but there was **no** UI to drive them — quota/throttle were API-only. `pages/admin/UsersPage.vue` now adds a **"Relay"** row action that opens a **Relay limits** modal. This surface is **hub-only**: the shared `UsersPage` is a `commonAdminPage` rendered in BOTH the media-server and hub admin consoles, but only the hub serves the relay quota/throttle sub-routes (the media server's `AdminUserController` serves `/api/v1/admin/users*` without them), so the Relay action renders **only when `phlixConfig.app === 'hub'`** — the same backend-capability seam `mediaApiBaseFor()` uses, not a branding branch. Opening the modal loads the user's current rollup from `GET …/bandwidth` and preselects: the **bandwidth throttle** (a dropdown of the allow-listed levels — **Unlimited / 1 / 3 / 5 / 10 / 20 / 50 Mbps**, default 3 Mbps, wired to `PUT …/throttle`) and the **monthly quota** (download + upload byte caps entered in GiB, and a max-concurrent-streams cap; `0` = unlimited, wired to `PUT …/quota`), plus a read-only view of the bytes streamed this period. Client-side validation mirrors the hub's `UserQuotaController` bounds (byte caps ≤ 1 PiB, streams ≤ 1000) so out-of-range input is rejected before it round-trips to a 400, and — because the throttle and the quota are **independent** hub endpoints/stores — **Save PUTs only the endpoint(s) that actually changed** (no spurious `user.quota.set` / `user.throttle.set` audit entries), toasting a friendly message on any admin-gated 4xx. Change detection compares each input **string** against the value seeded when the modal opened (not re-parsed GiB→bytes vs the loaded bytes), so a quota byte cap set **outside** this UI that isn't exactly GiB-representable is never mistaken for an edit on a no-op Save (which would otherwise fire a spurious drifted `PUT …/quota`). `api/admin/users.ts` gains the typed wrappers `AdminUsersApi.getBandwidth()` / `setThrottle()` / `setQuota()` (each normalizing the rollup so a string/partial wire payload can't leak `NaN`), the `UserBandwidth` / `SetQuotaInput` types, and the `DEFAULT_THROTTLE_BPS` / `THROTTLE_BPS_OPTIONS` / `THROTTLE_BPS_LEVELS` constants (mirroring `UserQuotaController::ALLOWED_THROTTLE_BPS`), all re-exported from the package index. Regression tests assert the Relay action is **absent on the media server** and present in the hub, that opening it loads + preselects the current throttle/quota, that Save PUTs the changed throttle-only / quota-only / both (and PUTs nothing when unchanged), that out-of-range quota / stream input is rejected without a PUT, and that load / save failures surface a toast.

## 0.98.29 - 2026-07-23

### Changed
- **The admin Remote Access "Relay Tunnel" controls now reflect the REAL tunnel instead of a fake `{success:true}` (updates.md #39 — S39, @phlix/ui half).** The S39 server-half (phlix-server PR #549) replaced the dead in-HTTP-worker relay object — whose Enable/Disable/Ping were no-ops that always returned `{success:true}` while the real tunnel ran in a separate fork with no live control channel — with honest endpoints that read the relay fork's PERSISTED state file and toggle a boot-time kill-switch. `pages/admin/RemoteAccessPage.vue` is reframed to consume those honest shapes. **Status:** the Relay Tunnel panel now surfaces the real `connected` / `active` state PLUS the two levers that actually govern the tunnel — **Enrolled** (a paired hub is required to connect) and **Kill-switch** (`disabled`, the effective operator-OR-`PHLIX_RELAY_DISABLED` state) — and, when the tunnel is down, the **persisted "why it's down" reason** the server now records (`lastConnectError` + `lastConnectErrorAt`), so an operator can see e.g. a TLS-handshake-to-a-plaintext-port failure without shelling into fork logs. The collapsed summary reads `Connected` / `Disconnected` / `Disabled` / `Not paired` honestly rather than always claiming a connection. **Enable / Disable:** these are now "takes effect on reload" levers, not an instant start/stop — the panel carries an always-visible notice saying so, the Enable/Disable button is chosen by the **kill-switch** state (not the transient `connected` flag), and each action surfaces the server's own `message` (including the honest case where **Enable cannot clear an env-forced `PHLIX_RELAY_DISABLED`**, shown as a **warning** toast that says the tunnel stays disabled until the env var is removed) instead of implying the tunnel is now running. **Ping:** shows the last **persisted** round-trip `latencyMs` with its `latencySource` context, and **handles `latencyMs === null` gracefully** ("Not measured yet") — it stays null until the S40 heartbeat writes land — and handles the **409 not-connected** response by surfacing the server message + last-connect error (and refetching status) rather than a generic failure. The `api/admin/remoteAccess.ts` types are widened to the honest contract: `RelayStatus` gains `reconnectAttempts` / `activeSessions` / `lastDisconnectTime` / `lastConnectError` / `lastConnectErrorAt` / `disabled` / `enrolled` / `updatedAt` (keeping `endpoint` / `establishedAt` for back-compat), a new `RelayControlResponse` (`{ success, disabled, enrolled, takesEffectOnReload, message }`) types Enable/Disable, `RelayPingResponse` becomes `{ success, connected, active, latencyMs: number | null, lastHeartbeatAt?, latencySource? }`, and a new `RelayPingNotConnected` types the 409 body. The **Network Health** panel is unchanged (it is fed by the separate S40 backend). Regression tests assert the reframed status fields render, the reload notice is shown, Enable/Disable surface the server message (and the env-forced warning), Ping renders a real latency, degrades gracefully on `null` latency, and handles the 409 not-connected path with its persisted reason.

## 0.98.28 - 2026-07-23

### Added
- **A "Next Up" home rail now surfaces the next unwatched episode for every series you've started, positioned immediately after Continue Watching (updates.md #43 — S37).** `pages/BrowsePage.vue` gains a **Next Up** `MediaRow` fed by the **`GET /api/v1/users/me/next-up`** endpoint shipped in **S36** — a **per-user** list scoped to the active profile that, for each series with an in-progress or recently-completed episode (on the `playback_state`-only watched signal), resolves the NEXT unwatched episode in `(season, episode)` order, most-recently-touched series first. The server already shapes each row through `MediaItemShaper::shape()` — the response is a **superset of the Continue Watching item shape** (adds `series_id` / `series_name`, with `position_ticks` / `duration_ticks` = 0 because a Next-Up pick is a fresh episode) — so the payload arrives already in the `MediaItem` shape and needs **no** client-side field remapping. The new shared **`api/nextUp.ts`** helper (`fetchNextUp(client, { limit })`) simply unwraps the `{ items }` envelope and defends a malformed payload to `[]`, mirroring the `api/mostWatched.ts` / `api/recommendations.ts` convention. The rail is modelled exactly on the sibling **Recommended** / **Most Watched** rails: its own `nextUpItems` / `nextUpLoading` / `nextUpError` refs, a memoized `ApiClient` (`nextUpClientFor`), a `loadNextUp()` loader wired into both `onMounted` and the `apiBase` `watch`, and a `showNextUp` computed that keeps the rail **hidden when empty / while loading / on error** (`v-if` + `hideWhenEmpty`) exactly like the siblings. It is positioned **immediately after Continue Watching** — its natural sibling (CW resumes the in-progress episode, Next Up queues the next fresh one): Continue Watching → **Next Up** → My List → Recommended → Most Watched → configured shelves → per-library rails. **Critically, the shaped rows carry NO per-user `user_data` block** (`shapeNextEpisode()` passes no `user_data` key to the shaper), so — exactly as the Most Watched / Recommended rails do, and per the S32 state-wipe lesson — `loadNextUp()` calls **`remember()` only** (registry push for admin metadata-match / poster-pick reconciliation) and **never `userItemData.hydrate()`**: hydrate would REPLACE existing store entries with all-false defaults, racing the Favorites / Continue-Watching loaders and transiently wiping favorite/watched/rating badges for an item that is both a favorite (or watched/rated) AND a next-up pick. It carries the same card-action handlers as the other rails. Regression tests assert the rail renders items from `GET /api/v1/users/me/next-up` (and actually hits that endpoint), sits directly after Continue Watching and before My List, hides when there's nothing to watch next, and does NOT overwrite existing `useUserItemDataStore` entries (no state-wipe race — asserts `remember()`, not `hydrate()`, on the pre-shaped rows).

## 0.98.27 - 2026-07-23

### Fixed
- **Posters past the first ~24 no longer stay stuck as gray skeletons until you scroll (updates.md #34 — S35).** Per the plan's repro-first mandate, a new integration test (mounting `MediaGrid` wired to a real `useMediaStore` exactly like `LibraryPage.vue`) pinned the actual mechanism — which turned out to be neither pure timing nor the native lazy attribute, but a **stale window cache** in `MediaGrid.vue`. `visibleItems` memoised its rendered slice keyed only on `startIndex`/`endIndex`, but on-demand paging fills skeleton slots by **replacing `items` with a new array WITHOUT moving the scroll window** (`useMediaStore.placePage`); a cache hit then kept returning the previously-computed slice — still holding `null` for the just-loaded indices — so those posters rendered as skeletons until a scroll incidentally shifted the band and busted the cache (exactly the reported "stuck until you scroll"). The computed now reads `props.items` up-front so it **always tracks the array as a reactive dependency** (even on a cache hit) and adds the array identity to the cache key, so a fill re-slices immediately while a pure scroll tick (same array, same band) still skips the work. Two secondary hardening changes ship alongside the root-cause fix: (a) **`MediaCard` gains a `lazy` prop (default `true`)** and `MediaGrid` passes **`:lazy="false"`**, dropping the redundant native `loading="lazy"` on grid posters (the JS windowing already gates rendering, and native lazy over `transform`-repositioned cards is a known browser-timing stall trigger) — every other host keeps native lazy-loading; and (b) **`useMediaStore.ensureRange`'s failed page fetch is no longer silently swallowed** — it now retries a small **bounded** number of times (3 attempts, short backoff, never an infinite loop) and, only once every attempt is exhausted, surfaces a **single** toast (re-armed after any later success) instead of stranding the slots as skeletons forever. Regression tests assert: `need-range` fires on mount and `ensureRange` fills posters past #24 with **zero** scroll events (and the grid reactively renders them); grid posters carry no `loading` attribute while standalone cards keep `loading="lazy"`; and the bounded retry recovers a transient failure, caps at 3 attempts, and toasts exactly once.

## 0.98.26 - 2026-07-23

### Changed
- **The in-window (non-native-fullscreen) player can now go chrome-less and fill the whole viewport — an in-app "theater mode" (updates.md #34 — S34).** Three coordinated, strictly-gated layout changes let the player own the browser window without touching native OS fullscreen (which already works) or any playback logic. (1) **Route flag:** the built-in `player` route (`app/createPhlixApp.ts`) gains **`meta: { fullBleed: true }`** — a route-level opt-out of the shell chrome. (2) **Shell mapping (theater-gated):** `PhlixApp.vue` computes **`isFullBleed = route.meta?.fullBleed === true && playerUi.theaterActive`** — the chrome removal is gated on BOTH the player route (the `meta.fullBleed` scoping guard) AND the shared theater-active state (the SAME trigger as the 100dvh stage growth), read from a tiny new **`usePlayerUiStore`** — and binds **`:class="{ 'shell--flush': isFullBleed }"`** onto `<AppLayout>` (the class falls through to the shell root `.shell`). The player's existing **`@theater`** toggle stays the single source of truth: `PlayerPage.vue` mirrors it into `usePlayerUiStore().theaterActive` and **resets it to false on unmount / route-leave** (so a later non-theater visit can't inherit a stale `true`; it persists across binge/up-next navigation, which reuses the page instance). (3) **Chrome removal:** `AppLayout.vue` adds a **NON-scoped** `<style>` block whose every selector is anchored under **`.shell.shell--flush`** — `.shell.shell--flush .shell__bar { display: none }` and `.shell.shell--flush .shell__main { padding: 0 }`. The non-scoped block is required because `.shell--flush` is a fallthrough class and the rules must reach the shell chrome; the `.shell.shell--flush` prefix (three classes) also outranks the scoped `.shell__bar[data-v]` / `.shell__main[data-v]` selectors regardless of source order. Because `meta.fullBleed` lives ONLY on the player route, `.shell--flush` is **impossible on any other route** (no leak); and because it is AND-ed with the theater state, it is **absent on the default (non-theater) player view too** — that view keeps its shell header + normal padding exactly like before — so the rules are **inert everywhere else** and the default shell layout is byte-identical. Entering theater removes the chrome AND grows the stage to 100dvh **together**; leaving theater restores both. Fixed-position overlays (**MiniPlayer**, **CommandPalette**) live outside the `.shell__main` flow, so hiding the bar / zeroing the padding never hides or shifts them. Separately, the in-player **"theater" toggle** (the existing `@theater` control, unchanged trigger) now actually fills the viewport: `Player.vue`'s `.player.is-theater` releases the default **`aspect-ratio: 16 / 9` + `max-height: 90vh`** lock and grows to **`height: 100dvh`** (with a `100vh` fallback for engines without `dvh`), and `PlayerPage.vue`'s `.player-page.is-theater .player-page__stage` grows to the same. `object-fit: contain` on `.player__video` is preserved, so the frame is letterboxed — never cropped or stretched. The **default (non-theater) player still shows at 16:9 / 90vh**; only the theater toggle grows it. Regression tests assert the shell gains `shell--flush` on the `fullBleed` player route and NOT on a normal route (no leak), that the flush CSS hides the bar + zeroes the main padding while the default shell keeps both, that MiniPlayer/CommandPalette still mount under `shell--flush`, and that the theater CSS uses 100dvh full-bleed sizing while the default keeps the 16:9/90vh cap.

## 0.98.25 - 2026-07-23

### Added
- **Admins can now toggle TMDB box-set auto-collection generation on/off per library from the library edit UI (updates.md #33 — S33, @phlix/ui half).** `pages/admin/LibrariesPage.vue` gains an **"Automatically generate collections from TMDB box sets"** `Switch` in the add/edit library form, shown **only for `movie` libraries** (mirroring how the `series_per_directory` toggle is gated to `series` libraries — TMDB box sets are a movie concept, and the server's scanner only syncs collections for movie items). This is a **zero-new-endpoint** change: the flag rides the EXISTING create/update payload. It reads from the effective **`auto_collections.enabled`** block the server-half (PR #545) now surfaces on every library row via `LibraryRow::toArray()`, and — matching the server's default-when-absent = **enabled** (`LibraryRow::autoCollectionsEnabled()`) — the toggle shows **checked by default** for libraries that never stored the flag (an absent block is treated as `true`). On save it sends a bare boolean **`autoCollections`** at the body top level (which `LibraryController::applyAutoCollections()` accepts and persists as the canonical `{ enabled: bool }`, merged so unrelated option keys survive). Persistence is **dirty-gated** exactly like the artwork-type / metadata-priority editors: the flag is included in the POST/PUT body **only when the admin actually flips it**, so an untouched form never rewrites the stored value. The `Library`, `CreateLibraryInput`, and `UpdateLibraryInput` types in `api/admin/libraries.ts` gain the `auto_collections` read block and the `autoCollections` write field. Regression tests assert the toggle is movie-only, seeds checked when the payload has no `auto_collections` block, reflects an explicit `auto_collections.enabled=false`, sends `autoCollections: false` / `true` when flipped off / back on, and is omitted from the update body when untouched.

## 0.98.24 - 2026-07-23

### Added
- **A "Most Watched" home rail now surfaces the existing server-wide most-watched aggregate on the Browse page (updates.md #32 — S32).** `pages/BrowsePage.vue` gains a **Most Watched** `MediaRow` fed by the existing **`GET /api/v1/media/most-watched`** endpoint (shipped in S31) — a **GLOBAL, all-time trending** list (the media items most-watched across the WHOLE server, from `StatsCollector::getTopMedia`; the SAME cross-user list the admin Top Media report reads), **NOT** a per-user history — so this is a **zero-backend-change** reuse of the existing endpoint, not a new API. The server already shapes each row through `MediaItemShaper::shape()` exactly like `GET /api/v1/media` (poster/artwork signed URLs re-minted at response time), so the payload arrives already in the `MediaItem` shape and needs **no** client-side field remapping — the new shared **`api/mostWatched.ts`** helper (`fetchMostWatched(client, { limit })`) simply unwraps the `{ items, total, limit, offset }` envelope and defends a malformed payload to `[]`, mirroring the `api/recommendations.ts` convention (S26). The rail is modelled exactly on the sibling **Recommended** / **Favorites** rails: its own `mostWatchedItems` / `mostWatchedLoading` / `mostWatchedError` refs, a memoized `ApiClient` (`mostWatchedClientFor`), a `loadMostWatched()` loader wired into both `onMounted` and the `apiBase` `watch`, and a `showMostWatched` computed that keeps the rail **hidden when empty / while loading / on error** (`v-if` + `hideWhenEmpty`) exactly like the siblings. It is positioned immediately after "Recommended" (Continue Watching → My List → Recommended → **Most Watched** → configured shelves → per-library rails), carries the same card-action handlers as the other rails, and its items are hydrated into `useUserItemDataStore` and pushed into the shared `registry` so admin metadata-match / poster-pick reconciliation covers it too. NOTE: the rail may look sparse or empty until playback stats warm up (post-S30/S31) — the hide-when-empty guard handles the empty case gracefully. Regression tests assert the rail renders items from `GET /api/v1/media/most-watched` (and actually hits that endpoint) and hides when nothing has been watched yet.

## 0.98.23 - 2026-07-23

### Added
- **A "Recommended" home rail now surfaces the existing because-you-watched engine on the Browse page (updates.md #26 — S26).** `pages/BrowsePage.vue` gains a **Recommended** `MediaRow` fed by the existing **`GET /api/v1/me/recommendations`** endpoint — the SAME endpoint the standalone `RecommendationsPage.vue` already uses — so this is a **zero-backend-change** reuse of the recommendations engine, not a new API. To avoid duplicating the fetch, the recommendation fetch + `MediaItem` mapping were extracted from `RecommendationsPage.vue` into a shared **`api/recommendations.ts`** helper (`UserRecommendation` type, `recommendationToMediaItem()`, and `fetchRecommendations(client, { limit })` which unwraps the `{ recommendations }` envelope and defends a malformed payload to `[]`); both the standalone page and the new rail call it, and the page's own UX is unchanged. The rail is modelled exactly on the existing **Favorites/"My List"** rail: its own `recommendedItems` / `recommendationsLoading` / `recommendationsError` refs, a memoized `ApiClient` (`recClient`), a `loadRecommendations()` loader wired into both `onMounted` and the `apiBase` `watch`, and a `showRecommended` computed that keeps the rail **hidden when empty** (`v-if` + `hideWhenEmpty`) exactly like the sibling rails. It is positioned immediately after "My List" (Continue Watching → My List → **Recommended** → configured shelves → per-library rails), carries the same card-action handlers as the other rails, and its items are pushed into the shared `registry` so admin metadata-match / poster-pick reconciliation covers it too. Regression tests assert the rail renders items from `GET /api/v1/me/recommendations` (and actually hit that endpoint) and hides when the engine returns nothing.

## 0.98.22 - 2026-07-23

### Added
- **Nav entries can now be hidden when no library of a required type exists (updates.md #25 — S25, @phlix/ui half).** The `MenuItem` type (`app/types.ts`) gains an optional **`requiresLibraryType?: LibrarySummary['type'] | LibrarySummary['type'][]`** field, mirroring the existing `requiresAdmin` shape/handling. In `PhlixApp.vue` the `menu` computed now also drops any item carrying `requiresLibraryType` unless the viewer's loaded library list contains at least one library whose `type` matches (a single value, or ANY of an array) — evaluated by a new `hasMatchingLibrary()` helper alongside the existing `requiresAdmin` predicate. The filter is **fail-closed**: while the library list is still loading (or a load failed) `libraries.loaded` is false, so a `requiresLibraryType` entry stays hidden rather than flashing then disappearing. To give the filter data, the library-load trigger was broadened from "a `libraryLinks` item is present" to "a `libraryLinks` **or** `requiresLibraryType` item is present" (read off the RAW config menu, so a hidden `requiresLibraryType` entry still triggers the load that reveals it — no chicken-and-egg deadlock); `useLibrariesStore.load()` dedupes/caches so this never double-loads and shares the Browse page's fetch. The hub sets neither field, so it still never calls the server-only `/api/v1/libraries` (which 404s there). This is the mechanism the media server's consumer (`phlix-server/web-ui/src/main.ts`, Half B) will use to hide the **Books / Audiobooks / Photos / Music** nav entries when no matching library exists — those specific menu entries live in the consumer's `main.ts`, not in @phlix/ui's own default menu. Regression tests assert a `requiresLibraryType` entry is hidden when no matching library exists, hidden while the list is unresolved and then revealed on a match (fail-closed), and shown when any of an array of types matches — including that the load fires off a `requiresLibraryType` filter with no `libraryLinks` item present.

## 0.98.21 - 2026-07-23

### Changed
- **On the admin Settings page, a tab whose fields are ALL advanced-only now looks muted (dimmed) instead of normal while Advanced mode is off — but stays fully clickable and keyboard-operable, NOT disabled (updates.md #24).** `admin/SettingsPage.vue` gains an `isAllAdvancedGroup(group)` helper that returns true only when every field in a group is advanced-tier (it reuses the existing `isAdvanced()` tier classification — no second source of truth — and treats an empty group as not-all-advanced), and each tab is now built with `muted: !advancedMode && isAllAdvancedGroup(group)` off the existing `useSettingsPrefs` advanced-mode flag. The `TabItem` type in `components/ui/Tabs.vue` gained a **purely-visual** `muted?: boolean` field: when set the tab button gets an `is-muted` class whose CSS adds **only `opacity: 0.5`** — deliberately **no** `pointer-events` change, **no** `disabled`/`aria-disabled` attribute, and **no** tabindex change — so the tab remains fully clickable and reachable by roving keyboard nav. Crucially `Tabs.vue`'s `asOpts` (fed to `listbox.ts`'s `nextEnabledIndex`) still maps only `{value,label,disabled}`, so `muted` never reaches the nav helper and a muted-but-not-disabled tab stays reachable by Arrow/Home/End. Tests assert a muted tab has the `is-muted` class + `opacity: 0.5` styling but no `disabled` attr / no `pointer-events:none` and is still selectable by click and keyboard; that `nextEnabledIndex` still lands on a muted (non-disabled) option; and that `isAllAdvancedGroup` mutes the all-advanced `Matching` tab (not the mixed `Transcoding` tab) only while Advanced mode is off.

## 0.98.20 - 2026-07-23

### Fixed
- **The admin Settings/Services pages no longer double-pad, and the settings tab row no longer pushes the Advanced switch off-screen (updates.md #23).** Four scoped layout fixes: (1) A **dead `:deep(*)` rule** was removed from `admin/admin.css`. `admin.css` is a plain stylesheet pulled into `AdminLayout.vue` via a side-effect import, **not** a `<style scoped>` block, so Vue's SFC compiler never transforms it — `:deep()` is therefore an unknown/invalid functional pseudo-class in raw CSS, which makes the whole `.admin .admin__content > :deep(*)` selector invalid so the browser drops the entire rule. It set `max-width: none; margin-inline: 0; padding-inline: var(--space-4)` that never applied, so deleting the no-op cannot change rendering. (2) `SettingsPage.vue` and `ServicesPage.vue` **dropped their outer `max-width: 900px; margin: 0 auto` box** (they keep their own `padding: var(--space-6)`, which stays the outer gutter so content is never edge-to-edge), moving the 900px reading-width constraint onto the **inner** `.admin-settings__form` / `.admin-services__section` — removing the redundant centred box that stacked with the page padding. (3) `.phlix-tabs__list` in `Tabs.vue` gained **`flex-wrap: wrap`** so a wide tab row wraps to a second row instead of overflowing horizontally. (4) The Settings header row (`.admin-settings__header-row`) gained **`flex-wrap: wrap`** and the Standard/**Advanced** toggle (`.settings-advanced-toggle`) gained **`flex-shrink: 0`**, so the switch keeps its size and wraps onto its own line rather than being pushed off-screen when the tab row is wide. Regression tests assert the dead `:deep(*)` rule is absent from `admin.css`, that the two page roots no longer set `max-width`/`margin: 0 auto` while the inner form/section carry the max-width, that `.phlix-tabs__list` declares `flex-wrap: wrap`, and that the advanced toggle is `flex-shrink: 0` inside a wrapping header row.

## 0.98.19 - 2026-07-23

### Changed
- **The admin Libraries table's Actions column no longer wraps to a second row (updates.md #22).** In `pages/admin/LibrariesPage.vue` the low-frequency **Rescan** and **Delete** actions were moved out of the always-visible Actions cell and into the existing **More actions** (⋯) overflow menu, leaving only the primary controls inline (Edit, Scan, Match metadata, More, History). This is a pure relocation — the click handlers are unchanged: **Rescan** still queues the `rescan` op via `runOp(lib, 'rescan')`, and **Delete** still opens the existing delete-confirm modal (via the shared `deleting` ref) so its confirmation flow is preserved. Rescan sits at the top of the menu with the other scan/maintenance ops and Delete is last, flagged `danger`, alongside "Delete all items". To keep the remaining inline actions on one line the Actions column now reserves `min-width: 300px`, and the actions flex container uses `flex-wrap: nowrap` with `overflow-x: auto` so any residual overflow scrolls horizontally instead of wrapping. The page's overflow-menu and delete/rescan tests were updated to drive Rescan/Delete through the menu (asserting the delete-confirm gate still fires), and the menu-contents test now asserts the full seven-item ordering including the two relocated actions.

## 0.98.18 - 2026-07-23

### Added
- **Home media rows now have prev/next scroll arrows on pointer devices (updates.md #21).** `MediaRow.vue` gains two overlay arrow buttons that page the poster rail left/right by ~90% of the visible width via `railEl.scrollBy({ left, behavior })`. The arrows are rendered as **siblings** of the `.media-row__rail` `<ul>` inside a new, un-contained `.media-row__viewport` wrapper — deliberately **not** nested in the rail — because the rail is a horizontally-scrolling grid and its ancestor `.media-row` sets `content-visibility: auto` (layout/paint containment); positioning the arrows in the plain wrapper keeps them from scrolling with the content or being clipped. A `scroll` listener on the rail plus a `ResizeObserver` and a `window` `resize` listener track `atStart` / `atEnd` / overflow, so the **prev** arrow hides at the left edge and the **next** arrow hides at the right edge. The whole affordance is suppressed when the rail does not overflow (`scrollWidth <= clientWidth`), when `prefers-reduced-motion: reduce` is set, or on coarse-pointer / no-hover (touch) devices (`matchMedia('(pointer: coarse), (hover: none)')`) where native swipe is better. `scrollBy` uses `behavior: 'smooth'` normally and `'auto'` under reduced-motion (the arrows are hidden then anyway — this only guards a mid-click preference flip). Each button carries an `aria-label` ("Scroll left" / "Scroll right"). All matchMedia change listeners, the ResizeObserver, and the window resize listener are cleaned up on unmount. Overflow reads are guarded so the pre-layout 0×0 geometry in jsdom/SSR is a harmless no-op. Regression tests cover the no-overflow / coarse-pointer / reduced-motion hidden paths and the edge-flag behaviour (prev shown once scrolled off the start, next hidden at the end) when overflow is simulated.

## 0.98.17 - 2026-07-23

### Added
- **The icon-only quick-action buttons on poster cards now show a hover/focus tooltip naming what they do (updates.md #20).** Each glyph-only control in the `MediaCard.vue` poster action row — **Play**, **Add to / Remove from favorites**, **Mark as watched / unwatched**, **More info**, **More actions** (the ⋯ menu trigger), and the admin **Match metadata** — plus the **Like** / **Dislike** thumbs in `ThumbRating.vue`, is now wrapped in the existing `<Tooltip>` (`components/ui/Tooltip.vue`). The tooltip reuses the **exact same string** already on each button's `aria-label` (no new copy), and `:text` is bound to the dynamic label for the stateful favorite/watched toggles so the tip tracks the current state. Tooltips appear on **hover and keyboard focus** and honour `Tooltip.vue`'s built-in 300 ms open delay (not overridden). The buttons keep their own `aria-label` (the accessible name); `Tooltip` only adds an `aria-describedby` description on show, so accessibility is preserved. The default **top** placement is used because the action row sits at the bottom edge of the `overflow: hidden` poster (`.media-card__overlay` is `justify-content: flex-end`) — a top tooltip opens upward into visible poster space, whereas `placement="bottom"` would render past the bottom edge and clip. To keep the row's four-across layout exact, each `<Tooltip>` root (`.phlix-tooltip-wrap`, `display: inline-flex`) is pinned to `flex: 0 0 auto` inside `.media-card__actions` — mirroring the existing `.thumb-rating` treatment — so the `max-width: calc(4 * 32px + 3 * var(--space-1))` math is unaffected. No handler, behaviour, or button styling changed.

## 0.98.16 - 2026-07-22

### Fixed
- **The media-detail hero text now stays legible on a title that has a poster-derived ambient background but NO backdrop image (updates.md #19).** `MediaDetail.vue` renders a faint, heavily-blurred poster wash (`.media-detail__ambient`) behind the hero, but only the full-bleed `.media-detail__backdrop` path had a darkening scrim — so a backdrop-less title with a bright poster could wash out the light hero title/meta/overview. The backdrop-less ambient now gets the **same scrim treatment** as the backdrop: a new sibling `.media-detail__ambient-scrim` layer mirrors `.media-detail__backdrop-scrim`'s gradient verbatim (`top→bottom` dark bias `rgba(0,0,0,.55)→.35→var(--bg)`, plus a `left→right` `rgba(0,0,0,.55)→0` fade and a 2px backdrop blur), sized and bottom-masked to the ambient's 60vh band. It is a *sibling* rather than a child/pseudo because `.media-detail__ambient` carries `opacity:0.18` + `filter:blur(60px)`, which would crush any nested scrim to nothing. The ambient scrim is painted **only when there is no backdrop** (it is gated on the same `backdrop_url_large || backdrop_url` source the backdrop layer uses): when a backdrop is present its own `.media-detail__backdrop-scrim` already darkens the hero, so stacking the ambient scrim on top would double-darken it. As belt-and-suspenders, the hero **title**, **meta**, and **overview** gained a subtle soft-blur `text-shadow` (`0 1px 3px / 2px rgba(0,0,0,.4–.5)`) — a defined dark halo that boosts light text over a bright ambient in the dark themes (Nocturne/Midnight) and is a visual no-op behind the dark text of the light Daylight theme. Luminance-adaptive text colour was deliberately **not** implemented (overkill); this is a CSS-only legibility change with no behavioural effect. Regression tests assert the ambient scrim renders (and is `aria-hidden`) alongside the ambient for a backdrop-less title, is **absent when a backdrop is present** (so the hero is not double-darkened), and is absent when there is no poster.

## 0.98.15 - 2026-07-22

### Changed
- **The media-detail hero action buttons now follow one consistent solid / outline / ghost hierarchy, and the icon-only controls use the shared `<IconButton>` (updates.md #18).** `MediaDetail.vue`'s hero cluster previously mixed variants and hand-rolled `<button>`s. The variants are now assigned by importance: **`solid`** is reserved for the single primary action **Play**; **`outline`** marks the secondary actions **Resume**, **Play Trailer**, and **Match metadata** (Match metadata was previously `ghost`, now promoted to `outline`); and **`ghost`** is used for the tertiary toggles **Watchlist** and **Watched**. The three remaining raw `<button>`s — the ⋯ **menu trigger** and the theme-music **mute/unmute** and **stop** controls — were replaced with the shared `<IconButton variant="ghost">` component, so every hero control is now token-driven and consistent (focus ring, hover, sizing, reduced-motion) with the rest of the app. All behaviour is preserved: click handlers, disabled states, and accessibility (`aria-label`, `aria-haspopup`, and the mute toggle's `aria-pressed` via IconButton's `pressed` prop) are unchanged; the now-redundant `.media-detail__menu-btn` / `.media-detail__theme-btn` CSS was removed since `<IconButton>` supplies that styling.
- **`ThumbRating` now uses the theme foreground token for its resting wireframe glyph so it inverts correctly per theme.** The base `.thumb-rating__btn` colour was a hardcoded near-white `rgba(255, 255, 255, 0.92)`, which rendered invisibly-light on the Daylight theme; it is now `var(--text)`, matching the already-tokenised filled state and inverting correctly across Nocturne / Daylight / Midnight. Unit tests assert the hero variant hierarchy (Play=solid, Resume/Trailer/Match=outline, Watchlist/Watched=ghost), that the menu trigger and theme controls render the shared `<IconButton>` (not raw `<button>`s) with the `ghost` variant, and that `ThumbRating` no longer hardcodes the near-white rgba.

## 0.98.14 - 2026-07-22

### Changed
- **Admin settings help text is now shown inline instead of hidden behind a click-to-open popover (updates.md #16).** Every settings field in `SettingsPage.vue` that previously exposed its guidance through a `(?)` `HelpPopover` trigger now renders the same help text (and any reference links) inline beneath the control via the existing `HelpText` component, mirroring the always-visible pattern already used in `PluginsPage.vue`. All six per-field-type call sites (bool switch, int/float, enum select, JSON textarea, secret, and plain string) were converted, and the now-unused `HelpPopover` import was dropped from `SettingsPage.vue`. Admins no longer have to click each `(?)` to discover what a setting does — the explanation and its "Learn more" links are visible at a glance. `HelpPopover.vue` itself is left in place (its removal, pending a check for other usages, is tracked separately). The help-affordance unit tests were updated to assert the inline `.phlix-help-text` rendering (text + external link attributes, and its absence when a key has neither help text nor links) instead of clicking the old popover trigger.

## 0.98.13 - 2026-07-22

### Added
- **Web playback now sends an explicit "finished" signal when a title reaches its end, so completed items leave Continue Watching (updates.md #30, UI half).** When the `<video>` fires `ended`, `Player.vue::onEnded()` now calls a new `finish()` method on the shell-mounted resume reporter, which `POST`s `{ media_item_id, reached_end: true }` to `POST /api/v1/sessions/{id}/complete` (the S30 server endpoint). The server marks the item watched (flips playback state to stopped/position 0, runs the finalize/stats path), so a movie or the last episode you watch to the end no longer lingers in the Continue Watching rail. Previously only throttled `/progress` checkpoints were sent, which could leave a fully-watched title stuck near 100% in Continue Watching.
  - **Reuses the existing session — no new client, no re-auth.** `finish()` lives in `useResumeReporter` and reuses the SAME lazily-created session id and authenticated api client that the `/progress` reporter already holds. `PhlixApp` now `provide()`s its single reporter instance so the Player calls `finish()` on that exact instance (the one with the live session), rather than spawning a second reporter.
  - **Safe by construction.** `finish()` is a best-effort no-op when logged out, when there is no current media, or when playback never crossed the resume threshold (so no session was ever created — a barely-watched title is left untouched), and it swallows request failures so a finish error can never crash the player. In `onEnded()` the finish signal is guarded to fire at most once per playback-end (reset per source in `evaluateForCurrentMedia`), and it is additive — the S12 auto-play-next / up-next behaviour is unchanged. Native clients (Roku/mobile/tizen/windows) are a tracked follow-up, not part of this step. Regression tests cover `finish()` (POST shape on an active session, no-op with no session / logged out, swallowed rejection) and the Player (`finish()` invoked exactly once on `ended` with the up-next surface intact, re-armed on a media change so the next episode/replay finishes again, and no crash when no reporter is provided).
  - **The persistent mini-player also sends the finish signal.** A title watched to its end in the docked `MiniPlayer` (rather than the full Player) now fires `finish()` too. `MiniPlayer` `inject()`s the SAME shell-provided reporter instance (it is a child of `PhlixApp` below the `provide`), so it reuses the one live session — no second reporter, no competing session. Its `<video>` gained an `@ended` handler guarded by its own single-fire latch that re-arms when the docked item changes. Previously a movie or last episode finished in the mini-player could linger in Continue Watching. Regression tests cover the mini-player finish (POST path via the shared reporter, single-fire, re-arm on item change, and no crash without a reporter).

## 0.98.12 - 2026-07-22

### Added
- **The admin item ⋯-menu "Edit metadata" and "Explore item data" actions are now wired end-to-end (updates.md #15).** Both entries previously rendered in the media-item ⋯ menu but did nothing when selected. They now work on the media detail page (movie **and** series) and on all four `MediaCard` hosts — Library, Browse, Explore, and Recommendations:
  - **Edit metadata** now opens the existing `MetadataMatchModal` (via each host's `onMatch`). Post-S02 there is no separate metadata-editing API surface, so "Edit metadata" and "Match metadata" are deliberately **functionally identical** — both auto-search TMDB for the item and apply the chosen match. This known redundancy is out of scope for S15 and left as-is.
  - **Explore item data** opens a new read-only `ItemDataInspector` modal that pretty-prints the item's in-memory `MediaItem` as indented JSON with a **Copy JSON** button. It is **purely client-side** — it makes no network call and changes nothing — so it is a safe inspector reusable by every host. The clipboard copy gracefully no-ops when `navigator.clipboard` is unavailable (insecure context / jsdom). New files: `src/components/ItemDataInspector.vue` and the shared `src/composables/useItemInspector.ts`, which centralizes the open/target state so the five hosts share identical wiring. Both actions remain admin-only. Documented in phlix-docs `admin/library-management.md` ("The item ⋯ menu metadata actions"). Regression tests cover the inspector render/copy/empty states and, per host, that selecting each menu action opens the correct modal.

## 0.98.11 - 2026-07-22

### Fixed
- **A server-flagged default subtitle now shows on load without requiring a manual off/on toggle (updates.md #13).** Two owners were fighting over each subtitle `<track>`'s `mode`: the native `:default="st.default"` binding on the server-subtitle `<track>` in `Player.vue` set the track to `showing`, while the JS path (`maybeApplyServerDefault` → `player.setSubtitle` → `CaptionOverlay.rebind()` → `applyTrackModes`) set it to `hidden` for the custom overlay to paint. When the native default won the race — or when the track was already loaded at bind time and its active-at-load cue never fired `cuechange` — a server-flagged default subtitle stayed blank until the user manually toggled captions off then on to force a re-read. The native `:default` binding is now removed so the JS path is the sole owner of track `mode` (the `st.default` data field is still consumed by `maybeApplyServerDefault`, only the DOM attribute was dropped), eliminating the `showing`↔`hidden` fight. As defense-in-depth, `CaptionOverlay.rebind()` now schedules an unconditional `setTimeout(0)` re-check (`scheduleModeRecheck()`) that re-asserts `applyTrackModes` and re-reads the active cues — covering the already-loaded / no-`cuechange` case that the previous `readyState !== 2` load-listener guard skipped. The re-check only overwrites the rendered lines when cues are actually present (never blanks an already-painted cue) and is cancelled via `clearRecheck()` on unbind/unmount, so at most one timer is ever pending. Regression tests assert the tracks carry no native `default` attribute, the JS path selects the server default on load (`Captions (on)`), and the deferred re-check re-settles a competing owner and paints the first cue without a toggle.

## 0.98.10 - 2026-07-22

### Fixed
- **The in-player up-next queue now deterministically resolves to the next episode instead of racing the genre-similar fallback (updates.md #12).** When you started an episode, `PlayerPage`'s `applyItem()` fired two unawaited writers into the player queue — the episode-ordered `loadEpisodeNeighbours()` and the genre-similar `loadQueue()` — and whichever `player.setQueue()` resolved last won. A slow `/api/v1/media` genre query could therefore clobber the authoritative next-episode order, so an episode would non-deterministically fail to advance to the correct next episode. `applyItem()` now awaits `loadEpisodeNeighbours()` first for an episode and returns early once a next neighbour resolves, so the genre-similar `loadQueue()` never fires on that path and can no longer overwrite the queue. To keep the single-writer guarantee, `applyNeighbours()` is now the sole queue seeder for both the fresh series-tree fetch and the binge cache-hit path (previously the cache-hit branch set only prev/next and leaned on the racy `loadQueue` to seed the queue), and the now-redundant duplicate `seriesEpisodeCache` lookup inside `loadQueue()`'s episode branch was removed — `loadQueue()` is purely the genre fallback for movies, last episodes, and cache misses. The binge-navigation cache-hit fast path (sibling nav reseeds the queue from cache with no series-tree re-walk) is preserved. Regression tests model the race (episode with a real genre, genre fetch delayed past the immediate series-tree fetches) and prove the episode-ordered queue survives and the genre endpoint is never requested, plus binge cache-hit reseed and last-episode genre fall-through coverage.

## 0.98.9 - 2026-07-22

### Added
- **The admin Plugins page now has a catalog release-channel control (Stable / Dev), with Dev clearly marked opt-in / advanced (updates.md #27).** A `<Select>` above the plugin catalog on `PluginsPage` lets an admin switch the OFFICIAL catalog between two channels: **Stable** (the default — tracks the audited, pinned catalog) and **Dev** (an opt-in channel that tracks the moving `master` branch). Whenever the selected option carries the server's `advanced` flag (i.e. Dev), a `tone="warning"` **"Opt-in · advanced"** Badge and an amber, alert-icon warning line render beneath the control. The channel concept, its safety semantics, and the `ref`+`artifactSha256` per-entry install verification that gates every install regardless of channel are documented server-side (phlix-docs `plugins/plugin-catalog.md`); this UI half surfaces and persists the choice.
  - **Server metadata is the single source of truth for the warning.** The Badge label comes from the app, but the descriptive warning text (e.g. "tracks the moving `master` branch", "Opt-in / advanced") is the server-authored `description` rendered verbatim — no per-channel copy is hard-coded in the SPA, so the opt-in messaging cannot drift from the backend.
  - New typed client methods on `AdminPluginsApi`: `getChannel()` (`GET /api/v1/admin/plugins/catalog/channel`) and `setChannel(channel)` (`PUT` `{ channel: 'stable' | 'dev' }`), each returning `CatalogChannelInfo` (`{ channel, options: CatalogChannelOption[] }`), mirroring the existing `getAutoUpdate`/`setAutoUpdate` pair. A defensive, exported `normaliseChannelInfo()` degrades a malformed or older-server response to the safe `stable` default with `[]` options (dropping value-less options and strictly coercing `advanced`), and `CatalogResponse` gained an optional `channel?: CatalogChannelInfo` (the catalog listing embeds the same shape).
  - **Fail-safe and non-fatal:** `loadChannel()` runs on mount but a failure is swallowed — an older server with no channel endpoint simply leaves the rest of the page fully functional and the control hidden. `onSelectChannel()` optimistically applies the choice, binds to the server-confirmed value, refetches the catalog (the channel selects which `plugins.json` is fetched), and **reverts the optimistic selection on failure** with an error toast; the `<Select>` is locked (`channelSaving`) while a change is in flight. Accessibility: the channel wrapper is a labelled `role="group"` so the visible label satisfies WCAG label-in-name, and the success toast is derived from the server-provided channel label.
  - Regression tests cover the `getChannel`/`setChannel` client wiring, `normaliseChannelInfo()` degradation, the `catalog()` channel passthrough, and the page behaviour: defaults to Stable and renders Dev, selecting Dev PUTs `{ channel: 'dev' }` and shows the "Opt-in · advanced" Badge + master-branch warning + success toast, a persisted-Dev load reflects the advanced warning, and a PUT failure reverts the selection with an error toast.

## 0.98.8 - 2026-07-22

### Changed
- **The Library and Browse/home pages now reach closer to the shell gutter — the duplicated page-level padding that double-counted the app shell's own gutter is removed (updates.md #8, #9).** Every routed page renders inside `AppLayout`'s `.shell__main`, which already supplies the standard page gutter (`padding: var(--space-6) var(--space-5)` = 24px block / 20px inline). `.library-page` and `.browse-page` each *additionally* set `padding: var(--space-6)`, so the visible gutter was the sum — 48px top / 44px inline on those two pages — the "too much empty space" that was reported. Both page-level paddings are now `0`, leaving `.shell__main` as the single gutter.
  - **S08 (Library, updates.md #8):** `.library-page` padding `var(--space-6)` → `0`; `.library-header` margin-bottom `var(--space-4)` (16px) → `var(--space-3)` (12px) so the title sits nearer the `FilterBar`; and `FilterBar` gains an explicit `margin-bottom: var(--space-4, 16px)` — the single controlled gap between `<FilterBar>` and the grid (previously flush/0). The gap is placed on the bar's bottom (not the grid's top) so rows never collide with the sticky bar while it is stuck. The sticky `is-stuck` shadow is scroll-driven (`window.scrollY > 24`), not layout-derived, so the added margin cannot change when it toggles; `FilterBar` is consumed only by `LibraryPage`, so the new margin has no other blast radius.
  - **S09 (Browse/home, updates.md #9):** `.browse-page` padding `var(--space-6)` → `0`; `.media-row` `margin-block` `var(--space-8)` (32px) → `var(--space-6)` (24px), tightening the inter-rail gap and the first rail's top offset. `MediaRow`'s `content-visibility: auto` + `contain-intrinsic-size` are left unchanged — CSS margins sit outside the contain box, so the reserved off-screen height is unchanged and no first-paint layout shift is introduced.
  - **Scoped deliberately:** `AppLayout`'s `.shell__main` gutter is untouched, so the other shell pages that add their own root padding on top of it — Settings, Admin, Music, Search — are visually unaffected. The change is confined to `LibraryPage.vue`, `FilterBar.vue`, `BrowsePage.vue` and `MediaRow.vue`.

## 0.98.7 - 2026-07-22

### Changed
- **The Browse/home "Favorites" rail is now titled "My List" (updates.md #7).** On `BrowsePage`, the favorites `<MediaRow>` `title` prop changed from `"Favorites"` to `"My List"`. Because `MediaRow` derives its `<h2>` heading and both the `<section>` and `<ul>` `aria-label`s from that single `title` prop, the visible heading and both screen-reader labels rename together — no separate aria edits were needed. This is a display-label rename only: the underlying favorites concept is untouched — the favorites store, the `listFavorites()` client method, the `/api/v1/users/me/favorites` endpoint, and the add/remove (`onWatchlist`) toggle logic are all unchanged, and no internal `favorites`/`favoriteItems`/`showFavorites` identifiers were renamed. The rail stays `hide-when-empty` (renders only when the user has favorites), so no empty-state string is involved. The global favorite-toggle toasts ("Added/Removed … to/from your favorites") are shared feedback bound to every rail's `@watchlist` handler, not this rail's title, and were deliberately left as-is. Regression coverage: `BrowsePage.test.ts` locates the rail by its displayed title (now `"My List"`), so the render, ordering, hide-when-empty, and in-place toggle assertions all exercise the renamed rail.

## 0.98.6 - 2026-07-22

### Fixed
- **Browser and password-manager autofill can no longer silently overwrite admin secret fields (updates.md #6).** Every secret/credential input across the admin UI — 9 inputs over 6 pages: the schema-driven secret settings box on `SettingsPage`, the secret plugin-setting field on `PluginsPage`, the SyncPlay create/join-group passwords, the Users set-password and set-PIN inputs, the Webhooks HMAC signing secret, and the Integrations OIDC client-secret and LDAP bind-password — now carries the full anti-autofill hint set: `autocomplete="new-password"` plus `data-lpignore="true"`, `data-1p-ignore`, `data-bwignore`, and `data-form-type="other"`. Previously a browser or LastPass/1Password/Bitwarden autofill offer could inject a stored credential over an existing API key/token/secret, corrupting it on the next save. On `PluginsPage` the four `data-*` hints are applied conditionally (`descriptor.secret`) so non-secret plugin fields keep normal autofill; user-facing login/signup password fields are deliberately left autofillable. Purely additive attributes — no `v-model`, `type`, show/hide toggle, `inputmode`, `required`, or placeholder behavior changed. Regression tests assert the full hint set is present on secret inputs and absent on representative non-secret fields (username, OIDC `client_id`, Trakt `redirect_uri`).

## 0.98.5 - 2026-07-22

### Changed
- **The admin plugin Configure modal is now visibly wider (updates.md #5).** `Modal` gained a fourth `size` option, `xl` (`max-width: min(90vw, 72rem)`), one step above `lg` (48rem) on the existing `sm` 24rem / `md` 32rem / `lg` 48rem scale. The plugin Configure modal on `PluginsPage` — which packs a schema-driven settings form and was cramped at `lg` — switched from `size="lg"` to `size="xl"`. Purely additive: the `size` prop default (`md`) and the `sm`/`md`/`lg` rules are unchanged, internal body scroll still derives from `.phlix-modal__body { overflow-y: auto }` + the panel `max-height`, and every other `Modal` consumer (including the other three PluginsPage modals) is untouched. A parametrized regression test asserts each size — including `xl` — maps to its exclusive `phlix-modal__panel--<size>` modifier class.

## 0.98.4 - 2026-07-22

### Changed
- **The admin Libraries "What do these operations do?" help panel now renders expanded by default (updates.md #4).** The disclosure `<details>` on `LibrariesPage` (wrapping the Scan / Match metadata / Reset / Delete-all `<dl>`) previously started collapsed, hiding the per-operation guidance behind a click. It now carries the native `open` boolean attribute, so the help text is visible on first load. Purely a default-state change: no persistence of a user collapse choice was added (out of scope), the existing `.admin-libraries__help[open] .admin-libraries__help-summary` styling applies as intended, and this is the sole `<details>` on the page so nothing else is affected. A regression test guards that the attribute stays present.

## 0.98.3 - 2026-07-22

### Changed
- **The item ⋯ menu no longer offers "Like"/"Dislike" — the `ThumbRating` widget is the single like/dislike control (updates.md #3).** The ⋯ menu carried redundant "Like"/"Dislike" aliases (`MENU_LABELS.like`/`dislike`) that duplicated, less capably, what the thumbs-up/down `ThumbRating` widget already did (both routed to `useUserItemDataStore.setLike`). Those two labels and their `buildMediaItemMenu` entries are removed, along with the matching `case L.like:`/`case L.dislike:` branches in both `MediaDetail.vue` and `MediaCard.vue`. No functionality is lost: `ThumbRating`'s `@cycle`→`onLove`→`setLike` wiring is unchanged and remains the like/dislike control on both cards and the detail hero. A regression guard asserts the built menu never re-introduces Like/Dislike.

## 0.98.2 - 2026-07-22

### Changed
- **The item ⋯ menu now offers a single "Match metadata" action instead of the two duplicate entries "Refresh metadata" and "Identify from beginning" (updates.md #2).** All three admin affordances — those two ⋯-menu entries plus the detail-page hero **Match metadata** button — always opened the same metadata-match modal, so the ⋯ menu collapses to one **Match metadata** entry (`MENU_LABELS.matchMetadata`) shared by both the card and detail menus. On `MediaDetailPage` the separate `onMatch`/`onRefresh` handlers merged into one `onMatch(m?)`. No behavior is lost: the collapsed menu entry deliberately still emits `refresh` so the Library/Browse pages' existing `onRefresh` handling is unchanged, and the modal, its TMDB search/apply flow, and the admin-only gating are identical to before.

## 0.98.1 - 2026-07-22

### Fixed
- **Player subtitle tracks now de-dupe on a stable key (Wave 3 review follow-up).** On-demand-downloaded sidecars were merged into `serverSubtitleTracks` de-duped by the FULL signed URL. But the server re-mints a fresh signed URL (new `exp`/`sig` query params) on every playback-info refresh, so the same external subtitle arrived with two different URLs and rendered twice. Dedup now keys on the URL path with the query string stripped, so a downloaded track and its later playback-info refresh collapse to one rendered `<track>`.
- **Dead i18n key wired in for a11y.** `player.subtitleRating` was defined but unused; it is now the `aria-label` on the candidate rating stat in `SubtitleSearch` (e.g. "Rating 8.5"), so screen readers announce the rating rather than a bare star icon + number.

## 0.98.0 - 2026-07-22

### Added
- **On-demand subtitle search & download in the player (Wave 3 F3).** The captions menu gains an "Add subtitles…" action that opens a focus-trapped modal (`SubtitleSearch`): a multi-language picker (pre-seeded with the user's preferred subtitle/audio language, the browser/UI language, then English), a Search action, and a ranked candidate list (sorted by provider rating then download count) showing provider, release name, a language badge, an SDH badge, rating, download count and fps.
  - New typed client methods on `ApiClient`: `searchSubtitles(mediaId, langs)` → `SubtitleCandidate[]` (`GET /api/v1/media/{id}/subtitles/search?lang=…`, empty registry/no matches ⇒ `[]`) and `downloadSubtitle(mediaId, payload)` → `{ track }` (`POST /api/v1/media/{id}/subtitles/download`). Both send the standard Bearer auth; candidate payloads are normalized from camel/snake case.
  - Each candidate's Add action downloads + attaches the track; on `200` the returned track is parsed and merged into the player's `subtitle_tracks` (de-duped by url) so it renders as a native `<track>` and becomes selectable immediately, plus a success toast. `429` shows a quota message including `downloadsRemaining`/`resetTimeUtc` when present; `404` a "no longer available" error; other failures a friendly error toast. The Add button spins + disables while in flight (double-submit guarded) and shows a check once added.
  - Accessible: keyboard-navigable list inside the shared Modal, aria-labelled Add buttons + language chips; all strings routed through the i18n catalog (`player.*`).

### Fixed
- **Federation SPA status vocabulary aligned with the hub DB enums.** The federation surfaces used a status vocabulary that did not match the values the hub actually stores/returns, so states rendered incorrectly. The SPA now speaks the same status enum the hub DB persists.

## 0.96.0 - 2026-07-21

### Added
- **Per-page help on the 8 user-facing hub management pages (plan_settings.md Phase 9 extension).** The admin section was done in 0.95.0; this extends the same infrastructure to My Servers, Server Detail, Federation, Federation Shares, Manage Shares, Shared With Me, Invite Links and Requests. Both `PageHint` slots — `links` and `details` — are populated on every one.
  - Content lives in one module, `src/pages/hubHelpLinks.ts`, mirroring the admin corpus. These pages are routed from OUTSIDE this library (the `phlix-hub`/`phlix-server` `web-ui` trees), so they get their own corpus and guard rather than joining `admin/helpLinks.ts`, whose test walks the admin route table.
  - `hubHelpLinks.test.ts` pins: every target page has an entry, **every entry is actually bound by its page** (a class-(g) render check), URL shape, and an opt-in `PHLIX_NETWORK_TESTS=1` liveness probe that asserts its own discrimination (a fake docs URL must 404). It uses `node:https`, not the stubbed `fetch`.
  - Every one of the 8 documentation URLs was probed 200 against the live docs site with fake sibling controls probed 404 alongside. **Federation and Federation Shares ship `links: []` deliberately** — no user-facing federation documentation exists, only the operator-level `hub-admin/federation-policy` page, and an invented link is worse than none. The omission is pinned by a test.

### Fixed
- **`SharedWithMePage` showed every active share as "Access revoked by owner".** The page's `HubIncomingShare` interface expected `id`/`owner_email`/`status`/`created_at`, but the hub returns `SharedLibraryDto` keys `share_id`/`owner_name`/`permission_level`/`created_at` and has **no** `status` field — `getSharedWithMe()` only ever returns active shares. So `share.status` was `undefined`, the "Revoked" branch always rendered, "Shared by" was blank and the date was "Invalid Date". The interface now matches the real payload; the fabricated status badge and revoked branch are gone; the "Browse Library" button (which pointed at a `/browse/:server/:library` route that does not exist) is replaced by an "Open Server" link to `access_urls[0]`, disabled when empty.
- **`InviteLinksPage`'s server dropdown was always empty.** `invite-links.ts` typed the servers response as `{id, server_name}`, but the hub returns camelCase `serverId`/`serverName` (`ServerInfoDto`). Every option resolved to `{value: undefined, label: undefined}` and New Invite always failed with "Please select a server." The consumer now reads the camelCase fields, matching `MyServersPage`.

### Notes
- The two fixes above pair with a `phlix-hub` change adding `created_at` to `SharedLibraryDto`.
## 0.95.0 - 2026-07-21

### Added
- **Per-page help on all 22 routed admin pages (plan_settings.md Phase 9).** Every admin page already carried a `PageHint` describing what it does, but the component's other two slots were unused everywhere: **no page had ever populated a `PageHint`'s `links`**, and nothing used `details`. The plan's recorded "2 of 23 pages populate links" was counting `HelpText` — the per-field overlay at `PluginsPage.vue:1393` — not `PageHint`, so the real gap was 22 of 22.
  - Content lives in one module, `src/pages/admin/helpLinks.ts`, rather than inline per page. The plan lists "no owner for the 80+ help links going stale" as an unaddressed gap and two in-tree Trakt links had already 404'd; centralising them gives the corpus exactly one owner and makes it mechanically checkable.
  - `helpLinks.test.ts` guards four things: every routed admin page has an entry, **every entry is actually bound by its page** (an entry nothing renders is the "resolvable but not consumed" failure this codebase keeps hitting), URLs are well-formed, and — opt-in via `PHLIX_NETWORK_TESTS=1` — they still resolve. All 40 URLs were verified 200 against the live docs site, with a deliberately fake URL probed alongside to confirm the check discriminates.
  - The liveness probe uses `node:https`, **not** `fetch`: `src/test/setup.ts:10` stubs `globalThis.fetch`, so a fetch-based probe measures the stub and reports every URL as dead. The test asserts its own discrimination so that false result cannot recur.

### Fixed
- **The Settings page described the `custom` badge backwards.** It said the badge "marks values overridden by your environment or config file". `isOverridden` is driven by the server's `overridden` list, which comes from `SettingsRepository::getAllOverrides()` — a read of the `server_settings` table. The badge means *you saved this value here*, overriding the built-in default. The hint now says that, and the new help panel adds the non-obvious corollary: a saved value beats an environment variable, which is the opposite of what most tools do.
- **The Live TV page promised automatic series recording that does not happen.** The hint said Series Rules "auto-records a show every time it airs". `SeriesRuleManager::matchAndSchedule()` — the method that would turn a rule into scheduled recordings — has **zero callers anywhere in the repo**, not even a test; the manager is reached only by `AdminLiveTvController`'s CRUD paths. Rules are stored and managed and never acted upon. The hint and help panel now say so and point at Schedule Recording.
- **`npm run lint` was red on master** (verified by linting `HEAD~1`'s copy): `SettingsPage.vue` imported `SETTINGS_SECRET_MASK` but referenced it only from docblock `{@link}` tags, which `no-unused-vars` does not count. The runtime import is gone and both references remain as code spans.
- **`HubDashboardPage`'s "omits the offline badge" test scanned the whole page for the bare word "offline"**, so it collided with any prose using the word. It now matches the badge's rendered form (`/\d+\s+offline/`), mirroring the positive test — re-verified by mutation to confirm narrowing did not weaken it.

### Notes
- **`WebhookLogsPage.vue` is deliberately undocumented and is asserted absent from the corpus.** Its only reference in `src/` is its own docblock, nothing routes it, and all three of its API calls (`/api/v1/admin/webhooks/logs`, `.../retry`, `DELETE .../{id}`) target endpoints the server does not implement — `grep "webhooks/logs"` in `phlix-server` returns zero hits. Giving it help text would document a page no one can reach.
- **Cast Devices ships `links: []` on purpose.** There is no user-facing casting document, and `developers/discovery.md` is developer-level and documents a Roku service string (`_ roku-ecnp._tcp.local.`) that cannot work. An invented link is worse than none. Both this and the `WebhookLogsPage` exclusion are pinned by tests so a later pass does not "helpfully" undo them.
- 22 of 59 drafted factual claims were checked against source and found wrong before shipping — including the transcoding panel, which originally said encoding-setting changes leave cached titles alone. The opposite is true: the encode fingerprint is folded into the transcode job key, so changing preset/CRF/audio-bitrate re-encodes already-watched titles on next play, and reverting every value to its default restores the original key and reuses the existing cache.

## 0.94.0 - 2026-07-21

### Fixed
- **`LIBRARY_TYPES` offered five of the seven `libraries.type` ENUM members, so a book or audiobook library could not be created from the admin UI.** The constant carried a comment asserting `book` was "intentionally absent … because a `book` insert would 500 at the DB ENUM". That was true when written and false since **migration 035**, which added `book` AND `audiobook`. Verified against the production column — `enum('movie','series','music','photo','video','book','audiobook')` — and against `LibraryController::create()`'s `$validTypes`, which are the same seven. The server accepted both kinds the whole time; only the picker refused to offer them.
  - The existing test asserted the five-member list **and** `expect(LIBRARY_TYPES).not.toContain('book')` explicitly, so it was a lock on the defect rather than a guard against it. It now asserts all seven, and separately asserts that the library-kind vocabulary stays distinct from `media_items.type` — the two overlap (`movie`, `series`, `music`, `photo`, `video`) and merging them is the obvious wrong turn.
- **`WatchHistoryPage` drew a film icon for tracks, books, photos and audiobooks.** Its fallback icon used `type === 'series' ? 'tv' : 'film'`, bypassing `utils/mediaTypeIcon`, which is exhaustive over all 13 `media_items.type` members via a `Record` (so adding an ENUM member is a typecheck error there rather than a silent fallthrough). That helper exists precisely because this ternary had been copy-pasted around — and both earlier copies keyed on `image`, a value the server never emits.

### Changed
- **`@phlix/contracts` repinned `v0.3.11` → `v0.3.12`.** v0.3.11's `MediaType` was still the old six-member union *including* the bogus `image`; v0.3.12 (contracts `f5d8962`) replaced it with the full 13-member `media_items.type` ENUM and dropped `image`, which is a scanner-side label for a file-extension set rather than a type the server ever emits. This is compile-time only — nothing validates `type` at runtime — but the stale union both accepted a value the server never sends and rejected eight that it does.
  - This release exists mainly to propagate that repin. `phlix-server/web-ui` and `phlix-hub/web-ui` consume contracts *transitively* through `@phlix/ui`, and both were resolving `0.3.11` under the `v0.93.0` tag; the repin landed on master after that tag, so it needed a release to reach them.

## 0.93.0 - 2026-07-20

### Removed
- **`src/pages/admin/PluginConfigPage.vue` is deleted; its Configure surface is merged into `PluginsPage`'s Configure modal.** Two sidebar entries — "Plugins" and "Plugin Config" — both rendered a plugin's manifest `settings_schema`, from two independent reimplementations that had already drifted (secret-status handling, dirty tracking, `Default:` hints, `Switch`-vs-checkbox), so every future secret or schema fix had to be made twice. `PluginsPage` survives: it is the only surface carrying the plugin lifecycle (catalog, install, uninstall, update, auto-update, enable/disable), it has been reachable in production since 0.39.0, and it already had the better save semantics. The `admin-plugin-config` route, its `<base>/admin/plugin-config` URL and its three page-set registrations are removed; the server admin sidebar goes from 21 entries back to 20. `PluginConfigPage` was never exported from `src/index.ts` and is referenced by neither `phlix-server/web-ui` nor `phlix-hub/web-ui`, so there is no consumer-facing API change. No redirect was added: the route existed for one day (0.92.0, 2026-07-20), so there are no meaningful bookmarks.
  - **Correction to the 0.92.0 entry below.** It justified routing the page on the grounds that it "is the only surface carrying the Standard/Advanced tier toggle." That toggle gates nothing for plugins and never did: `SettingsMasker::schema()` builds each descriptor from an explicit allow-list that excludes `tier`, `PluginFieldHelp::OVERLAY_KEYS` is only `[label, description, link, link_text]`, and no shipped manifest declares a `tier`. `isAdvanced()` was therefore always `false`, and the page's 8 tier tests passed only because they injected synthetic descriptors. The tier scaffolding was **deliberately not ported** rather than carried over as UI that implies a control is doing something it isn't; making `tier` real is server-first work spanning `SettingsMasker`, `PluginFieldHelp` and the plugin manifests.

### Added
- **feat(plugins): the "Test credentials" button is restored in the Configure modal.** `POST /api/v1/admin/plugins/{name}/test` is now routed in `phlix-server`'s `AdminRoutes.php`, so the control that was held back as a guaranteed 404 works. It submits the settings the admin has **typed**, without saving them, and reuses the existing `AdminPluginsApi.testCredentials()` client rather than a second one.
  - **The payload is `buildChangedSettings()` — the same map a save sends**, deliberately, so the two can never disagree about what "the current settings" are. A newly-typed secret is included; an untouched one is **omitted** rather than sent as the `***` mask sentinel, which the plugin would otherwise authenticate with as a literal credential and report as invalid. Omission is also sufficient: `PluginLoader::getEntryInstance()` applies the plugin's *persisted* settings before `testCredentials()` is called, so an omitted secret is still the one under test and testing without editing anything tests what is stored.
  - **A `501 plugin.test_not_supported` reads as "Not supported", not as a failure.** That status means the plugin ships no `testCredentials()` method at all, so nothing was tested; presenting it as a failed test would tell an admin their working API key is bad. It gets its own neutral tone and no error toast. A plugin whose own test throws is mapped server-side to a normal `200 {success:false}`, so a rejected request always means the request itself failed and is shown as a failure with the server's reason.
  - **The result never outlives the values it describes** (audit §6.2 #18): it is cleared when any field is edited, when a secret is armed for or disarmed from removal, and when a different plugin is configured — so a green "Credentials are valid." can never sit beside a freshly mistyped key.
  - **Security.** The server scrubs every submitted credential out of the response message (`PluginAdminController::redactSubmittedSecrets()`), because a plugin's exception text routinely embeds a request URI carrying the API key. The client honours that: the response is not logged, the message is rendered only in the result line, and nothing echoes it to a toast or the console.
  - The button carries an accessible name identifying the plugin ("Test the credentials for anidb"), and the result is announced through the modal body's **existing** `aria-live="polite"` region rather than a second, competing one. It is offered only for plugins that expose a settings schema.
- **feat(plugins): the OAuth redirect URL is shown in the Configure modal, with a copy button.** `PluginAdminController::serializeDetail()` has emitted `redirect_url` all along and `PluginConfigPage` was the only surface that rendered it — so deleting that page without this port would have left admins with no way to discover it at all. Scrobbler-style plugins (Trakt, Last.fm) cannot be authorised until that exact string is pasted into the provider's own application settings. It renders verbatim in a `<code>` block above the settings form, and renders even for a plugin with an empty `settings_schema` (an OAuth plugin configured entirely at the provider still needs its callback URL). The Copy button has an accessible name that identifies the plugin ("Copy the redirect URL for trakt") and announces the outcome in a visually-hidden `role="status"` region as well as by toast; a clipboard rejection tells the admin to copy manually and leaves the URL on screen to do so.
- **feat(plugins): a secret whose status the server did not report now says so.** The Configure modal rendered a flat "Not set." whenever `secret_status[key]` was falsy — which includes a server too old to emit the map at all. That asserted a credential was absent when one may well have been stored, inviting an admin to overwrite a working secret. The cue is now three-state: **Configured** (with the stored character count), **Not set**, or **Unknown** ("This server did not report whether a value is stored"). The placeholder text follows the same three states. Both pages already kept the Remove control available under unknown status, so this was a misleading label rather than data loss.
- **feat(a11y, plugins): the Configure modal's form is properly wired for assistive tech.** Each control gains a real `<label for="plugin-setting-{key}">` ↔ `:id` association (clicking a label now focuses its input; previously only an `aria-label` was set, so the label text was inert), each secret input is linked to its status line via `aria-describedby`, and the modal body is an `aria-live="polite"` region. Existing properties are unchanged — `aria-invalid` on failing inputs, `rel="noopener noreferrer"` on external links, the modal's focus trap and Escape-to-close.
- **feat(plugins): a save failure is bannered inside the modal, not only toasted.** A validation failure shows "Please fix the errors below and try again." above the form and a non-validation failure shows the server's own reason; the per-field errors were already rendered, but in a long schema the offending field can sit well below the fold and a toast is gone before it is found. The banner is `role="alert"` and is cleared when the modal is reopened.
- **feat(plugins): `array` and `object` settings round-trip as JSON.** They have no dedicated control, so they edit as JSON in a text box. Previously the stored value was rendered raw (an object stringified to `[object Object]`) and sent back as a raw string. The value is now serialised on seed and parsed on save, falling back to the raw string when the JSON is malformed so the server's validation error surfaces rather than the slip being swallowed client-side.
- **feat(plugins): clearing an optional setting sends `null` rather than `''`.** Only `null` expresses "unset" to the server; the empty string is a value in its own right and was being stored as one. Booleans, numbers and secrets are unaffected.

### Changed
- **Per-field descriptions and help links in the Configure modal now render through the shared `HelpText` component**, matching `SettingsPage` and the deleted page. The link-anchor fallback for a `link` that arrives without `link_text` remains `PluginsPage`'s "Where to get this" (rather than the deleted page's "Learn more"), which is the more useful phrasing for a credential field. The secret status cue gains semantic `Badge` tones (success / neutral / warning) alongside the existing length-proportional bullet dots.

### Fixed
- **docs: the README no longer claims "16 admin pages".** The count was wrong in two places and had been for a while (the real figure was 21, then 20 once `PluginConfigPage` was deleted). Both the prose and the code sample now avoid carrying a number that rots: the pages are enumerated by their actual sidebar labels, and `defaultAdminPages` in `src/app/admin.ts` is named as the source of truth for the list and its order.
- **test(settings): the fixtures no longer name a setting key that does not exist.** `SettingsPage.test.ts` referenced `hwaccel.probe_timeout` in seven places; that key was deleted from the shared schema (it was consumerless, and wiring it would have created an admin-reachable worker hang). The tests were fixture-only and passed against their own synthetic data — the page is meta-driven and nothing in production referenced the key — but they described a server that no longer exists. Replaced with `ffmpeg.transcode_timeout`, a real key in the same `transcoding` group with the shape the fixtures exercise (integer, `tier: advanced`, `restart: true`, `minimum`/`maximum` copied verbatim: 60–86400, default 7200). The fixture doc comment's stale "43 keys / 14 groups" is corrected to the current 41 keys / 13 groups and now points at the schema file rather than a version number.
- **test(plugins): `PluginsPage.test.ts` no longer leaks modals between tests.** Modals teleport to `<body>` and a test that failed before its `unmount()` left its panel behind; because the `modalPanel()` helper reads the *last* panel, one real regression cascaded into a spread of misleading failures in unrelated tests. `afterEach` now clears `document.body`.

### Notes
- The two defects found in the deleted page were checked against `PluginsPage` and are **not present** there: its post-save path closes the modal and calls `refreshAll()` rather than re-entering a toggle-off guard, and `buildChangedSettings()` has always diffed against `pristineValues` so an untouched field never enters the PUT. `PluginsPage` also already used `EmptyState`'s real `description` prop, so it never had the deleted page's four dropped-error-text call sites.
- Test coverage for the merged surface: `PluginsPage.test.ts` goes from 45 to 83 `it()` blocks (71 for the merge itself, plus 12 for the restored Test-credentials button — payload contract including the untouched-secret omission, the 501 presentation, stale-result clearing on edit / secret-removal / plugin switch, and the live-region wiring), absorbing the deleted spec's secret-contract and help-link assertions (mask-never-in-DOM, server-regression containment, password-type, `aria-describedby`, cue-flip on an identical schema, link-without-`link_text`) and adding coverage for every port above. The 8 tier tests were not migrated — see the tier note in Removed.

## 0.92.0 - 2026-07-20

### Added
- **feat(admin): `PluginConfigPage` is wired into the admin router.** The page existed since U6 but was imported by nothing except its own test file — no route, no export, and it had never appeared in a built `dist/` in any commit, so the fixes it received in 0.91.0 reached no users. It is now registered in `src/app/admin.ts` as `admin-plugin-config` at `<base>/admin/plugin-config` ("Plugin Config", `key` icon), placed after Plugins in the server page set, and ships as its own lazy chunk. The server admin sidebar goes from 20 entries to 21.
  - It overlaps `PluginsPage`'s configure modal, but is the settings-only view (no catalog browsing or installation) and is the only surface carrying the Standard/Advanced tier toggle. If that overlap is unwanted, the alternative is deleting the page rather than routing it — this change makes it reachable so that call can be made against something an admin can actually see.

## 0.91.0 - 2026-07-20

### Fixed
- **fix(plugins): a masked plugin secret was indistinguishable from an unset one.** `PluginConfigPage` seeded its form with `String(value ?? '')` straight from `detail.settings`, whose `secret: true` entries the server has already replaced with `PLUGIN_SECRET_MASK` (`***`) — so a configured plugin credential and an empty one both rendered the literal `***`, with only a static "Secret" badge to go on. The page now starts secret inputs **empty**, renders them as `type="password"`, and shows a **Configured** badge with the stored character count (or **Not set**) driven by the `secret_status` map the detail endpoint already published, wired to the input via `aria-describedby`. The blanking is unconditional on `secret: true`, so a server that failed to mask still could not put the value in the DOM. This brings the page in line with the treatment `SettingsPage` (0.90.0) and `PluginsPage` already had; no server change was required, since `PluginAdminController::serializeDetail()` has emitted `secret_status` all along.
- **fix(plugins): an untouched plugin secret can no longer be wiped by a save.** With the prefill removed, `buildSettingsPayload()` gated only on the `secretTouched` map, so typing into a secret and then clearing it sent `''` and silently deleted the stored credential. A blank secret is now omitted from the payload whether or not it was touched — "keep" is the only thing a blank field can mean, and deletion is an explicit action (see below).
- **fix(plugins): `secret_status` is parsed defensively.** `AdminPluginsApi.get()` passed the raw map through after a shallow `typeof === 'object'` check. It now normalises per entry, mirroring `normaliseSecretStatus` in `settings.ts`: `set` requires a literal `true` (a malformed payload degrades to "not configured" rather than falsely claiming a credential is stored) and a non-finite `length` falls back to 0.

### Added
- **feat(settings, plugins): a "Remove stored value" control for secrets.** Because secret inputs start blank and a blank field means "keep the stored value", clearing the box could not express "delete this" — leaving no way at all to unset a credential from the UI. All three configure surfaces (`SettingsPage`, `PluginsPage`, `PluginConfigPage`) now offer a **Remove** button on secret fields, which arms the field (input disabled and cleared, status line switches to a "Will be removed" warning) and sends `''` on the next save — the value both `AdminSettingsController::update()` and `PluginAdminController::updateSettings()` persist as an empty secret, since each skips a secret only when the submitted value is the mask sentinel. **Undo** disarms it. Arming also drops any half-typed replacement, so "replace it" and "delete it" stay mutually exclusive. The control is offered unless the server *positively* reports the secret as unset; where no status was sent at all (an older server) unknown is not treated as unset, so those admins keep the ability to clear. **Note:** of the three, only `SettingsPage` and `PluginsPage` are reachable in the shipped bundle — `PluginConfigPage.vue` is currently imported by nothing but its own test file (no route, no export, and it has never appeared in `dist/`), so its copy of this work is source-only until that page is wired up.
- **fix(settings): a pending secret removal now enables Save.** `hasAnyChanges` was computed purely from the `dirty` map, but an armed removal is not dirty — the field is blank, which is already its baseline — so arming one alone left Save disabled and the intent unsendable. Pending removals now count as changes, and are cleared alongside the dirty state once a save or reload lands so they cannot fire twice.
- **test(plugins): secret handling asserted by consequence, not by flag.** New coverage across the three pages proves the mask sentinel and any plaintext never reach rendered output (including when the server fails to mask), that an untouched secret is absent from the save payload while a typed one is present, that a typed-then-cleared secret is omitted rather than wiping the stored value, that the Configured/Not set cue follows `secret_status` rather than the schema, and that Remove sends `''` while Undo sends nothing. `AdminPluginsApi.get()` gains cases for malformed and non-record `secret_status` payloads.

## 0.90.0 - 2026-07-20

### Fixed
- **fix(settings): a masked secret was indistinguishable from an unset one.** The server replaces every `secret: true` value with the sentinel `***` before responding (`AdminSettingsController::maskSecrets()`), so the page was rendering that literal string into a password box with a Show button — an admin could not tell a configured credential from an empty one, and Show revealed only `***`. The page now reads the `secretStatus` map the same response already published and renders a **Configured** badge with the stored character count, or **Not set**, next to each secret. Affects all five `secret: true` keys (`tmdb.api_key`, `lastfm.api_key`, `lastfm.shared_secret`, `trakt.client_id`, `trakt.client_secret`) via the existing meta-driven path — no per-key code.
- **fix(settings): secret inputs no longer render any stored value.** A secret field now starts **empty** rather than pre-filled with the sentinel, with a placeholder ("Leave blank to keep the stored value" / "Enter <label>") and the status line wired via `aria-describedby`. Because the empty string is also the field's dirty baseline, an untouched secret is never dirty and is therefore **absent from the PUT payload entirely** — the stored credential cannot be clobbered by a save that did not touch it. The blanking is unconditional on `secret: true`, so a server that failed to mask still could not put the value in the DOM. A revealed field is re-hidden and re-emptied after a successful save.
- **fix(settings): the Show toggle on secret fields is gated behind an edit.** It is rendered only once the admin has typed a new value, so it reveals *their* input (useful for checking a pasted API key) instead of the meaningless sentinel it used to expose.
- **fix(settings): the restart banner was inverted.** `needsRestart` was computed from the *dirty* map, so the banner appeared while the admin was still typing and vanished the moment the save that actually required a restart succeeded — taking its Restart button with it. It is now driven by the keys that were **successfully saved** and carry `restart: true`, is persisted to `localStorage` (per API base) so it survives navigation and a page reload, and clears only after a confirmed restart or an explicit **Dismiss**.
- **fix(settings): `json` settings rendered as `[object Object]`.** The server projects schema `array` and `object` properties to the internal type `json`, but the control chain had no `json` branch, so those keys fell through to a text input seeded with `String(value)`. Two live keys were affected — `metadata.provider_priority` (standard tier, so it rendered unconditionally) and `matching.noise_suffixes`. They now render in a JSON textarea with parse-on-input, an inline parse error, `aria-invalid`, and a save-gate that refuses to PUT while any dirty JSON field is unparseable. Dirty comparison is on the canonical JSON, so reformatting alone does not enable Save.
- **fix(settings): a server that sends no `meta` no longer yields a blank page.** Tabs and fields were derived solely from `meta`, so an older server paired with this UI produced an empty tab bar and "No settings in this group." while `settings`/`types` sat fully populated and ignored. The page now falls back to rendering every key in `types` under an "Other" tab with labels derived from the full key, and shows a notice explaining that help, grouping and tiers are unavailable.
- **fix(settings): tab captions are humanised.** Tabs were labelled with the raw group key, so admins saw `port-forward` and `subsystem`. Captions are now derived client-side (`port-forward` → "Port Forward"); an optional `groupLabel` on `SettingMeta` is honoured when present so the server can take over later without a UI change.
- **fix(settings): `restartServer()` no longer drops the page into its error state on a slow restart.** The fixed 3s sleep followed by an unguarded reload meant a systemd restart that took longer showed "Couldn't load settings". It now polls with a linear backoff (capped at 3× the base interval) inside a 60s budget, keeps the previously loaded settings on screen throughout, and reports a clear timeout message if the budget is exhausted.
- **fix(plugins): a field-help overlay entry with a `link` but no `link_text` silently dropped the link.** `link` and `link_text` are independently optional; the guard required both. A link-only entry now renders with a "Learn more" anchor.
- **fix(a11y): `HelpPopover` no longer labels every trigger "Help".** A new `fieldLabel` prop produces "Help for <field>", and the admin settings page passes both `fieldLabel` and `title` at every call site, so a tab with a dozen fields no longer presents a dozen identical buttons to a screen reader. The popover's DOM id now comes from Vue's `useId()` instead of `Math.random()` in a `computed`, and the always-true `v-if` on its header is gone. All existing security/accessibility properties are unchanged (`:href` binding, `target="_blank"` + `rel="noopener noreferrer"`, native button, `aria-expanded`/`aria-controls`, ESC via focus trap, click-outside, focus return, listener cleanup).
- **test(settings): the suite is green again.** `SettingsPage.test.ts` fixtures carried no `meta` block, so zero tabs rendered and 26 of its tests failed; `settings.test.ts` had two assertions predating the `meta` field. Both are rebuilt against the real contract, and the schema-driven path now has real coverage (json controls, tier gating, per-option help, restart-banner lifecycle including reload, and the no-`meta` fallback).

### Added
- **feat(api): `secretStatus` on the admin settings contract.** `SettingsResponse` gains `secretStatus: Record<string, SecretStatus>` where `SecretStatus` is `{ set: boolean; length: number }`, keyed by secret key only, parsed defensively — a malformed entry degrades to "not configured" rather than falsely claiming a credential is stored, and a server too old to emit the map yields `{}`, which the UI renders as "did not report" rather than "Not set". `SETTINGS_SECRET_MASK` (`'***'`, mirroring the server's `SettingsMasker::MASK`) and the `SecretStatus` type are exported from the package root. A parity test pins `SETTINGS_SECRET_MASK` to `PLUGIN_SECRET_MASK` and to the server literal so the two copies cannot drift.
- **feat(settings): the configured cue survives a save.** The PUT response carries no `secretStatus`, so the page reconciles it from what it just persisted — a newly saved secret flips to **Configured** immediately instead of showing a stale **Not set** until the next full load.
- **test(settings): secret handling is asserted by consequence, not by flag.** New coverage proves a plaintext secret never reaches rendered output (including when the server fails to mask), that an untouched secret is absent from the PUT payload under *any* value, that a modified secret is present as the typed plaintext and never as the sentinel, and that the Configured/Not set indicator follows `secretStatus` rather than `meta`. Page fixtures are rebuilt against the real `phlix-shared` v0.25.0 contract — 43 keys, the `scrobblers` group, all five `secret: true` keys with masked values, and a `secretStatus` map mixing set and unset.
- **feat(settings): per-field "requires a server restart" note.** Plan §3.35 asks for both a per-field note and the banner; only the banner existed, and none of the `restart: true` keys were marked. Every such field now carries the note.
- **feat(settings): per-option help is rendered.** The server emits `optionHelp` for every enum key and nothing displayed it. Enum controls now render a definition list of option → help beneath the Select, captioned with the option's `enumLabels` entry.
- **feat(plugins): Standard/Advanced toggle on the plugin config page** (plan §3.3). `PluginSettingDescriptor` gains an optional `tier`; a manifest or overlay entry without one is treated as standard. Advanced fields render greyed + disabled with an "Advanced" badge until the toggle is on, and disabled advanced keys are omitted from the save payload so a Standard-mode save is a genuine partial update. The toggle shares the existing `useSettingsPrefs` store with the server settings page.
- **test(plugins): first test coverage for `PluginConfigPage.vue`** (tier gating, save-payload filtering, and overlay link rendering).

### Removed
- **`SettingsForm.vue` and its public export are deleted, along with the "Server" tab of the user-facing Settings page.** The component rendered a hand-maintained map of 18 server-settings keys (of 40) across 9 groups (of 13) against `GET/PUT /api/v1/users/me/settings` — the **per-user** endpoint, which returns `{ settings: { max_streams, max_bitrate, preferred_audio_language, preferred_subtitle_language, subtitle_mode } }` and carries none of those keys. Every field therefore displayed a coerced default and every save wrote server-setting keys into the user's settings row. It was also the last surviving copy of the triplicated hardcoded metadata the schema-driven rewrite set out to retire. Server configuration lives solely on the admin-gated `pages/admin/SettingsPage.vue`. The `settings.tabServer` / `unsaved` / `saveGroup` / `groupSaved` / `groupSaveError` / `loadFailed` / `loadErrorTitle` message keys are retained but marked deprecated so consumer i18n overrides do not break.
- **`ServerSettings` and `SettingGroup` are removed from `src/types/server-settings.ts`** (and from the public export). They were hand-maintained duplicates of the schema that had drifted to 20 of 40 keys and 9 of 13 groups. The two value-shape aliases that describe setting *values* rather than the key set — `ProviderPriority` and `GenresMode` — remain exported.
- **The `metadata.genres_mode` special case is gone.** It had its own state ref, sync function, setter, `syncFormValues` skip, `handleSubmit` branch and template branch, and its `<Select>` was the only control in the file missing `:disabled` — so it would have stayed editable in Standard mode had its tier ever changed. It is a plain enum and now flows through the generic enum path.

### Changed
- **The settings `PageHint` no longer enumerates the tabs.** It hardcoded a 10-tab list that was already stale against the schema's 13 groups and would drift with every schema addition. The prose now describes the stable behaviour (save-what-changed, the `custom` badge, the Advanced switch) instead.
- Dropped the no-op `_order` sort in `tabKeys` (the server never emits `_order`, so the comparator was a constant `0` and both `as any` casts were dead) and the matching `_`-prefixed key filter in `syncFormValues`. Field order is schema declaration order, which is what already happened.
- `package-lock.json` self-reported `0.87.0` while the package was `0.89.0` — the 0.88.0 and 0.89.0 bumps edited `package.json` without the lock. Reconciled. (`v0.89.0` was tagged with the stale lock; the diff is the two self-referential `version` strings only — no dependency, resolution or integrity drift.)

## [0.89.0] (2026-07-20)

### Changes
- Phase 8: restart button wired to POST /api/v1/admin/restart (commit 0f43e0b)
- Phase 9: PageHint added to RequestsPage (commit dfc2bd6)

## [0.88.0] (2026-07-20)

### Changes
- feat(settings): **Phase 1 schema-driven settings UI** — fully revamps the settings surface to consume server-provided setting metadata and render adaptively:
  - New `HelpText.vue` and `HelpPopover.vue` components for per-field contextual help (inline text callouts and popover overlays respectively)
  - New `useSettingsPrefs.ts` Pinia store tracking Advanced mode toggle state
  - `PageHint.vue` enhanced with `links` (optional outbound link list) and `details` (collapsible detail section) props
  - `SettingsPage.vue` (admin) now renders from the server's `meta` block: the control is chosen from the `types` map (`bool` → Switch, `int`/`float` → number input, enum → Select, `secret` → password input) and every label, help text, tab, tier and numeric bound comes from `meta`. The six hardcoded maps (`TAB_KEYS`, `FIELD_LABELS`, `FIELD_HELP`, `NUMERIC_CONSTRAINTS`, `SELECT_OPTIONS`, `PASSWORD_FIELDS`) are deleted. `HelpPopover` renders per field from `meta.helpText` + `meta.helpLinks`
  - `src/api/admin/settings.ts` gains a `SettingMeta` type and a `meta` field on the settings response. Its 13 fields are exactly what the server emits: `label`, `helpText`, `helpLinks`, `tier` (`standard`|`advanced`), `group`, `enum`, `enumLabels`, `optionHelp`, `minimum`, `maximum`, `default`, `secret`, `restart`
  - `PluginConfigPage.vue` now renders the plugin field-help overlay's link via `HelpText`, from the descriptor's `link` / `link_text` fields
  - KNOWN ISSUES in this release, fixed in the next one: the `json` control type was missing, the restart banner was derived from unsaved edits rather than from what was saved, there was no fallback when a server sends no `meta`, `optionHelp` was never rendered, and the touched test files were not updated (the suite shipped red). See the Unreleased section.
- feat(invite): new `AcceptInvitePage.vue` — the PUBLIC invite-acceptance surface reached at `/app/invite/:token`. Consumed by the hub (which redirects its public `GET /invite/{token}` link here) to restore the invite-accept flow the retired Smarty `accept-invite.tpl` provided: unauthenticated visitors get Log In / Sign Up buttons that carry a safe `?redirect` hop back to the invite; authenticated visitors get an **Accept Invite** button that calls `POST /api/v1/me/invite-links/{token}/redeem` and, on success, a **View Shared Libraries** link to `/app/shared-with-me`. Route is `meta.public` so the auth guard lets unauthenticated invitees through.
- feat(auth): new `safeRedirect(value)` util (`src/utils/safeRedirect.ts`) — an open-redirect guard that only honours same-origin `?redirect=` values under the SPA root `/app/` (rejecting absolute URLs, protocol-relative `//host`, and `/\host` backslash tricks). `LoginForm`/`SignupForm` now honour a validated internal `?redirect` so a post-login/signup hop returns the user to where they started (e.g. the invite page).
- feat(settings): new **Security** tab in `SettingsPage.vue` surfacing WebAuthn/passkey management (register/list/remove passkeys), replacing the standalone Smarty `settings/security` page.
- fix(reader): fix a crash-on-mount in `BookDetailPage`, `BookReaderPage`, `AudiobookDetailPage`, and `AudiobookPlayerPage` — `usePageTitle()` was called before the reactive title ref was declared, tripping a temporal-dead-zone `ReferenceError` on mount. These pages now mount cleanly (they are the media surfaces the server now registers under `/app`).
- test(pages): add Vitest specs covering the previously-untested SPA pages now reachable under `/app` — `AcceptInvitePage`, `safeRedirect`, and the Books/Audiobooks/Photo/Search/Music sub-pages plus the Settings Security tab (~15 new specs).
- chore(cleanup): remove the dead `src/api/music.ts` module (zero importers; `fetchArtists`/`fetchAlbumsByArtist`/`fetchTracksByAlbum` were superseded by the `ApiClient` music methods). Never bundled, so no `dist/` rebuild — internal source cleanup only.


## v0.82.0 (2026-07-18)

### Changes
- feat(admin/logs): overhaul the log renderer — emit separate **channel** and **level** badges (the full Monolog/PSR-3 level set mapped onto five colour tones), no more duplicated level text
- feat(admin/logs): show timestamps in the viewer's **local time** as `h:mm:ss.<micros>AM/PM` (12-hour), splicing sub-second precision back from the raw ISO (JS `Date` truncates to ms) and dropping the date when the entry is from today
- feat(admin/logs): strip the `-YYYY-MM-DD.log` rotation suffix from filenames (accepts both the Monolog hyphen separator and the legacy dot separator)
- feat(admin/logs): **cross-file line combine** now fires — the parser populates source/timestamp/message so identical lines across multiple files merge into a single row with a comma-joined source list
- fix(admin/logs): defensively strip a redundant legacy inline `[LEVEL] datetime ` prefix from message bodies
- fix(admin/logs): fix message **double-escape** (`highlightJson` already escapes `& < >`, so the message is no longer escaped twice) and HTML-escape the channel/source fragments before `v-html` (the XSS boundary for raw log content)
- test(player): refresh stale QualityMenu/quality/shortcuts specs left behind by earlier feature commits (closest-level-≥-source contract, the q/Q quality shortcut, and the variant-id emit); only a stale docstring changes in product code


## v0.81.0 (2026-07-18)

### Changes
- feat(detail): "Play Trailer" button with in-app YouTube embed modal (validated key/URL)
- feat(detail): title-logo hero overlay (falls back to text title; handles local PNG or remote SVG)
- feat(admin/profiles): content-rating cap picker expanded with TV ratings (0–12 age scale)
- feat(admin/libraries): expose Recheck-all-metadata / Prune / Clear-metadata / Clear-artwork / Delete-all ops (destructive ops confirm-gated)
- feat(admin/libraries): greatly expanded help text documenting each operation and when to use it


## v0.80.9 (2026-07-17)

### Changes
- fix(ui): syncplay API and Select component updates


## v0.80.8 (2026-07-14)

### Changes
- feat(player): Q-key quality shortcut, direct-stream badge, Select.toggleMenu()


## v0.80.7 (2026-07-14)

### Changes
- fix(NetworkHealthIndicator): treat relay disconnect as degraded, not offline
- fix(admin/logs): inline level badge + proper deduplication of repeated log lines


## v0.80.6 (2026-07-14)

### Changes
- fix(parseVariants): handle LadderResult.toArray() format
- fix(logs): deduplicate repeated log entries
- fix(admin/logs): inline level badge instead of badge + text


## v0.80.5 (2026-07-14)

### Changes
- fix(player): show quality dropdown when hls.js has limited levels
- feat(admin/logs): add log level badges, JSON highlighting, and filename cleanup


## v0.80.4 (2026-07-14)

### Fixes
- fix(player): make thumbs up/down buttons visible like other player buttons
- fix(player): show quality dropdown when variants are available


## v0.80.3 (2026-07-14)

### Fixes
- fix(player): properly select Original variant playlist instead of falling back to ladder rung


## v0.80.2 (2026-07-14)

### Fixes
- fix(player): select closest quality >= source height instead of flooring


## [0.80.1] - 2026-07-14

### Added

- **Music playback in the web player — client-side crossfade + gapless (UI-3.6)** — the music library page now actually plays tracks. `useMusicPlayer` drives two alternating `<audio>` elements whose source is each track's server-minted **signed** `stream_url` (`/media/:id/stream?exp&sig`), so no `Authorization` header is needed and the byte stream is served with native HTTP Range. **Crossfade** (an overlap-fade between the two elements) and **gapless** (pre-buffering the next track onto the idle element) are performed entirely client-side and honour the user's **Settings → Playback** crossfade-duration / gapless preferences live — no server-side DSP. A now-playing transport bar (previous / play-pause / next / seek slider / elapsed-time, plus loading and stream-error states) is shown while a track plays. Tracks reached via the album fast-path (which carry no `stream_url`) resolve one lazily through `getTrack(id)`. `ApiClient` gains `getTrack(id)` and a `stream_url → streamUrl` normalizer.
- **Test credentials button and redirect URL display** — adds a test credentials button and redirect URL display functionality.

### Changed

- **Player surface split further; MediaDetail/FilterBar/MetadataMatchModal deferred (UI-3.1)** — the `Player` surface is served from the secondary `@phlix/ui/player` entry, and `MediaDetail`, `FilterBar`, and `MetadataMatchModal` are now `defineAsyncComponent` factories rather than static re-exports, removing ~56 KB from the eager boot graph (neither production consumer imports these three directly, so the async wrap is safe). Guarded by a fresh-build import-closure assertion. **Note:** reaches consumers only after a release-time `dist/` rebuild (see [Notes](#notes)).
- **Shared stale-while-revalidate media-item cache (UI-2.1)** — a new module-level singleton cache (`useMediaItemCache`, 60 s TTL) is shared by the media-detail and player pages, so `browse → detail → player → back` reuses a cached item and mounts instantly with no `GET /media/:id` round trip; a stale entry refreshes in the background and a failed refresh serves the stale copy. A hard access block (403/429 access-schedule / stream-limit) always takes precedence and is never masked by the cache. (Previously the "cache" was declared inside `<script setup>`, so it was recreated per mount and cached nothing.)
- **Responsive posters end-to-end (UI-3.5)** — poster images now emit a `srcset`/`sizes` derived from the server's `poster_srcset` field, so the browser downloads a poster sized for the card/viewport (and device pixel ratio) instead of one fixed-width image. Falls back to the single `poster_url` on servers that don't provide `poster_srcset`.
- **SyncPlay drift auto-correction in the web player (UI-3.7)** — during a SyncPlay session the player continuously computes its drift from the host's extrapolated position (`local − (hostPosition + elapsed × rate)`) and, when it exceeds the 2 s threshold, seeks to the host position; play/pause always follow the host. Small drifts within the threshold are left alone to avoid needless seeks.
- **Card ⋯-menu action backends wired for real (UI-3.8)** — the poster/detail ⋯-menu actions now do real work instead of only acknowledging the click: *Add to playlist* (prompt → `createPlaylist`), *Download* (opens the signed download URL), *Shuffle* (`shufflePlay`), and *View missing episodes* (reads the server's `{ total_expected, total_existing, missing_episodes }` envelope and reports the correct count — previously it read `.length` off the envelope object and toasted "undefined episodes missing"), plus host emits for *Edit metadata* and *Explore item data*.
- **Favorite toggles patch state locally instead of refetching (UI-2.4)** — toggling a favorite updates the in-memory store and the Browse "Favorites" rail in place rather than refetching the whole favorites list.
- **Episode-aware Up Next (UI-0.7)** — when an episode is playing, the Up Next queue is built from the series' remaining episodes in playback order using the already-loaded episode cache (no extra fetch); movies fall back to a genre-based queue.
- **Trickplay prefetch deferred off the mount critical path (UI-0.5)** — the scrubber's sprite-sheet prefetch is scheduled on a macrotask after mount / media change (cancelled on unmount, superseded on media change), so a user's first network call after opening the player is the favorite/rating write rather than the non-critical trickplay GET. Sprites still load promptly.
- **`NetworkHealthIndicator` gated to admins + tab visibility (UI-0.8)** — the network-health poller only mounts for admins and pauses while the tab is hidden, resuming (and re-arming the live timer at the current backoff cadence) when it returns to the foreground; the mini-player only mounts when logged in.
- **Watched-state toggles verified via `markWatched`/`markUnwatched` (UI-3.9)** — the card/detail/menu watched control persists through `markWatched`/`markUnwatched` with an optimistic update and rollback-on-error, independent of the favorite axis.
- **MediaGrid scroll performance (UI-2.5)** — replaces `getBoundingClientRect()` per scroll tick with cached `window.scrollY`; `menuItems` lazily computed on menu open; ResizeObserver invalidates cached `sizerTop`; window cache prevents redundant array re-slicing.
- **Composited hover/skeleton animations on compositor thread (UI-2.6)** — card shadow hover now uses `opacity` on pseudo-element (compositor-only); skeleton shimmer uses `transform: translateX()` on pseudo-elements; `animation-play-state: paused` available when many skeletons visible.
- **Debounced preferences persistence (UI-2.7)** — localStorage writes from the deep-watch preferences persist are now debounced at 250ms trailing edge; `pagehide` event triggers immediate flush so no writes are lost on tab close.
- **Optimistic auth guard (UI-3.2)** — non-admin routes resolve immediately on token presence (no blocking `/auth/me` round trip); `auth.init()` runs fire-and-forget in background; admin routes still strictly await validation.
- **Single aggregated `style.css` retained — admin CSS-split experiment reverted (UI-3.3)** — an earlier attempt to split admin styles into a separate `admin.css` chunk (via `cssCodeSplit: true`) was reverted. Both production consumers (`phlix-server/web-ui`, `phlix-hub/web-ui`) bundle the prebuilt `dist/` and import only `@phlix/ui/style.css`, so the split orphaned ~248 KB of CSS into chunks nothing loads — shipping the entire app (browse, cards, player, login, admin) **unstyled**. `dist/style.css` is once again a single aggregated bundle (~283 KB) containing every component's styles; a new `dist-css-bundle` build-output test guards against re-introducing the split. Also fixed the player-entry build wiping the main entry (`emptyOutDir: false` on `vite.player.config.ts`).
- **apexcharts dedupe (UI-3.4)** — the admin `MetricsPage` now imports the browser-only `vue3-apexcharts/core` wrapper plus `import 'apexcharts/line'` (which registers the `area`/`line` chart types the page draws) instead of the full `vue3-apexcharts`, which bundled a redundant 626 KB server-side-rendering copy of apexcharts. apexcharts was also removed from Vite's `external` list, so it is now **bundled inside `dist/`** and consumers no longer need to provide their own copy. Net result: one self-contained ~458 KB apexcharts browser chunk (was a 626 KB SSR copy *plus* an externalized second copy), loaded lazily only on the admin metrics route. Guarded by a `dist-apex-dedupe` build test and a chart-type-registration regression test. **Note:** the source change reaches consumers only after a release-time `dist/` rebuild (see [Notes](#notes)).

- **Continue Watching driven by full MediaItem payloads from server (UI-2.3)** — `useResumeSync` now stores complete `MediaItem` objects from `GET /users/me/continue-watching` in `syncedItems`, replacing the previous rail-only summary. A `continueWatchingItems` getter exposes them for `BrowsePage`. A `visibilitychange` handler re-syncs with a 100ms debounce so the rail stays fresh when the tab returns to the foreground. `BrowsePage` consumes `continueWatchingItems` directly, eliminating the separate rail data-fetch step.

- **Media store cache LRU-capped at 100 entries (UI-2.2)** — `CACHE_MAX = 100` constant added; `networkFetch()` now evicts the least-recently-used entry when the cache exceeds the cap, preventing unbounded memory growth during extended browsing sessions.

- **Mini-player HLS support (UI-1.8)** — `hlsMasterUrl` added to `usePlayerStore` as a persisted ref, populated by `useHlsTranscode` after successful HLS attach and cleared in `closePlayer()`. `MiniPlayer.vue` now calls `attachHls(videoRef, player.hlsMasterUrl, ...)` when `hlsMasterUrl` is set, enabling transcoded sessions to play in the mini-player; direct-play sessions fall back to the raw `<video :src>` path.

- **Fade timer ownership prevents premature garbage collection (UI-1.7)** — `fadeTimer` is stored at module/component scope rather than as a local variable, ensuring it cannot be garbage collected mid-fade. `onBeforeUnmount` clears the timer if the component unmounts while a fade is in progress. `fadeOutAndPause` clears any existing timer before starting a new one, making it idempotent and preventing duplicate timer accumulation.

- **`timeupdate` no longer drives position state or resume eviction (UI-1.6)** — `setPositionState` is removed from the `timeupdate` handler and is now only called on genuine state-change events (`seeked`, `ratechange`, `durationchange`, `play`, `pause`). `saveResume` now calls `evictToCapacity` only when the media id is new to the resume map, not on every position update — eliminating continuous eviction scans during playback.

- **AbortSignal + 60s timeout for transcode start/poll (UI-1.5)** — `start()` now creates an `AbortController` whose signal is threaded through to both the `post()` call (transcode start) and the `get()` call (poll). `cleanup()` aborts the controller and nulls it, cancelling any in-flight transcode initiation. The transcode client is constructed with `timeoutMs: 60000` (60 seconds, up from 15 seconds) to accommodate slower encodes. `api/client.ts` threads the signal through to the fetch layer so the entire start/poll cycle is abortable end-to-end.

- **Skip hls.js download on native-HLS-only browsers (UI-1.4)** — `attachHls()` now checks for native HLS support and the absence of MSE before triggering the `import('hls.js')` dynamic import. On Safari/iOS where `MediaSource === 'undefined'` but `isNativeHlsSupported(video)` is true, the function returns the native HLS handle immediately — skipping the 641 KB hls.js chunk download entirely.

- **MediaCapabilities codec probing before direct play (UI-1.3)** — the player now probes the browser's codec support *before* deciding whether to direct-play or transcode, preventing "Can't play this file here" errors on unsupported codecs (AC-3/E-AC-3/DTS/HEVC). New `canDecodeAudioCodec(audioCodec, containerMime)` uses `mediaCapabilities.decodingInfo()` with `canPlayType` fallback; `canDecodeHevcInMp4()` probes HEVC-in-MP4 support the same way. `needsTranscodeWithCapabilities(sources, playbackAudioTracks)` combines the extension-based check with this codec probing. `Player.vue` gains an `evaluateTranscodeWithCapabilities()` async watch that flips `transcodeNeeded` the moment an unsupported codec is detected. A new `AUDIO_CODEC_MAP` constant maps server codec names to RFC 6381 codec strings, and `buildAudioCodecString()` composes the full MIME type string passed to the browser. Direct-play on Safari/iOS (which uses `<video>` natively) is unaffected since those browsers don't surface `mediaCapabilities`.

- **hls.js buffer tuning + bandwidth-estimate persistence (UI-1.2)** — `backBufferLength: 90` and `maxBufferLength: 60` added to the hls.js config for improved buffer health on long sessions. Bandwidth estimate is now persisted to `localStorage` with a `clampBandwidth` guard (100 Kbps–100 Mbps) so ABR resumes at the user's actual throughput after a reload. `abrEwmaDefaultEstimate` is seeded from the persisted value on init. Persistence runs every 30 s and on `destroy`. `useHlsTranscode` gains a non-flushing `setNextLevel(level)` for pre-buffering a quality switch that takes effect on the next fragment without clearing the current buffer. `Player.vue`'s pref-seeded quality pin (the `defaultQuality` setting applied on first load) now calls `setNextLevel` instead of `setLevel` to avoid an unnecessary buffer flush when the player is still loading the initial track.

- **PlayerPage: parallelize item + playback-info fetch (UI-0.4)** — `GET /media/:id` and `GET /media/:id/playback-info` now fire concurrently; `loading` clears immediately after the item resolves so the player mounts after one round trip rather than two serial ones. Markers and tracks populate reactively when playback-info arrives (Player.vue:692-698 already handles late `serverSubtitleTracks` via a watch). Playback-info is fire-and-forget: errors degrade to empty markers with no user-visible error.

- **Scrubber: seek fires once on release, not during drag (UI-0.3)** — `onPointerDown` and `onPointerMove` no longer emit `seek`; only `endDrag` emits exactly one seek with the final drag position. This removes the per-pointermove seek storm at the source before the server (SV-4.2) and hub (HB-4.9) implement the scrub→encode→cancel chain backend. Preview (time bubble / thumbnail) still updates live from `dragRatio` via compositor-only `scaleX` transforms.

- **MediaCard poster uses `<RouterLink custom>` for SPA navigation (UI-0.2)** — the poster's stretched link is now `<RouterLink :to="href" custom v-slot="{ navigate }">` wrapping a raw `<a :href>`. Left-click navigates via the Vue router (~100ms SPA transition) instead of causing a full-page reload; middle-click, right-click "Open in new tab", and copy-link still work because the raw `href` is preserved on the inner anchor. Falls back to a plain `<a :href>` when no router is injected (standalone mounts).

### Fixed

- **Resume position preserved on a direct→HLS fallback (UI-1.1)** — when a direct-play `<video>` fails (an unsupported-codec decode error, or an audio-track language switch) and the player falls back to an on-demand HLS transcode, playback now resumes at the current position instead of restarting at 0:00. The captured `currentTime` is threaded through `useHlsTranscode.start()` into the hls.js `startPosition` (MSE path) or `video.currentTime` (native-HLS path).
- **Similar-by-marker search reaches the relay proxy on hub playback (UI-0.6)** — the player's marker / "more like this" search used the global page-origin API client instead of the injected `apiBase`, so on hub-proxied playback it hit the hub origin and 404'd. It now routes through a memoized per-`apiBase` client (rebuilt when `apiBase` changes), and the in-flight search is aborted when the modal closes. Trickplay fetches were similarly threaded through `apiBase` + an `AbortSignal`.
- **LibraryPage `onMarkWatched` no longer corrupts favorite state** — the handler was incorrectly calling `toggleFavorite` and branching on `isFavorite`, which had no connection to the watched axis that the card/menu already persisted before firing `mark-watched`. It now matches the `BrowsePage`/`MediaDetailPage` pattern: reads `isWatched` and reports the resulting state via toast only. (UI-0.1)

### Notes

- **Release-time `dist/` rebuild owed for UI-3.1, UI-3.4, and UI-3.6.** These three steps change source only; per repo convention the prebuilt `dist/` is rebuilt and committed at tag time, so consumers receive the Player/MediaDetail deferral (UI-3.1), the apexcharts dedupe (UI-3.4), and the music-playback wiring (UI-3.6) only after the next `npm run build` (both Vite entries) + `dist/` commit. The other Unreleased UI changes are already in the committed `dist/` (rebuilt during the UI-3.3 fix).
- **`src/api/music.ts` is dead code** — superseded by the `ApiClient` music methods and pointing at non-existent nested routes (`/artists/{id}/albums`, `/albums/{id}/tracks`); it is retained pending a separate removal cleanup.


## [0.79.0] - 2026-07-10

### Added
- **Admin → Plugins: enable/disable/update/uninstall failures now show a persistent banner** carrying the server's real reason (e.g. "OMDb API key not configured", a plugin `onEnable()` error, or an unresolvable entry class), not just a fleeting toast — so a plugin that refuses to enable tells you *why*.
- **Configure form: secret fields now show whether a value is stored.** Secret inputs start EMPTY (the value/mask is never prefilled or echoed back); a status line shows "Currently set (N characters)" with a length-appropriate row of dots, or "Not set." Leaving the box blank keeps the stored secret; typing replaces it. This removes the old `***` ambiguity where a set and an unset secret looked identical and you couldn't tell a save had taken.
- **Configure form: richer field help.** Each field renders a "where to get this value" link (`↗`), a `Default: …` hint, and an "optional" marker (alongside the existing `*` for required), sourced from the manifest schema and the server's field-help overlay.

### Changed
- The plugin settings API type (`PluginSettingDescriptor`) gains optional `link`/`link_text`; `PluginDetail` gains `secret_status` (`{ key: { set, length } }`), passed through by `AdminPluginsApi.get()`.

## [0.76.3] - 2026-07-10

Release: phlix-ui v0.76.3

## [0.74.0] - 2026-07-07

Headline: **manual stream-quality selection in the player.** This release lands the
`@phlix/ui` side of the multi-track Stream Quality/ABR program (server Track A shipped the
multi-variant HLS pipeline): a new consumer-facing quality menu that reads the live hls.js
level ladder and lets the viewer pin a rung or hand the choice back to ABR. E1/E2 added the
internal `HlsHandle`/`useHlsTranscode` level API, E3 wired it into the player control bar and
made it user-visible, and E4 refreshed the player visual baselines and added the `quality-menu`
a11y surface. Also folds in a `Select` combobox-role a11y fix (found via E4) and the
separately-landed media-detail company/genre chip a11y fixes.

### Added

- **`attachHls`'s returned `HlsHandle` gains an hls.js level/ABR API (Stream Quality/ABR step E1) — internal groundwork only; no UI wiring yet.** This is the first `@phlix/ui` step of the multi-track Stream Quality/ABR program (server Track A shipped the multi-variant HLS pipeline in A1–A7); it lands the primitive the player will build a quality menu on top of in later steps, but nothing user-visible changes here.
  - **`levels: HlsLevel[]`** — a live getter over `hls.levels`, mapped to the new `HlsLevel` shape (`{index, height, width, bitrate, name}`), highest-first as the master playlist lists them. It's empty until hls.js's `MANIFEST_PARSED` fires (asynchronous, after `attachHls` resolves) — callers read it again from `onReady` or an `onLevelSwitched` callback to get the populated ladder.
  - **`getCurrentLevel()` / `setCurrentLevel(index)`** — read/pin the active level by index (`-1` = Auto/ABR); setting it assigns `hls.currentLevel`, which flushes the buffer for an immediate switch.
  - **`setNextLevel(index)`** — assigns `hls.nextLevel` for a switch that takes effect on the next fragment without a buffer flush, for a smoother (if less immediate) quality change.
  - **`autoLevelEnabled: boolean`** and **`bandwidthEstimate: number`** — live getters mirroring hls.js's ABR state and rolling bandwidth estimate (bits/sec).
  - **`onLevelSwitched(callback): () => void`** — subscribes to `Hls.Events.LEVEL_SWITCHED`; returns an unsubscribe function.
  - New `HlsLevel` type, barrel-exported alongside `HlsHandle`/`AttachHlsOptions` from the package root.
  - **Native-HLS (Safari/iOS) path degrades gracefully, never throws**: `levels: []`, `getCurrentLevel()` → `-1`, `setCurrentLevel`/`setNextLevel` are no-ops, `autoLevelEnabled` is always `true`, `bandwidthEstimate` is `0`, `onLevelSwitched` is a no-op subscribe/unsubscribe — the browser owns ABR there and exposes no level API, so callers can use the same `HlsHandle` shape unconditionally regardless of playback path.
  - `destroy()`, `renderTextTracksNatively: false`, the tuned `fragLoadPolicy` (30s TTFB), and the `xhrSetup` bearer-token injection are all unchanged — this step is purely additive on top of the existing transcode-playback fixes.
  - **Not yet wired to any UI** — `QualityMenu`/`PlayerPage` don't consume this API yet; that lands in later steps of the same program (menu UI, then the release that makes manual quality selection user-visible).

- **`useHlsTranscode` exposes the E1 level/ABR API as reactive state (Stream Quality/ABR step E2)** — internal groundwork only; still no UI wiring. The transcode-to-play composable now lifts `HlsHandle`'s level getters into refs the player will bind a quality menu to:
  - **`levels: Ref<HlsLevel[]>`** and **`currentLevel: Ref<number>`** (`-1` = Auto) mirror the attached `HlsHandle`, refreshed on `MANIFEST_PARSED` (via `attach`'s `onReady`) and on every `Hls.Events.LEVEL_SWITCHED`.
  - **`autoEnabled: Ref<boolean>`** is the reliable "is Auto" signal — prefer it over `currentLevel` right after calling `setLevel('auto')`, since `currentLevel` can briefly lag until the switch settles (matches real hls.js semantics).
  - **`activeLevelHeight: Ref<number | null>`** — the height of whichever level is actually playing, for an "Auto (→720p)"-style label; `null` when unknown (native-HLS path, or before the first switch settles).
  - **`setLevel(level: number | 'auto')`** — pins a rung for an immediate (buffer-flushing) switch, or hands the choice back to ABR; a safe no-op before a stream is attached or on the native-HLS path.
  - The rest of the composable's return shape (`state`, `progress`, `subtitleTracks`, `start`, `cleanup`, `reset`) is unchanged.

- **Manual stream-quality selection in the player (Stream Quality/ABR step E3) — the feature is now user-visible.** Building on E1/E2's internal plumbing, the control bar's quality menu is wired to the live hls.js ladder and actually switches the playing stream:
  - **`QualityMenu`** now renders `Auto` (labelled live, e.g. "Auto (720p)", to reflect whatever height ABR is currently playing) plus one discrete rung per distinct resolution the current stream offers, highest-first. It only appears once there's a real choice (≥2 rungs); a single-quality stream or the native-HLS/Safari path (where the browser owns ABR and exposes no level list) hides it entirely rather than showing a broken control.
  - Picking a rung pins that hls.js level for an immediate switch; picking `Auto` hands the choice back to ABR. The choice persists as a stable resolution id (`'auto'` / `'240p'`…`'2160p'`) to `defaultQuality` in Settings, so it survives a reload and applies again — once the new stream's ladder is known — the next time you play something.
  - New `src/components/player/quality.ts` supplies the pure mapping between hls.js levels and these stable rung ids; the id vocabulary mirrors `@phlix/contracts`' `RenditionId` rungs (that package isn't a dependency yet — still untagged — but the ids are forward-compatible) so a value written today keeps meaning the same thing later. Resolution-to-rung mapping is floor-based, not nearest-snap: an off-standard encode height never gets rounded up to a rung it doesn't actually meet.
  - **Fixed:** Settings' "Default quality" control previously saved 4K as `'4k'`, which never matched the menu's `'2160p'` rung id, so a 4K default silently never took effect in either direction; it now saves `'2160p'` and the dropdown also gained `'1440p'`/`'360p'`/`'240p'` options to match the full rung set.

- **Player visual baselines regenerated + `QualityMenu` a11y coverage added (Stream Quality/ABR step E4).** The committed `player-{daylight,midnight,nocturne}` Playwright screenshots predated the E1–E3 control-bar changes (SpeedMenu/captions/like-dislike/volume/PiP/fullscreen reflow); all six are refreshed to match the current chrome. Because the menu only renders with ≥2 real hls.js levels — which the offline direct-play `Player` harness can never produce — a new dedicated **`quality-menu`** visual + axe surface (`src/dev/visual/QualityMenuHarness.vue`, dev-only, not shipped) mounts `QualityMenu` on its own with a deterministic 4-rung ladder and the listbox forced open, so the fully-expanded menu is captured (and axe-scanned) across all 3 themes × desktop/mobile. `QualityMenu.vue` also gains 6 new vitest a11y tests covering its combobox trigger, listbox/option roles, `aria-selected`, and keyboard operability (Arrow/Enter/Escape).

### Fixed

- **`Select`'s trigger is missing `role="combobox"`, tripping axe's `aria-allowed-attr` (critical) whenever it's open** — found while building E4's `quality-menu` a11y surface (the first surface to axe-scan an *open* `Select`; every other surface only ever scanned it closed). The trigger button sets `aria-activedescendant`/`aria-controls` when open, both of which are only valid ARIA attributes on a combobox-role element, not on a plain (implicit) `button` role. `Select` — the shared primitive behind `SpeedMenu`, `QualityMenu`, sort/filter dropdowns, and every other app dropdown — now sets `role="combobox"` on the trigger (the WAI-ARIA APG "select-only combobox" pattern), an AT-only attribute with zero visual/behavioral change; the closed-state render and every other axe-clean surface are unaffected.

- **`MediaDetail`'s genre and studio (company) chips no longer nest a button inside a button** — the genre filter and the "Studios" list each rendered a `<button>` wrapping a `<Chip>`, which itself renders an internal `<button>`, an interactive-inside-interactive that axe flags as `nested-interactive` (serious, WCAG 2.0/2.1 A). Both now use `Chip` directly as the single interactive control, forwarding the "Show {genre}/{company} titles" label via a new `Chip` `ariaLabel` prop, and drop the redundant wrapper CSS. The media-detail visual/a11y harness previously never rendered the studios section (its `HERO` mock had no `production_companies`); the mock now includes two companies (one with an offline SVG logo, one text-only) so the a11y suite exercises that section. (Landed on master separately from E1–E4 but released here.)

## [0.73.1] - 2026-07-07

### Fixed

- **Seeking a transcoded video no longer intermittently fails with "Can't play this file here"** — Phlix serves on-demand HLS by transcoding each segment on request and sending the first byte only once the whole segment is encoded, so a fragment's time-to-first-byte equals its encode time. hls.js's stock 10s first-byte budget abandoned any segment that was merely slow under load and re-requested it, which (combined with the server having no per-segment dedup/cap) piled on duplicate encodes and cascaded into the fatal "We couldn't prepare a playable version" overlay. `attachHls` now sets a `fragLoadPolicy` with a generous 30s first-byte budget so a legitimately slow encode completes instead of being abandoned; retry counts match hls.js defaults and a consumer can still override the whole policy via `hlsConfig`. (Paired with the server-side segment dedup + concurrency cap in phlix-server.)

## [0.73.0] - 2026-07-06

### Fixed

- **Admin pages stop polling in background tabs** — MetricsPage, DashboardPage, LibrariesPage, and LogsPage now listen for the Page Visibility API and pause their `setInterval` refresh timers while the tab is hidden, resuming them (from a clean state, no double-firing) when it becomes visible again. Previously all four kept polling their endpoints every few seconds indefinitely, even when the tab was backgrounded, wasting client CPU/bandwidth and server load.
- **MediaGrid scroll handler no longer drops the final scroll position** — the scroll listener is now throttled to at most one `measure()` per ~16ms instead of running on every `scroll` event (which can fire hundreds of times per second and call `getBoundingClientRect()` each time). The throttle also schedules a trailing-edge measurement so the last scroll position inside a throttle window is still captured — a naive leading-edge-only throttle would silently swallow that final event and could leave the virtualized window frozen at a stale position once scrolling stops.
- **`availableGenres` guards against an empty/undefined item list** in `useMediaStore`, avoiding an unnecessary `Set` build when there's nothing to derive genres from.

### Notes

- This release also merges the phase-9 documentation update (README "Async Patterns" section) from master.

### Fixed

- **Subtitles that start enabled now actually render** (the real fix; supersedes the v0.71.0 attempt) — on the transcode path, hls.js drives the `<video>` and, with native text-track rendering left on (its default), its subtitle-track controller reacts to every `textTracks` change and _disables_ any subtitle track it doesn't own. Our WebVTT subtitles are external `<track>` sidecars owned by `CaptionOverlay`, so the instant we put one in `mode='hidden'` hls.js flipped it back to `disabled` (no active cues, no `cuechange`) and captions stayed blank until toggled off/on. `attachHls` now sets `renderTextTracksNatively: false`, so hls.js leaves `video.textTracks` alone and our overlay fully controls the sidecars.
- **Next-episode no longer starts partway in** — the `<video>` element is reused across episode navigation (the player has no per-item `:key`), and on the transcode path `videoSrc` stays undefined (hls.js drives the element via MSE), so the browser never reset `currentTime` between episodes — hls.js re-attached at the _previous_ episode's position (75% into one → the next started 75% in). The player now zeroes the element's `currentTime` when the media changes, so a new episode begins at the start (a genuine resume is still applied afterwards).

## [0.71.0] - 2026-07-06

### Fixed

- **Subtitles that start enabled now paint right away** — when a video opened with captions already on (a server-default subtitle track), the cues stayed blank until you toggled captions off and back on. The custom caption overlay reads the selected track's active cues synchronously the moment it's selected, but a server subtitle sidecar (WebVTT) loads its cues asynchronously — so that first read came back empty and the browser didn't reliably fire `cuechange` for the cue already active at load. The overlay now also re-reads once the `<track>` finishes loading, so the first cue appears without the manual toggle.

## [0.66.0] - 2026-07-01

### Fixed

- **Card & detail ⋯ menu now opens on click** — clicking the ⋯ (more actions) button on a poster/card or on a detail page did nothing. The trigger button used `@click.stop.prevent` with no handler; `.stop` swallowed the click before it reached the `Menu` wrapper's own toggle, so the menu never opened. The trigger is now bound to the `Menu`'s `toggle` (exposed via its default slot) and carries `aria-haspopup`/`aria-expanded`.
- **`Menu` dropdown positions at its trigger** — the list is teleported to `<body>` and is `position: fixed`, so its old `top: 100%` resolved to 100vh and rendered off-screen. `Menu` now measures the trigger rect and sets an explicit `top`/`left` (clamped to the viewport, flipping above the trigger when there's no room below), so the popup appears right at the button everywhere `Menu` is used.

## [0.65.0] - 2026-07-01

### Fixed

- **Jump rail reveals full labels on hover/focus** — rail entries were clipped to ~2 characters ("2026"→"20", "Drama"→"Dr"). Entries now fit short labels (letters, years, ratings) fully and reveal the complete label in a pill that slides out on hover/focus for longer ones (genres, runtime ranges).

### Added

- **Artist sort for music libraries** — a `music` library now defaults to sorting by artist (grouping tracks by artist) and the FilterBar shows an "Artist" sort option there; the jump rail becomes an A–Z artist index (paired with the server-side artist index/sort). Non-music libraries never keep the artist sort left over from a previously-viewed music library.

### Notes

- The year/rating/runtime/genre rails are driven by the server index; this release pairs with the server fix that makes those rails use the correct data (year = release year with ~25 sampled labels; rating/runtime no longer error).

## [0.64.0] - 2026-07-01

### Added

- **Expanded card/detail ⋯ menu** — the action menu now offers Add to playlist, Like, Dislike, Mark played/unplayed, Download, View missing episodes (series/season only), Shuffle, and (admin) Refresh metadata, Identify from beginning, Edit metadata, Edit images, Explore item data, Remove. Like/Dislike/Mark-played/Refresh/Edit-images/Remove are wired to existing backends; the remaining items are surfaced and acknowledge the click (backends pending).
- **Genre as a sort option** — the FilterBar sort adds "Genre"; the jump rail shows genre buckets when selected (requires the server genre index).
- **Episode rows show description + air date + runtime** — `SeriesSeasons` episode rows now render the first paragraph of the episode description (clamped, readable) plus an air-date · runtime meta line (new optional `air_date` field on the media item).

### Changed

- **Sort-aware jump rail actually updates on sort change** — `fetchIndexBuckets` was cached by `libraryId` only, so switching the sort (name → year → rating → runtime → genre) returned the previously-cached buckets and the rail never changed. The cache key now includes the field, order, and active filters.
- **Music libraries hide imdb/tmdb/tvdb metadata sources** — the per-library source-priority editor filters out the video-only providers for `music` libraries.
- **Wider admin logs** — the Logs and Audit Logs pages use the full available width (was a fixed 1100px), and log lines scroll horizontally instead of wrapping.

### Fixed

- **Removed the fake center "play" glyph from the dev/mock posters** so mock screenshots match production (real posters never drew one); the single hover Play button is unchanged.

## [0.63.0] - 2026-07-01

### Added

- **Watched (eye) toggle on cards + detail** — every `MediaCard` action row and the `MediaDetail` hero gain a watched control: an **open eye** when the item is watched, a **closed (slashed) eye** when not; clicking flips the per-user watched state. Backed by a new `watched` field in `useUserItemDataStore` (`isWatched` getter + `toggleWatched(id, apiBase)` — optimistic + rollback, calling `markWatched`/`markUnwatched`) seeded from the server `user_data.watched` block. The `⋯` menu's Mark watched/unwatched item now drives the same real state (previously it was aliased to *favorite*). Host `onMarkWatched` handlers now only toast the resulting state (mirroring `watchlist`).
- **Metadata-provider links on detail** — `MediaDetail` renders a **Links** section of outbound links (TMDB / IMDb / TheTVDB / AniDB / TVmaze / Trakt) built from a new detail-only `external_ids` map, opening each provider's page in a new tab (TMDB uses the movie vs. tv path by item type).

### Changed

- **Poster overlay actions are visible on every theme + never clip** — the card hover action row now uses fixed white icons with a drop-shadow (was `var(--text)`, invisible on the daylight theme over the dark overlay) and `flex-wrap` + non-shrinking controls, so Play / Rating / Favorite / Watched / Info / Menu / Match all stay legible and on-card instead of shrinking to slivers or clipping past the poster edge on narrow cards.
- **Series season cards reuse `MediaCard`** — the season grid on the series page renders the shared library card (new `hideActions` + `subtitle` props on `MediaCard`) instead of a bespoke smaller card, so seasons match the listings visually and track the card-size preference.
- **Cast/crew are poster-shaped card tiles** — `MediaDetail` credits render as 2:3 poster cards in a grid at the library card size (was small circular avatars).
- **Detail `⋯` menu button is icon-only** — dropped the opaque `surface-glass-strong` background/border that read as a white box on the daylight theme; it's now a transparent foreground glyph like the other ghost actions.
- **Bigger default poster cards** — the default `cardSize` preference is `200` (was `180`).

### Fixed

- **Episode rows open an episode detail page** — clicking an episode row in `SeriesSeasons` now navigates to that episode's detail/info page (a movie-style `MediaDetail`) via a new `open` event, instead of jumping straight into playback; the row's explicit play button still plays.

## [0.62.0] - 2026-07-01

### Added

- **Signed thumbs rating + restyled poster overlay (9-item build, item 1)** — new `ThumbRating.vue` replaces `LoveButton` with a signed thumbs up/down scale (−2..2: strongly-dislike / dislike / not-set / like / love; level 0 = both white wireframes, ±1 = one filled, ±2 = solid blue and slightly larger; click-again resets). `useMediaStore.setLike(id, level, apiBase)` + `client.setLikeLevel` send `{ level }` over −2..2. Poster overlay + play buttons are now transparent-bg / no-border with white wireframe icons (play icon amber). `ApiClient.handleResponse` is 204/205-safe so uninstall-style refreshes don't throw.
- **Reusable admin help callout (item 6)** — new `PageHint.vue` (props `title?`, `tone: info|accent`; exported from the ui barrel) renders a plain-English help callout, added to all 20 admin pages.
- **All-users watch history + clickable media (items 7, 8)** — `DashboardPage` Top-Media rows are now `RouterLink`s to `/app/media/:id`. The admin `HistoryPage` repoints from the current-user `recently-watched` endpoint to the new all-users `GET /api/v1/admin/watch-history`, gaining **user** and **time** columns with each title linking to the media detail (read-only oversight view). `AdminHistoryApi.getAllWatchHistory()` + `AdminWatchHistoryItem` added.
- **Per-library metadata-source priority (item 5)** — the source-priority editor moved out of the global Settings → Metadata tab into the per-library add/edit modal; seeded from `options.metadata_priority[type]` (falling back to the default source order) and persisted via the library create/update `metadata_priority` field.
- **Relay-aware My-Servers Browse (item 9)** — `MyServersPage` Browse is gated on `relayActive` (not just `status`), with a "Relay connecting" state when a server is online but its relay tunnel isn't connected. `BrowsePage` maps the hub proxy's relay 503 codes (`server.relay_unavailable` / `server.no_tunnel` / `server.offline`) to actionable messages; `useLibrariesStore` additively exposes `errorCode`.

### Added (earlier, unreleased)

- **Responsive avatar sizing (Feature 2)** — `.media-detail__avatar` is now `clamp(3.75rem,6vw,5rem)` (up from fixed `3.25rem`) and `.media-detail__person` is `clamp(5.5rem,8vw,7rem)`; initials font is bumped one step. Avatars remain circular with `object-fit:cover` and the change is gated behind `[data-reduced-motion]`.
- **Backdrop image layer on detail (Feature 4)** — `MediaDetail` now surfaces `backdrop_url?: string | null` (from `metadata.backdrop_url`) and renders a full-bleed blurred/darkened backdrop layer behind the detail hero with a gradient scrim. Falls back to poster ambient when `backdrop_url` is absent. All URLs pass through `safeUrl()`; the backdrop is `pointer-events:none`/`aria-hidden` and gated behind reduced-data/motion preferences.
- **Theme audio autoplay with preference toggle (Feature 5)** — series detail resolves a per-series `theme_audio_url?: string | null` (a signed URL pointing to a gated theme-stream route) via `ThemeMediaFinder`; the signed URL replaces the previous unsigned/ungated path. `usePreferencesStore` gains a `seriesThemeAutoplay` toggle (default `false`) persisted to settings; the series detail hero mounts a `<audio>` element that plays the theme only when autoplay is enabled, respects `prefers-reduced-motion`, and tears down cleanly on unmount/route-change.
- **Files section for admin users (Feature 6)** — `MediaDetail` now surfaces a `files` block (`[{path?, filename, container?, size_bytes?, codec?, resolution?}]`) on the detail response. Admin users see full `path` + `size_bytes`; non-admin users see only `filename`, `container`, `codec`, and `resolution` with `path`/`size_bytes` redacted to `null`. The `SeriesDetail` hero delegates to `MediaDetail` so both series and movie detail pages gain the section; `SeriesSeasons` shows minimal container/resolution inline for episodes. No `stat()` is performed for non-admin requests.
- **Immediate series/season Play (Feature 9)** — series/season Play now resolves to the first playable episode (respecting resume-in-progress and the playback-order sequence), instead of navigating to the series/season container. Added `useResolvePlayable` composable (`resolvePlayable`/`pickPlayableEpisode`) and wired it into BrowsePage, LibraryPage, and MediaDetailPage. Movie/episode/audio/image Play is unchanged (no fetch, returns item directly). A stale-guard pattern (AbortController per call) ensures a rapid second Play supersedes an in-flight resolve.
- **Menu dropdown primitive (Feature 11.1)** — new `Menu.vue` reusable accessible dropdown: teleport-to-body, viewport-flip, roving tabindex keyboard nav (ArrowUp/Down/Home/End/Enter/Space/Tab), full ARIA menu semantics, reduced-motion safe. Exported as `Menu` and `MenuItem` from `src/components/ui`.
- **Media item action menu (Features 11.2–11.5)** — `buildMediaItemMenu(item, ctx)` pure function produces `MenuItem[]` with "Mark watched/unwatched" (always), "Refresh/Match…" / "Choose poster…" / "Remove" (admin only, gated by server capability flags). Wired into `MediaCard` and `MediaDetail` action rows via the new `Menu` primitive; event forwarding chain built through `MediaRow`/`HomeRow`/`MediaGrid` into BrowsePage/LibraryPage/MediaDetailPage. `ApiClient` gains `markWatched`/`markUnwatched`/`deleteMediaItem`.
- **PosterPicker component (Feature 15)** — new poster picker dialog for choosing media item artwork. Integrated into the media item action menu and detail pages.

## [0.57.0] - 2026-06-30

### Added

- **Favorites wiring (Feature 17)** — end-to-end favorites support against the existing server backend. The detail-only `user_data` field (`{ favorite: boolean; rating: number | null; like_level?: number }`) is added to `MediaDetail`. `ApiClient` gains `addFavorite`/`removeFavorite`/`setRating`/`listFavorites` (mapped to `POST/DELETE /api/v1/media/{id}/favorite`, `PUT /api/v1/media/{id}/rating`, `GET /api/v1/users/me/favorites`) plus an exported `FavoritesResult`. A new Pinia store `useUserItemDataStore` holds a reactive per-item cache with an optimistic `toggleFavorite(id, apiBase)` (synchronous flip, rollback + error toast on failure), `hydrate(item)`, `isFavorite(id)`, and `reset()`. `MediaCard` now renders a wired favorite/bookmark quick-action (active/`aria-pressed` state, filled-amber when favorited) and establishes the canonical action-row order `[Play] [Love] [Favorite] [Info] [⋯] [Match]`. Browse and detail pages persist the toggle and hydrate `user_data` on load (the detail hero favorite button toggles + persists through the store), and a "Favorites" row appears on Browse immediately after Continue Watching, sourced from `listFavorites()` and hidden when empty.
- **Multi-level Love (Feature 10)** — a new `LoveButton.vue` 4-state control (cycles through love levels) bound to the `like_level` axis on `user_data`. `ApiClient` gains `setLikeLevel` and `useUserItemDataStore` gains `cycleLove`; `like_level` is carried and persisted on `user_data`. The Love button is rendered on both `MediaCard` and the media detail view, in the canonical action-row slot reserved in Feature 17.
- **Player favorite + Love controls (Feature 16)** — `Player.vue` integrates the favorite toggle and the `LoveButton`; the `MiniPlayer` dock gains a compact single favorite toggle bound to the current item; and `PlayerPage` hydrates `user_data` after fetching the item so the player controls pre-fill for favorited/loved items.

## [0.56.0] - 2026-06-30

### Added

- **Admin Duplicates page (Feature 1.7)** — new server-admin page (`admin-duplicates`, `/app/admin/duplicates`) that lists the duplicate series/movie groups the server's `DuplicateFinder` finds per library and merges each group's duplicates into its primary. Pick a library, review each group (canonical key + type, primary pre-selected as the keep target, duplicates individually checkable, child counts shown per row), and "Merge selected" calls the `AdminMergeController` apply endpoint then refreshes the list. Adds `AdminDuplicatesApi` (`src/api/admin/duplicates.ts`) wrapping `GET /api/v1/admin/libraries/{id}/duplicates` and `POST /api/v1/admin/media/merge`. _The `@phlix/ui` version bump + consumer re-pin/bundle rebuild are deferred to the W0.BUMP step._
- **Metadata source-priority editor (Feature 3.6)** — new `SourcePriorityEditor` component (`src/components/SourcePriorityEditor.vue`): a dependency-free, keyboard-accessible reorderable list (up/down/remove + add-from-available) for an ordered array of metadata-source names. Props `modelValue: string[]` + `available: string[]`; emits `update:modelValue` with the new order. Sources present in the order but absent from `available` still render (marked "unknown", never dropped). The admin `SettingsPage` "Metadata" tab now renders one editor per media type bound to the `metadata.provider_priority` setting, plus a `metadata.genres_mode` (first/union) select; the available source names come from the new `GET /api/v1/admin/metadata/sources` endpoint (`AdminMetadataSourcesApi`, fetched lazily on first Metadata-tab entry). Both keys persist through the existing settings PUT path. Adds `ProviderPriority`/`GenresMode` types to `server-settings.ts`. _The `@phlix/ui` version bump + consumer re-pin/bundle rebuild are deferred to the W0.BUMP step._

## [0.55.0] - 2026-06-29

### Fixed

- **TokenStore interface deduplicated** — single source of truth in `tokenStore.ts`; `client.ts` re-exports from there. Eliminates the duplicate `TokenStore` interface that existed in both files.
- **MediaItem split into MediaListItem + MediaDetail** — formalises the detail-only vs list-only field distinction with a `MediaDetail extends MediaListItem` hierarchy and an `isMediaDetail()` type guard. `MediaItem` retained as a back-compat alias for all consumers.
- **B3: single-flight token refresh** — `ApiClient.refreshToken()` now de-duplicates concurrent refresh calls; multiple 401s no longer trigger N refresh POSTs.
- **B1/Q2: `is_admin` normalised to boolean** — `AdminUsersApi.list()`/`get()` now normalise any wire value (0/1/"0"/"1"/true/false) to a strict boolean; UsersPage comparisons fixed.
- **B2/P2: bounded resume map** — `usePlayerStore` now evicts the least-recently-touched entries when the map exceeds 200 entries, with a quota-exceeded retry pass.
- **P1: reuse single ApiClient in useMediaStore** — `networkFetch()` now reuses a lazy client instead of allocating a new one per fetch; calls `setBaseUrl()` on API base change.
- **B4/P3: server-side genre facets with graceful fallback** — `loadFacets(apiBase)` fetches `GET /api/v1/media/facets`; `availableGenres` uses server facets when available, falls back to the derived set on 404/absent.

### Changed

- **S2/B7: scheme allow-list on Connect screen** — `withScheme()` now rejects non-http(s) schemes (javascript:, data:, file:) and fixes the `:port → http://` downgrade for public hosts; plaintext-public address shows a warning before token send.
- **S4/B5: logout() redirect respects configurable loginPath** — `ApiClient.logout()` now uses `this.loginPath` (default `/login`) instead of hard-coded `/login`, fixing hub 404 on logout.

### Security

- **S1/F1 token-store seam** — `InMemoryAccessTokenStore` introduced as a seam (access token in memory, refresh token from httpOnly cookie). `LocalStorageTokenStore` retained as default. This ships only the seam; the default flip is deferred until the server cookie contract lands.

_Post-release changes land here._

## [0.54.0] - 2026-06-27

### Added

- **First-run Connect screen for native clients** — a new public `connect` route
  (`ConnectPage.vue`) lets a native client with no baked-in server origin
  (Windows/Tizen/…) ask the user which Phlix server (or hub) to talk to, instead
  of silently defaulting to `localhost` and showing a login form that
  authenticates against nothing. The user enters an address; the page infers a
  scheme (LAN/IP/port → `http`, public host → `https`), probes the server's
  public `/health`, and on success persists the choice — with a non-blocking
  "Connect anyway" fallback for back ends that don't expose `/health`
  cross-origin.
- **`useConnectionStore`** — holds the runtime-chosen API base (persisted to
  `localStorage` under `phlix.connection.apiBase`), with `configure()` to notify
  the host shell, plus exported helpers `normalizeBase`, `withScheme`, and
  `probeServer`.
- **`PhlixAppConfig.requireConnection`** — when true, any route visited with no
  resolved base redirects to `connect` (and `auth.init()` is skipped until a base
  exists). **`PhlixAppConfig.onConnectionChange`** — callback fired when the
  chosen base is set/cleared, so a native shell can mirror it into its own
  durable store (e.g. the Electron client's `setServerUrl`).
- **`connectGuard`** — pure navigation guard for the connect-gate, unit-tested
  alongside `authGuard`.

### Changed

- **`apiBase` is now provided as a reactive `ComputedRef`** (the runtime
  connection if set, else the seeded config base) rather than a static string, so
  a native client's connection choice re-points every API consumer reactively.
  `useApiBase` and the admin pages already accept `string | ComputedRef`;
  `useAuthStore` now resolves the base via `useApiBase` and re-points its
  long-lived client in place via the new **`ApiClient.setBaseUrl()`**.

## [0.53.0] - 2026-06-26

### Added

- **`PhlixAppConfig.playerHlsConfig`** — per-app hls.js overrides
  (`Partial<HlsConfig>`) merged over phlix-ui's defaults, threaded through
  `Player.vue` → `useHlsTranscode` → `attachHls`. Lets a constrained TV
  consumer (Tizen) pass RAM-bounding buffer config (`maxBufferLength`,
  `backBufferLength`, `capLevelToPlayerSize`, …). The token-attaching
  `xhrSetup` is spread last and is NOT overridable, so auth can't be dropped.

### Changed

- **Transcode no longer hard-codes `?profile=web`.** `transcodeStartPath` /
  `useHlsTranscode.start` now take an OPTIONAL profile; when omitted the
  `?profile=` query is left off so the server maps the quality profile from the
  `X-Phlix-Device-Type` header (TV → `tv-4k`, etc.). Non-device clients
  (browser web-ui) are unchanged — the server still defaults to `web`.

### Fixed

- **`structuredClone` guard** in `SettingsForm` — falls back to a JSON clone
  when `structuredClone` is absent (older Tizen / Chrome <98 webviews), so the
  settings form doesn't throw on TV.

## [0.52.0] - 2026-06-26

### Added

- **TV mode** — a `data-tv` boolean flag on `<html>` (orthogonal to theme &
  density, modeled like `data-reduced-motion`) that turns on 10-foot sizing
  (larger control vars) and a high-contrast focus ring shown on plain `:focus`
  (TVs have no pointer / `:focus-visible` heuristic). Surfaced as a `tv`
  preference (persisted), a "TV mode" toggle in Appearance settings, a
  `PhlixAppConfig.defaultTv` first-run default, and `src/tokens/tv.css` (fully
  scoped under `[data-tv]` — zero effect for desktop users). `createPhlixApp`
  now also registers the `v-focusable` directive globally.
- **TV / remote spatial-focus engine** (opt-in; a no-op on desktop) for 10-foot
  / D-pad navigation:
  - `useSpatialNav(opts)` — arrow/D-pad directional focus movement. The keydown
    listener only acts while `enabled` (default **false**) and bails on typing
    targets, modifier chords, and an active `[data-focus-trap]` modal; a miss
    never `preventDefault`s (page scroll + the player's own Arrow shortcuts
    survive). Reactive `enabled`, `onEdge` callback, `move`/`focus`/`focusFirst`.
  - `v-focusable` directive (+ `installFocusable(app)`, `focusableRegistry`) —
    registers elements for the engine; `{ disabled, group, order }` options.
  - Pure, exported geometry: `bestCandidate` / `rectCenter` (+ `Dir`/`Rect`/
    `Candidate` types). `useFocusTrap` now tags its container `data-focus-trap`
    so spatial-nav yields to modals.
- **External player command / SEEK seam** — a command bus on `usePlayerStore`
  lets a host outside the Vue tree (Electron tray / media keys, TV remotes)
  drive the player's transport without holding a component ref:
  - `seekTo(seconds)` / `seekBy(delta)` — absolute / relative seek; the live
    media component (`Player`/`MiniPlayer`) watches `lastCommand` and applies it
    to the real `<video>` (honoring pre-metadata seeks via the existing
    `pendingSeek` defer path). A monotonic `seq` ensures two identical
    successive commands still fire.
  - `playLocalFile(url, meta?)` — load an arbitrary local/served URL into the
    player (for the Windows "Open File" path); reuses `setCurrent` + clears the
    queue.
  - New exported `PlayerCommand` type. Purely additive — `play`/`pause`/
    `closePlayer`/`updateProgress`/`setCurrent` are unchanged.

## [0.51.0] - 2026-06-26

### Added

- **Custom request headers through the shared `ApiClient`** — so the native
  clients (Windows/Tizen, built on `createPhlixApp`) can identify as devices by
  sending `X-Phlix-Device-ID` / `X-Phlix-Device-Name` / `X-Phlix-Device-Type` /
  `X-Phlix-Session-ID` on every API request.
  - `setDefaultApiHeaders(headers)` / `getDefaultApiHeaders()` — a module-level
    default-headers registry merged into EVERY `ApiClient` request (set once at
    boot, before any client is constructed); no change needed at the ~30
    `new ApiClient(...)` sites.
  - `ApiClientOptions.headers` — per-instance extra headers.
  - `PhlixAppConfig.deviceHeaders` — `createPhlixApp` registers these into the
    default-headers registry early at boot (before the first client / `auth.init()`).
  - Precedence: `Content-Type` and `Authorization` always win over default/instance
    headers; a falsy/empty header value (e.g. an empty session id) is omitted rather
    than sent as a broken empty header.

## [0.50.0] - 2026-06-26

### Changed

- **Tokens now sourced from `@phlix/tokens` (single source of truth);** the local
  `src/tokens/*.css` files were removed so they can't drift. `src/tokens/index.ts`
  now side-effect-imports `@phlix/tokens/style.css` (bundled into `dist/style.css`
  at build time, exactly as before). No visual change — the CSS is byte-identical.

### Added

- **ESLint is now an installed dev dependency with a working flat config**
  (`eslint.config.js`): js + typescript-eslint recommended + `eslint-plugin-vue`
  essential, tuned for a component library (single-word component names allowed,
  `_`-prefixed unused vars, short-circuit/ternary statements). `npm run lint`
  (report) and `npm run lint:fix` now function — previously the script referenced
  an uninstalled `eslint` with a deprecated `--ext` flag.

## [0.49.1] - 2026-06-23

### Fixed

- **My Servers showed "—" for Libraries even when the server was online.** The
  page now reads `libraryCount` from the hub's server payload
  (`ServerInfoDto.libraryCount`, hub-side fix) and renders the real count;
  still "—" on older hubs that don't report it. ("Last seen" is fixed on the
  hub side in the same release — the SPA already rendered `lastSeenAt`.)

## [0.49.0] - 2026-06-23

### Added

- **Cast & crew with profile photos on the detail page.** Cast and key crew
  (incl. director) now render as avatar cards — a circular profile photo (from
  the server's new `cast[].profile_url` / `crew[].profile_url`), or an initials
  fallback when no photo — with the person's name and their role/job. Falls back
  to the flat `actors`/`director` names on older servers. Clicking a person
  still filters the library by that name.
- **Clickable production companies / studios.** The detail page shows a Studios
  section (from `production_companies[]` with logos, or the single `studio`
  string) whose chips are clickable and filter the owning library by company
  (new `companies[]` media filter, end-to-end through `useMediaStore` and
  `buildMediaQuery`).

### Changed

- **Genre chips are now clickable** — each navigates to the owning library's
  grid filtered by that genre (`?genres=`). `LibraryPage` reads `genres` and
  `companies` deep-link query params alongside the existing `actors`/`match`.
- **Player scrubber starts at the true total length.** `usePlayerStore` seeds
  `duration` from the server's probed `media.duration` (seconds) in
  `setCurrent`, and `updateProgress` never shrinks below a known total (only
  adopts a larger element duration). The scrubber/seek bar shows the full length
  immediately instead of growing as a transcode/HLS stream loads, so seeking is
  accurate from the start.
## [0.48.3] - 2026-06-23

### Fixed

- **Poster "Play" button fell through to the info page on touch / first tap.**
  The quick-action row is `pointer-events: none` until the card is hovered, so
  on touch devices (no hover) — and on any tap before hover registered — a tap
  on Play passed straight through to the stretched whole-card info link
  (`/app/media/:id`) instead of starting playback. On coarse-pointer devices
  (`@media (hover: none)`) the overlay now reveals and the quick-actions are
  armed, so a single tap on Play starts playback. The action buttons also now
  `@click.stop.prevent`, so a Play/watchlist/info/match click is consumed by the
  button and can never also trigger the card's navigate-to-info default.
  (Hover-capable pointers are unchanged: Play has always emitted `play` →
  player route with autoplay.)

### Fixed

- **Mini-player was unreadable on the Daylight theme.** The docked mini-player
  hardcoded a white title (`#fff`) and white control icons while pulling its
  background from the theme token `--surface-glass-strong` — which is a dark
  glass on Nocturne/Midnight but **off-white** on Daylight. The result was white
  text + white icons on a near-white dock (invisible), with only the close
  button appearing, and only on hover. The title now uses `--text`, the control
  icons use `--text-muted` (→ `--text` on hover), and the progress track uses
  `--border-strong`, so the dock is legible on every theme.

## [0.48.1] - 2026-06-23

### Fixed

- **Hub media browse showed empty rails / "Not found" (relay-proxy double-prefix).**
  The media helpers (`buildMediaUrl`) bake the API base INTO the URL, and that URL
  was then fetched through an `ApiClient` whose `baseUrl` was the same base — so
  the base was applied twice. Invisible on the media server (base is `''`), but on
  the hub the base is the relay-proxy path, so every Browse rail / library grid /
  similar / season fetch hit `…/proxy/api/v1/servers/{id}/proxy/api/v1/media` → 404
  (the libraries names still loaded, but no content). Fixed centrally in
  `ApiClient`: a non-empty `baseUrl` is no longer prepended to an endpoint that
  already starts with it. This corrects all media call sites (Browse `HomeRow`,
  `useMediaStore` grid, `MediaDetailPage`, `PlayerPage`, `useSeriesSeasons`) at once.

## [0.48.0] - 2026-06-23

### Added

- **Hub media playback over the relay (P3).** A paired server's media now plays
  from the hub. The player streams the bytes DIRECTLY from the paired server's own
  public origin (native HTTP Range, multi-GB safe) — the relay proxy intentionally
  does not route the `/media/:id/stream` byte endpoint; it carries only JSON/browse
  traffic and small HLS segments. When the direct origin is unreachable, or the
  file needs transcoding (MKV/HEVC), the player falls back to an on-demand HLS
  transcode served THROUGH the proxy (same-origin, so hls.js segment fetches work
  without CORS). New pieces:
  - `useServerStore` now persists `currentServerUrl` (the paired server's own
    public origin, its first advertised hostname candidate) under
    `phlix.currentServerUrl`; `setCurrent(id, name?, url?)` accepts it and My
    Servers' Browse button passes it.
  - `mediaDirectBaseFor(app, currentServerUrl)` + the `useMediaDirectBase()`
    composable + a `mediaDirectBase` provide (computed over `useServerStore`):
    resolve the server's own origin on the hub (else `''`).
  - `PlayerPage.streamUrlFor` resolves a signed `/media/:id/stream` path against
    that direct base on the hub (the server's origin), falling back to the
    media-api base; transcode/HLS still go over the proxy (`mediaApiBase`).
  - `Player.onVideoError` now also flips to the transcode-over-proxy fallback on a
    `<video>` network error (`MEDIA_ERR_NETWORK`) before any playback progress, so
    a paired server with no reachable public origin still plays via HLS.
  - `isNetworkMediaError()` helper in `player/playback.ts`.

## [0.47.0] - 2026-06-23

### Added

- **Hub inline media browsing (P2).** The hub's SPA can now browse a paired
  server's libraries/media/detail INLINE by routing every media API call through
  the relay proxy (`/api/v1/servers/{id}/proxy/…`), instead of redirecting to the
  server. New pieces:
  - `useServerStore` — the hub's "current server" selection, persisted to
    `localStorage` (`phlix.currentServerId` / `phlix.currentServerName`) so a
    reload / deep link keeps browsing the same server.
  - `useApiBase()` / `useMediaApiBase()` composables. `useMediaApiBase()` is the
    base for media browsing: on the hub with a server selected it is that server's
    relay-proxy base; otherwise it equals the app's own base. The media pages
    (Browse / Library / MediaDetail / Season / Player) now use it.
  - `createPhlixApp` provides a reactive `mediaApiBase` computed (from
    `useServerStore`) alongside the unchanged `apiBase` (kept for auth / `/me` /
    admin, which must never be proxied). Exported pure helper `mediaApiBaseFor()`.
  - My Servers gains a **Browse** action per online server: it selects that
    server and navigates to the Browse home, where the rails load over the tunnel.

### Changed

- `authGuard` takes an optional `home` argument (default: the `browse` route) for
  the logged-in-non-admin bounce. `createPhlixApp` passes `config.home`, so on the
  hub a non-admin denied an admin route lands on `/app/servers` rather than the
  media-server Browse page (which 404s server-only endpoints on the hub).

## [0.46.0] - 2026-06-23

### Added

- `PhlixAppConfig.home` — the path login/signup land on and the brand link target.
  Defaults to `routerBase`. Lets the hub land on its servers list instead of the
  media-server Browse page.
- `features.resumeSync` flag gating the shell's cross-device continue-watching fetch
  (`GET /api/v1/users/me/continue-watching`). Defaults on for `app: 'server'`, off
  for `app: 'hub'` (the endpoint is a media-server surface and 404s on the hub).

### Fixed

- The hub no longer renders the media-server Browse page on login (which fired
  `/api/v1/libraries` + continue-watching against the hub and 404'd). It now lands on
  its configured `home` and skips the server-only resume sync.

## [0.45.0] - 2026-06-22

### Added

- **My Servers: the per-row "Manage" button now works.** It opens that server's own web UI — the first hostname candidate the server advertised to the hub at pairing time — in a new tab (`window.open(url, '_blank', 'noopener,noreferrer')`). When the server reported no reachable URL, the button is disabled with an explanatory tooltip. (Previously an inert placeholder.) Pairs with the phlix-server change that advertises the server's configured public URL during pairing.

## [0.44.0] - 2026-06-21

### Security
- **The player now uses the server's signed, short-lived direct-play URL — required by the server's new signed-URL gate on `/media/:id/stream`.** That route is no longer world-readable, and a `<video src>` can't attach a `Bearer` header (the SPA holds a `localStorage` token, not a session cookie), so a bare `/media/:id/stream` would `401`. `PlayerPage.streamUrlFor()` now prefers the `stream_url` field the gated detail endpoint (`GET /api/v1/media/:id`) mints (`/media/:id/stream?exp&sig`), prefixing the API base for cross-origin hosts, and falls back to the bare path only for list/up-next rows that don't carry one (those re-fetch the detail — and a fresh signed URL — when they actually play, because advancing navigates the route). `MediaItem` gains an optional `stream_url`. The hls.js transcode path is unchanged: it already attaches the Bearer token to every segment XHR via `xhrSetup`, and the server now also signs the master-playlist + subtitle URLs it returns. No bare media URL is constructed anywhere in the SPA anymore.

## [0.43.0] - 2026-06-21

### Fixed
- **Virtualized library grid now tracks the scroll position immediately — fixes the same titles "staying" on screen while scrolling.** The grid measured the scroll offset on a `requestAnimationFrame`-deferred path; under scroll load that measurement stalls (rAF is throttled aggressively during scrolling, notably on Firefox), freezing the rendered window so the same rows stayed on screen as you scrolled. The scroll handler now calls `measure()` **synchronously** (one cheap layout read; Vue batches the re-render), so the window follows every scroll event and can't be frozen by rAF throttling. Resize stays rAF-coalesced. Regression test asserts the window advances on scroll even when rAF never fires.

## [0.42.0] - 2026-06-21

### Fixed
- **A-Z jump rail now loads the titles at the letter you jump to (were empty skeleton boxes).** The pre-sized grid only paged **sequentially** — `load-more` appended the next page from the end (`items.length`) — so jumping to "S" (offset ~5000) scrolled to slots whose page was never fetched, and the only loading that happened was 24 more items appended back at the top. Paging is now **random-access**: `MediaGrid` emits the visible absolute-index window (`need-range`, debounced), and `useMediaStore.ensureRange()` fetches the page(s) covering it and splices them in **at their absolute index** (sparse placement) — so a jumped-to letter's slots fill with the right titles. Pages already loaded are skipped; a page fetch from a superseded query (filters changed mid-flight) is dropped (generation guard); jumps are now **instant** (a smooth scroll across thousands of rows was janky and fetched every page flown past). `LibraryPage` drives the grid via `need-range`; the store keeps `loadMore` for other consumers.

## [0.41.0] - 2026-06-21

### Fixed
- **The SPA now sends the logged-in user's Bearer token by default**, fixing the hub's **My Servers** and **Federation** pages showing "unauthorized" with a Retry button that never cleared. Those pages (and the media list / A-Z `letter-index` requests) used `ApiClient` instances whose default token store was a **no-op**, so no `Authorization` header was ever sent — the hub's auth middleware correctly returned 401, and Retry just repeated the token-less request. `ApiClient`'s default token store now reads the session token from `localStorage` in the browser (a no-op only under SSR), so every client sends the token unless one is explicitly overridden. `fetchLetterIndex` was also switched from a raw `fetch` to `ApiClient` so it sends the token too.

### Added
- **"Add server" now works on My Servers.** The previously-placeholder button opens a modal to paste the claim code shown on your media server; it POSTs to the hub's `POST /api/v1/server-claims/claim` (with the `Accept-Phlix-Protocol: v1` header the endpoint requires), then refreshes the list. Friendly, specific errors for an unknown / expired / already-claimed code. New `claimServer()` API helper + `ClaimError`.

### Security
- Sending the token by default is also what lets **phlix-server gate its media-listing endpoints** behind authentication (companion server change): previously `GET /api/v1/media` (and friends) were world-readable; the SPA now authenticates those requests so the server can require a logged-in user without breaking browsing.

## [0.40.0] - 2026-06-21

### Added
- **Article-aware title sorting helper (`stripLeadingArticle` / `compareByStrippedTitle` / `SORT_TITLE_ARTICLES`).** Mirrors the server's `SortTitle` so listings file "The Plot" under **P** (not T) while the title still displays in full. Ignores a leading **the/a/an** + **el/la/le/les/los/las/die/der/das** (whole word, case-insensitive, accent-sensitive). Exposed from the package root for hosts that sort/group lists locally.
- **`MediaItem.sort_title`** — optional article-stripped sort key the server now returns alongside `name` (the server already orders the media grid + A-Z rail by it; the field lets any client-side sort agree). Optional, so older servers keep working.

### Changed
- **Library Browse rails now ignore a leading article in their name tiebreak.** `sortLibraries` sorts by the article-stripped name, so a "The …"-named library files under its real letter — consistent with how the server sorts media listings. (Ordering is unchanged for the typical "Movies"/"TV"/"Music" names.)

## [0.39.0] - 2026-06-21

### Added
- **Plugin update management in the admin Plugins section.** A **Check for updates** button compares each installed plugin against the latest version in its catalog repo and surfaces an "Update available → vX" badge plus an **Update** button on the plugin's catalog card and its "Other installed plugins" row; an **Update all (N)** button appears when any are outdated. An **Auto-update** switch toggles the server's opt-in background auto-updater. New `AdminPluginsApi.checkUpdates()` / `updatePlugin()` / `updateAll()` / `getAutoUpdate()` / `setAutoUpdate()` wrappers + `PluginUpdate`/`UpdateCheckResponse`/`UpdateAllResult` types over the server's `GET /plugins/updates`, `POST /plugins/{name}/update`, `POST /plugins/updates/apply`, and `GET`/`PUT /plugins/auto-update`.

## [0.38.3] - 2026-06-21

### Fixed
- **Matched/unmatched metadata filter and actor filter now actually filter.** The library grid's count stayed at the full total no matter what was selected. Root cause: `useMediaStore` serialized its requests (and cache keys) with a duplicated local builder that had drifted from the shared `buildMediaQuery` and silently dropped the `match` and `actors` params — so neither reached the server (full, unfiltered result) nor the cache key (a toggle re-served the cached unfiltered page). The store now uses the shared `buildMediaQuery`/`buildMediaUrl` as the single source of truth, so both filters reach the request and each filter state gets its own cache entry. Regression tests assert the params appear in the request URL and that matched vs. unmatched refetch distinctly.

## [0.38.2] - 2026-06-20

### Fixed
- **Plugin install failures now show a clear, persistent reason.** A failed install previously returned to the Install button with no message; it now shows the server's actual error (e.g. "Cannot create plugins base directory … re-run install.sh --update") as both a toast and a dismissible inline banner, instead of a generic "couldn't download" string. Covers both the catalog Install and the single-URL install.

### Tested
- **Locked in the matched/unmatched metadata filter.** Added a FilterBar regression test proving that toggling Matched/Unmatched sets the store, emits `change` (reloading the grid), and serializes `?match=` — with **no search text required** — so the filter can't silently regress.

## [0.38.1] - 2026-06-20

### Fixed
- **End-of-video chrome no longer hides until you move the mouse.** When a video ends, browsers don't reliably fire a `pause` event (Safari notably doesn't), so the player's play-state stayed `playing` and the idle auto-hide blanked the end-of-video controls and the bottom-right **Up next** card until a pointer move. `Player.onEnded()` now explicitly cancels the pending auto-hide and pins the chrome open, so the up-next card and controls appear immediately on all browsers.

## [0.38.0] - 2026-06-20

### Added
- **Live scan / rescan / match-metadata progress bar.** The admin Libraries page now renders a real percentage bar (plus `processed / total` count and the current file) while a job runs, replacing the lifecycle-only badge. Driven by the server now streaming `items_found` (total) / `items_updated` (processed) + `current_path` onto the job row for scan and rescan (metadata-match already did), surfaced through the existing `scan-status` polling. `ScanJob` progress fields are documented as live; new `hasProgress()` / `progressPercent()` / `progressCount()` / `progressFile()` helpers.

### Changed
- **Clearer scan vs. rescan vs. match-metadata explanation.** The Libraries page hint now explains that **Scan** adds/updates (keeping existing items), **Rescan** clears and rebuilds, and **Match metadata** re-fetches posters/details — so operators pick the right action.

## [0.37.0] - 2026-06-20

### Added
- **Plugin catalog browser in the admin Plugins section.** The Plugins page now seeds itself from one or more *catalog* repositories (`plugins.json`, default `detain/phlix-plugins`) fetched server-side, instead of only accepting a single repo URL. Each catalog entry renders as a card with its title, type, summary and tags; a not-installed entry shows **Install** (by the catalog `repo` URL), an installed one shows an enable/disable switch plus **Configure** and **Uninstall**. A sources bar lists every catalog and lets the admin **Add catalog** or remove an extra one (the default is not removable). The single-repo **Install from URL** path remains, and any plugin installed that way but not listed in a catalog appears under "Other installed plugins" so it stays manageable. New `AdminPluginsApi.catalog()` / `addCatalogSource()` / `removeCatalogSource()` wrappers + `CatalogResponse`/`CatalogPlugin` types over the server's `GET /plugins/catalog` and `POST`/`DELETE /plugins/catalog/sources`.

## [0.36.0] - 2026-06-20

### Added
- **A-Z jump rail on long library listings.** A vertical A-Z (+`#`) rail pinned to the right edge of a library grid: clicking a letter scrolls the pre-sized grid straight to that letter's first title (on-demand paging loads the destination). Backed by the server `letter-index` (absolute item offsets honoring the active filters); empty letters render disabled, so the alphabet stays a stable map. `MediaGrid` exposes `scrollToIndex()`; `LibraryPage` fetches the index — only for the default name-ascending sort, refetched on filter change — and renders the new `LetterRail`. New `fetchLetterIndex()` API helper + `LetterRail.vue`.

## [0.35.0] - 2026-06-20

### Changed
- **The listing grid is pre-sized to the full result count and pages in on demand.** `MediaGrid` now sizes its scroll height from the server `total` up front, so a long library's page length — and the scrollbar — are the final length immediately rather than growing as you scroll. Rows past the loaded set render as skeletons until scrolled into view, and the grid requests the next page when the rendered window reaches the loaded edge (the bottom sentinel can't drive paging once the sizer is the full height). New pure, unit-tested helpers `effectiveItemCount()` + `shouldLoadMore()` in `virtual-grid.ts`; `LibraryPage` passes `:total`. Memory stays flat — still only a windowful of DOM regardless of library size.

## [0.34.0] - 2026-06-20

### Added
- **Matched / unmatched metadata filter.** The FilterBar advanced panel gains a "Metadata" group (Matched / Unmatched, single-select) that sends `?match=` to `GET /api/v1/media`, with an active-filter pill and a contribution to the advanced-count badge. `useMediaStore` tracks `matchStatus` (queryParams / toQuery / applyQuery), and `buildMediaQuery` serializes it.
- **Clickable cast → actor-filtered listing.** On a detail page each cast name is now a button: `MediaDetail` emits `actor`, `MediaDetailPage` opens that title's library filtered to the actor (`/app/library/:id?actors=<name>`), and `LibraryPage` seeds the FilterBar from `?actors=` / `?match=` deep-link query params (so the grid lands already filtered, with a removable actor pill). `useMediaStore` tracks `selectedActors`; the single-item `MediaItem` shape now carries `library_id`.

## [0.33.0] - 2026-06-20

### Changed
- **Clicking a media card's poster opens its info/detail page by default — for every type, including movies and episodes.** Previously a movie/episode poster linked straight to the player (`/app/player/:id`) and only a series opened its detail page, so browsing from home or a listing could start playback by surprise. `MediaCard`'s default route is now `/app/media/:id` for all types; direct playback is the overlay **Play** button's job (it emits `play`), and an explicit `to` / `cardTo` prop still overrides the route. Both the home rails (`MediaRow`) and the browse/library grids (`MediaGrid`) use the default, so both now land on the info page.
- **Full-width layout.** The app shell (`AppLayout` header + main), the browse and library listings, the media detail view and the player stage no longer cap their width at centered 1100–1400px columns — they now fill the window width (`max-width: none`, existing padding kept as gutters). Theater mode is unchanged.

## [0.32.0] - 2026-06-12

### Changed
- **Admin Services: Last.fm connect uses the in-app OAuth redirect and is gated
  on the API key.** The "Connect Last.fm" button now redirects to the server's
  `GET /api/v1/oauth/lastfm` endpoint (authorize → 302 to Last.fm) instead of the
  legacy `/admin/lastfm` SSR page. The button is disabled (with an
  "Add a Last.fm API key first" tooltip) when `api_key_set === false`, mirroring
  the Trakt gating, and a setup hint (register an API account at
  `last.fm/api/account/create`, then add the key + secret in Settings or via
  `LASTFM_API_KEY` / `LASTFM_API_SECRET`) renders when disconnected and
  unconfigured. On mount the page reads the `?lastfm=connected|error|not_configured`
  (and `?trakt=…`) redirect-result query param, surfaces a success/error toast,
  refreshes the service status, and strips the param from the URL so it doesn't
  re-fire on refresh.

## [0.31.0] - 2026-06-12

### Added
- **Admin Libraries: per-series-directory toggle for series libraries (U8).**
  The add/edit library Modal now shows a "Each series is in its own folder"
  Switch (with a help line: "Use each top-level folder name as the series title
  to improve metadata matching.") whenever the selected type is `series`. The
  toggle populates from the library's stored `options.series_per_directory`
  option (coercing bool / `1` / `"1"` / `"true"` / `"yes"` / `"on"`) on edit and
  is sent as a top-level `series_per_directory` boolean in both the create and
  update payloads (the server, per S2/S3, accepts it at the body top level and
  persists it canonically inside `options` for series libraries only).
  `CreateLibraryInput`/`UpdateLibraryInput` gain an optional
  `series_per_directory?: boolean`.

## [0.30.0] - 2026-06-12

### Added
- **Admin signup-mode control + pending-user approval queue (U7).** Surfaces the
  S1 server approval gate in the admin UI:
  - **Settings → Access tab:** `auth.signup_mode` now renders as a proper
    Select with three options — "Open — anyone can sign up", "Require admin
    approval" and "Disabled — no new signups" — with a descriptive help line,
    instead of a raw text input. (The enum-Select pattern reuses the existing
    `SELECT_OPTIONS` map, so a `string`-typed key with known options renders a
    dropdown; the value round-trips through the standard save/PUT flow and
    reflects the overridden "custom" badge.) "Access" is now the first/default
    Settings tab.
  - **Users page:** every user row shows a status Badge (Pending / Active /
    Disabled; a missing status degrades to Active). A prominent **Pending
    approval** queue is shown above the table whenever there are pending
    signups, with per-user **Approve** and **Reject** actions. In the main
    table, pending users get **Approve** + **Reject**, active users get
    **Disable** (confirmed), and disabled users get **Enable** (→ active).
    Reject and Disable are confirmed via a Modal; each action refreshes the
    list and surfaces errors as toasts.
  - `AdminUsersApi` gains `list({ status? })` (appends `?status=`),
    `approve(id)`, `disable(id)` and `reject(id)` hitting the S1 endpoints; the
    `User` type now carries an optional `status` field, plus a new `UserStatus`
    type and `USER_STATUSES` constant.

## [0.29.0] - 2026-06-12

### Added
- **Admin Plugins management page (U6).** A new admin section page ("Plugins",
  mounted after Libraries in `serverAdminPages`/the server admin set) that lists
  installed plugins (name, version, type, enabled state) and lets an admin:
  - **Install** a plugin by URL via a Modal (`POST /api/v1/admin/plugins/install`),
    surfacing the server's install error `code` as a clearer message.
  - **Enable / Disable** a plugin from a per-row toggle
    (`POST .../{name}/enable` | `/disable`).
  - **Uninstall** behind a confirm Modal (`DELETE .../{name}`).
  - **Configure** via a schema-driven Modal: it GETs the plugin detail
    (`GET .../{name}`) and builds one form control per settings-schema key by
    type (string→text, int→number, bool→Switch), showing labels, descriptions and
    required markers. Secret fields render as password inputs prefilled with the
    `***` mask and are only submitted when the admin actually types a new value,
    so an unchanged secret is preserved server-side. Per-field validation errors
    from a `400 plugin.settings.validation_failed` render under the offending field.
  - `AdminPluginsApi` wraps the S6 endpoints with typed `Plugin` / `PluginDetail`
    (incl. `settings_schema` + masked `settings`) interfaces; new exported helpers
    `pluginErrorCode()` and `pluginValidationErrors()` and the `PLUGIN_SECRET_MASK`
    sentinel.

## [0.28.0] - 2026-06-12

### Added
- **Interactive per-item metadata matching for admins (U5).** An admin can now
  fix a wrong or unmatched title directly from any media card or the
  detail/series page: a "Match" quick-action opens a modal
  (`MetadataMatchModal`) that auto-searches TMDB from the item's own title/year,
  lets the admin refine the query + optional year and re-search, and applies a
  chosen result to that single item. On a successful apply the affected view
  refreshes in place (the detail page swaps in the server's re-shaped item and
  re-pulls a series' season tree; listing pages reload/replace the card).
  - `ApiClient.matchSearch(id, { query?, year?, type? })` and
    `ApiClient.matchApply(id, { tmdb_id, type? })` wrap the S5 endpoints
    (`GET /api/v1/media/{id}/match/search`, `POST .../match/apply`). New exported
    types `MatchCandidate` / `MatchSearchResult` / `MatchSearchParams` /
    `MatchApplyInput` / `MatchApplyResult`, plus `isTmdbUnconfigured(err)` +
    `TMDB_UNCONFIGURED_CODE` so the UI surfaces the server's
    `422 metadata.tmdb_unconfigured` as a clear "configure a TMDB API key in
    admin settings" message instead of a generic failure.
  - The modal reuses the shared `Modal` (focus-trap, Esc + backdrop close) and
    handles loading / empty / error / unconfigured states with per-result
    apply-in-progress feedback.
  - The trigger is gated on `useAuthStore().isAdmin` everywhere it appears
    (`MediaCard`/`MediaRow`/`MediaGrid`/`HomeRow` gained an opt-in `canMatch`
    prop + `match` event; `MediaDetail`/`SeriesDetail` gained a `canMatch` prop +
    "Match metadata" hero action) so non-admins never see it — defense in depth
    on top of the admin-gated API.

## [0.27.0] - 2026-06-12

### Added
- **Selectable embedded subtitle tracks in the player.** When a source is
  transcoded on demand, the server (S4) extracts its embedded text subtitles to
  WebVTT sidecars and returns them on the transcode start/status responses as
  `{ index, language, label, default, url }`. The transcode composable
  (`useHlsTranscode`) now captures that list into a reactive `subtitleTracks`
  ref — resolving each sidecar `url` against the API base exactly like the HLS
  master-playlist URL, and updating reactively when tracks arrive late on a
  status poll. The player renders one native `<track kind="subtitles">` per
  track into the `<video>`, so the existing caption enumeration + custom cue
  overlay pick them up automatically (track selection, the CaptionsMenu list,
  and the "Off" option all work unchanged). If a track is flagged `default` it
  becomes the initially-selected caption — but only when the user has no
  persisted caption preference; an explicit stored choice (a language or "off")
  is never overridden. Direct-play sources have no sidecars and render no
  `<track>`s, so direct-play is unaffected.

## [0.26.0] - 2026-06-12

### Added
- **Per-season pages with a series season grid.** A series' detail page
  (`/app/media/:id`) no longer dumps the whole season/episode tree inline.
  Instead it shows the series info (poster, overview, genres, year, rating) plus
  a GRID OF SEASON CARDS — one card per season (season poster, falling back to the
  series poster; "Season N" / "Specials"; the episode count) that links to its
  own per-season page. A new route `/app/media/:id/season/:season` (name
  `season`, `:season` = the season number, Specials = 0) renders that season:
  a header (season poster/name/overview + a back-link to the series) and the
  season's episode list (reusing the SeriesSeasons episode rows), with Play per
  episode navigating to `/app/player/:id`. An invalid/missing season number shows
  a "season not found" empty state. Movie/episode detail is unchanged. New
  `SeriesDetail`/`SeasonPage` components, a shared `loadSeriesSeasons` fetch
  routine, and `seasonRouteParam`/`findSeasonByParam` season-grouping helpers
  (groups now carry the season poster/overview); page titles set to the series
  name and `<Series> · Season N`.

## [0.25.0] - 2026-06-12

### Added
- **Autoplay on load.** The player now starts playback automatically once the
  source is ready (`canplay`) instead of waiting for a press of Play. Since the
  player is reached by clicking Play (a user gesture), unmuted autoplay usually
  succeeds; if the browser rejects it (`NotAllowedError` — the gesture didn't
  carry through navigation) the player retries muted, and if even that is blocked
  it leaves the existing play control as a "tap to play" affordance — no unhandled
  rejection. Autoplay is opt-in per host (`<Player :autoplay="true">`, set by
  PlayerPage), applies after a resume prompt is resolved (no double-trigger), and
  re-arms when the media changes.
- **Previous / Next episode buttons.** For series content (the playing item is an
  episode) the control bar now flanks play/pause with Prev and Next buttons that
  span the WHOLE series: episodes are ordered by `(season_number, episode_number)`
  so the last episode of a season is followed by the first of the next, with the
  Specials bucket last. The buttons navigate to the adjacent episode's
  `/app/player/:id` route (the id watch re-initialises the player); Prev hides on
  the very first episode and Next on the very last, and neither shows for movies.
  Ordering reuses the series `groupEpisodesBySeason` grouping via a new pure
  `episode-order` helper (`orderEpisodes` / `previousEpisode` / `nextEpisode`).

### Changed
- **Player dropdown styling.** The in-player `Select`-based menus (SpeedMenu,
  QualityMenu) no longer render with an opaque light background / black text that
  clashed with the transparent, white-text player chrome. `Select` gains an
  opt-in `tone="glass"` variant — a scoped `is-glass` class that overrides the
  trigger / list / option surfaces with a translucent dark, white-text treatment
  (legible hover/active/selected states, subtle light border, accent-tinted
  selection) — applied only by those player menus. `Select` is visually unchanged
  everywhere else it's used (default tone); keyboard navigation and a11y are
  untouched.

## [0.24.0] - 2026-06-12

### Added
- **Per-route page titles.** Every navigation now updates `document.title` to a
  `"<page> · Phlix"` string (just `"Phlix"` when there's no page-specific part),
  so browser tabs, history, and bookmarks are meaningful instead of all reading
  the same thing.
  - New `usePageTitle` composable: `setPageTitle(title)` formats and writes the
    document title (centralizing the ` · ` separator + app-name suffix);
    `usePageTitle(source)` watches a ref/getter and keeps the title in sync while
    a component is mounted; `setAppName(wordmark)` overrides the suffix (set from
    `branding.wordmark` at boot); `formatPageTitle()` is the pure formatter. All
    `document` access is SSR-guarded.
  - A `router.afterEach` hook in `createPhlixApp` sets each route's default title
    from `meta.title`. Static routes carry one — `browse` (`shell.browse`),
    `login` (`auth.loginTitle`), `signup` (`auth.signupTitle`), and `settings`
    (`settings.title`), resolved through the i18n catalog so overrides apply —
    and admin routes derive `Admin · <label>` from the canonical admin page
    labels (new `adminPageLabel` helper).
  - Data-driven pages set their own title once content loads: MediaDetailPage /
    PlayerPage use the item/series name (e.g. `Assassination Classroom · Phlix`),
    LibraryPage uses the library name. Leaving such a page resets to the next
    route's default (no stale title lingers).

## [0.23.0] - 2026-06-09

### Added
- **On-demand HLS playback for non-direct-playable files.** When a title is in a
  container/codec the browser can't play directly (MKV, HEVC, …), the player now
  asks the server to transcode it to HLS and plays the result via **hls.js**
  (with native HLS on Safari/iOS) instead of dead-ending at a "can't play"
  notice. A "Preparing your stream…" overlay (with progress) shows while the
  server warms up the job, then the normal player chrome takes over.
  - New `useHlsTranscode` composable orchestrates start → poll readiness → attach.
  - New `transcode.ts` helpers (`transcodeStartPath`/`transcodeStatusPath`,
    payload parsers, `resolveStreamUrl`) and `hls-playback.ts` (`attachHls`,
    `isNativeHlsSupported`) — hls.js is dynamically imported so it only loads
    (separate ~157 kB gzip chunk) when a transcode is actually played.
  - New `TranscodePreparing` overlay; `TranscodeNotice` reworded to a genuine
    failure message (it now only appears if the transcode itself fails).
  - `Player` gains an `apiBase` prop (defaults to the page origin) and triggers a
    transcode both proactively (by extension) and reactively (on a fatal decode
    error), including on up-next item changes.

### Dependencies
- Added `hls.js` ^1.6.16.

## [0.22.1] - 2026-06-09

### Fixed
- **Series card "Play" no longer routes to the unplayable player.** On the Browse
  rails and the library grid, the hover **Play** action on a *series* card now
  opens that series' detail page (the season/episode tree) instead of navigating
  to `/app/player/<seriesId>` — a series itself has no stream. Movies and episodes
  are unchanged (they still play directly). Matches the series card's main click,
  which already opened the detail page.

## [0.22.0] - 2026-06-09

### Added
- **Series drill-down.** A series no longer appears as a flat dump of every season and episode.
  Series libraries (and their Browse rails) now list **shows**; opening a series goes to its detail
  page, which renders a **Season / Specials → episodes** tree (collapsible sections, episodes ordered
  by number, Specials last). Episodes play; "Play" on the series hero starts the first episode.
- `MediaItem` gains the optional hierarchy fields `parent_id`, `season_number`, `episode_number`, and
  `episode_title` (all from the browse API), and the `MediaType` union gains `season`.
- `LibraryQuery`/`LibraryQueryParams` gain `parentId` (fetch a series' direct children — its
  seasons/episodes) and `topLevel` (return only parent-less items: movies + series). `buildMediaQuery`
  serializes them (`parentId=…`, `topLevel=1`).
- `useMediaStore` gains a `topLevel` scope (`setTopLevel`) alongside `libraryId`, kept out of the
  FilterBar URL-sync (it is a page/route concern). The dedicated library page and the Browse library
  rails set it so series libraries show shows.
- New components/util: `SeriesSeasons.vue` (the season→episode tree) and `series-grouping`
  (`groupEpisodesBySeason`, `hasSeasonRows`, `firstEpisode`) — pure helpers that build the ordered
  season tree from a series' flat child list (grouping by `season_number`, Specials = season 0 / null).

### Changed
- `MediaCard` links a **series** card to its detail page (`/app/media/:id`) instead of the player — a
  series itself isn't directly playable. Movies and episodes still link straight to the player.
- The series detail page fetches children via `?parentId=` and, when the server models seasons as their
  own `type: 'season'` rows, flattens them to episodes so grouping is uniformly by `season_number`.
  A series shows its episode tree instead of the genre "More like this" rail.

### Compatibility
- Requires a server exposing the hierarchy fields + `parentId`/`topLevel` params (phlix-server with the
  series-hierarchy media-api change; detain/phlix-shared ≥ 0.9.0). All fields are optional, so flat
  (movie) libraries and older servers keep working unchanged.

## [0.21.0] - 2026-06-08

### Added
- **Each library is its own section on the Browse surface.** Browse no longer renders one flat
  all-libraries grid. It now shows a "Continue Watching" rail, the app's configured home rows, then
  **one rail per library** ("Movies", "TV", "Anime", …) sourced from `GET /api/v1/libraries` (sorted by
  `display_order`, then name). Each rail's **See all** opens that library's dedicated page.
- **Dedicated per-library page** at the new built-in route `/app/library/:id` (`name: 'library'`) — the
  full, filterable, paginated grid scoped to a single library. The shared `useMediaStore` gains a
  `libraryId` scope (`setLibraryId`) that serializes to `?libraryId=` on `GET /api/v1/media`; a consumer's
  literal `/app/library/scan` route still wins over the `:id` param (static segments rank higher).
- **Optional per-library nav links.** A `MenuItem` may set `libraryLinks: true`; the shell then expands it
  into one nav link per library (to `/app/library/:id`). Opt-in and config-driven, so the media server's
  "Browse" entry can enable it while the hub (no libraries) never does.
- New public API: `useLibrariesStore`, `fetchLibraries`, `sortLibraries`, and the `LibrarySummary` type;
  `LibraryQuery`/`LibraryQueryParams` gain an optional `libraryId`.

### Changed
- The flat global "Browse all" grid + `FilterBar` moved off the Browse home and into the per-library page.
  Cross-library discovery remains available via search / the command palette.

## [0.20.0] - 2026-06-05

### Security
- **Validate the session on boot and gate admin routes client-side (broken access control).** The router
  guard treated a token's mere *presence* in `localStorage` as "logged in" (`isLoggedIn = accessToken !== null`)
  and never validated it, and it applied **no admin-role check** — so after a reload (e.g. following a deploy,
  or once the access token expired) a stale/invalid token still satisfied the guard and the SPA rendered every
  protected route, **including the entire `/app/admin/*` console** (sidebar, forms, actions), for an
  unvalidated session or a non-admin user. `user` was also never rehydrated on boot, so the account badge fell
  back to a generic "A". (The back end still authorized every data call, so this was a client-side
  broken-access-control / improper-session-validation defect, not data exfiltration — but the admin UI must not
  render for an invalid session or a non-admin.) Fixed by:
  - `useAuthStore.init()` — a memoised, one-shot boot check the router guard awaits before the first protected
    route resolves: a restored token is validated once via `/auth/me`, which rehydrates `user` (so `isAdmin`
    and the account badge are correct after a reload) or, on failure, clears the token so the guard treats the
    visit as logged-out and redirects to login.
  - The admin section's parent route now carries `meta: { requiresAdmin: true }` (inherited by every
    `/app/admin/*` child), and `authGuard(to, isLoggedIn, isAdmin)` redirects a logged-in **non-admin** away
    from admin routes (to `browse`, not `login`, to avoid a re-auth loop). The nav-link filter remains
    progressive disclosure only; this is the real client-side gate.

  No consumer code change is required — bump `@phlix/ui` and rebuild the SPA bundle. `authGuard` gains an
  optional third argument (`isAdmin`, default `false`), so existing two-argument calls remain valid.

## [0.19.0] - 2026-06-04

### Added
- **Composable admin page groups.** The shared admin shell is now mountable per-app as page-group
  registries rather than a single fixed 16-page set. New `AdminPage` interface + exported registries
  `commonAdminPages` (Users, Logs, Settings), `serverAdminPages` (the 13 media-server pages), and
  `hubAdminPages` (Hub Dashboard, Audit Logs). `buildAdminRoutes(base, pages?)` and `adminMenu(base, pages?)`
  are parameterized; `buildServerAdminRoutes(base)` is the explicit synonym for the default and
  `buildHubAdminRoutes(base)` mounts the hub set. The bare `<base>/admin` index now redirects to the first
  page in the mounted set (the dashboard for both shipped apps).
- **`HubDashboardPage` + `AdminHubDashboardApi`.** A hub-scoped admin landing page rendering server-fleet
  health (total / online / offline), active relay sessions, pending requests, the user count, and a recent
  audit-event feed. Backed by a new defensive API client over `/api/v1/admin/dashboard/{summary,activity}`
  (unwraps `{ success, data }`, normalises camelCase/snake_case, degrades to zeros / `[]`).
- **`AdminLayout` `pages` prop.** The admin sidebar is now built from the exact page list the consumer
  mounted (dropping the fixed `adminMenu(base)[0]` assumption), so the server and hub render their own
  page groups with no shared-code branching.

### Changed
- **Server admin console is byte-identical.** `buildAdminRoutes()` with no arguments still yields the
  historical 16 server routes — same names, same `/app/admin/<segment>` URLs, same sidebar order, same
  Dashboard landing — so the server is unaffected by the refactor.
- **`AuditLogsPage` is no longer a static export.** It is now a lazy chunk owned by the hub admin registry
  (`hubAdminPages`, mounted via `buildHubAdminRoutes`), restoring its code-split (it had become a
  Rollup `INEFFECTIVE_DYNAMIC_IMPORT`). The hub mounts it through the admin section instead of importing
  the page directly.

## [0.18.0] - 2026-06-04

### Added
- **Skip intro / outro buttons — `SkipButton.vue` + Player markers.** The player now consumes the
  server's intro/outro markers (`GET /api/v1/media/:id/playback-info`): while the playhead is inside a
  marker's `[start, end)` range, a "Skip intro" / "Skip outro" button appears (outside the auto-hiding
  chrome, the convention users expect) and seeks to the marker's end on click — skipping the intro jumps
  into the show; skipping the outro/credits jumps to the end so the up-next card can advance. New
  `SkipButton` component (position-driven, stateless, emits the seek target); new `introMarker` /
  `outroMarker` props on `<Player>`; new `TimeMarker` type + `player.skipIntro` / `player.skipOutro` i18n keys.
- **Chapter ticks from the server.** `PlayerPage` now maps the playback-info `chapters`
  (`start_seconds` → `start`) onto the Scrubber, so chapter ticks render for real titles.

### Fixed
- **Player/Detail `{ item }` contract drift.** `MediaDetailPage` (and the `PlayerPage` by-id read) were
  treating `GET /api/v1/media/:id` as if it returned a bare `MediaItem`, but the server wraps it as
  `{ item }` — detail pages would have rendered blank against the real backend. Both now unwrap
  `response.item`.
- **Dead playback-info `url` read.** `PlayerPage` read a non-existent `info.url` field from playback-info
  to resolve the stream; playback-info never carried a url. The stream is now always the deterministic
  `/media/:id/stream` direct endpoint (`streamUrlFor`), and playback-info is used only for its real payload
  (markers + chapters). Markers/chapters are best-effort — an absent / 404 playback-info just disables the
  skip buttons + chapter ticks without blocking playback.

### Changed
- **Repo hygiene:** untracked a broken `node_modules` symlink that had been committed into the tree (it
  pointed at its own absolute path — a self-referential loop that broke `node_modules` resolution for
  anyone checking the package out). It is `.gitignore`d as intended now.

## [0.17.0] - 2026-06-03

### Added
- **Cross-device resume (write path) — `useResumeReporter`.** Completes the resume sync started in v0.16.0
  (which only read server positions): the web player now REPORTS its own playback position to the server,
  so a title paused on the web resumes on the TV. `useResumeReporter()` lazily creates a per-browser
  session (`POST /api/v1/sessions`, idempotent per a stable `phlix.deviceId` it generates + persists) and
  reports progress to it (`POST /api/v1/sessions/{id}/progress`, position in 100-ns ticks) — the same
  channel Roku/mobile use, so playback aggregates into the user's `continue-watching`. Throttled (15 s
  checkpoints, plus an immediate one on each play/pause transition) and gated to meaningful, signed-in,
  past-the-30s-floor progress; every step is best-effort (logged-out / sub-threshold / failed reports are
  silent no-ops, with the local resume map as the fallback). Mounted once in the shell, watching the
  shared player store (so it covers both the full player and the mini-player). Exports `useResumeReporter`
  + `UseResumeReporter`. **Requires the server's `POST /api/v1/sessions` create endpoint (phlix-server).**

## [0.16.0] - 2026-06-03

### Added
- **Cross-device resume (read path) — `useResumeSync` + `usePlayerStore.mergeServerResume`.** The web
  player's resume map was localStorage-only, so a title paused on another device (Roku/mobile, which
  report progress through their playback sessions) never surfaced on the web. The new `useResumeSync()`
  composable pulls the user's server-side resume positions from the existing
  `GET /api/v1/users/me/continue-watching` (already aggregated per-user across sessions), converts the
  100-ns `position_ticks` to seconds, and merges them via `usePlayerStore.mergeServerResume()` — which
  uses a **fill-gaps** policy (a local position from this device always wins; server positions only seed
  ids the local map doesn't track, since the local map has no per-id timestamps to reconcile against).
  The shell runs it on sign-in (best-effort; failures leave the local map untouched). The merged map
  feeds both the player's resume prompt and the Browse "Continue Watching" rail. Exports `useResumeSync`,
  `UseResumeSync`, and the `TICKS_PER_SECOND` constant.
  - **Out of scope (follow-up):** the web player reporting its OWN progress back to the server (the write
    path) needs the web player to participate in the session model — deferred so resume isn't fragmented
    across two stores.

## [0.15.0] - 2026-06-03

### Added
- **i18n: the rest of the Settings surface adopts the `useMessages()` seam.** `SettingsPage` (page
  heading + eyebrow + the Appearance/Playback/Server tab strip and its aria-label) and `SettingsForm`'s
  chrome (the `Unsaved` badge, the `Save {group}` button, the load-error EmptyState + Retry, and the
  save/load toasts) now resolve through `t('settings.…')`, extending the `settings` catalog group from
  v0.14.0. Consumer-overridable via `PhlixAppConfig.messages.settings`; omitting it is byte-for-byte
  English. The **technical server-config labels stay inline-English** by design — the 9 SettingsForm
  group names and the per-key labels (e.g. `TMDB API Key`, `Trakt client ID`, `Enable UPnP`) are
  operator-facing config terms (many proper nouns), matching the R6.5c decision to keep enum + admin
  copy English. With this the user-facing Settings chrome is fully i18n-ready; Browse + the admin pages
  remain as the next increments.

## [0.14.0] - 2026-06-03

### Added
- **i18n: the Settings appearance/playback surface adopts the `useMessages()` seam.**
  `AppearanceSettings` now resolves its section titles, control labels, switch + Select aria-labels,
  and the reset control + its toast through `t('settings.…')`, backed by a new `settings` group in the
  message catalog. A consumer can override any of these via `PhlixAppConfig.messages.settings`; omitting
  it renders the byte-for-byte English default. The option *enum* labels
  (theme/accent/density/grid/motion/quality/subtitle-language names) deliberately stay inline-English,
  matching the R6.5c decision for the shortcuts/captions enum labels. Incremental — SettingsForm,
  SettingsPage, Browse, and the admin pages can adopt the same seam next.

## [0.13.0] - 2026-06-03

Reconciles the four hub admin pages with the hub's REAL API. They were built against a guessed
contract (mock-tested) and 404'd against the live hub on every call. Each now hits the correct
`/api/v1/me/*` endpoint and normalizes the hub's real response shape. Pairs with phlix-hub adding
friendly-name fields (`actor`, `collaborator_name`, `shared_library_count`).

### Fixed
- **MyServersPage** → `GET /api/v1/me/servers` (was `/api/v1/servers`). Maps the camelCase
  `ServerInfoDto` (`serverId`/`serverName`/`hostnameCandidates[0]`/`lastSeenAt`); "owner" is the
  signed-in user (servers are user-scoped); library count shows `—` (the hub doesn't track it — it
  lives on the media server).
- **AuditLogsPage** → `GET /api/v1/me/audit-logs` (was `/api/v1/audit-logs`). Switches pagination
  from `page` to the hub's `limit`/`offset` and derives page/total-pages from `total`. Maps fields
  (`event`/`action`, `resource`→target, `reason`→details); `actor` is the hub-enriched name, falling
  back to the user id.
- **ManageSharesPage** → `GET /api/v1/me/shares/` + `DELETE /api/v1/me/shares/{id}` (was
  `/api/v1/shares`). Reads the `{ outgoing }` envelope, maps `permission_level` read|readwrite →
  read|write, converts UNIX-second dates, and shows the enriched `collaborator_name` (falling back to
  the collaborator id).
- **FederationPage** → `GET /api/v1/me/federation/peers`; add-peer now POSTs the hub's `createPeer`
  body (`url` + `name` + `public_key`, all required — the form gained Name + Public key fields); the
  per-row action is **Remove** = `DELETE /api/v1/me/federation/peers/{id}` (works for any status, was
  a connected-only POST `.../disconnect`). Shows the enriched `shared_library_count`; `last_sync` maps
  from `last_connected_at`.

### Added
- `src/api/normalize.ts` — `unixToIso()` helper for the hub's UNIX-second timestamps.

## [0.12.0] - 2026-06-03

Closes the auth holes that surfaced once the SPA became the front door: an unauthenticated visitor
could land on app pages anyway (no route guard), and token refresh hit the wrong URL.

### Added
- **Auth route guard.** `createPhlixApp` installs a `router.beforeEach` that redirects an
  unauthenticated visitor to `login` for every non-public route (public = `login`, `signup`, or any
  route with `meta: { public: true }`), preserving the intended path as `?redirect=`. This stops a
  failed/absent login from "falling through" to the app shell — most visible on the hub, whose
  `/` -> `/app/servers` landing now bounces logged-out users to login. Exported `authGuard` (pure) and
  `PUBLIC_ROUTE_NAMES` for testing/consumers.

### Fixed
- **Token refresh 404'd on both apps.** `ApiClient.refreshToken` POSTed to `/auth/refresh`, but both
  back ends serve `/api/v1/auth/refresh`, so a 401-triggered refresh always failed (silent logout on
  access-token expiry). Now posts to `/api/v1/auth/refresh`.
- **`login`/`signup` no longer report a phantom success.** They now return `isLoggedIn` after
  `fetchUser()` — a back end that accepts the password but fails `/api/v1/auth/me` (which clears the
  tokens) is treated as a failed login, so the form surfaces the error instead of navigating.

## [0.11.0] - 2026-06-03

Fixes the SPA auth/navigation flow that was broken in every host app: route URLs doubled to `/app/app/*`,
the landing at `/app` rendered empty, a successful sign-up crashed with a vue-router "too much recursion"
error, and login failed with "missing required fields: username, password".

### Fixed
- **Router base applied twice → `/app/app/login`, empty `/app`, and a redirect-loop crash.** Every route
  path and nav link already carries the full `routerBase` prefix, yet the router *also* passed
  `routerBase` to `createWebHistory()`, so vue-router prepended `/app` a second time. The history base is
  now `/` (the prefix lives only in the records/links), so URLs resolve once: `login` → `/app/login`,
  browse → `/app`. The self-referential `{ path: '/app/', redirect: '/app' }` record — which ping-ponged
  with the `/app` browse record under non-strict matching and blew the stack on `router.push('/app')`
  (e.g. the post-sign-up redirect) — has been removed; `/app/` still lands on browse via non-strict
  matching. This also un-breaks the never-loaded `/app/admin/*` (server) and `/app/...` (hub) routes.
- **Login now accepts a username OR an email.** `useAuthStore.login(identifier, password)` sends the
  identifier under **both** `username` and `email` keys, so it satisfies `phlix-server` (reads `username`)
  and `phlix-hub` (reads `username` then `email`) regardless of what the user typed. `LoginForm` relabels
  its first field "Username or email" and drops the email-format gate (a bare username is valid).

### Changed
- New i18n keys `auth.usernameOrEmail`, `auth.usernameOrEmailPlaceholder`, `auth.identifierRequired`
  (additive; English defaults, overridable via `PhlixAppConfig.messages`).

## [0.10.0] - 2026-06-03

Mounts the redesigned Vue admin as a navigable **Admin sidebar section** — a new `AdminLayout` plus a
nested `buildAdminRoutes()` — with an admin-gated menu seam (`MenuItem.requiresAdmin`). Additive `0.x`
minor: the only behavior change is `buildAdminRoutes()`'s record shape (16 flat routes → one nested
parent), which no consumer had mounted and which preserves every route name and resolved
`/app/admin/<segment>` URL. `phlix-server` and `phlix-hub` stay on the same MAJOR.

### Added
- **Admin section shell (`AdminLayout`) — mountable Vue admin.** A new `AdminLayout` renders a glass
  sidebar of the admin pages (derived from `adminMenu()`) beside a `<RouterView>`, giving the ported
  admin pages their own navigation chrome. It is the parent route produced by `buildAdminRoutes()`, so a
  consumer that spreads `buildAdminRoutes()` into `extraRoutes` now gets a fully navigable
  `/app/admin/*` section. Lazy-loaded (own chunk); a11y: labelled `nav` landmark, `aria-current` active
  link, `--accent-ring` focus rings, reduced-motion-safe, responsive (the rail becomes a horizontal
  scroller on narrow screens).
- **`MenuItem.requiresAdmin`.** A menu item flagged `requiresAdmin: true` is rendered by the shell only
  for an authenticated admin (`useAuthStore().isAdmin`) — best-effort progressive disclosure for an
  "Admin" entry. The server API stays the real authorization boundary (admin endpoints are gated
  server-side regardless).

### Changed
- **`buildAdminRoutes()` now returns one nested parent route** (rendering `AdminLayout`) with the 16
  admin pages as its children, instead of 16 flat routes. **Every route name and every resolved
  `<base>/admin/<segment>` URL is unchanged**; a bare `<base>/admin` now redirects to the dashboard. No
  consumer mounted the previous flat shape, so this is non-breaking in practice.

## [0.9.0] - 2026-06-03

The **UI Redo** ships as a single aligned release: `@phlix/ui` is rebuilt as a 3-theme "Nocturne"
design system + application shell that both `phlix-server` and `phlix-hub` mount. This is the first tag
the consumers adopt since `v0.7.0` (the interim `v0.8.0` was tagged but never consumed), so it folds in
everything from R0 (design system) through R6 (code-splitting, image/runtime perf, visual + interaction
regression suites, and the a11y/contrast/i18n sweep). A new `README.md` ships with this release.

**Why `0.9.0`, not `1.0.0`:** the package is still pre-1.0. The only API removals (below) are the
internal lazy route-page / `CommandPalette` exports from R6.1 — consumers mount via `createPhlixApp` +
the exported building blocks, so they are unaffected. Under SemVer a `0.x` minor may carry such changes,
and declaring `1.0.0` would be a premature public-API stability commitment immediately after a sweeping
redo (the i18n seam is an explicitly partial, still-expanding adoption). `0.9.0` signals "near-final";
`phlix-server` and `phlix-hub` stay on the same MAJOR.

### Added
- **R6.5c — i18n-readiness seam (`useMessages()` + `PhlixAppConfig.messages`):** an additive, dependency-free,
  SSR-safe way to override the package's user-facing English copy. A new `useMessages()` composable returns
  `t(key, params?)` which resolves a dotted `group.key` (e.g. `t('player.play')`, `t('player.resumeFrom', { time })`)
  against the English `DEFAULT_MESSAGES` catalog overlaid with the consumer's optional **`PhlixAppConfig.messages`**
  (a deep-partial map — override only the strings you want). `{param}` placeholders interpolate; an unknown key
  echoes itself; **omitting `messages` renders the current English UI byte-for-byte.** Adopted across the
  highest-value end-user chrome: the shared primitives' built-in copy (`Spinner` loading label, `Modal`/`ToastHost`
  close + dismiss, `Combobox`/`Select` placeholders + "No matches", toast region label), the app shell
  (skip-link, nav, hamburger, theme toggle, user menu), the command palette + its built-in commands, the auth
  forms incl. validation messages and the password reveal toggle, and the whole Player surface (transport/chrome
  aria-labels, scrubber, volume/speed/quality/captions menus, resume prompt, up-next, transcode notice,
  mini-player, shortcuts overlay). Exports `useMessages`, `UseMessages`, `DEFAULT_MESSAGES`, `createTranslator`,
  `mergeMessages`, and the `PhlixMessages`/`PhlixMessagesConfig`/`MessageGroup`/`MessageKey`/`TranslateParams`/
  `Translate` types. **Scope:** a partial-adoption seam, not a full localization — the lower-traffic
  settings/Browse copy, the operator-facing admin pages, and the shared `shortcuts.ts`/`captions.ts` enum labels
  keep their English defaults and can adopt the same resolver incrementally later. **Additive** (a new optional
  config field + new exports; zero behavior change when `messages` is omitted) → v0.9.0-compatible. The catalog +
  resolver are shell-resident, so the entry bundle is `dist/phlix-ui.js` 56.15 → 56.89 kB (gzip 15.45 → 15.63).
- **R6.2c — `usePreconnect()` + `imageOrigin` config:** a new SSR-safe composable that injects
  `<link rel="preconnect">` + `<link rel="dns-prefetch">` into `document.head` for cross-origin asset hosts
  (`usePreconnect(input, { crossOrigin? })`), so the connection to a poster CDN / image proxy is warmed before
  the first poster is requested. Deduped (within a call and against any host already linked, including a
  consumer's static `<link>`), same-origin / invalid / non-http(s) hosts skipped, and self-cleaning on scope
  dispose. `PhlixAppConfig` gained an optional `imageOrigin` (the poster image origin when it differs from the
  app origin — a CDN/proxy); the shell preconnects it, falling back to the `apiBase` host when `imageOrigin`
  is omitted. Exported from the package (with `UsePreconnectOptions`). The preconnect carries **no**
  `crossorigin` by default — posters are plain no-cors `<img>`, so a CORS preconnect would warm an unusable
  second connection; `crossOrigin: true` is an opt-in for genuine CORS origins (fonts/`fetch`).
- **R6.2b — responsive poster `srcset`/`sizes` (opt-in):** `MediaCard` gained `posterSrcset` and `posterSizes`
  props and now tolerates an optional `poster_srcset` field on `MediaItem` (new `PosterSource` /
  `PosterSrcsetInput` types). Supply a ready-made `srcset` string or an array of sized candidates
  (`{ url, width }` or `{ url, density }`) and the poster `<img>` renders them responsively; with none supplied
  the card is byte-identical to before (the single `poster_url`). It degrades gracefully until an image proxy
  emits sized URLs (the optional server hook §Optional#6, not built).
- **R6.1c — `usePrefetch()`:** a composable returning `prefetch(to)` that warms a route's lazy `() => import()`
  chunk(s) without navigating — call it on a link's `pointerenter`/`focus` so the destination code is already
  in the module cache by click time. Best-effort + idempotent (each loader warmed once; resolve/import failures
  swallowed) and a no-op when no router is installed. `MediaCard` now calls it on hover/focus, warming its
  target route (the Player chunk by default). Exported from the package.
- **R6.1b — `useCommandPaletteHotkey()`:** a tiny always-on composable that owns the global ⌘K / Ctrl-K
  command-palette hotkey (Cmd/Ctrl + K, no Alt → toggle). Exported from the package; mounted once by the shell.
  It keeps the keystroke that opens the palette instant while the palette UI itself becomes a lazy chunk.

### Accessibility
- **R6.5a.2 — admin-surface a11y semantics (the deferred R6.5a follow-up):** the operator-facing admin pages
  now carry the same keyboard/contrast treatment as the end-user chrome. The 9-group admin **Settings** tabs
  adopt the shared `ui/Tabs` primitive (roving tabindex + `aria-selected`/`aria-controls`/`aria-labelledby` +
  the canonical `--accent-ring` focus ring + the `--accent-text` active underline). **Cast Devices** and
  **Live TV** keep their bespoke tablists but gain roving tabindex + arrow/Home/End keyboard navigation +
  `aria-controls`↔`aria-labelledby` tab/panel wiring, with new `--accent-ring` focus rings on the device-type
  tabs, the device cards, the recording-filter tabs, and the EPG program cards. The Live TV EPG program cards
  change from `role="listitem"` to `role="button"` + `aria-pressed` (a selection toggle), and the recording
  filter's results region becomes a labelled `role="tabpanel"`. Admin amber-as-foreground / active-indicator
  sites (the Services hint link, the Live TV section icons, the Settings/Cast tab underlines, the selected
  device-card outline) move from `--accent` to `--accent-text` so projector-amber clears WCAG AA on the light
  Daylight surface; amber **fills** stay `--accent`. Presentation/semantic only — no admin API or behavior
  change — and not user-visible until the admin app mounts the redesigned package at R6.6.
- **R6.5 — accessibility acceptance verified (axe-clean + keyboard walkthrough) → R6.5 COMPLETE:** with the
  R6.5a focus/structure, R6.5b contrast, and R6.5c strings all landed, the phase's acceptance criteria were
  confirmed end-to-end. **Axe-clean:** a new on-demand `npm run test:a11y` suite reports **0 WCAG 2.0/2.1 A+AA
  violations** across every end-user surface × all three themes × desktop+mobile (see Tooling). **Keyboard-only
  walkthrough** (verified live in real Chromium): skip-link reveals and jumps focus to `<main>`; focus order is
  logical on every surface; every interactive control shows a visible focus ring (the daylight `--accent-ring`
  amber-800@.85 on light surfaces, amber-500 on the player's `#000` stage, slider rings on the track/thumb);
  overlays trap focus and restore it on Escape (the user menu, the ShortcutsHelp dialog opened via the `?`
  keymap); the scrubber `role=slider` arrow-seeks (with `aria-valuetext`) and the Appearance radiogroups
  arrow-navigate via roving tabindex; no keyboard traps. (Operator-facing admin a11y semantics remain the
  tracked R6.5a.2 follow-up, landing before R6.6.)
- **R6.5b — WCAG AA color contrast across the three themes:** the label/caption tier (`--text-subtle`) is
  retuned in all three themes so it clears 4.5:1 against `--bg`, `--surface`, and the elevated `--surface-2`
  (where MediaCard meta captions rest); a new **`--accent-text`** token (amber-500 in the dark themes,
  amber-800 in Daylight) carries amber-as-foreground-text — adopted at ~21 end-user / shared-primitive sites
  (shell nav, auth links, command palette, see-all/retry, chips, tabs, selects, toasts, the mini-player close,
  the captions menu) so projector-amber text meets 4.5:1 on the light Daylight surface without changing the
  amber **fill** identity; the Daylight status tones (`--success`/`--warning`/`--error`/`--info`) are darkened
  so badge text clears 4.5:1 on its own translucent `*-bg` tile; and the Daylight focus ring (`--accent-ring`)
  becomes amber-800 @ .85 so the rings added in R6.5a meet the 3:1 non-text-UI bar. Locked by a new static
  WCAG-ratio unit test over the parsed token table (text 4.5 / status incl. tiles 4.5 / ring 3.0 / on-accent
  ink) and verified in real Chromium across the surfaces × themes (computed-contrast pass, 0 failures). The
  dark themes were already compliant for body/secondary text and status tones (unchanged). **Additive** (a new
  CSS token; the dark themes are visually unchanged) → v0.9.0-compatible; the entry bundle is byte-identical
  (`dist/phlix-ui.js` 56.15 kB) and the R6.4 visual baselines stay 42/42. (Admin-page accent-as-text is tracked
  with the R6.5a.2 admin a11y follow-up.)
- **R6.5a — focus rings + landmarks across the end-user chrome:** every hand-rolled control that previously
  showed only a hover state now paints the canonical keyboard focus ring (`box-shadow: 0 0 0 3px
  var(--accent-ring)`) on `:focus-visible` — the player control bar / center play / back button, the persistent
  mini-player, the Up-Next and Resume prompts (composing the amber glow with the ring), the "can't play this
  file" notice, the Browse `FilterBar` chrome (clear-search / sort-order / filters toggle / preset save / clear),
  the row "Retry"/"See all" actions, and the grid "Back to top" button. The app shell gained a **skip-to-content
  link** (revealed on focus, jumps to a focusable `<main id="main">`) and the player scrubber now exposes
  `aria-orientation="horizontal"`. The destructive "Reset preferences" two-click confirm is mirrored into a
  polite `aria-live` region so screen readers announce the armed state. Active navigation links already carry
  `aria-current="page"` (via Vue Router) — now covered by a regression test. No public API change. (Admin-page
  tablist/roving semantics are tracked as a follow-up.)
- **R6.3 — composited scrubber fills + flat-memory scroll proof:** the player's progress + buffered bars now
  animate via a compositor `transform: scaleX()` (origin left) instead of `width`, so the per-frame
  `timeupdate` / drag updates skip layout + paint. The other R6.3 targets were already in place from earlier
  phases (verified, not re-done): the virtual `MediaGrid` windows to a fixed slice + rAF-coalesces scroll
  (R2.2), R3.6's ambient samples on a ~4 Hz-throttled `requestVideoFrameCallback`, player chrome transitions
  are opacity/transform, and `will-change` is dropped to `auto` after the only entrance animation (`Reveal`).
  Verified in real Chromium on a 5000-item harness: the scrubber fill computes `transform: matrix(0.25, …)`
  with no `width`; the grid keeps only ~54–66 cards in the DOM at any scroll position (≈300 k px virtual
  height); the scroll path costs ~0.017 ms/scroll (≈1000× under the 60fps frame budget); CLS 0.00. No public
  API change; the entry bundle is byte-identical (`dist/phlix-ui.js` 56.03 kB).
- **R6.2c — preconnect to the poster image origin:** when posters are served cross-origin (a CDN/image proxy
  via `imageOrigin`, or an absolute `apiBase` host), the shell now preconnects + dns-prefetches that origin at
  startup so the first poster skips the DNS + TCP + TLS handshake latency. A same-origin host is a no-op
  (nothing to warm). This adds a small, justified amount to the entry bundle (the composable is shell-resident
  and a connection hint must run early, so it can't be lazy-loaded): `dist/phlix-ui.js` **54.55 → 56.03 kB**
  (gzip 14.92 → 15.45). Still **0** `INEFFECTIVE_DYNAMIC_IMPORT`.
- **R6.2b — responsive posters fetch the right-sized image:** when sized poster URLs are supplied (via the new
  `posterSrcset` prop or a `poster_srcset` item field), `MediaCard` emits a `srcset` so the browser downloads
  the resolution that fits the device/DPR instead of one fixed poster. For width-descriptor srcsets it also
  emits a safe-by-default `sizes` (the poster's real rendered width, `(max-width: 600px) 45vw, 200px`,
  overridable via `posterSizes`) — so a width-described `srcset` never falls back to the browser's `100vw`
  assumption and over-fetches the largest candidate. `sizes` is never manufactured for density (`x`) srcsets or
  when no responsive sources exist, so the no-sources markup is unchanged (no new attributes, no CLS — the
  `aspect-ratio` box + `loading="lazy"` + `decoding="async"` are retained). The poster `src` stays `poster_url`
  as the non-`srcset` fallback. Pure helper `media-poster.ts`; the entry bundle is unchanged (54.55 kB).
- **R6.2a — off-screen render-skipping for home rails:** the `MediaRow` rail now sets `content-visibility:
  auto` + `contain-intrinsic-size: auto 380px`, so the browser skips rendering and layout for rails scrolled
  off-screen. The Browse home page stacks many rails (`HomeRow`→`MediaRow`); paint/layout work now scales with
  what's near the viewport instead of the rail count. The intrinsic-size reservation keeps the scrollbar and
  scroll position stable (no CLS / scroll-anchor jump), and the `auto` keyword lets the browser substitute each
  rail's real measured height after first render. `auto` (not `hidden`) keeps the content in the accessibility
  tree and find-in-page; containment applies only while a rail is off-screen, so the cards' on-screen hover
  lift/shadow are unaffected. (The library `MediaGrid` is already virtualized — off-screen rows aren't in the
  DOM — so the stacked rails are the right target.) Overridable per consumer via `--media-row-intrinsic-h`.
- **R6.1c — prefetch-on-hover:** hovering or focusing a `MediaCard` now warms its destination route's lazy
  chunk (e.g. the ~41 kB Player chunk) via `usePrefetch`, so the navigation that follows a poster hover is
  instant — recovering the latency that route-level splitting (R6.1a) would otherwise add on first visit.
- **R6.1b — lazy command palette:** `CommandPalette` is now mounted by the shell (`PhlixApp`) via
  `defineAsyncComponent` and only fetched/mounted on first open (the ⌘K hotkey lives in the always-on
  `useCommandPaletteHotkey`). It split into its own ~8 kB on-demand chunk; the main `dist/phlix-ui.js` shrank a
  further **64.85 kB → 54.52 kB** (gzip 17.81 → **14.92 kB**). Combined with R6.1a the initial entry is down
  **202.60 kB → 54.52 kB** (gzip 52.45 → 14.92, **~73% smaller**). Still **0** `INEFFECTIVE_DYNAMIC_IMPORT`.
- **R6.1a — route-level code-splitting:** the 6 built-in route pages (Browse, Media detail, Player, Login,
  Signup, Settings) are now mounted by `createPhlixApp` as lazy `() => import()` route chunks instead of being
  statically bundled into the entry. The main `dist/phlix-ui.js` shrank from **202.60 kB → 64.85 kB** (gzip
  52.45 → **17.81 kB**, ~68% smaller); the entire Player surface (~41 kB) now loads on demand only when the
  player route mounts, and each page is its own chunk. Build emits **0** `INEFFECTIVE_DYNAMIC_IMPORT` warnings.

### Tooling
- **R6.4a — Playwright visual-regression suite (primitive Gallery):** added `@playwright/test` plus a
  `playwright.config.ts` + `e2e/visual.spec.ts` that screenshots the design-system primitive Gallery across all
  three built-in themes (Nocturne / Daylight / Midnight) at desktop (1280) + mobile (390) widths, with committed,
  platform-tagged baselines under `e2e/__screenshots__/`. New `npm run test:visual` / `test:visual:update`
  scripts. It is an **on-demand** suite (deliberately not part of the blocking `build`/`vitest` gate, since PNG
  baselines are environment-fragile and no CI runner is wired yet); a ready-to-enable `.github/workflows/ui-ci.yml`
  artifact (dormant `workflow_dispatch`-only) ships the future gate. Determinism is enforced via
  `reducedMotion: 'reduce'` + `animations: 'disabled'` + a version-pinned Chromium (the v1223 build bundled by
  `@playwright/test@1.60`). Dev-only — no change to the shipped bundle. (Per-surface harnesses + the
  mockup-acceptance sweep are R6.4b; the interaction-regression matrix is R6.4c.)
- **R6.4b — per-surface visual harnesses + baselines:** new dev-only `src/dev/visual/*` harness pages that
  mount the REAL shipped SFCs — Browse (`MediaRow` rail + virtualized `MediaGrid`), `MediaDetail`, `Player`
  chrome, Auth (`LoginForm`/`AuthCard`), Settings (`AppearanceSettings`), and the app shell (`AppLayout` +
  `ThemeToggle`/`UserMenu`) — with deterministic OFFLINE mock data (inline SVG data-URI posters; a tiny
  ffmpeg-built `sample.mp4` so the player `<video>` loads without tripping the transcode guard) and a
  `?theme=` switch, with atmosphere (film-grain/ambient) + motion forced off for stable captures. Wired into
  `e2e/visual.spec.ts` (each surface × 3 themes × desktop/mobile) → **36 committed baselines**; verified
  reproducible (`npm run test:visual` 42/42) and eyeball-accepted in real Chromium against the locked
  `src/dev/mockups/*.html` art direction. Dev-only — the shipped bundle is byte-identical (`dist/phlix-ui.js`
  56.03 kB) and the vitest suite is unchanged (1653). (The interaction-regression matrix is R6.4c.)
- **R6.4c — interaction-regression matrix + gap-fill (→ R6.4 COMPLETE):** audited the four named interaction
  surfaces — player keyboard, filter↔URL sync, theme switch + persistence, command palette — and documented a
  full coverage matrix (in the worklog). The audit confirmed they were already strongly covered; it surfaced
  three genuine, otherwise-untested cross-cutting regressions, each now locked by a **gating** vitest test
  (verified mutation-sensitive): (1) a mounted `Player` ignores **modifier-chord** keys (`⌘K`/Ctrl/Alt) so the
  global command-palette hotkey + OS shortcuts pass through without hijacking playback — the
  `useKeyboardShortcuts` guard was previously tested nowhere; (2) the `Player` **unbinds** its global `keydown`
  listener on unmount (no leaked document listener after a route-leave); (3) a **theme persists across a
  reload** end-to-end — a live `useTheme` change is persisted and re-applied by a fresh `applyStoredThemeEarly`,
  locking that the write-path and read-path agree. Also strengthened the `useMediaUrlSync` teardown test to
  assert both watchers detach. Tests-only — no shipped-source/public-API change; the bundle is byte-identical
  (`dist/phlix-ui.js` 56.03 kB); vitest **1653 → 1656**.
- **R6.5 — axe accessibility suite + keyboard-walkthrough closeout (→ R6.5 COMPLETE):** a new on-demand
  `npm run test:a11y` Playwright suite (`e2e/a11y.spec.ts`, `@axe-core/playwright`) runs axe-core against the
  real shipped SFCs — the R6.4b per-surface harnesses (Browse / MediaDetail / Player / Auth / Settings / shell)
  plus the primitive Gallery — across all three themes × desktop+mobile, asserting **zero WCAG 2.0/2.1 A+AA
  violations** (48 checks). Sequenced last in R6.5 so axe runs against the final R6.5a focus structure, R6.5b
  colors, and R6.5c strings. Like the visual suite it is on-demand (not in the blocking gate) and reuses the
  Vite dev-harness server via Playwright's `webServer`; `settle()` waits for `Reveal` entrances to reach
  `opacity:1` so axe never samples a mid-fade color (a verified animation artifact, not a defect — the badge is
  ~7.6:1 at rest). The one full-page surface (the shell) is additionally asserted clean under axe's
  page-structure landmark best-practice rules (`region` / `landmark-one-main` / `page-has-heading-one` /
  `heading-order`). `test:visual` / `test:visual:update` were narrowed to `playwright test visual` so the two
  on-demand suites stay separate. Dev/tooling-only — no shipped-source change; `dist/phlix-ui.js` byte-identical
  (56.89 kB); vitest unchanged (1711). (Also a dev-only fidelity fix: the `ShellHarness` harness now mirrors
  PhlixApp's canonical `.nav-link:focus-visible` ring it had previously omitted.)

### Removed
- **R6.1b (API surface change — feeds the R6.6 MAJOR decision):** the `CommandPalette` component is **no longer
  re-exported** from the package entry — the shell lazy-loads it via `defineAsyncComponent` (a static re-export
  would re-merge it into the main chunk). The store-level API (`useCommandStore`, `fuzzyScore`, `matchCommand`,
  the `Command` type) and the new `useCommandPaletteHotkey` stay exported; consumers mount the palette via
  `createPhlixApp`, so they are unaffected.
- **R6.1a (API surface change — feeds the R6.6 MAJOR decision):** the built-in route-page components
  `BrowsePage`, `MediaDetailPage`, `PlayerPage`, `LoginPage`, `SignupPage`, and `SettingsPage` are **no longer
  re-exported** from the package entry — they are internal lazy route targets mounted by `createPhlixApp`
  (a static re-export would re-merge them into the main chunk and defeat the split). The reusable building
  blocks they compose (`MediaCard`/`MediaGrid`/`MediaRow`/`MediaHomeRow`/`MediaDetail`/`FilterBar`, `Player`
  + all `player/*` parts, and `LoginForm`/`SignupForm`/`SettingsForm`) plus the 5 long-tail consumer pages
  (`LibraryScanPage`/`MyServersPage`/`FederationPage`/`ManageSharesPage`/`AuditLogsPage`) all remain exported.
  Consumers import only `createPhlixApp` + the long-tail pages, so they are unaffected.

### Fixed
- **Federation "Add peer" form never sent the URL (R5.2c):** the original add-peer `<input>` had no `v-model`
  and the form hardcoded `connectPeer('')`, so connecting a peer always POSTed an empty `url`. The input is now
  bound, so `POST /api/v1/federation/connect` carries the typed URL (same endpoint + `{ url }` payload), with a
  non-empty guard + disabled-until-typed Connect button.
- **Library scan status never rendered (R5.2a):** the live server returns the scan job under `scan_status`
  (not `job`), so the scan-only `LibraryScanPage` always showed an "Idle" badge in production. `loadScanStatus`
  now reads `scan_status ?? job`, accepting both wire shapes per the SPA-layer contract-drift convention, so the
  status badge (and the running/queued Scan-disable) work against the real backend.
- **Player queue — stale stream URL on advance (R3.8):** `usePlayerStore.next()` now accepts an optional
  stream-URL resolver and threads it into `setCurrent`, so advancing to the next queued item no longer
  leaves the previous item's `streamUrl` behind (it resolves a fresh one, or clears it to `''` when
  unresolved — the mini-player gates on `streamUrl`, so it hides rather than playing the wrong media).
- **Media filter wire format:** `useMediaStore` and `buildMediaQuery` now serialize array filters as
  `genres[]=`/`ratings[]=`/`types[]=`/`actors[]=` instead of bare repeated keys. PHP collapses
  `genres=A&genres=B` to the last value (a string) and the server's `is_array()` check drops it, so genre/
  rating/actor filtering silently matched nothing end-to-end (gap report #3b; the server-side `$.genres`
  JSON path + Smarty client were fixed in phlix-server).

### Changed
- **In-body error states for the multi-section admin pages — R5.3 COMPLETE (R5.3d.3):** `DashboardPage`
  (5 sections), `LiveTvPage` (4 lazy sections), and the `ServicesPage` wording/`errMessage` nit. Each section
  now renders an in-body `EmptyState` (alert icon + "Couldn't load X" + the error message + a Retry that re-runs
  that section's loader) on a load failure, before the empty state. `DashboardPage` adopts the shared
  `errMessage` (replacing its raw-string toasts) — its activity load-more failure keeps the already-loaded list
  (toast only) and its 30s now-playing refresh clears the section error on a successful poll; `ServicesPage`
  adopts `errMessage` (replacing 4 inline `e instanceof Error ? …` ternaries) and its Trakt/Last.fm error cards
  gain the "Couldn't load X" title + the error detail + a Retry. This is the final R5.3d batch: **all 16 admin
  pages now have skeleton + empty + an in-body error on every async surface, with no bare "Failed/Unable to
  load" string used as the error UX — R5.3 (empty/loading/error system pass) is COMPLETE.**
- **In-body error states for the single-list/status admin pages (R5.3d.2):** `HistoryPage`, `SyncPlayPage`,
  `BackupPage`, `CastDevicesPage`, and `DlnaServerPage` previously fell through to their empty/empty-list
  `EmptyState` (a misleading "nothing here") + a toast when a load FAILED. Each load now renders an in-body
  `EmptyState` (alert icon + "Couldn't load X" + the error message + a Retry that re-runs that loader) before
  the empty state, matching R5.3c/R5.3d.1. `BackupPage` gets independent error states for both its backups list
  and its schedule section (a schedule load failure used to render nothing at all); `CastDevicesPage` gets a
  per-tab error state (Chromecast / AirPlay independently) via a `currentError` computed; and `DlnaServerPage`
  also adopts the shared `errMessage` (replacing its three inline `e instanceof Error ? … : …` ternaries).
  Second batch of the R5.3d admin-port error-state retrofit.
- **In-body error states for the single-list admin pages (R5.3d.1):** `LibrariesPage`, `UsersPage`,
  `CollectionsPage`, and `WebhooksPage` previously fell through to their empty-list `EmptyState` (a misleading
  "nothing here") + a toast when the main list load FAILED. Each now renders an in-body `EmptyState` (alert
  icon + "Couldn't load X" + the error message + a Retry) before the empty-list state, matching R5.3c. First
  batch of the R5.3d admin-port error-state retrofit.
- **In-body section error states across the multi-section admin pages (R5.3c):** the admin `SettingsPage`,
  `IntegrationsPage`, `LogsPage`, and `RemoteAccessPage` previously surfaced a *section* load failure
  toast-only — leaving the body blank (Settings rendered an empty/broken tab form), silently rendering as if
  loaded (Integrations auth-providers showed every provider "Disabled"; Logs showed a misleading "(no log
  files)" / "(no output)"), or showing a static "Unable to load" line with no recovery. Each async surface now
  has a skeleton + empty + an in-body `EmptyState` (alert icon + "Couldn't load X" + the error message + a
  Retry that re-runs that section's loader), consistent with the R5.2 pages; `LogsPage` also adopts the shared
  `errMessage` (replacing its inline ternaries + raw strings) and gains a file-list loading skeleton. Completes
  the R5.3 empty/loading/error system pass for the admin surface.
- **Shared `errMessage` adopted package-wide (R5.3b):** the 16 page-local `errMessage` copies (the 5 top-level
  hub/server pages + the 11 admin pages) and `useMediaStore` now import the single `errMessage` from
  `src/api/errors.ts` (added in R5.3a) instead of each carrying a byte-identical private copy — one
  error-formatting vocabulary across the app, and the network-aware `NetworkError`/`TimeoutError` messages now
  reach every page for free. `useMediaStore`'s old inline (`e instanceof Error ? e.message : 'Failed to load
  media'`) lacked the empty-message guard, so an `Error` with a blank message used to set a silent empty error
  string; it now falls back to the friendly "Failed to load media". (Out-of-scope inline ternaries that were
  never a named `errMessage` copy — e.g. `useAuthStore`, `SettingsForm`, a few admin/detail pages — are left
  for a later sweep.)
- **Browse error surface → canonical `EmptyState` (R5.3b):** `BrowsePage`'s bespoke `.browse-error` div +
  `.browse-retry` button are replaced by the shared `EmptyState` (alert icon, "Couldn't load titles", the error
  message as the description, and a Retry `Button` that re-runs the grid load), matching the
  loading/empty/error pattern the R5.2 pages already use. Part of the R5.3 empty/loading/error consistency pass.

### Added
- **Network resilience + a shared error vocabulary (R5.3a):** `ApiClient` now enforces a per-request
  **timeout** (`ApiClientOptions.timeoutMs`, default 15 s) and maps low-level failures to friendly, typed
  errors — a dropped/refused connection (or `navigator.onLine === false`) becomes a `NetworkError`
  ("You appear to be offline…") and an exceeded timeout becomes a `TimeoutError` ("The request timed out…"),
  instead of leaking an opaque `TypeError: Failed to fetch`. A caller-initiated `AbortSignal` cancellation is
  still surfaced as an `AbortError` (so `useMediaStore`'s supersede logic is unchanged), and `ApiError` (non-2xx)
  passes through with its status untouched. New `src/api/errors.ts` exports `NetworkError`, `TimeoutError`, a
  shared `errMessage(e, fallback?)` (the helper previously copy-pasted into ~16 pages — adopted package-wide in
  R5.3b) and `isOffline()`; a new `useOnline()` composable exposes a reactive, SSR-safe `navigator.onLine`.
  `ApiError` moved into `errors.ts` but is still re-exported from `./api/client`, so deep imports are unchanged.
- **`AuditLogsPage` re-skin (R5.2e):** the hub's paginated audit-log viewer `src/pages/AuditLogsPage.vue` is
  rebuilt on the Nocturne tokens + `@phlix/ui` primitives (presentation-only — its `GET /api/v1/audit-logs?page=N`
  → `{ logs, total, page, total_pages }` flow + pagination are unchanged). Logs render in a tokenized table
  (Action / Actor / Target / Details / IP / Time) with a `Skeleton` loading state, `EmptyState` for the empty
  list + a load error (with Retry), `Button` pagination (Previous / Next with chevron icons, disabled at the
  ends), and `useToastStore` feedback on load failure. The action is now a category-toned `Badge` (create →
  success / delete → error / update → info / login → accent / else → neutral), **replacing the old raw-hex
  coloured square with an ASCII-glyph (`+`/`-`/`~`/`@`/`#`) icon**. A `client?: ApiClient` test seam is added.
  **This completes R5.2 — all five long-tail app pages are now on the redo surfaces and counted in coverage.**
- **`ManageSharesPage` re-skin (R5.2d):** the hub's library-shares page `src/pages/ManageSharesPage.vue` is
  rebuilt on the Nocturne tokens + `@phlix/ui` primitives (presentation-only — its `GET /api/v1/shares` and
  `DELETE /api/v1/shares/:id` flows are unchanged). Shares render in a tokenized table (Library / Shared with /
  Permissions / Created / Expires / Actions) with a `Skeleton` loading state, `EmptyState` for the empty list +
  a load error (with Retry), a `Badge` permission tone (read → info / write → success) and an error `Badge` for
  expired shares — replacing the old raw-hex permission/expired/danger colors — plus `useToastStore` feedback on
  revoke + load. Revoke updates the table in place (no skeleton flash). A `client?: ApiClient` test seam is added.
- **`FederationPage` re-skin (R5.2c):** the hub's peer-federation page `src/pages/FederationPage.vue` is
  rebuilt on the Nocturne tokens + `@phlix/ui` primitives (presentation-only — its `GET /api/v1/federation/peers`,
  `POST …/connect` and `POST …/peers/:id/disconnect` flows are unchanged). Peers render in a tokenized table
  (Peer + url / Shared libraries / Last sync / Status / Actions) with a `Skeleton` loading state, `EmptyState`
  for the empty list (the add-peer form still shows) and a load error (with Retry), a `Badge` connection-status
  tone (connected → success / disconnected → error / pending → warning) replacing the old raw-hex status dot,
  and `useToastStore` feedback on connect / disconnect / load. Disconnect is offered only for connected peers
  (faithful to the original); action-triggered reloads update in place instead of flashing the skeleton. A
  `client?: ApiClient` test seam is added.
- **`MyServersPage` re-skin (R5.2b):** the hub's connected-media-servers page `src/pages/MyServersPage.vue`
  is rebuilt on the Nocturne tokens + `@phlix/ui` primitives (presentation-only — its `GET /api/v1/servers`
  flow is unchanged). Servers now render in a tokenized table (Server + url / Owner / Libraries / Last seen /
  Status / Actions) with a `Skeleton` loading state, an `EmptyState` for both the empty list (with an Add-server
  action) and a load error (with Retry), a `Badge` connection-status tone (online → success / offline → error /
  connecting → warning) replacing the old raw-hex status dot, and `useToastStore` feedback on load failure. The
  per-row "Manage" and "Add server" buttons remain pre-existing placeholders (no endpoint/route yet). A
  `client?: ApiClient` test seam is added (defaults to the shared `api` singleton).
- **`LibraryScanPage` re-skin (R5.2a):** the server app's standalone scan page `src/pages/LibraryScanPage.vue`
  is rebuilt on the Nocturne tokens + `@phlix/ui` primitives (presentation-only — its `GET /api/v1/libraries`,
  `…/scan-status`, `POST …/scan`, `POST …/rescan` flows are unchanged). Libraries now render in a tokenized
  table (Library + paths / Type / Items / Last scan / Status / Actions) with a `Skeleton` loading state, an
  `EmptyState` for both the empty list and a load error (with Retry), `Badge` status tones (replacing the old
  ⏳🔄✅❌ emoji), `Button` Scan/Rescan actions disabled while a scan is running/queued, and `useToastStore`
  feedback on scan/rescan success + failure. A `client?: ApiClient` prop is added purely as a test seam
  (defaults to the shared `api` singleton — production behavior is identical).
- **Cross-app shell redesign (R5.1):** `AppLayout.vue` — the last `--color-*`-bearing shell file — is rebuilt
  into the redesigned **glass marquee top bar** over the Nocturne atmosphere. It now mounts `AppBackdrop` once
  for every in-shell page (gated on `prefs.atmosphere`), exposes `#logo` / `#nav` / `#actions` / `#footer`
  slots, and below a 720px breakpoint collapses the nav behind a hamburger into the focus-trapped `Sheet`
  drawer (the same `#nav` slot rendered in both the bar and the drawer). New `src/app/ThemeToggle.vue` cycles
  the theme (nocturne → daylight → midnight) live, and new `src/app/UserMenu.vue` is a focus-trapped account
  popover (signed in: name + Settings + Sign out via `useAuthStore.logout`; signed out: Sign in) with
  `routerBase`-aware links. `PhlixApp.vue` composes the brand (wordmark + amber dot) + nav (from `config.menu`
  only, `safeHref`-sanitized) + the actions cluster (⌘K launcher + theme toggle + user menu) into the shell.
  All from config — never `if (app === …)`. Not mounted in the live consumers until R6.6.
- **Settings + Appearance redesign (R4.2):** the settings surface is rebuilt on the Nocturne tokens +
  a11y primitives and now exposes the full customization. New `src/components/AppearanceSettings.vue`
  surfaces `usePreferencesStore` as **live, persisted** controls across two panels — *Appearance* (a theme
  gallery whose swatches re-scope `[data-theme]` to preview each theme live, an accent picker driving
  `deriveAccentVars`, density / grid-density / card-size / atmosphere / reduced-motion) and *Playback*
  (autoplay, default volume / quality / subtitle language, and the R3.5 caption style). Every control writes
  straight to the store, which persists to localStorage and reflects theme/accent/density onto `<html>`
  instantly (no Save button). The theme + accent radiogroups use roving-tabindex + arrow-key navigation, and
  "Reset all preferences" is a deliberate two-step confirm. `SettingsForm` (the schema-driven server
  settings, `GET/PUT /api/v1/users/me/settings`) is rebuilt on `Switch` / token inputs / `Skeleton` /
  `EmptyState` with **per-section dirty + save** — each group saves just its own keys and toasts
  success/failure (fixing a latent bug where four groups whose key prefix differs from the group name —
  transcoding/metadata/markers/scrobblers — would have rendered empty + unsaveable). `SettingsPage` hosts
  the three panels under the `Tabs` primitive (Appearance / Playback / Server). Not mounted in the live
  consumers until R6.6.
- **Auth surface redesign (R4.1):** `LoginForm`/`SignupForm` + `LoginPage`/`SignupPage` rebuilt on the
  Nocturne design tokens + a11y primitives, replacing the legacy `--color-*` aliases and the last 🙈/👁
  password-toggle emoji. A cinematic glass "ticket-stub" card (`src/components/auth/AuthCard.vue`) — projector-
  beam top hairline + film-sprocket rail signatures, a branded wordmark lockup sourced from
  `phlixConfig.branding`, reduced-motion-aware load — hosts accessible fields (`src/components/auth/AuthField.vue`:
  labelled inputs, `aria-invalid`/`aria-describedby`/`aria-live` validation, and an in-field `eye`/`eye-off`
  reveal toggle as a real `aria-pressed` button). Client-side validation (email format, username ≥ 3,
  password ≥ 8, password match) blocks submit; failures raise both an inline `role="alert"` banner and an error
  **toast**. A config-driven `#oauth` slot renders an "or continue with" SSO region only when a consumer
  provides it (forwarded `LoginPage`/`SignupPage` → form). The pages mount the `AppBackdrop` atmosphere +
  a static amber "booth" glow (gated on `prefs.atmosphere`) and center the card. The `useAuthStore.login`/
  `signup` flow is unchanged; the success redirect + cross-links are `routerBase`-aware. Not mounted in the
  live consumers until R6.6.
- **Player page — full integration (R3.9):** the `/app/player/:id` route now drives the redesigned player
  end-to-end. `src/pages/PlayerPage.vue` (rebuilt from the legacy skeleton onto the redo surfaces + design
  tokens) fetches the title and resolves the playable URL — preferring a `GET /api/v1/media/:id/playback-info`
  `{url}` hint, falling back to the direct `/media/:id/stream` endpoint (the hint is best-effort; a slow or
  absent one never blocks playback). It supplies `<Player>` a synchronous **`streamUrlFor`** resolver so the
  R3.8 up-next auto-advance threads a fresh stream URL, and builds a genre-scoped **up-next queue**
  (`usePlayerStore.setQueue`) so the up-next card + autoplay have something to advance to. **Play-next**
  navigates the route to the next id (the URL stays correct; the page re-loads the title + a fresh queue).
  **Mini-player handoff** — leaving the player route hands playback to the persistent `MiniPlayer`
  (`onBeforeRouteLeave` → `usePlayerStore.showMiniPlayer()`); entering/expanding reclaims it
  (`hideMiniPlayer()`), so audio/video continues across navigation (param changes between player items keep
  the full player). Adds a poster-derived **ambient backdrop** (the `url()` value escaped against
  CSS-injection, like the scrubber's thumbnail), plus loading-skeleton, error (Retry/Back) and theater
  states, and an AbortController + `disposed` fetch lifecycle (re-fetches on route-id change). Resume restores
  on open via the R3.8 prompt. **→ R3 (Player) phase COMPLETE.**
- **Player — Resume + Up-Next + autoplay + "needs transcode" notice (R3.8):** the player's three closing
  moments. **Resume on open** — when the persisted resume map holds an in-band position (30s–95%) for the
  current media, a `ResumePrompt` (`src/components/player/ResumePrompt.vue`) offers **Resume** (seeks to the
  stored second + plays; deferred to `loadedmetadata` when the duration isn't known yet) or **Start over**
  (seeks 0, clears the resume, plays); it auto-dismisses once playback begins. **End-of-video Up-Next** —
  on the `<video>` `ended` event with a queued item, an `UpNext` card (`src/components/player/UpNext.vue`,
  a port of the locked mockup: glass card, poster thumb, amber depleting countdown ring) appears; when
  `usePreferencesStore.autoplay` is on it counts down from 8s and auto-advances via
  `usePlayerStore.next(...)`, when off it's a static card with a manual **Play now** (plus **Cancel**). A
  new `Player.vue` emit **`play-next(media)`** + optional prop **`streamUrlFor`** let the host resolve the
  next item's stream (R3.9). **Direct-play guard** — a `TranscodeNotice`
  (`src/components/player/TranscodeNotice.vue`) replaces the silent black frame when a file can't be played
  in the browser, detected proactively by container extension (mkv/avi/wmv/ts/… on the stream URL **or** the
  library path) and reactively on a fatal `<video>` error (decode / src-not-supported); the center play +
  controls are suppressed under it. New pure, DOM-free helpers **`src/components/player/playback.ts`**
  (`extensionOf`, `needsTranscode`, `isFatalMediaError`, `ringDashoffset` + the up-next / ring constants).
  `ResumePrompt`, `UpNext`, `TranscodeNotice`, and the `playback` helpers are exported.
- **Player — Picture-in-Picture + Media Session + persistent mini-player (R3.7):** wires the (previously
  present-but-unused) `usePlayerStore` Media-Session / mini-player seam. `Player.vue` gains a real
  **Picture-in-Picture** toggle on its `<video>` (`requestPictureInPicture`/`exitPictureInPicture`,
  rejection-swallowed) with a control-bar PiP button that is **hidden where PiP is unsupported**
  (`document.pictureInPictureEnabled`), `enterpictureinpicture`/`leavepictureinpicture` tracked into the
  button state, and the `i` shortcut routed to it (still `emit('pip')` for host hooks). **Media Session** is
  bound on mount (`usePlayerStore.bindMediaSession` → OS/lock-screen play/pause/seek drive the element, torn
  down on unmount) and **position state** is pushed to the OS scrubber on `loadedmetadata`/`timeupdate` via a
  new **`usePlayerStore.setMediaPositionState()`**. New **`MiniPlayer`** (`src/components/MiniPlayer.vue`) is a
  persistent docked mini-player driven entirely by the store: mounted once in the app shell
  (`PhlixApp.vue`, sibling of `<RouterView>`) so it **survives route changes**, it plays its own `<video>`
  from the stored position (resuming exactly where the full player left off), mirrors play/pause with the
  store both ways, shows a thin progress bar + title, and offers play/pause · expand (navigates to the full
  player) · close (`closePlayer`). The store gains a **`streamUrl`** ref (set via `setCurrent(media, {
  streamUrl })`, cleared by `closePlayer`) so the mini-player continues the exact stream. `MiniPlayer` is
  exported. (The route-leave → `showMiniPlayer()` trigger + real stream-URL resolution land with the
  PlayerPage integration, R3.9.)
- **Player — Ambient ("Ambilight") + theater/fullscreen modes (R3.6):** the player now renders a live,
  poster/frame-derived ambient glow behind the video. New **`AmbientCanvas`**
  (`src/components/player/AmbientCanvas.vue`) samples a heavily-downscaled copy of the current frame
  (32×18) on a throttled `requestVideoFrameCallback` loop (~4 Hz; a `setInterval` fallback while playing
  when rVFC is absent) and paints a layered radial-gradient glow that spills beyond the framed video box.
  It is **fully disable-able** — off when `usePreferencesStore.atmosphere` is false, under reduced-motion,
  or under a best-effort battery-saver heuristic (`navigator.getBattery()`, discharging ≤ 20%) — and
  degrades to a static fallback glow (with NO loop) under jsdom / SSR / no-canvas / tainted cross-origin
  frames. New pure helpers **`src/components/player/ambient.ts`** (`averageRegion`, `sampleAmbient`,
  `ambientGradient`, `rgbString`/`rgbaString`, `isBatterySaving` + the sample-size / cadence constants).
  **Theater mode** is now wired: the **`t` shortcut** and a new control-bar theater button (`aria-pressed`)
  toggle a widened, edge-to-edge layout with a brighter ambient surround and emit `theater(active: boolean)`
  so the host page can widen its column + dim the surroundings (PlayerPage, R3.9). True fullscreen is
  unchanged. `Player.vue`'s root was restructured into a non-clipping positioning wrapper with the framed
  video in a `.player__stage` so the glow can extend past the frame. `AmbientCanvas` + the ambient helpers
  are exported.
- **Player — Captions / subtitles UX (R3.5):** captions are now a first-class, customizable surface.
  New **`CaptionOverlay`** (`src/components/player/CaptionOverlay.vue`) renders the active track's WebVTT
  cues in a CUSTOM overlay (the selected track is set to `mode='hidden'` — parsed, not natively painted —
  and we draw the cues) so the full caption style applies; cue text is markup-stripped + entity-decoded and
  rendered as TEXT (never `v-html`), and it lifts above the control bar while the chrome shows. New
  **`CaptionsMenu`** (`src/components/player/CaptionsMenu.vue`) is the control-bar **CC button** (icon
  reflects on/off) opening a focus-trapped popover (`role=dialog`, Esc / outside-click close, returns focus):
  a subtitle-track radio list (Off + each track, roving tabindex + arrow-key nav) that drives
  `usePlayerStore.subtitleLang` and persists `usePreferencesStore.defaultSubtitleLang`, a best-effort
  audio-track radio list (shown only when the browser exposes >1 `audioTracks`), and four caption-style
  `Select`s. New pure helpers **`src/components/player/captions.ts`** (track enumeration, `resolveTextTrack`/
  `hasActiveCaptions`, `applyTrackModes`, `applyAudioTrack`/`activeAudioIndex`, `cleanCueText`/
  `readActiveCueLines`, `captionStyleVars`/`edgeShadow` + the menu option lists). `Player.vue` wires the
  overlay + menu, enumerates text/audio tracks on `loadedmetadata` + `addtrack`/`removetrack`, makes the
  **`c` shortcut** a real on/off session toggle (restoring the last language), and suppresses the global key
  map while the menu is open. Caption appearance (size / color / background / edge) persists via a new
  **`CaptionStyle`** preference (`usePreferencesStore.captionStyle` + `DEFAULT_CAPTION_STYLE`); captions are
  **off by default unless `defaultSubtitleLang` matches an available track**. All new symbols exported.
- **Admin port — Settings (RA.16):** new **`AdminSettingsPage`** (`src/pages/admin/SettingsPage.vue`) — the
  ADMIN server-settings page: 9 group tabs (~19 keys) with per-key type-driven editors (bool→Switch,
  int/float→number, password→masked with show/hide, string→text/select), dirty tracking + save-only-changed,
  per-field 400 validation errors, and a "custom" override badge. Backed by **`AdminSettingsApi`**
  (`src/api/admin/settings.ts`, `/api/v1/admin/settings`). This restores the admin server settings surface
  (gap #2's admin half). Exported; wired into the admin route/menu seam.
- **Admin port — Libraries (RA.15):** new **`AdminLibrariesPage`** (`src/pages/admin/LibrariesPage.vue`) —
  full libraries CRUD (create with name + type + paths, edit [type read-only], delete confirm) plus scan /
  rescan / match-metadata with live scan-status polling and a scan-history modal. Supersedes the scan-only
  LibraryScanPage. Backed by **`AdminLibrariesApi`** (`src/api/admin/libraries.ts`, `/api/v1/libraries*`)
  with `LIBRARY_TYPES`. Paths are entered one-per-line (the React filesystem PathPicker is not ported).
  Exported; wired into the admin route/menu seam.
- **Admin port — SyncPlay (RA.14):** new **`AdminSyncPlayPage`** (`src/pages/admin/SyncPlayPage.vue`) —
  SyncPlay groups list (members, playing/idle status, password badge), create group + join/leave actions.
  Backed by **`AdminSyncPlayApi`** (`src/api/admin/syncPlay.ts`, `/api/v1/syncplay/groups*`). Exported;
  wired into the admin route/menu seam.
- **Admin port — Watch history (RA.13):** new **`AdminHistoryPage`** (`src/pages/admin/HistoryPage.vue`) —
  recently-watched list (thumbnail/title/type/progress + relative time), a Continue action (emits `continue`
  with the media id for the host to route), per-item remove, and clear-all (confirm). Backed by
  **`AdminHistoryApi`** (`src/api/admin/history.ts`, `/api/v1/users/me/recently-watched` + `/history*`).
  Exported; wired into the admin route/menu seam.
- **Admin port — Collections (RA.12):** new **`AdminCollectionsPage`** (`src/pages/admin/CollectionsPage.vue`)
  — collections table, create/edit/delete (`Modal`), an items modal (membership list, remove item, bulk-add
  by query), and per-row refresh. Backed by **`AdminCollectionsApi`** (`src/api/admin/collections.ts`,
  `/api/v1/collections*`). Exported (its `MediaItem` re-exported as `CollectionMediaItem` to avoid clashing
  with the core media type); wired into the admin route/menu seam. (The smart-playlist CRUD that the React
  page also embedded is deferred — it needs its own `smartPlaylists` API + a `RuleBuilder` primitive.)
- **Admin port — Live TV / DVR (RA.11):** new **`AdminLiveTvPage`** (`src/pages/admin/LiveTvPage.vue`) —
  four sections: Tuners (list/scan/enable-disable/delete), Guide/EPG (day switch + programme expand),
  Recordings (list/schedule/delete with tabs), and Series Rules (list/create/delete). Backed by
  **`AdminLiveTvApi`** (`src/api/admin/liveTv.ts`) porting all 19 React LiveTvApi methods
  (`/api/v1/admin/livetv/*`). Exported; wired into the admin route/menu seam.
- **Admin port — Remote access (RA.10):** new **`AdminRemoteAccessPage`** (`src/pages/admin/RemoteAccessPage.vue`)
  — four remote-access sections: Hub enrollment (status + pairing modal: claim-code → poll → complete →
  unenroll), subdomain claim/release, relay enable/disable/ping, and port-forward status/candidates/toggle.
  Backed by **`AdminRemoteAccessApi`** (`src/api/admin/remoteAccess.ts`) covering all 16 `/api/v1/admin/*`
  remote-access endpoints. Exported; wired into the admin route/menu seam.
- **Admin port — DLNA server (RA.9):** new **`AdminDlnaServerPage`** (`src/pages/admin/DlnaServerPage.vue`)
  — DLNA media-server status (running/stopped/not-configured) with a start/stop toggle. Backed by
  **`AdminDlnaServerApi`** (`src/api/admin/dlnaServer.ts`, `/api/v1/admin/dlna/*`). Exported; wired into the
  admin route/menu seam.
- **Admin port — Cast devices (RA.8):** new **`AdminCastDevicesPage`** (`src/pages/admin/CastDevicesPage.vue`)
  — Chromecast + AirPlay device tabs: device list + selection, playback-state display, and transport
  controls (play/pause/stop; seek on Chromecast only). Backed by **`AdminCastApi`**
  (`src/api/admin/cast.ts`) consolidating the deleted React `cast` + `airplay` modules (`/api/v1/cast/*`,
  `/api/v1/airplay/*`; `airPlayPlay`→`/resume`, `castSeek` posts `{position_ms}`). Exported; wired into the
  admin route/menu seam. (Roku/DLNA tabs from the React page are out of scope here — DLNA is RA.9; Roku has
  no admin surface in the RA inventory.)
- **Admin port — Backup (RA.7):** new **`AdminBackupPage`** (`src/pages/admin/BackupPage.vue`) — backup
  list (size/date/storage location), create with optional label, delete + restore (both behind confirm
  modals), optional upload-to-S3, and a schedule config form (interval/retention with next-run display).
  Backed by **`AdminBackupApi`** (`src/api/admin/backup.ts`, `/api/v1/admin/backup/*`). Exported; wired
  into the admin route/menu seam.
- **Admin port — Integrations (RA.6):** new **`AdminIntegrationsPage`** (`src/pages/admin/IntegrationsPage.vue`)
  — Arr-sync (TRaSH-Guides) status + manual trigger (30s timeout toast) + auto-sync toggle, plus OIDC and
  LDAP auth-provider enable/disable and config modals (OIDC provider URL/client; LDAP host/port/SSL/base-DN/
  bind-DN/bind-password with masking + omit-blank-to-keep, and a test-connection action). Backed by
  **`AdminIntegrationsApi`** (`src/api/admin/integrations.ts`) consolidating the deleted React `arrSync` +
  `authProviders` (OIDC/LDAP) modules (`/api/v1/admin/arr-sync*`, `/api/v1/admin/auth-providers*`). Exported;
  wired into the admin route/menu seam.
- **Admin port — Services (RA.5):** new **`AdminServicesPage`** (`src/pages/admin/ServicesPage.vue`) —
  Trakt.tv + Last.fm connect/disconnect cards (connected state + username, disconnect with confirm/refetch,
  connect via full-page redirect to the server OAuth/connect URLs). Backed by **`AdminServicesApi`**
  (`src/api/admin/services.ts`) consolidating the deleted React `TraktApi` + `LastfmApi`
  (`/api/v1/admin/{trakt,lastfm}/*`). Exported; wired into the admin route/menu seam.
- **Admin port — Webhooks (RA.4):** new **`AdminWebhooksPage`** (`src/pages/admin/WebhooksPage.vue`) —
  webhook subscription admin: list, create/edit/delete (`Modal`), per-category event selection with
  client-side validation, masked secret with show/hide (omitted from the update body when left blank so
  the server keeps the existing one), and a per-webhook test-fire showing success/failure counts. Backed
  by **`AdminWebhooksApi`** (`src/api/admin/webhooks.ts`, `/api/v1/admin/webhooks*` CRUD + `/test`) with
  the `WEBHOOK_EVENT_CATEGORIES`/`SUBSCRIBABLE_EVENTS` catalog. Exported; wired into the admin route/menu seam.
- **Admin port — Users/Profiles (RA.3):** new **`AdminUsersPage`** (`src/pages/admin/UsersPage.vue`) —
  user table with create/edit/delete (`Modal`), admin promote/demote, reset-password (reveals the
  generated value + copy), and per-user **profiles** management (add/edit/delete, ≤5-profile limit, PIN
  set/clear with 4-or-6-digit validation, parental rating). Backed by **`AdminUsersApi`**
  (`src/api/admin/users.ts`, `/api/v1/admin/users*` + `/profiles*`). Exported; wired into the admin
  route/menu seam.
- **Admin port — Dashboard (RA.2):** new **`AdminDashboardPage`** (`src/pages/admin/DashboardPage.vue`) —
  Now Playing (live sessions + progress), Top Users (30d), Top Media, Storage breakdown, and an Activity
  feed with load-more; a 7/30/90-day range selector and 30s now-playing auto-refresh. Backed by
  **`AdminDashboardApi`** (`src/api/admin/dashboard.ts`, `/api/v1/admin/dashboard/*`) which carries the
  React admin's server→SPA field-drift normalisers (accepts both `username`/`user_name`,
  `title`/`media_title`, `stream_id`/`session_id`, … so it survives the known dashboard contract drift).
  Wired into the admin route/menu seam; exported.
- **Admin port — Logs + scaffolding (RA.1):** begins restoring the admin surfaces orphaned when the React
  `admin-ui/` was deleted. New **`AdminLogsPage`** (`src/pages/admin/LogsPage.vue`) — list + tail server
  logs (incl. an "All logs" merged view), line-count + 5s auto-refresh, on the a11y primitives; backed by
  **`AdminLogsApi`** (`src/api/admin/logs.ts`, `GET /api/v1/admin/logs*`). New **`buildAdminRoutes(base?)`**
  + **`adminMenu(base?)`** mount seam (`src/app/admin.ts`) so a consumer spreads admin routes/menu via
  `extraRoutes`/`menu` (no `if (app === …)`); lazily-imported chunks. Exported from the package root.
- **Volume + speed + quality controls (R3.4):** three control-bar pieces on the a11y primitives —
  **`VolumeControl.vue`** (mute toggle + `Slider` with **mute memory**: muting keeps the stored volume and
  the slider shows 0, unmute restores; dragging to 0 mutes; volume persists to
  `usePreferencesStore.defaultVolume`), **`SpeedMenu.vue`** (`Select` 0.25–2× → `usePlayerStore.rate`,
  in sync with the `<`/`>` shortcuts), and **`QualityMenu.vue`** (`Select` of server-supplied quality
  variants — **renders nothing when none are provided**; selection persists to `defaultQuality`). All
  keyboard-navigable; selections survive reload. `Player.vue` gains a `qualities` prop and wires the three
  into the control row. (Audio/subtitle track pickers land with captions in R3.5.) a full player key map — Space/`k` play-pause, `←/→` ±5s,
  `j/l` ±10s, `,`/`.` frame-step (paused), `↑/↓` volume, `m` mute, `f` fullscreen, `c` captions, `t`
  theater, `i` PiP, `0–9` seek-to-%, `<`/`>` speed, `?` help. Lives in `src/components/player/shortcuts.ts`
  (`PLAYER_SHORTCUTS` single source of truth, pure `handleShortcut`, `useKeyboardShortcuts` composable)
  and **suppresses shortcuts while typing in inputs** and ignores Ctrl/Meta/Alt chords; Space defers to a
  focused button. New **`ShortcutsHelp.vue`** dialog (toggled by `?` or a control-bar button) lists every
  binding, focus-trapped (`useFocusTrap`), Esc/backdrop/close dismiss, and renders arrow keys as **SVG
  arrow icons** (never glyphs). `Icon` gains `arrow-right`. Player shortcuts are suppressed while the help
  modal is open. Captions/theater/PiP keys emit events for the later steps that implement them. new **`Scrubber.vue`** (`src/components/player/`) — a buffered range behind the
  played fill, a draggable head, **chapter ticks**, and a hover/drag **scrub preview** (a thumbnail when
  the host supplies a `thumbnailAt(seconds)` source, else a formatted timestamp bubble). Pointer-events
  based so mouse + touch drag identically (`touch-action:none`); emits `seek` (absolute seconds) live
  during a drag plus `scrub-start`/`scrub-end` (the Player suspends chrome auto-hide while scrubbing). The
  slider owns its keyboard contract (arrows ±step, Home/End) with full `role=slider` ARIA. Thumbnail URLs
  are quoted+escaped against CSS `url()` injection; the preview bubble is edge-clamped. Exports a
  `Chapter` interface. Shared **`formatTime`** util extracted (used by both Player and Scrubber). `Player.vue`
  now renders `<Scrubber>` and passes optional `chapters`/`thumbnailAt` props.
- **Player shell + chrome (R3.1):** `Player.vue` rebuilt from the legacy emoji-laden player into the redo
  shell, driven by **`usePlayerStore`** and the icon primitives (ports the locked R0
  `player-chrome.html`). Two-way `<video>` ↔ store sync (play/pause/timeupdate/loadedmetadata/progress/
  volumechange/ratechange → store; volume/muted/rate mirrored back onto the element), gradient scrims, a
  "Now playing" metadata overlay (title + year · cert · runtime · genre, back affordance), a big animated
  center play/pause, and a basic bottom control bar — a click-to-seek progress track (buffered + played +
  head, with arrow/Home/End keyboard seeking), mono timecode, mute toggle, and fullscreen toggle.
  **Auto-hiding chrome** (shown while paused / on pointer-move / focus / tap; hides after an idle timeout
  while playing; `cursor:none` when hidden). Control clicks never trigger play/pause (no click-eats-seek).
  Reduced-motion safe; **all emoji removed** — the player was the last emoji-bearing file, so the whole
  package is now icon-only. (The rich scrubber, keyboard map, volume/speed/track menus, captions,
  ambient/theater, PiP/mini-player, resume/up-next and PlayerPage wiring follow in R3.2–R3.9.)
- **Detail view (R2.5):** new **`MediaDetail.vue`** + **`MediaDetailPage.vue`** and the
  **`/app/media/:id`** route (`name: 'media'`, added to `buildRoutes`). The detail surface renders a
  poster-derived **ambient glow** behind a hero (blur-up poster, title, meta [year · cert · runtime ·
  type], genre chips, overview, director + cast chips) with **Play / Resume / +Watchlist** actions and a
  **"More like this"** rail (reuses `MediaRow`). The page container fetches the title by id
  (`GET /api/v1/media/:id`) plus a genre-scoped similar list (excludes self, capped, non-fatal on
  failure), resolves the resume position from `usePlayerStore`, re-fetches when the route id changes, and
  guards every fetch with a per-load `AbortController` torn down on unmount. Loading → `Skeleton`, error →
  `EmptyState` + retry; **degrades gracefully** when metadata is sparse (missing poster/overview/cast…).
  `MediaDetail`/`MediaDetailPage` exported from the package root. `MediaCard`'s default `to` already
  targets this route, and `BrowsePage`'s Info action now navigates here when present.
  - **Coverage now counts the rebuilt redo surfaces** — `MediaCard`/`MediaGrid`/`FilterBar` and the
    `BrowsePage`/`MediaDetailPage` pages are no longer excluded (only `Player.vue` + the R4/R5
    auth/settings/app pages remain out until they're rebuilt).
- **BrowsePage + Home rows (R2.4):** `BrowsePage.vue` rebuilt into the full Browse surface — a
  **Continue Watching** rail derived from `usePlayerStore.resumeMap` (resolved against an in-page
  registry fed by the grid + home-row fetches, **no extra API**, ordered by resume seconds desc, capped),
  the app's configured **home rows** (one per `config.homeRows` entry) that **lazy-load on scroll**, and
  the filtered, virtualized library grid below. Card actions route to the player (and the detail view
  once R2.5 ships; an interim "coming soon" toast otherwise); home-row "See all" applies the row's query
  to `useMediaStore` and scrolls to the grid. Empty/loading/error states use `EmptyState`/`Skeleton`/toast;
  the `#toolbar-extra` slot is kept; reduced-motion safe; fully tokenized.
  - New presentational **`MediaRow.vue`** (exported) — a scroll-snapping rail of `MediaCard`s with a
    title/count + `#action` slot, skeleton loading, inline error+retry, `EmptyState` empty, a
    `hideWhenEmpty` collapse, a `cardTo` link override, and forwarded `play`/`watchlist`/`info`.
  - New container **`HomeRow.vue`** (exported as **`MediaHomeRow`** — the `HomeRow` name is the public
    config type) — lazy-loads via `IntersectionObserver` (eager under SSR/jsdom), fetches its query
    through `ApiClient` with a per-load `AbortController` (torn down on unmount), owns its loading/error/
    empty state, toasts on failure, and emits `items-loaded`/`see-all`.
  - New pure, unit-tested **`buildMediaQuery(params)` / `buildMediaUrl(apiBase, params)`** helpers
    (exported) for query-scoped media fetches independent of the singleton store.
- **FilterBar redesign (R2.3):** `FilterBar.vue` rebuilt on the a11y primitive layer (no native
  `<select>`s) — a glassy **sticky** bar (condenses on scroll) with a **debounced** search, an
  **expand/collapse advanced panel** (genres via the searchable `Combobox`, rating/type `Chip` toggles,
  a year range, sort + order), a row of removable **active-filter pills** with a live **result count**
  (persistent `aria-live` region) and "clear all", and **saved filter presets** (save current / apply /
  remove) persisted through `usePreferencesStore`. Filters mutate `useMediaStore`, so the existing
  `bindMediaStoreToRouter` URL-sync picks them up. Keyboard-operable, reduced-motion safe, fully tokenized
  (legacy `--color-*` fallbacks replaced with Nocturne `--surface`/`--text`/`--accent`).
  - `usePreferencesStore` gains a persisted **`filterPresets`** list with `saveFilterPreset(name, query)`
    (stable name-slug id; re-saving a name overwrites) and `removeFilterPreset(id)`; new `FilterPreset`
    type exported from the package root.
- **MediaGrid virtualization (R2.2):** `MediaGrid.vue` rebuilt as a **windowed virtual scroller** — only
  the rows intersecting the viewport (plus an overscan band) are ever in the DOM, so a library of
  thousands of items stays at 60fps. Responsive **auto-fit columns** are driven by the user's `cardSize`
  preference (with a `cardSize` prop override), reusing the locked R0 grid rhythm (24/20px gaps, 2:3
  posters). **Skeleton rows** on the initial load match the final layout (no shift) and are announced
  (`role="status"`/`aria-busy`); the empty state is also announced. **Infinite scroll** via an
  `IntersectionObserver` sentinel emits `load-more` (wired in `BrowsePage` to `store.loadMore`), and a
  **"back to top"** affordance appears once scrolled past the fold. Windowing arithmetic lives in a pure,
  unit-tested `virtual-grid.ts` (`computeColumns`/`computeCardWidth`/`computeRowHeight`/`computeWindow`);
  all DOM measurement is guarded, so it **degrades to rendering every item** under SSR/jsdom/zero-width.
  New `#card` (item + index) and `#empty` slots; `play`/`watchlist`/`info` are forwarded from the cards.
- **MediaCard redesign (R2.1):** `MediaCard.vue` rebuilt from the locked R0 art direction — a 2:3
  **blur-up** poster (LQIP gradient under a fade-in image that also handles already-cached/`complete`
  images; `aspect-ratio` reserved so there's **no CLS**; `loading="lazy"`), a **real `<Icon>`** placeholder
  for missing posters (never emoji), a top **badge stack** (NEW from `created_at` recency · optional
  `quality` prop), a **resume-progress bar** sourced from `usePlayerStore.resumePositionFor(id) ÷ runtime`
  (hidden while the overlay is open; `role="progressbar"`), and a cinematic **hover/focus overlay**
  (title · year/cert/runtime · genre chips · amber **Play / +Watchlist / Info** quick-actions emitting
  `play`/`watchlist`/`info`). Keyboard-activatable via a stretched link (Enter navigates; quick-actions
  layered above it and only pointer-active while the overlay is shown), `:focus-within` reveals the overlay,
  reduced-motion safe (media query + `[data-reduced-motion]`), `#badges`/`#actions` slots for app adornment.

## [0.8.0] — 2026-06-02 — UI Redo ("Nocturne"): foundations + theming

First tag of the UI Redo (R0→R6), which re-skins every surface on a tokenized, multi-theme,
customizable design system. This release ships **R0** (the Nocturne design system: tokens, fonts,
icons, 19 a11y primitives, atmosphere) and **R1** (theming + store architecture: preferences,
media, player and command stores, plus the config/slot extensibility seam). Additive +
back-compatible — consumers are not bumped yet (that happens at R6.6).

### Added
- **Config/slot extensibility (R1.5):** `PhlixAppConfig` extended so server vs hub diverge purely by
  config + named slots — never `if (app === 'hub')` in shared code. New `branding` (`wordmark`/`logoSrc`/
  `logoAlt`/`tagline`) drives the shell's `#logo` slot; `menu` (`MenuItem[]`, icons typed `IconName`, with
  `target`/`rel`-safe external `href`s via a `javascript:`/`data:`/`vbscript:`-scheme guard) drives the
  `#nav` slot (with a built-in ⌘K trigger; falls back to Browse/Settings + the "Phlix" wordmark when
  unset); `defaultTheme` seeds a per-app initial theme for first-time visitors (a stored user choice always
  wins, applied pre-mount so there's no flash or snap-back); `homeRows` (`HomeRow[]`) is established as the
  config seam the R2 Browse surface will render. `createPhlixApp` provides the resolved config under
  `phlixConfig`. New exported `hasStoredPreferences()`; `applyStoredThemeEarly(defaultTheme?)` gained the
  seed param. Exported types: `MenuItem`, `BrandingConfig`, `HomeRow`.
- **Command palette (R1.4):** `useCommandStore` (Pinia) — a fuzzy-ranked command **registry**
  (`register`/`unregister` with a disposer, dedupe by id), palette state (`open`/`query`,
  `open/close/togglePalette`), and a persisted **recent-actions** list (`localStorage('phlix.cmd.recents')`,
  capped at 8, surfaced first when the query is empty). `runId` records-recent → closes → runs. Exported
  pure helpers `fuzzyScore`/`matchCommand`. New `CommandPalette.vue` — a Teleported **⌘K / Ctrl-K** overlay
  (built on `useFocusTrap` for scroll-lock + Esc + focus-restore) implementing the WAI-ARIA combobox/listbox
  pattern (input owns `aria-activedescendant`, full keyboard nav: Up/Down/Home/End/Enter, Esc + backdrop to
  close) with grouped sections (Recent + per-group) and a synthetic "Search library" fallback that routes to
  Browse with `?search=`. Ships built-in commands (navigation, theme switch, density/motion/atmosphere
  toggles, reset) and registers **app-injected commands** via the new `PhlixAppConfig.commands` (provided
  under the `phlixCommands` key by `createPhlixApp`; the palette is mounted once in the app shell). Exported:
  `useCommandStore`, `CommandPalette`, `Command`, `fuzzyScore`, `matchCommand`.
- **Player store (R1.3):** `usePlayerStore` (Pinia singleton) — current media + queue/up-next, transport
  state (position/duration/buffered), user selections (volume/muted/rate/quality/subtitle, seeded from
  prefs), a persisted + throttled **resume map** (records positions in the 30s–95% band; resume offered on
  reopen), **mini-player** visibility for cross-route playback, and **Media Session** metadata + transport
  handlers (`bindMediaSession`). Exported with `RESUME_MIN_SECONDS`/`RESUME_MAX_RATIO`/`MediaSessionHandlers`.
- **Preferences + theming (R1.1):** `usePreferencesStore` (Pinia) — theme, accent, density, card size,
  grid density, reduced-motion (auto/on/off), autoplay, default volume/quality/subtitle, atmosphere —
  persisted to `localStorage('phlix.prefs')`. `useTheme()` composable reflects it live onto `<html>`
  (`data-theme`/`data-density`/`data-reduced-motion` + accent CSS-var override via `deriveAccentVars`);
  `applyStoredThemeEarly()` runs pre-mount to avoid a theme flash. A `[data-reduced-motion]` global lets
  a user force the reduced-motion path over the OS setting. Exported: `usePreferencesStore`,
  `readStoredPreferences`, `DEFAULT_PREFERENCES`, `useTheme`, `applyStoredThemeEarly`, `deriveAccentVars`.
- **Faster media store (R1.2):** `useMediaStore` rewritten (public API preserved) with a query-keyed
  in-memory **cache** (TTL — instant back/forward + revisited/prefetched pages), in-flight **dedupe** +
  **AbortController** (superseded filter queries cancelled; stale results never clobber newer ones),
  **debounced** refetch (`scheduleFetch`), **`prefetch`**, and URL-sync (`toQuery`/`applyQuery` +
  `bindMediaStoreToRouter` for shareable/bookmarkable filtered views). `ApiClient.request`/`get` gained an
  optional `AbortSignal` (additive).

### Changed (R1.2)
- `useMediaStore.hasMore` now derives from `items.length < total` (paging tracked via the accumulated list).

### Tooling / dependencies
- **Upgraded the whole toolchain to latest:** Vite 5→**8** (lib CSS pinned to `style.css` via
  `lib.cssFileName`), Vitest 1→**4** (+ `@vitest/coverage-v8`), TypeScript 5→**6** & vue-tsc 2→**3**
  (`tsconfig` `lib` bumped to ES2022; declaration build given an explicit `rootDir`),
  `@vitejs/plugin-vue` 5→**6**, `@vue/tsconfig` 0.5→**0.9**, `@types/node` 20→**25**. Runtime deps
  **pinia 2→3** and **vue-router 4→5** (peerDependencies updated to `pinia ^3 / vue-router ^5 / vue ^3.5`;
  consumers align at R6.6). All gates green on the new stack.
- **Test coverage** configured (v8) and raised to **~92% statements / 96% lines** with 166 tests; added
  suites for `useAuthStore`, `bindMediaStoreToRouter`, `createPhlixApp`, and many primitive branch cases.

### Fixed
- `useAuthStore.isLoggedIn` was a `computed` over non-reactive `localStorage`, so it went stale after
  login/logout — now backed by a reactive token ref that updates on login/signup/logout/expiry.

- **Design system "Nocturne" (R0.0):** art-direction mockups + a distilled design spec under
  `src/dev/mockups/` (poster card, browse grid + filter bar, player chrome; nocturne/daylight/midnight).
  Cinema-after-dark aesthetic — projector-amber accent, Fraunces/Hanken Grotesk/JetBrains Mono,
  film-grain + vignette + poster-ambient atmosphere. Dev-only reference artifacts (not bundled).
- **Token system (R0.1):** semantic, `[data-theme]`-scoped tokens with three built-in themes —
  `nocturne` (default dark), `daylight` (warm light), `midnight` (OLED true-black).
  - Amber accent ramp `--amber-50…950` + `--accent`/`-hover`/`-active`/`-soft`/`-ring`/`--accent-contrast`.
  - Surface ladder (`--bg`, `--surface`, `--surface-2`, `--surface-3`, `--surface-glass`,
    `--surface-glass-strong`), text ramp (`--text`/`-muted`/`-subtle`/`-faint`/`--text-on-accent`),
    borders (`--border`/`-subtle`/`-strong`), state colors (+`-bg`).
  - Atmosphere hooks: `--grain-opacity`, `--vignette`, `--ambient`.
  - Elevation (`--shadow-1…4`, `--glow-amber`), motion scale (`--ease-*`, `--dur-*`),
    density scale (`[data-density=comfortable|compact]` → `--control-h`, `--control-pad-x`, …).
  - `src/dev/swatches.html` validates every token across all three themes.
- **Typography (R0.2):** self-hosted, no CDN. Three OFL latin-subset **variable** woff2 (~133 kB):
  Fraunces (display, opsz 9–144 / wght 100–900), Hanken Grotesk (UI/body, wght 100–900), JetBrains Mono
  (timecode/numerals, wght 400–800). Family tokens `--font-display`/`--font-sans`/`--font-mono`, a fluid
  `clamp()` type scale (`--text-2xs…hero`), tracking/leading tokens, `.numeric` (tabular-nums) + `.eyebrow`.
  Each face has a metric-matched fallback `@font-face` (size-adjust + ascent/descent overrides from real
  font metrics) for CLS≈0 swap. Shipped as a **separate** `@phlix/ui/fonts.css` + `dist/fonts/*.woff2`
  (kept out of the bundled `style.css` so the woff2 stay cacheable; copied by `scripts/copy-fonts.mjs`).
  New package exports: `./fonts.css`, `./style.css`, `./dist/*`. Consumers wire the imports in R6.6.
- **Icon system (R0.3):** one `<Icon name="…" />` SVG component (`src/components/Icon.vue`) backed by
  **Lucide** via `unplugin-icons` (tree-shaken `~icons/lucide/*` — only the ~55 registered icons bundle,
  not the full pack). Icons inherit `currentColor` + `em` sizing; `size` prop (number→px / string),
  optional `strokeWidth`; a11y-correct (decorative `aria-hidden` by default, `role="img"` + `aria-label`
  when `label` is set). Registry covers every legacy emoji (🎬→film, ▶→play, ❚❚→pause, 🔊/🔇→volume/mute,
  ←/↑/↓→arrows, ⤢/⤓→fullscreen) plus the full player/browse control vocabulary. Exported as `Icon` +
  `IconName` type. Emoji removal from existing components happens in their later phases (R2/R3).
- **Primitive layer (R0.4) — `src/components/ui/`:** token-driven, a11y, theme- & reduced-motion-aware.
  - _R0.4a:_ `Button` (variants solid/ghost/outline/subtle · sizes · loading spinner · left/right icon ·
    `:focus-visible` ring), `IconButton` (square, required `label`, `aria-pressed` toggle support),
    `Badge` (tones neutral/accent/success/warning/error/info · `mono` for `4K · HDR`/counts · optional icon).
    Exported from `@phlix/ui`.
  - _R0.4b:_ `Slider` (accessible `role=slider`, full keyboard + pointer drag, v-model, `change` on commit —
    base for volume/card-size/scrubber), `Switch` (native-button `role=switch` toggle, `aria-labelledby`),
    `Chip` (toggle via `:selected`→aria-pressed and/or `removable`→✕ with its own label; optional icon).
  - _R0.4c:_ `Select` (accessible single-select dropdown replacing native `<select>` — `aria-haspopup`/
    `aria-expanded`/`aria-activedescendant`, keyboard nav + type-to-jump + click-outside) and `Combobox`
    (filterable single-select, `role=combobox` + `aria-autocomplete`, query reverts on Esc/blur). Shared
    `listbox.ts` helpers + `SelectOption`/`SelectOptionInput` types.
  - _R0.4d:_ `Modal` (centered dialog) + `Sheet` (edge drawer: right/left/bottom) sharing `useFocusTrap`
    (focus-trap, refcounted scroll-lock for stacking, Esc, return-focus, Teleport, `role=dialog`/`aria-modal`/
    `aria-labelledby`, backdrop-click + `dismissible`), and `Tooltip` (hover/focus, delay, `role=tooltip`,
    wires `aria-describedby` onto the trigger). `useFocusTrap` exported.
  - _R0.4e:_ `useToastStore` (Pinia) + `ToastHost` (aria-live region, tone icons, action + dismiss,
    mount-once guard), `Skeleton` (text/rect/circle, shimmer), `Spinner` (`role=status`), `EmptyState`
    (icon/title/description/actions), `Tabs` (`role=tablist` roving-tabindex + arrow/Home/End), `Kbd`.
    Completes the R0.4 primitive layer (17 components).
  - _R0.5:_ transition primitives `Reveal` (fade-rise entrance on mount or scroll-into-view via
    IntersectionObserver; stagger via `delay`; drops `will-change` after settle) and `PageTransition`
    (route-level fade/slide `Transition`, `out-in`). Both fully disabled under `prefers-reduced-motion`.
    (Motion *tokens* `--ease-*`/`--dur-*` shipped earlier in R0.1.)
- **Atmosphere layer (R0.6):** `AppBackdrop` — GPU-cheap film-grain (SVG turbulence, overlay blend) +
  vignette + optional poster-derived radial **ambient glow** (color or blurred image; `ambientImage`
  URL is sanitized against CSS injection). `enabled` prop; auto-off under `prefers-reduced-motion` /
  `prefers-reduced-data`; decorative (`aria-hidden`); `contain: layout paint`. Exported as `AppBackdrop`.
- **Barrel + Gallery (R0.7):** all primitives/composables/stores exported from `@phlix/ui`. Dev-only
  `src/dev/Gallery.vue` (+ `gallery.html`/`gallery.ts`, served by `vite`) showcases every primitive ×
  every theme for visual QA + Playwright snapshots — not part of the published bundle. **Completes R0.**

### Changed
- **Bumped `vue` floor to `^3.5.0`** (dependency + peerDependency) to use `useId()`. Every install
  (package + both consumers) already resolves to vue 3.5.x, so this is non-breaking in practice;
  consumers' own `vue` devDep is aligned to `^3.5.0` at R6.6.

### Changed
- Accent is now **projector-amber `#f5a524`** (was indigo `#6366f1`). Radius scale softened
  (sm 6 / md 10 / lg 14 / xl 20 / 2xl 28). `:root` defaults to the Nocturne theme.

### Deprecated
- Legacy `--color-*` and `--shadow-*` token names are retained as **aliases** that map onto the new
  tokens (in every theme scope) for back-compat; prefer the new semantic names going forward.

## [0.7.0] - 2026-06-01

### Added
- LibraryScanPage for server library scanning (`/app/library/scan`)
- MyServersPage for hub server management (`/app/servers`)
- FederationPage for federated server connections (`/app/federation`)
- ManageSharesPage for library sharing (`/app/shares`)
- AuditLogsPage for audit trail (`/app/audit-logs`)

## [0.6.0] - 2026-06-01

### Added
- `SettingsForm.vue` - schema-driven settings form from `server-settings.schema.json`
- `SettingsPage.vue` - settings page component

### Changed
- Flip Admin link to `/app/settings` behind `PHLIX_VUE_AUTH` flag

## [0.5.0] - 2026-06-01

### Added
- Auth surface: `LoginForm.vue`, `LoginPage.vue`, `SignupForm`, `SignupPage`
- `useAuthStore` for authentication state management

## [0.4.0] - 2026-06-01

### Added
- Player surface: `Player.vue` and `PlayerPage.vue` (`/app/player/:id`)

## [0.3.0] - 2026-06-01

### Added
- Browse surface: `MediaCard.vue`, `MediaGrid.vue`, `FilterBar.vue`, `BrowsePage.vue`
- `useMediaStore` for filter/sort/search/pagination

## [0.1.0] - 2026-06-01

### Added
- Initial release
- Repository skeleton with Vue 3 + TypeScript + Vite
- Package structure with barrel exports (`index.ts`)
- `ApiClient` + `LocalStorageTokenStore` (ported from `admin-ui`)
- `TokenStore` + `AuthUser` TypeScript types
- `MediaItem`, `LibraryQuery`, `LibraryQueryParams` types (from Phase-B schemas)
- `ServerSettings` type (from `server-settings.schema.json`)
- Design tokens: `colors.css`, `typography.css`, `spacing.css`, `radius.css`, `shadow.css`, `index.css`
- `createPhlixApp(config)` factory with Pinia + Vue Router + `window.__PHLIX__` reader
- `PhlixApp.vue` root component with `AppLayout.vue` shell
- `PhlixAppConfig` type: `app`, `apiBase`, `routerBase`, `menu`, `extraRoutes`, `features`
- Placeholder page routing `/app/*` via `browse` + catchall route
- 21 unit tests for `ApiClient` + `tokenStore`
