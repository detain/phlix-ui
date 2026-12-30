# Admin body localization — owner ruling and rollout ledger

Step: `phlix-ui__admin::S-admin-029` (finding ui-admin-036). Recorded
2026-12-28 at HEAD `3420df65f`. This file is the program's decision record,
adoption order, and per-page inventory; the sweep itself is per-page work,
one step/commit per page.

## The ruling

Before this step, the admin console was a **standing carve-out**: page bodies
kept literal English while the surrounding chrome (nav labels, toasts,
dialogs) resolved through the catalog, so a localized user saw both languages
on one page. The convention was documented in two places — the header
docblock of `messages.ts` ("Standing carve-outs … the operator-facing admin
pages") and the `openParental` docblock of `UsersPage.vue` ("Labels stay
literal English per this page's established admin-page convention").

**Owner ruling** (`reviews/RULINGS.tsv`, row
`phlix-ui__admin::S-admin-029  go  2026-12-28`):

> owner n22 2026-12-27: bulk go per launcher recommendation (build-out
> preference)

Effect: **the carve-out retires.** Every admin-console page adopts the
message catalog — all of them, not a curated subset (that is the build-out
preference). What stays per-page is the *sequence*: each page's sweep is its
own step, so catalog keys, locale bundles and consumer pins rotate one
bounded change at a time. Until a page's own step lands, its literal copy is
**transition debt tracked in this ledger**, no longer a documented
convention.

## Pilot page

**S-admin-046 — TranscodingSettingsPage full localization** is the named
pilot (it was the finding's worst case: catalog-bound `Switch` labels sitting
next to a duplicated literal span, ui-admin-026; prereq S-admin-039 has
landed). Its acceptance is the template for every page after it:

- every string on the screen resolves through `t('admin.*')` — headings,
  help paragraphs, option labels, submit buttons, toasts, load errors;
- grep for hardcoded English literals in the `<template>` yields zero;
- new keys land across the full locale set (every-or-none law) in the same
  commit.

The pilot landed; the recipe it proved, for every follow-up to copy:

1. **Key naming** — one dotted leaf per rendered string under the page's
   group inside the existing `admin` group: `admin.<page>.<camelCaseLeaf>`
   (e.g. `admin.transcoding.saveButton`). Quoted-key syntax in the group
   (`'transcoding.help': …`) since the leaf itself carries a dot. The
   `admin` group already exists — do NOT mint a new top-level group; the
   44-group pin rides along unchanged.
2. **Inventory format** — before editing, list every literal on the screen
   (template prose, script toasts/error fallbacks, option labels, badge
   copy) and give each a key. A literal that duplicates an already-bound
   label (the pilot's "Prefer HDR output" span beside the Switch `:label`)
   is DELETED, not keyed. Brand+value chips ride a `{param}` template
   (`admin.transcoding.ffmpegVersion` = `FFmpeg {version}`).
3. **Locale procedure** — add every new key to ALL SEVEN files in one
   commit: `messages.ts` plus the six bundles under `locales/`. English
   values are byte-identical to the removed literals (translation-anchor
   law — the sweep must not re-word). Register per-locale identical-to-
   English values (loanwords, brand templates) in `UNTRANSLATED_OK` in
   `locales.test.ts` with a dated reason; ja values must carry CJK unless
   allow-listed. Keep the `’` typography law (no straight quotes in any
   value) and the sentence-case heading law.
4. **Pin rotation** — after the keys land, re-measure (`leaves`/`groups`
   over `DEFAULT_MESSAGES`) and rotate `995`-class count prose in
   `src/i18n/errors.ts`, `src/i18n/errors.test.ts` and `README.md` (the
   `N-key` and `same N groups` claims) in the SAME commit, then rebuild
   `dist/` (`npm run build`) and commit it — `dist:check` fails on any
   tracked-input change without a rebuild.
5. **Tripwire** — append the page path to `ADMIN_SWEPT_PAGES` in
   `handCodedRails.test.ts` and add its per-key `t('…')` call-site pins +
   catalog-copy anchors, so a regression to inline English reddens the
   suite. Flip the ledger row to `swept <sha>` with a re-counted residual.

## Adoption order

Rule: pilot first, then the other already-queued step, then every remaining
page **worst-first by residual literal copy** — the finding's harm scales
with how much English sits on an otherwise-localized page — ties broken
alphabetically. Update this table as each page's step lands (flip Status to
`swept <sha>` and re-count Residual).

| # | Page | Status | Residual literals (proxy) | Queued step |
|---|------|--------|---------------------------|-------------|
| 1 | TranscodingSettingsPage.vue | swept (S-admin-046) | 0 | S-admin-046 (pilot) |
| 2 | SettingsPage.vue | partial (5 sites adopted) | 25 | S-admin-013 (incl. PluginsPage `:941` fix) |
| 3 | RemoteAccessPage.vue | none | 88 | — |
| 4 | UsersPage.vue | partial (2 signup sites, S-admin-022) | 81 | — |
| 5 | PluginsPage.vue | none | 74 | — |
| 6 | LiveTvPage.vue | none | 72 | — |
| 7 | LibrariesPage.vue | none | 62 | — |
| 8 | IntegrationsPage.vue | none | 51 | — |
| 9 | ServicesPage.vue | none | 28 | — |
| 10 | TasksPage.vue | none | 28 | — |
| 11 | CastDevicesPage.vue | none | 26 | — |
| 12 | CollectionsPage.vue | none | 26 | — |
| 13 | WebhooksPage.vue | none | 26 | — |
| 14 | BackupPage.vue | none | 24 | — |
| 15 | RequestsPage.vue | none | 23 | — |
| 16 | DashboardPage.vue | none | 17 | — |
| 17 | SyncPlayPage.vue | none | 17 | — |
| 18 | MetricsPage.vue | partial (4 legend names, S-admin-040) | 16 | — |
| 19 | WebhookLogsPage.vue | none | 15 | — |
| 20 | DlnaServerPage.vue | none | 13 | — |
| 21 | DuplicatesPage.vue | none | 13 | — |
| 22 | LogsPage.vue | partial (8 filter-chrome keys, S-admin-042) | 10 | — |
| 23 | HubDashboardPage.vue | none | 9 | — |
| 24 | AuditLogsPage.vue | none | 5 | — |
| 25 | HistoryPage.vue | none | 5 | — |

Rows 3–25 have no queue steps yet; the driver mints them from this ledger,
in this order. A page that already has other queued work touching the same
lines (e.g. a copy change) should fold its localization into that step
rather than double-edit.

## Inventory for consumers (as of this commit)

- Catalog: **1055 leaves / 45 groups** (was 995/44 at S-admin-029, 1011/44
  after the pilot sweep added 16 `admin.transcoding.*` keys; S-admin-013 adds
  5 more `admin.*` save/validation keys; S-admin-042 adds 8 `admin.logs.*`
  filter-chrome keys; S-design-016 adds 3 component-surface keys —
  `common.noOptions`, `media.loadMoreFailed`, `series.filesLoadFailed`;
  S-pages-025 adds 22 keys off the member-facing parental sweep — 8 generic
  action chrome in `common` (`edit`, `delete`, `remove`, `cancel`, `create`,
  `update`, `notSet`, `notFound`) and 14 in `parental` (the eyebrow, the
  unidentified-profile badge, the tablist name, three confirm-modal titles and
  the eight validation sentences); S-pages-042 adds 6 leaves and the first
  new top-level group since the pilot era — `federation.removeConfirm`,
  `common.pageOf`, `photos.slideshowNoLibrary`, `mcpTokens.hintUse`/
  `hintYou`/`hintOnce` — member-facing carve-out governance keys, not admin
  keys, so the admin-group naming law above is untouched; the
  `admin` group carries **44 keys** (20
  `transcoding.*` — the full pilot screen — 5
  settings-reject/forbidden/conflict toasts, 2 signup-reject strings, 4
  `metrics.*` legend names, 5 save/validation strings: the canonical
  `fixBeforeSaving` {keys} template, `settingsSaved`, `settingsRejectedDetail`
  ({detail}) and the position-only `settingsInvalidJsonAt` /
  `settingsInvalidJson` pair, and 8 `logs.*` client-side filter strings:
  field/level labels, the chip aria template, the clear action, the
  empty-result pair and the shown-of-total count).
- Admin console surface: **25 registered pages** (`src/app/admin.ts`) —
  24 under `src/pages/admin/` plus `src/pages/AuditLogsPage.vue`. **6 of 25
  import `useMessages`** (UsersPage, MetricsPage, SettingsPage,
  TranscodingSettingsPage, PluginsPage, LogsPage); the other 19 are
  zero-catalog. **1 of 25 is fully swept** (TranscodingSettingsPage,
  S-admin-046). S-admin-013 took
  the save/validation sentences out of SettingsPage and the PluginsPage
  configure banner, which is a partial adoption of both pages, not a sweep —
  neither page joins `ADMIN_SWEPT_PAGES` yet.
- Residual-count method (and its roughness): per page, single/double-quoted
  string literals beginning with a capitalized word, script + template
  counted together. A proxy for census, not a contract — it misses template
  literals and lowercase labels and includes some non-rendered strings.
- Locale set: `en` + `de, es, fr, it, ja, pt_BR` (`src/i18n/locales/`).
  Every-or-none law: a new key ships in all seven bundles in the same
  commit.
- **Contract (from the plan note):** each adoption adds keys to the
  published message catalog; consumer locale pins rotate at the next tag.
  The mechanical count pins to rotate whenever the catalog grows:
  `src/i18n/errors.ts` (header), `src/i18n/errors.test.ts` (header),
  `README.md` (groups/keys lines). S-admin-046 rotated them 995 → 1011;
  S-admin-013 rotated them 1011 → 1016; S-pages-025 rotated them 1027 → 1049;
  S-pages-042 rotated them 1049 → 1055 (and the README group claim 44 → 45).
- Tripwire: `handCodedRails.test.ts` pins member-facing pages (SearchPage,
  McpTokensPage) plus an `ADMIN_SWEPT_PAGES` roster the pilot started:
  each swept admin page appends its path there (quoted-English offender
  scan + per-key `t('…')` call-site pins + catalog-copy anchors), so a
  regression to inline English reddens the suite.

## Drift notes (review-time claims vs. this commit)

- The finding counted 27 admin pages with 2 catalog adopters; on disk today
  it is 25 registered pages with 4 adopters — UsersPage (S-admin-022) and
  MetricsPage (S-admin-040) adopted since the review.
- The seat cites `UsersPage.vue:92-93` for the convention; the docblock
  actually sits at `:96-101`.
