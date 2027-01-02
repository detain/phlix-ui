/**
 * copywriter m6 tripwire: the catalog's own sentence-case law (messages.ts header:
 * "Titles and headings are not exempt") was unenforced across surfaces — ten page
 * h1s and two catalog titles shipped Title Case ('Manage Shares', 'Music Library').
 * This scans every static page h1 plus the cited catalog pair, so a future
 * 'Settings Page' heading reddens CI instead of drifting the nav typography again.
 *
 * S-ui-pages-43 (pages-027): the gate is widened from bare h1s to a structural
 * sweep of every non-dynamic string in h1/h2/h3/label/button/Button/option text
 * across the top-level pages. The old regex (<h1[^>]*>([^<>{}]+)</h1>) was blind
 * to exactly the surfaces the finding lists: an h1 whose text follows a child
 * <Icon> ('Photo Albums'), <Button> components with attribute values that contain
 * '>', and heading pairs ('File Info'). The scanner below strips markup to child
 * boundaries, honors SFC template scope, splits v-if/v-else branches so each
 * alternative is judged on its own, and neutralises the word riding directly
 * after a {{ … }} slot (its visible case follows the data — 'Updated {{date}}').
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MESSAGES } from '../i18n/messages';

const PAGES = dirname(fileURLToPath(import.meta.url));

/** Sentence case: across the title, capitals are allowed only at position 0
 *  (leading word) or inside an all-uppercase short token (initialism: MCP, URL).
 *  A mid-title capital letter — 'Manage Shares' — is a violation. The check is
 *  per title, not per token, so a second capitalized word cannot slip through. */
function isSentenceCase(text: string): boolean {
  const tokens = text.split(/\s+/);
  for (let i = 0; i < tokens.length; i++) {
    const letters = tokens[i].replace(/[^\p{L}]/gu, '');
    if (!letters) continue;
    if (/^\p{Lu}{1,4}$/u.test(letters)) continue; // initialism (also the lone-word title 'MCP')
    if (i === 0) {
      if (/^\p{Lu}\p{Ll}*$/u.test(letters)) continue; // 'Watch' — leading capital, rest lowercase
      return false; // 'WATCH' beyond 4 caps, 'iPhone', etc.
    }
    if (/^\p{Ll}+$/u.test(letters)) continue; // non-leading token fully lowercase
    return false; // 'Shares', 'With', 'You' mid-title
  }
  return true;
}

// 'For You' previously rode here as a sanctioned rail brand name (copywriter
// m9). Review 2026-11-04 FINDINGS F4 retired the exception: the value is
// sentence-cased across nav/router-meta/h1 like every other surface, so the
// law now has an empty allow-list — the mechanism stays for a future honest
// exception, but there is none today.
const SENTENCE_CASE_EXCEPTIONS = new Set<string>([]);

// UI-S23 (admin-025): the admin/ subtree was invisible to this gate — it
// scanned only top-level readdirSync *Page.vue. Its headings now ride the
// same predicate, with the two brand spellings the sweep could not sentence-
// case: 'SyncPlay' is named in the messages.ts law itself ("except
// initialisms (MCP, HLS, DLNA, SyncPlay)"), and 'TRaSH-Guides' is the
// third-party project's own name inside 'Arr sync (TRaSH-Guides)'.
const ADMIN_SENTENCE_CASE_EXCEPTIONS = new Set<string>([
  'SyncPlay', // law-listed brand (messages.ts header)
  'Arr sync (TRaSH-Guides)', // upstream project name, IntegrationsPage h2
]);

/** Recursively collect .vue files under dir (admin subtree is one level deep
 *  today; the walk keeps nested future pages visible). */
function vueFilesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...vueFilesUnder(p));
    else if (entry.name.endsWith('.vue')) out.push(p);
  }
  return out;
}

/* ------------------------------------------------------------------ *
 * S-ui-pages-43: the widened page-surface scanner.                   *
 * ------------------------------------------------------------------ */

// Brands the predicate cannot sentence-case, carried into the page sweep from
// the admin list ('SyncPlay' is law-named in messages.ts; the h1 rides it
// through t('syncplay.syncPlay') today, so this is a literal-text backstop).
const PAGE_SCAN_EXCEPTIONS = new Set<string>([
  ...SENTENCE_CASE_EXCEPTIONS,
  'SyncPlay',
  'Arr sync (TRaSH-Guides)',
]);

// The finding's surfaces: headings down to h3, form labels, native buttons,
// the design-system <Button> component, and select <option>s.
const SCAN_TAGS = new Set(['h1', 'h2', 'h3', 'label', 'button', 'Button', 'option']);
const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr',
]);
// Attributes are consumed quote-aware, so :disabled="a > b" cannot swallow
// the tag boundary the way a naive [^>]* regex does.
const TAG_RE = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?)>/g;
// Only conditionals fragment text: v-if/v-else branches are never visible
// together, so each alternative is judged on its own. v-for and named slots
// render their children inline and must NOT split ('Total <slot/> items').
const COND_RE = /(?:^|\s)v-(?:if|else(?:-if)?)(?:=|[\s/]|$)/;
const BRANCH_BOUNDARY = '';

/** Judge one static fragment of a scanned surface. The word immediately
 *  after a {{ … }} slot is case-neutral (it inherits the data's shape:
 *  'Narrated by {{ narrator }}' stays green whichever way the name is
 *  cased); later words are still judged. */
function evalPiece(piece: string): boolean {
  const parts = piece.split(/\{\{[\s\S]*?\}\}/);
  let judgedAny = false;
  for (let k = 0; k < parts.length; k++) {
    const cleaned = parts[k].replace(/&(?:[a-zA-Z][\w]*|#\d+);/g, ' ');
    let judgedInPart = 0;
    for (const token of cleaned.split(/\s+/)) {
      const letters = token.replace(/[^\p{L}]/gu, '');
      if (!letters) continue;
      judgedInPart += 1;
      const wasFirstEver = !judgedAny;
      judgedAny = true;
      if (/^\p{Lu}{1,4}$/u.test(letters)) continue; // initialism
      if (k > 0 && judgedInPart === 1) continue; // slot-neutral lead word
      if (wasFirstEver) {
        if (/^\p{Lu}\p{Ll}*$/u.test(letters)) continue;
        return false;
      }
      if (/^\p{Ll}+$/u.test(letters)) continue;
      return false;
    }
  }
  return true;
}

/** Collect offenders (tag + static text) from one SFC: template-only, child
 *  markup stripped, conditional branches split, HTML comments invisible. */
function scanPageTemplate(src: string): Array<{ tag: string; text: string }> {
  const stripped = src.replace(/<!--[\s\S]*?-->/g, ' ');
  const out: Array<{ tag: string; text: string }> = [];
  let inTemplate = false;
  const stack: Array<{ tag: string; cond: boolean }> = [];
  const segs: string[] = [];
  const frames: Array<{ tag: string; start: number }> = [];
  let last = 0;
  for (const m of stripped.matchAll(TAG_RE)) {
    const at = m.index;
    if (inTemplate) {
      const text = stripped.slice(last, at);
      if (text) segs.push(text);
    }
    last = at + m[0].length;
    const closing = m[1] === '/';
    const tag = m[2];
    const attrs = m[3];
    const selfClose = m[4] === '/';
    if (!inTemplate) {
      // Enter the SFC root template only on a bare <template> — script-side
      // helpers that build HTML strings never masquerade as the render tree.
      if (tag === 'template' && !closing && !selfClose && attrs.trim() === '') {
        inTemplate = true;
      }
      continue;
    }
    if (!closing) {
      if (tag === 'template') {
        const cond = COND_RE.test(attrs);
        stack.push({ tag, cond });
        if (cond) segs.push(BRANCH_BOUNDARY);
        continue;
      }
      if (SCAN_TAGS.has(tag) && !selfClose && !VOID_TAGS.has(tag.toLowerCase())) {
        stack.push({ tag, cond: false });
        frames.push({ tag, start: segs.length });
        continue;
      }
      if (!selfClose && !VOID_TAGS.has(tag.toLowerCase())) stack.push({ tag, cond: false });
      continue;
    }
    let idx = -1;
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { idx = i; break; }
    if (idx === -1) continue;
    const popped = stack.splice(idx);
    if (tag === 'template') {
      if (stack.length === 0) { inTemplate = false; continue; }
      if (popped[0].cond) segs.push(BRANCH_BOUNDARY);
      continue;
    }
    if (SCAN_TAGS.has(tag)) {
      const f = frames[frames.length - 1];
      if (f && f.tag === tag) {
        frames.pop();
        const raw = segs.slice(f.start).join('');
        for (const part of raw.split(BRANCH_BOUNDARY)) {
          const t = part.replace(/\s+/g, ' ').trim();
          if (t && /[\p{L}]/u.test(t) && !evalPiece(t) && !PAGE_SCAN_EXCEPTIONS.has(t)) {
            out.push({ tag, text: t });
          }
        }
      }
    }
  }
  return out;
}

/** Scan every top-level page component (admin/ keeps its own h1-h4 gate
 *  above; the split mirrors the pre-sweep layout and stays recursive-safe). */
function scanTopLevelPages(): Array<{ file: string; tag: string; text: string }> {
  const found: Array<{ file: string; tag: string; text: string }> = [];
  for (const f of readdirSync(PAGES).filter((n) => n.endsWith('Page.vue')).sort()) {
    for (const c of scanPageTemplate(readFileSync(join(PAGES, f), 'utf8'))) {
      found.push({ file: f, ...c });
    }
  }
  return found;
}

describe('page titles (copywriter m6 — sentence-case law, enforced)', () => {
  it('every static page h1 is sentence case (child markup stripped)', () => {
    // The S-ui-pages-43 case: 'Photo Albums' hid behind an <Icon> child the
    // old [^<>{}] regex could not cross. The scanner reads the text anyway.
    const offenders = scanTopLevelPages().filter((c) => c.tag === 'h1');
    expect(offenders, 'Title-Case h1s: ' + offenders.map((o) => `${o.file}: '${o.text}'`).join(', ')).toEqual([]);
  });

  it('every static page h2/h3/label/button/option text is sentence case (S-ui-pages-43 / pages-027)', () => {
    // The finding's cohort: 'File Info', 'Max Uses', 'Back to Library',
    // 'Add Passkey', 'TV Series' … the surfaces the h1-only gate never saw.
    const offenders = scanTopLevelPages().filter((c) => c.tag !== 'h1');
    expect(
      offenders,
      'Title-Case surfaces: ' + offenders.map((o) => `${o.file} <${o.tag}> '${o.text}'`).join(', '),
    ).toEqual([]);
  });

  it('every static admin heading (h1-h4) is sentence case (UI-S23 / admin-025)', () => {
    // The sweep (admin-007) sentence-cased the admin subtree's headings — card
    // titles, section titles and h3 health cards included, not just h1s, since
    // admin pages build their typography from h2/h3. Dynamic headings
    // ({{ … }}) stay out of the static scan like the top-level test.
    const offenders: string[] = [];
    for (const f of vueFilesUnder(join(PAGES, 'admin'))) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/<h[1-4][^>]*>([^<>{}]+)<\/h[1-4]>/g)) {
        const t = m[1].trim();
        if (!isSentenceCase(t) && !ADMIN_SENTENCE_CASE_EXCEPTIONS.has(t))
          offenders.push(`${basename(f)}: '${t}'`);
      }
    }
    expect(offenders, 'Title-Case admin headings: ' + offenders.join(', ')).toEqual([]);
  });

  it('the predicate itself has teeth (mid-title capitals fail; initialisms pass)', () => {
    expect(isSentenceCase('Manage Shares')).toBe(false);
    expect(isSentenceCase('MCP Tokens')).toBe(false);
    expect(isSentenceCase('Shared With Me')).toBe(false);
    expect(isSentenceCase('Music Library')).toBe(false);
    expect(isSentenceCase('Manage shares')).toBe(true);
    expect(isSentenceCase('MCP tokens')).toBe(true);
    expect(isSentenceCase('Shared with me')).toBe(true);
    expect(isSentenceCase('Federation')).toBe(true);
    expect(isSentenceCase('Watch history')).toBe(true);
  });

  it('the scanner has teeth (the markup shapes the regex gate missed)', () => {
    // 1. Child markup stripped: the icon-child h1 convict that hid from
    //    [^<>{}] — and the same heading clean passes.
    expect(scanPageTemplate('<template><h1><Icon name="photo" /> Photo Albums</h1></template>'))
      .toEqual([{ tag: 'h1', text: 'Photo Albums' }]);
    expect(scanPageTemplate('<template><h1><Icon name="photo" /> Photo albums</h1></template>'))
      .toEqual([]);
    // 2. Quote-aware attributes: a '>' inside :disabled no longer swallows
    //    the button's real text into an attribute.
    expect(scanPageTemplate('<template><button :disabled="a > b">Manage Shares</button></template>'))
      .toEqual([{ tag: 'button', text: 'Manage Shares' }]);
    // 3. v-if/v-else branches split: each alternative judged alone, so the
    //    offender is named exactly, not fused with its sibling.
    expect(scanPageTemplate(
      '<template><Button><template v-if="saving">Starting…</template>' +
      '<template v-else>Add Passkey</template></Button></template>'))
      .toEqual([{ tag: 'Button', text: 'Add Passkey' }]);
    // 4. Interpolation slots: the lead word after a slot follows the data;
    //    trailing static words are still judged.
    expect(scanPageTemplate('<template><h3>Narrated by {{ narrator }}</h3></template>')).toEqual([]);
    expect(scanPageTemplate('<template><h3>{{ count }} pages</h3></template>')).toEqual([]);
    expect(scanPageTemplate('<template><h2>Updated {{ timestamp }}</h2></template>')).toEqual([]);
    expect(scanPageTemplate('<template><h3>{{ count }} Shared items</h3></template>')).toEqual([]); // 'items' trailing-lowercase: green either way
    expect(scanPageTemplate('<template><h3>{{ count }} Shared Items</h3></template>'))
      .toEqual([{ tag: 'h3', text: '{{ count }} Shared Items' }]); // mid-phrase cap still convicted
    // 5. SFC scope + comments: script/docblock text is render-invisible, and
    //    an HTML-commented heading is a copy note, not a surface.
    expect(scanPageTemplate('<template><h2>Media requests</h2></template>\n<script setup lang="ts">\n// Manage Shares\n</script>'))
      .toEqual([]);
    expect(scanPageTemplate('<template><!-- <h2>Book Information</h2> --><h2>About this book</h2></template>'))
      .toEqual([]);
    // 6. The <Button> component is swept alongside native <button>.
    expect(scanPageTemplate('<template><Button variant="primary">Open Server</Button></template>'))
      .toEqual([{ tag: 'Button', text: 'Open Server' }]);
  });

  it('the formerly-Title-Case page surfaces landed sentence-cased', () => {
    // Verbatim pins: these exact strings must still render (only case moved).
    const cases: Array<[string, string]> = [
      ['ManageSharesPage.vue', 'Manage shares'],
      ['FederationSharesPage.vue', 'Federation library shares'],
      ['InviteLinksPage.vue', 'Invite links'],
      ['RequestsPage.vue', 'Media requests'],
      ['SharedWithMePage.vue', 'Shared with me'],
      ['MyServersPage.vue', 'My servers'],
      ['LibraryScanPage.vue', 'Library scanner'],
      ['AuditLogsPage.vue', 'Audit logs'],
      // ParentalControlsPage.vue dropped from this static list: its h1 now
      // renders t('parental.title') (M13 option A), so the file no longer
      // contains the literal. The law is still enforced twice over: the
      // catalog value is pinned sentence-case below, and the suite mounts
      // the page and asserts the rendered h1.
      // McpTokensPage.vue dropped for the same reason at S-pages-026: its h1
      // renders t('mcpTokens.title') (the key the route meta/nav rail already
      // fed on), and McpTokensPage.test.ts asserts the mounted heading.
    ];
    for (const [f, want] of cases) {
      expect(readFileSync(join(PAGES, f), 'utf8'), f).toContain(`>${want}</h1>`);
    }
    // UI-S9: the embedded Settings-tab panels demote their titles to h2.
    // SecuritySettingsPage.vue dropped from this static pin at S-pages-010
    // (ui-pages-011): its h2 now renders t('security.title'), so the file no
    // longer contains the literal. The law rides on twice over — the catalog
    // value is pinned sentence-cased below, and the page's own mount suite
    // asserts the rendered heading.
    expect(DEFAULT_MESSAGES.security.title).toBe('Passkey settings');
  });

  it('the pages-027 sweep landed sentence-cased (scanner-view pins)', () => {
    // Each pair: file, exact static string the fixed surface now renders.
    // A regression back to Title Case fails BOTH this pin (literal gone) and
    // the sweep tests above (scanner re-convicts the old casing).
    const landed: Array<[string, string]> = [
      ['PhotoAlbumsPage.vue', 'Photo albums'], // h1 after a child <Icon>
      ['ServerDetailPage.vue', 'Relay session'],
      ['ServerDetailPage.vue', 'TLS status'], // 'TLS' rides on as initialism
      ['ServerDetailPage.vue', 'Heartbeat history'],
      ['ServerDetailPage.vue', 'Back to my servers'],
      ['SharedWithMePage.vue', 'Open server'],
      // The three SecuritySettingsPage.vue pairs dropped from this static
      // list at S-pages-010 (ui-pages-011): the headings and the button now
      // render t('security.cardTitle'/'security.notesTitle'/'security.add'),
      // so the literals live in the catalog. The law is enforced there below
      // (same drop pattern as ParentalControlsPage's and McpTokensPage's h1s).
      ['BookReaderPage.vue', 'About this book'],
      ['BookReaderPage.vue', 'Book information'],
      ['PhotoViewPage.vue', 'File info'],
      ['RequestsPage.vue', 'TV series'], // option text, 'TV' initialism
      ['AudiobookDetailPage.vue', 'Back to library'],
      ['InviteLinksPage.vue', 'Max uses'],
    ];
    for (const [f, want] of landed) {
      const raw = readFileSync(join(PAGES, f), 'utf8');
      expect(raw, `${f} literal`).toContain(want);
      // Passes by the law itself (initialisms like 'TLS'/'TV' ride on as
      // tokens), never by an exception-list dodge.
      expect(evalPiece(want), `${f} '${want}'`).toBe(true);
    }
    // The catalog value McpTokensPage's button renders moved with the sweep.
    expect(DEFAULT_MESSAGES.mcpTokens.newToken).toBe('New token');
  });

  it('the recommendations h1 matches the nav rail name (copywriter m9: one surface, one name)', () => {
    expect(readFileSync(join(PAGES, 'RecommendationsPage.vue'), 'utf8')).toContain('>For you</h1>');
  });

  it('the cited catalog titles are sentence case', () => {
    expect(DEFAULT_MESSAGES.music.title).toBe('Music library');
    expect(DEFAULT_MESSAGES.parental.title).toBe('Parental controls');
    // S-pages-010 (ui-pages-011): the three SecuritySettingsPage literals that
    // left the page source ride the law through their catalog values.
    expect(DEFAULT_MESSAGES.security.cardTitle).toBe('Registered passkeys');
    expect(DEFAULT_MESSAGES.security.add).toBe('Add passkey');
    expect(DEFAULT_MESSAGES.security.notesTitle).toBe('Security notes');
  });
});
