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

## Adoption order

Rule: pilot first, then the other already-queued step, then every remaining
page **worst-first by residual literal copy** — the finding's harm scales
with how much English sits on an otherwise-localized page — ties broken
alphabetically. Update this table as each page's step lands (flip Status to
`swept <sha>` and re-count Residual).

| # | Page | Status | Residual literals (proxy) | Queued step |
|---|------|--------|---------------------------|-------------|
| 1 | TranscodingSettingsPage.vue | partial (4 labels adopted) | 6 | S-admin-046 (pilot) |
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
| 22 | LogsPage.vue | none | 10 | — |
| 23 | HubDashboardPage.vue | none | 9 | — |
| 24 | AuditLogsPage.vue | none | 5 | — |
| 25 | HistoryPage.vue | none | 5 | — |

Rows 3–25 have no queue steps yet; the driver mints them from this ledger,
in this order. A page that already has other queued work touching the same
lines (e.g. a copy change) should fold its localization into that step
rather than double-edit.

## Inventory for consumers (as of this commit)

- Catalog: **995 leaves / 44 groups**; the `admin` group carries **15 keys**
  (4 `transcoding.*` labels, 5 settings-reject/forbidden/conflict toasts,
  2 signup-reject strings, 4 `metrics.*` legend names).
- Admin console surface: **25 registered pages** (`src/app/admin.ts`) —
  24 under `src/pages/admin/` plus `src/pages/AuditLogsPage.vue`. **4 of 25
  import `useMessages`** (UsersPage, MetricsPage, SettingsPage,
  TranscodingSettingsPage); the other 21 are zero-catalog.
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
  `README.md` (groups/keys lines). This step adds no keys, so none moved.
- Tripwire: `handCodedRails.test.ts` currently pins member-facing pages
  (SearchPage, McpTokensPage). Each swept admin page may add its name to
  that roster so a regression to inline English reddens the suite; that is
  per-sweep-step work, noted here so it isn't forgotten.

## Drift notes (review-time claims vs. this commit)

- The finding counted 27 admin pages with 2 catalog adopters; on disk today
  it is 25 registered pages with 4 adopters — UsersPage (S-admin-022) and
  MetricsPage (S-admin-040) adopted since the review.
- The seat cites `UsersPage.vue:92-93` for the convention; the docblock
  actually sits at `:96-101`.
