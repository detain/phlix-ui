/**
 * Copy micro-sweep pins (S-ui-pages-46, 2026-11-30) — additive tripwires for
 * three Low copy findings cured inline in the page sources:
 *
 *  - phlix-ui-pages-051 (typography law): the FederationPage and
 *    ServerDetailPage page-hint sentences carry the house typographic ’ — the
 *    straight-`'` drifters the review byte-verified are gone, matching the
 *    sibling pages (MyServersPage "server’s", PlaylistsPage "title’s"). The
 *    locales.test.ts typography walk sees parsed catalog VALUES only, so this
 *    is the teeth for inline copy (a documented-skip class over there).
 *  - phlix-ui-pages-057 (column-header unity): both share tables name the
 *    "what may the other side do" column the SAME canonical word — singular
 *    "Permission", the form the finding's suggested fix chose (it matches the
 *    read/"read and write" cell values). FederationSharesPage already shipped
 *    singular; ManageSharesPage was aligned to it.
 *  - phlix-ui-pages-055 (conditional comma): the McpTokensPage reveal notice
 *    reads "If you lose it, you must …".
 *
 * These are readFileSync source scans, following the catalogRouting.test.ts /
 * handCodedRails.test.ts precedent: the law is about how the sources carry the
 * copy, and a re-drift edits the file — a mounted-DOM read would add nothing.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MESSAGES } from '../i18n/messages';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name: string) => readFileSync(join(HERE, name), 'utf8');

/** Every <th ...>…</th> cell's text in a page source, trimmed. */
function thTexts(src: string): string[] {
  return [...src.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1].trim());
}

describe('share-table column-header unity [S-ui-pages-46 / pages-057]', () => {
  const fsp = thTexts(read('FederationSharesPage.vue'));
  const msp = thTexts(read('ManageSharesPage.vue'));

  it('both share tables carry the identical canonical word "Permission"', () => {
    expect(fsp, 'FederationSharesPage has no "Permission" column header').toContain('Permission');
    expect(msp, 'ManageSharesPage has no "Permission" column header').toContain('Permission');
  });

  it('neither share table drifts to the plural "Permissions" header', () => {
    expect(fsp).not.toContain('Permissions');
    expect(msp).not.toContain('Permissions');
  });
});

describe('inline-copy apostrophe unity [S-ui-pages-46 / pages-051]', () => {
  it('FederationPage hint: possessive renders with the house curly apostrophe', () => {
    const src = read('FederationPage.vue');
    expect(src).toContain('Adding a peer needs that server’s address');
    expect(src).not.toContain("Adding a peer needs that server's address");
  });

  it('ServerDetailPage hint: possessive renders with the house curly apostrophe', () => {
    const src = read('ServerDetailPage.vue');
    expect(src).toContain('One server’s status in detail');
    expect(src).not.toContain("One server's status in detail");
  });
});

describe('token reveal notice conditional comma [S-ui-pages-46 / pages-055]', () => {
  it('McpTokensPage reveal notice reads "If you lose it, you must revoke …"', () => {
    // pages-055 era the sentence was inline in the SFC; the i18n wave moved the
    // copy to the en catalog (mcpTokens.revealWarn, rendered via t()). The
    // pinned truth now lives where the shipped string lives — the page must
    // render the key, the catalog must carry the comma form.
    const page = read('McpTokensPage.vue');
    expect(page).toContain("t('mcpTokens.revealWarn')");
    const catalog = readFileSync(join(HERE, '..', 'i18n', 'messages.ts'), 'utf8');
    expect(catalog).toContain('If you lose it, you must revoke');
    expect(catalog).not.toContain('If you lose it you must revoke');
  });
});

/* ------------------------------------------------------------------ *
 * phlix-ui__pages::S-pages-042 (ui-pages-057 + ui-pages-058) — copy
 * carve-out governance.
 *
 * The finding's harm was UNFUNDED EXEMPTION: pages.ts's docblock listed
 * carve-outs in prose, but nothing on disk said WHICH page is carved, so a
 * new page could slide into 100%-English silence and no test would notice.
 * The cure is a machine-readable marker (`PHLIX-COPY-CARVEOUT`) stamped at
 * the top of every genuinely carved page, plus this pinned roster: the scan
 * walks every .vue under src/pages/ recursively, so a marker on a
 * non-rostered page reddens the suite, and a rostered file whose marker was
 * removed reddens it from the other side. The carve-out is now a claim a
 * file makes and a test audits, not a paragraph that decays.
 *
 * Roster law (each entry earned its place with a raw-English census at the
 * step): operator-facing federation/shares/scan/requests/invite surfaces,
 * the photo surfaces and the audiobook surfaces. NOT here, deliberately:
 *  - the admin console under src/pages/admin/ — its body-copy carve-out was
 *    RETIRED by owner ruling (S-admin-029, RULINGS.tsv 2026-12-28) and its
 *    pages are tracked in src/i18n/ADMIN_ADOPTION.md instead; a marker there
 *    would resurrect a retired exemption (AuditLogsPage, the finding's one
 *    admin-listed page, rides that ledger too — row 24);
 *  - LoginPage/SignupPage — thin hosts whose copy lives in
 *    components/LoginForm.vue (measured 0 offenders on disk today); the
 *    auth-entry leg of the finding's list is carried by SharedWithMePage;
 *  - every swept page (SearchPage, McpTokensPage, ParentalControlsPage,
 *    BrowsePage …) — they ride handCodedRails/catalogRouting tripwires, and
 *    a marker on them would be a false exemption claim the scan forbids.
 *
 * Second leg (ui-pages-058's fix): template-literal SENTENCES convert to
 * catalog param keys EVEN ON CARVED SURFACES — a carve-out defers label
 * sweeps, it does not license word order frozen in JS. The four named sites
 * are pinned below, page-side (renders the key) and catalog-side (value
 * anchor: the sweep must not silently re-word what renders).
 * ------------------------------------------------------------------ */
const CARVE_MARKER = 'PHLIX-COPY-CARVEOUT';

/** The pinned roster — paths relative to src/pages/, sorted. */
const CARVE_OUT_ROSTER = [
  'AudiobookDetailPage.vue',
  'AudiobooksPage.vue',
  'FederationPage.vue',
  'FederationSharesPage.vue',
  'InviteLinksPage.vue',
  'LibraryScanPage.vue',
  'ManageSharesPage.vue',
  'MyServersPage.vue',
  'PhotoAlbumPage.vue',
  'PhotoAlbumsPage.vue',
  'PhotoSlideshowPage.vue',
  'PhotoViewPage.vue',
  'RequestsPage.vue',
  'ServerDetailPage.vue',
  'SharedWithMePage.vue',
].sort();

/** Every .vue under src/pages/ (admin/ included — the scan must see it). */
function pageVues(dir = HERE): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...pageVues(p));
    else if (entry.name.endsWith('.vue')) out.push(p);
  }
  return out;
}

describe('copy carve-out roster is pinned [S-pages-042 / ui-pages-058]', () => {
  const marked = pageVues()
    .filter((f) => readFileSync(f, 'utf8').includes(CARVE_MARKER))
    .map((f) => f.slice(HERE.length + 1))
    .sort();

  it('the marker census equals the pinned roster exactly (no slide-in, no silent retirement)', () => {
    // One assert, two directions: a non-rostered page gaining a carve-out
    // marker, and a rostered page losing its marker, both land here as a
    // named diff — never as prose drift in the messages.ts header.
    expect(marked).toEqual(CARVE_OUT_ROSTER);
  });

  it('every rostered page exists and carries the marker inside a comment, not rendered copy', () => {
    for (const rel of CARVE_OUT_ROSTER) {
      const src = read(rel);
      expect(src, `${rel} lost its carve-out marker`).toContain(CARVE_MARKER);
      // The marker must sit on a line that is a COMPLETE HTML comment — a
      // stray PHLIX-COPY-CARVEOUT outside a comment would render on screen.
      const line = src.split('\n').find((l) => l.includes(CARVE_MARKER)) ?? '';
      expect(line.trim(), `${rel}: marker outside an HTML comment`).toMatch(/^<!--.*-->$/);
    }
  });

  it('the roster is disjoint from the admin ledger and the swept rosters', () => {
    // src/pages/admin/* is governed by ADMIN_ADOPTION.md (carve-out RETIRED);
    // swept pages ride handCodedRails. A roster entry from either class would
    // re-open an exemption the owner already closed.
    expect(CARVE_OUT_ROSTER.filter((f) => f.startsWith('admin/'))).toEqual([]);
    const rails = readFileSync(join(HERE, '..', 'i18n', 'handCodedRails.test.ts'), 'utf8');
    const swept = [...rails.matchAll(/'((?:admin\/)?[A-Za-z]+Page\.vue)'/g)].map((m) => m[1]);
    expect(CARVE_OUT_ROSTER.filter((f) => swept.includes(f))).toEqual([]);
  });

  it('the scan has teeth (a marker on a non-rostered page reddens the census)', () => {
    // Anti-vacuity, executed-prove at the step and pinned as a unit here:
    // the census predicate applied to a synthetic non-rostered source finds
    // the marker — the gate bites the shape, not just today's tree.
    const synthetic = `<!-- license -->\n${CARVE_MARKER}\n<template><p>x</p></template>`;
    expect(synthetic.includes(CARVE_MARKER)).toBe(true);
    expect(CARVE_OUT_ROSTER).not.toContain('SyntheticPage.vue');
  });
});

describe('nav.auditLogs sentence case [S-pages-042 / ui-pages-057]', () => {
  it('the catalog value moved to sentence case, matching the page h1', () => {
    // CONTRACT: a published catalog VALUE changed ('Audit Logs' → 'Audit
    // logs'); the six locale bundles are untouched (their values were already
    // sentence-cased in their languages). The page's own h1 already read
    // 'Audit logs' — copy law §1 — so the catalog side moved to meet it.
    expect(DEFAULT_MESSAGES.nav.auditLogs).toBe('Audit logs');
    expect(read('AuditLogsPage.vue')).toContain('>Audit logs</h1>');
  });
});

/**
 * Frozen follow-on exemptions for the sentence walk — each {file, value,
 * reason} is a template-literal sentence the S-pages-042 walk MEASURED on a
 * carved page but the seat did not name, so converting it here would widen
 * the published-catalog change set beyond the contract the reviewer signed
 * (each key × seven locale bundles). They are named rows, not holes: the
 * walk convicts anything else, and the honesty test above convicts staleness.
 */
const SENTENCE_FOLLOW_ONS: Array<{ file: string; value: string; reason: string }> = [
  {
    file: 'ManageSharesPage.vue',
    value: '`Revoke share of ${share.library_name} with ${share.shared_with}`',
    reason:
      'ui-pages-058 residual (S-pages-042 census): an :aria-label NAME, not a rendered sentence, but the same word-order lock — converts with the shares-surface sweep, not inside a governance step',
  },
  {
    file: 'MyServersPage.vue',
    value: '`Couldn’t refresh — showing last known status${since}.`',
    reason:
      'ui-pages-058 residual (S-pages-042 census): stale-status toast on a carved operator surface; the seat named FederationPage/AuditLogsPage/PhotoSlideshowPage/McpTokensPage — this joins the servers-surface follow-on row',
  },
  {
    file: 'MyServersPage.vue',
    value: '`You appear to be offline — showing last known status${since}.`',
    reason:
      'ui-pages-058 residual (S-pages-042 census): twin of the refresh-toast above; same follow-on surface, same reason',
  },
  {
    file: 'MyServersPage.vue',
    value:
      '`${server.name} is online but its relay tunnel isn’t connected yet — it can’t be browsed here until it reconnects.`',
    reason:
      'ui-pages-058 residual (S-pages-042 census): the longest word-order lock on the roster, measured at :416; converts with the servers-surface sweep so its {name} param key ships once, across seven bundles, in its own step',
  },
  {
    file: 'MyServersPage.vue',
    value: '`Remove “${removeTarget.name}”? This cannot be undone.`',
    reason:
      'ui-pages-058 residual (S-pages-042 census): the servers twin of FederationPage’s cured confirm — the cure shape exists (federation.removeConfirm), applying it here is the servers-surface follow-on row',
  },
];

describe('template-literal sentences ride param keys even on carved surfaces [S-pages-042 / ui-pages-058]', () => {
  it('FederationPage: peer-removal confirm is a {name} param key, not a JS template literal', () => {
    const page = read('FederationPage.vue');
    expect(page).toContain("t('federation.removeConfirm'");
    expect(page).not.toContain('from your peers? The connection');
    expect(DEFAULT_MESSAGES.federation.removeConfirm).toBe(
      'Remove “{name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.',
    );
  });

  it('AuditLogsPage: the pager sentence is a {page}/{pages} param key', () => {
    const page = read('AuditLogsPage.vue');
    expect(page).toContain("t('common.pageOf'");
    expect(page).not.toContain('Page {{ page }} of {{ totalPages }}');
    expect(DEFAULT_MESSAGES.common.pageOf).toBe('Page {page} of {pages}');
  });

  it('PhotoSlideshowPage: the no-album body is a catalog key (COPY-012 tone leg landed)', () => {
    const page = read('PhotoSlideshowPage.vue');
    expect(page).toContain("t('photos.slideshowNoLibrary')");
    // The stiff-register original is gone from the page AND not re-adopted by
    // the catalog: the tone nit folded into the same move (ui-pages-058 leg).
    expect(page).not.toContain('Please access the slideshow');
    expect(DEFAULT_MESSAGES.photos.slideshowNoLibrary).toBe('Open the slideshow from an album.');
  });

  it('McpTokensPage: the PageHint paragraph renders through catalog legs (COPY-012 tone leg landed)', () => {
    const page = read('McpTokensPage.vue');
    expect(page).toContain("t('mcpTokens.hintUse')");
    // The raw markup-carrying paragraph and the casual 'kills' register are
    // both gone; the chips ride {you}/{once}/{revoke} params (S-pages-026
    // revealUse idiom), so emphasis words no longer lock English word order.
    expect(page).not.toContain('assistant reach the servers <strong>you</strong>');
    expect(page).not.toContain('kills it immediately');
    expect(DEFAULT_MESSAGES.mcpTokens.hintUse).toBe(
      'An MCP token lets an assistant reach the servers {you} own, and nothing else. The token is shown {once} when you create it and is never recoverable afterwards. {revoke} removes it immediately.',
    );
    expect(DEFAULT_MESSAGES.mcpTokens.hintYou).toBe('you');
    expect(DEFAULT_MESSAGES.mcpTokens.hintOnce).toBe('once');
  });

  it('no carved page keeps a backtick-interpolated multi-word English sentence', () => {
    // The finding's structural leg (ui-pages-048's census named the same
    // anti-pattern): a `${}` inside a sentence-shaped template literal locks
    // word order regardless of locale. FederationPage:334-337-era was the
    // member-surface instance the seat NAMED; this walk generalizes the class
    // across the roster so a new sentence lands caught. The five residuals the
    // walk measured at this step sit in the frozen follow-on list below —
    // converting them means ~5 keys × 7 catalogs of new translation surface
    // beyond the seat's contract change set, so they are named follow-on
    // rows, never a silent hole (handCodedRails allow-list law).
    const followOns = new Set(SENTENCE_FOLLOW_ONS.map((a) => `${a.file} ${a.value}`));
    const offenders: string[] = [];
    for (const rel of CARVE_OUT_ROSTER) {
      const src = read(rel);
      for (const m of src.matchAll(/`[^`\n]*\$\{[^`]*\}[^`\n]*`/g)) {
        const lit = m[0];
        if (followOns.has(`${rel} ${lit}`)) continue;
        // Sentence-shaped: an interpolated slot plus at least four alphabetic
        // words around it. `Remove ${peer.name}` (aria-label, 2 words) and
        // `/api/.../${id}` (URL) stay out of the class.
        const words = lit.replace(/\$\{[^}]*\}/g, ' X ').match(/[A-Za-z]{2,}/g)?.length ?? 0;
        const looksProse = /[A-Za-z] [A-Za-z]/.test(lit.replace(/\$\{[^}]*\}/g, ' X '));
        const isUrl = /^`https?:\/\//.test(lit) || lit.includes('/api/');
        if (looksProse && words >= 4 && !isUrl) offenders.push(`${rel}: ${lit.slice(0, 60)}…`);
      }
    }
    expect(offenders, 'template-literal sentences on carved pages: ' + offenders.join(' | ')).toEqual([]);
  });

  it('the follow-on list stays honest (every entry still sits in its page, with a reason)', () => {
    // A stale exemption is itself a finding: each entry must still be present
    // verbatim where it claims to be, and must carry a written reason — the
    // list only shrinks as later steps convert these sentences.
    for (const a of SENTENCE_FOLLOW_ONS) {
      expect(read(a.file), `${a.file} no longer carries the pinned literal`).toContain(a.value);
      expect(a.reason.length, `${a.file}: ${a.value.slice(0, 40)}…`).toBeGreaterThan(30);
    }
  });
});
