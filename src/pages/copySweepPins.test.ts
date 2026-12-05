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
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
