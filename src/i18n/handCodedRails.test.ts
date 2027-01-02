/**
 * CU-093 (review ui__enduser #3): app chrome that shipped as hand-coded
 * English on a seven-locale product. These source pins keep the cured
 * surfaces catalog-bound — a re-literalised rail is invisible to the default
 * locale and therefore invisible to casual eyeballs; only the source gate
 * catches it.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MESSAGES } from './messages';

const here = dirname(fileURLToPath(import.meta.url));
const gridSrc = readFileSync(join(here, '../components/MediaGrid.vue'), 'utf8');
const browseSrc = readFileSync(join(here, '../pages/BrowsePage.vue'), 'utf8');

describe('CU-093 — rails and grid empty state ride the catalog', () => {
  it('MediaGrid renders its empty state from catalog keys', () => {
    expect(gridSrc).toContain("t('library.noMediaTitle')");
    expect(gridSrc).toContain("t('library.noMediaHint')");
    expect(gridSrc).not.toContain('>No media found<');
    expect(gridSrc).not.toContain('>Try adjusting your filters.<');
  });

  it('BrowsePage rails and its first-run empty state come from the browse group', () => {
    for (const key of ['continueWatching', 'nextUp', 'recommended', 'mostWatched']) {
      expect(browseSrc, `rail title ${key}`).toContain(`t('browse.${key}')`);
    }
    expect(browseSrc).toContain("t('browse.noLibrariesTitle')");
    expect(browseSrc).toContain("t('browse.noLibrariesDescription')");
    for (const literal of ['title="Continue watching"', 'title="Next up"', 'title="Recommended"', 'title="Most watched"', 'title="No libraries yet"']) {
      expect(browseSrc, `re-literalised: ${literal}`).not.toContain(literal);
    }
  });

  it('the catalog copy equals the strings the surfaces used to hardcode', () => {
    // Translation anchors: the cure must not silently RE-word the rails.
    const b = DEFAULT_MESSAGES.browse;
    const en = {
      continueWatching: 'Continue watching',
      nextUp: 'Next up',
      recommended: 'Recommended',
      mostWatched: 'Most watched',
      noLibrariesTitle: 'No libraries yet',
      noLibrariesDescription: 'Once a library is added it shows up here as its own section.',
    } as const;
    expect(b).toMatchObject(en);
    expect(DEFAULT_MESSAGES.library.noMediaTitle).toBe('No media found');
    expect(DEFAULT_MESSAGES.library.noMediaHint).toBe('Try adjusting your filters.');
    expect(DEFAULT_MESSAGES.auth.passwordRecoveryHint).toBe(
      'Locked out? Ask your server admin to reset your password.',
    );
  });
});

/**
 * phlix-ui-pages-021 (S-ui-pages-39): the named-pages raw-string tripwire.
 *
 * catalogRouting.test.ts only bites when an inline literal EXACTLY equals a
 * multi-word catalog value, and its SCOPED_FILES list never covered the search
 * or MCP-token surfaces — so those pages drifted into hand-coded English while
 * everything around them was swept. From this step both named pages are
 * catalog-bound, and this gate keeps them that way: any quoted multi-word
 * English literal (or static <h1> text) in a named page must either already
 * render through t() or sit in the frozen allow-list below with a written
 * reason. New inline copy fails the suite — the exception is a line here,
 * never a silent hole.
 *
 * Deliberate scope honesty (mirrors the catalogRouting header): single-word
 * literals are excluded (route names, tones, CSS and prop tokens — same noise
 * class the F3 gate skips); bare-template markup slots (the PageHint slot on
 * McpTokensPage) carry HTML inside the sentence and are NOT caught by this
 * quoted-literal class — they are named follow-on rows in the plan ledger, not
 * accidents. The reveal-dialog <code> paragraph WAS the second such slot until
 * S-pages-026 folded it into one catalog key whose chips ride as
 * {header}/{endpoint}/{prefix} params, so the sentence is now copy the catalog
 * owns; only the untranslated protocol constants sit in the page source.
 */
const NAMED_PAGES = ['SearchPage.vue', 'McpTokensPage.vue', 'ParentalControlsPage.vue'];
// S-pages-010 (ui-pages-011): SecuritySettingsPage joins the roster — the
// sweep landed the full `security.*` group, so any new inline English on the
// passkey surface fails here.
NAMED_PAGES.push('SecuritySettingsPage.vue');

/**
 * S-admin-046 (the ADMIN_ADOPTION.md pilot sweep): swept admin pages join the
 * same tripwire. The adoption contract says each page's step may add its name
 * to a roster so a regression to inline English reddens the suite — this is
 * that roster; the 23 worst-first follow-ups append their page here as they
 * land. Paths are relative to `src/pages/` like NAMED_PAGES above.
 */
const ADMIN_SWEPT_PAGES = ['admin/TranscodingSettingsPage.vue'];

/** {file, value, reason} exceptions — each must earn its place. */
const PAGES_ALLOW_LIST: Array<{ file: string; value: string; reason: string }> = [
  {
    file: 'McpTokensPage.vue',
    value: 'Authorization: Bearer',
    reason:
      'not copy but a PROTOCOL CONSTANT: the exact HTTP header name+scheme the hub parses on POST /mcp, interpolated into mcpTokens.revealUse as the {header} chip. Translating it would break the client, not the label — same class as the MCP_TOKEN_PREFIX and the POST /mcp endpoint string (the latter slips past this heuristic on its own, by carrying a /)',
  },
  // S-pages-025: ParentalControlsPage joins the roster. Its three entries are
  // each one artefact of the quoted-literal SCAN, not one piece of un-swept
  // copy: the scan pairs a closing quote with the next opening quote, so any
  // two adjacent string literals yield a phantom "literal" holding the source
  // BETWEEN them. Each is pinned POSITIVELY below (the structural pin), so an
  // entry here can never quietly accrete real prose.
  {
    file: 'ParentalControlsPage.vue',
    value: ', tagType: ',
    reason:
      'scan artefact, not a string that exists: the object literal `{ tag: \'\', tagType: \'blocked\' }` has an EMPTY literal followed by a real one, and the regex pairs the closing quote of the first with the opening quote of the second — what it "captured" is the property-name gap between them. Nothing renders it',
  },
  {
    file: 'ParentalControlsPage.vue',
    value: ' as ',
    reason:
      'scan artefact, not a string that exists: the TypeScript type assertion `\'blocked\' as \'blocked\' | \'allowed\'` puts the keyword between two literals and the same quote-pairing captures it. Compile-time syntax with no runtime value, let alone no copy',
  },
  {
    file: 'ParentalControlsPage.vue',
    value: 'parental-page__profile-badge parental-page__profile-badge--unknown',
    reason:
      'a static class ATTRIBUTE carrying two BEM tokens (block + the unknown-profile modifier), not a sentence. It survives the CODEISH filter only because class lists have no code punctuation; the sibling `:class="{…}"` bindings are stripped as expressions, and this one is static. Translating it would break the stylesheet, not the label',
  },
  // S-pages-010 (ui-pages-011): SecuritySettingsPage joins the roster and
  // brings one earned exception — the WebAuthn identity-handle fallback.
  {
    file: 'SecuritySettingsPage.vue',
    value: 'phlix user',
    reason:
      'not copy but an identity HANDLE: the last-resort user.name baked INTO the credential at registration (options.user.name ?? username ?? email ?? this). The platform authenticator persists it and replays it in every future sign-in prompt, so localizing it would rewrite identity data per browser locale, not translate a label. The sibling rp name “PHLIX” is the same class (a credential field) and slips past the heuristic on its own, single-word',
  },
];

/** Strip comments (HTML + JS block + whole-line //) so prose ABOUT a sentence
 *  never trips the gate that forbids COPYING one. */
function stripPageComments(src: string): string {
  return src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

/** Quoted string literals (single/double/backtick-without-interpolation) —
 *  the same capture classes as catalogRouting.test.ts (F3). */
function pageStringLiterals(src: string): string[] {
  const found: string[] = [];
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)+)'|"((?:[^"\\\n]|\\.)+)"|`([^`$\n]+)`/g)) {
    const lit = m[1] ?? m[2] ?? m[3];
    if (lit && !lit.includes('${')) found.push(lit);
  }
  return found;
}

/** Static <h1> heading text (the same capture class as pageTitles.test.ts). */
function pageH1Texts(src: string): string[] {
  return [...src.matchAll(/<h1[^>]*>([^<>{}]+)<\/h1>/g)].map((m) => m[1].trim());
}

describe('phlix-ui-pages-021 — named pages ride the catalog (growth tripwire)', () => {
  for (const file of [...NAMED_PAGES, ...ADMIN_SWEPT_PAGES]) {
    it(`${file} keeps inline English to the frozen allow-list`, () => {
      let src = stripPageComments(readFileSync(join(here, '../pages', file), 'utf8'));
      // Directive-bound attributes (v-*, @…, :…) are expressions, not copy:
      // v-for='token in tokens' is structure, and prose INSIDE a binding
      // (`:title="error?.title ?? '…'"`) still has to render through t() —
      // which the positive call-site pins below enforce key-by-key. STATIC
      // title="…"/placeholder="…" prose stays in scope (desired catch).
      src = src.replace(/(?:v-[\w.-]+|@[\w.-]+|:[\w.-]+)="[^"]*"/g, '');
      const allowed = new Set(PAGES_ALLOW_LIST.filter((a) => a.file === file).map((a) => a.value));
      // English-prose heuristic: a candidate is a quoted multi-word string
      // WITHOUT code punctuation — quoted attribute EXPRESSIONS
      // (`:disabled="tokens.length === 0"`) and CSS values ('(pointer: fine)')
      // are structural, not copy. Punctuation still allowed inside prose
      // (., ’ — ?); ? is kept on purpose so 'Revoke this token?'-class titles
      // are caught. The filter is a heuristic, like the F3 gate it mirrors.
      const CODEISH = /[=!<>|;(){}[\]/\\]/;
      const offenders = [...pageStringLiterals(src), ...pageH1Texts(src)].filter(
        (lit) => /\s/.test(lit) && /[A-Za-z]{2}/.test(lit) && !CODEISH.test(lit) && !allowed.has(lit),
      );
      expect([...new Set(offenders)], `${file}: inline English (route it through t() or allow-list it with a reason): ${JSON.stringify([...new Set(offenders)], null, 1)}`).toEqual([]);
    });
  }

  it('the cured call-sites are still there (re-literalising reddens the count)', () => {
    const search = readFileSync(join(here, '../pages/SearchPage.vue'), 'utf8');
    for (const key of [
      'search.title', 'search.inputPlaceholder', 'search.submit', 'search.searching',
      'search.failedTitle', 'search.emptyTitle', 'search.emptyDescription',
      'search.noResultsTitle', 'search.noResultsDescription', 'browse.removeConfirm',
      'library.markedWatched', 'library.markedUnwatched', 'library.metadataUpdated',
      'library.posterUpdated', 'library.itemRemoved', 'library.itemRemoveFailed',
      'common.retry', 'itemActions.remove',
    ]) {
      expect(search, `SearchPage lost t('${key}')`).toContain(`t('${key}'`);
    }
    const mcp = readFileSync(join(here, '../pages/McpTokensPage.vue'), 'utf8');
    for (const key of [
      'mcpTokens.newToken', 'mcpTokens.neverUsed', 'sessions.lastUsed',
      'mcpTokens.statusRevoked', 'mcpTokens.statusExpired', 'mcpTokens.statusActive',
      'mcpTokens.unnamed', 'mcpTokens.loadErrorTitle', 'mcpTokens.emptyTitle',
      'mcpTokens.created', 'mcpTokens.expires', 'mcpTokens.scopesOf',
      'mcpTokens.revokeConfirmBody', 'confirm.cancel',
      // S-pages-026: the <h1> left the allow-list for the catalog, and the
      // reveal paragraph became one key whose chips are params.
      'mcpTokens.title', 'mcpTokens.revealUse',
    ]) {
      expect(mcp, `McpTokensPage lost t('${key}')`).toContain(`t('${key}'`);
    }
    expect(mcp.split("t('confirm.cancel')").length - 1).toBeGreaterThanOrEqual(2);
    // S-admin-046: the ADMIN_ADOPTION.md pilot sweep — every string on the
    // TranscodingSettingsPage screen resolves through the catalog.
    const transcoding = readFileSync(join(here, '../pages/admin/TranscodingSettingsPage.vue'), 'utf8');
    for (const key of [
      'admin.transcoding.title', 'admin.transcoding.preferredAccelerator',
      'admin.transcoding.hdrOutput', 'admin.transcoding.toneMapMode',
      'admin.transcoding.help', 'admin.transcoding.accelHelp',
      'admin.transcoding.readonlyHelp', 'admin.transcoding.hdrHelp',
      'admin.transcoding.noAccelerators', 'admin.transcoding.software',
      'admin.transcoding.hardware', 'admin.transcoding.ffmpegVersion',
      'admin.transcoding.unknownVersion', 'admin.transcoding.toneNone',
      'admin.transcoding.toneZscale', 'admin.transcoding.toneLibplacebo',
      'admin.transcoding.saveButton', 'admin.transcoding.saved',
      'admin.transcoding.saveError', 'admin.transcoding.loadErrorTitle',
      'common.retry',
    ]) {
      expect(transcoding, `TranscodingSettingsPage lost t('${key}')`).toContain(`t('${key}'`);
    }
    // S-pages-025 (ui-pages-032/041): the parental copy sweep. The keys below
    // are the sites that shipped as raw English and are now catalog-bound; a
    // re-inline drops the call-site and reddens this pin.
    const parental = readFileSync(join(here, '../pages/ParentalControlsPage.vue'), 'utf8');
    for (const key of [
      'parental.eyebrow', 'parental.unidentifiedProfile', 'parental.sectionsAriaLabel',
      'parental.deleteSchedule', 'parental.removeTag', 'parental.updateStreamLimits',
      'parental.nameRequired', 'parental.nameTooLong', 'parental.startTimeInvalid',
      'parental.endTimeInvalid', 'parental.daysRequired', 'parental.tagNameRequired',
      'parental.tagTooLong', 'parental.maxStreamsMin', 'parental.tagBlocked',
      'parental.tagAllowed',
      'common.edit', 'common.delete', 'common.remove', 'common.cancel', 'common.create',
      'common.update', 'common.notSet', 'common.notFound',
    ]) {
      expect(parental, `ParentalControlsPage lost t('${key}')`).toContain(`t('${key}'`);
    }
    // ui-pages-041's defect itself: the toolbars advertised c/E/x/r/u shortcuts
    // the page never handled. Re-adding the fictional keymap — or the CSS that
    // styled it — reddens here rather than shipping another promise no handler
    // keeps.
    expect(parental, 'ParentalControlsPage re-added a fictional kbd hint').not.toMatch(/<kbd>/);
    expect(parental, 'ParentalControlsPage re-added the orphaned hint CSS').not.toContain(
      'parental-section__hint',
    );
    // ui-pages-041's second half: the day names must stay locale-derived. The
    // English map this page hardcoded is the exact regression to forbid.
    expect(parental, 'ParentalControlsPage re-inlined the English day map').not.toMatch(
      /mon:\s*'Mon'/,
    );
    // The badge used to print the RAW WIRE ENUM (ui-pages-032); a revert puts
    // untranslated `tag.tag_type` back on screen behind a localized row.
    expect(parental, 'ParentalControlsPage re-rendered the raw tag_type').not.toMatch(
      />\s*\{\{\s*tag\.tag_type\s*\}\}/,
    );
    expect(parental.split("t('common.cancel')").length - 1).toBe(5);
    // S-pages-010 (ui-pages-011): the passkey sweep. Every string on the
    // SecuritySettingsPage screen resolves through the security.* group (the
    // attachment segment labels ride as MessageKey values in the page's
    // attachmentOptions array and render through t(opt.label), so they are
    // pinned by their key form, not a t('…') call site).
    const security = readFileSync(join(here, '../pages/SecuritySettingsPage.vue'), 'utf8');
    for (const key of [
      'security.eyebrow', 'security.title', 'security.desc', 'security.cardTitle',
      'security.loading', 'security.loadErrorTitle', 'security.loadFailed',
      'security.emptyTitle', 'security.emptyDescription',
      'security.kindPlatform', 'security.kindSecurityKey', 'security.kindPasskey',
      'security.registered', 'security.nickname', 'security.nicknameExample',
      'security.authenticatorType', 'security.add', 'security.starting',
      'security.deleteSuccess', 'security.deleteError',
      'security.registerSuccess', 'security.registerError', 'security.registerCancelled',
      'security.deleteConfirm', 'security.deleteConfirmButton',
      'security.whatTitle', 'security.whatBody',
      'security.notesTitle', 'security.noteDevice', 'security.noteBackup',
      'security.notePermanent', 'security.notePlatform',
      'common.retry',
    ]) {
      expect(security, `SecuritySettingsPage lost t('${key}')`).toContain(`t('${key}'`);
    }
    for (const key of ['security.attachAuto', 'security.attachPlatform']) {
      expect(security, `SecuritySettingsPage lost the ${key} segment option`).toContain(
        `label: '${key}'`,
      );
    }
    // The third segment reuses the row kind label (one key, two surfaces).
    expect(security).toContain("label: 'security.kindSecurityKey'");
    expect(security).toContain('t(opt.label)');
    // Acceptance leg: the ConfirmDialog message is ONE key, not a JS template.
    expect(security.split("t('security.deleteConfirm')").length - 1).toBe(1);
    // The page's own mount suite pins the rendered English byte-for-byte; this
    // is the source-level twin. A re-inline drops the call-site and reddens.
    expect(security).toContain("t('settings.passkeyNotCreated')");
    // ui-admin-026's defect itself: the literal span duplicated the localized
    // Switch label. A re-added duplicate re-introduces the two-language row.
    expect(transcoding, 'TranscodingSettingsPage re-added the duplicate toggle span').not.toContain(
      'transcoding-settings__toggle-label',
    );
  });

  it('the catalog copy equals the strings the surfaces used to hardcode', () => {
    // Translation anchors: the cure must not silently RE-word what renders.
    const s = DEFAULT_MESSAGES.search;
    expect(s.title).toBe('Search');
    expect(s.inputPlaceholder).toBe('Search movies, shows, music, books...');
    expect(s.submit).toBe('Search');
    expect(s.searching).toBe('Searching\u2026');
    expect(s.failedTitle).toBe('Search failed');
    expect(s.emptyTitle).toBe('Search your library');
    expect(s.emptyDescription).toBe('Enter a query above to find movies, shows, music, books, and more.');
    expect(s.noResultsTitle).toBe('No results for \u201c{query}\u201d');
    expect(s.noResultsDescription).toBe('Try a different spelling or fewer words.');
    const m = DEFAULT_MESSAGES.mcpTokens;
    expect(m.subtitle).toBe('Personal access tokens an MCP client (Claude Desktop, an agent runner, an editor plugin) presents to this hub.');
    expect(m.newToken).toBe('New token');
    expect(m.loadErrorTitle).toBe('Couldn\u2019t load MCP tokens');
    expect(m.emptyTitle).toBe('No MCP tokens');
    expect(m.neverUsed).toBe('Never used');
    expect(m.statusRevoked).toBe('Revoked');
    expect(m.statusExpired).toBe('Expired');
    expect(m.statusActive).toBe('Active');
    expect(m.created).toBe('Created {date}');
    expect(m.expires).toBe('Expires {date}');
    expect(m.scopeRequiredToast).toBe('Select at least one scope.');
    expect(m.copied).toBe('Token copied to clipboard.');
    expect(m.revealTitle).toBe('Copy your token now');
    expect(m.revokeConfirmTitle).toBe('Revoke this token?');
    expect(m.revokeConfirmBody).toBe('\u201c{name}\u201d stops working immediately and every MCP client using it loses access. This cannot be undone.');
    expect(m.revokeToken).toBe('Revoke token');
    expect(m.unnamed).toBe('Unnamed token');
    // S-admin-046 (pilot sweep): the adoption must not silently RE-word the
    // strings the page used to hardcode.
    const tc = DEFAULT_MESSAGES.admin;
    expect(tc['transcoding.help']).toBe(
      'Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup.',
    );
    expect(tc['transcoding.accelHelp']).toBe(
      'Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback.',
    );
    expect(tc['transcoding.readonlyHelp']).toBe(
      'Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only.',
    );
    expect(tc['transcoding.hdrHelp']).toBe(
      'Control HDR-to-SDR tone mapping for displays that cannot handle native HDR.',
    );
    expect(tc['transcoding.noAccelerators']).toBe('No accelerators detected.');
    expect(tc['transcoding.software']).toBe('Software');
    expect(tc['transcoding.hardware']).toBe('Hardware');
    expect(tc['transcoding.ffmpegVersion']).toBe('FFmpeg {version}');
    expect(tc['transcoding.unknownVersion']).toBe('unknown');
    expect(tc['transcoding.toneNone']).toBe('None — passthrough, no tone mapping');
    expect(tc['transcoding.toneZscale']).toBe('Zscale — lightweight filmic tone mapping');
    expect(tc['transcoding.toneLibplacebo']).toBe('Libplacebo — high-quality HDR → SDR mapping');
    expect(tc['transcoding.saveButton']).toBe('Save transcoding settings');
    expect(tc['transcoding.saved']).toBe('Transcoding settings saved.');
    expect(tc['transcoding.saveError']).toBe('Couldn’t save transcoding settings.');
    expect(tc['transcoding.loadErrorTitle']).toBe('Couldn’t load transcoding settings');
    // S-pages-010 (ui-pages-011): the passkey sweep must not silently RE-word
    // what rendered before — every value below is byte-identical to the
    // literal the page shipped (the wireErrorLine fallbacks keep their
    // original punctuation exactly as the page wrote them).
    const sec = DEFAULT_MESSAGES.security;
    expect(sec.eyebrow).toBe('Account security');
    expect(sec.title).toBe('Passkey settings');
    expect(sec.desc).toBe('Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login.');
    expect(sec.cardTitle).toBe('Registered passkeys');
    expect(sec.loading).toBe('Loading credentials…');
    expect(sec.loadErrorTitle).toBe('Couldn’t load passkeys');
    expect(sec.loadFailed).toBe('Couldn’t load credentials');
    expect(sec.emptyTitle).toBe('No passkeys registered');
    expect(sec.emptyDescription).toBe('Add a passkey to enable passwordless login on your devices.');
    expect(sec.kindPlatform).toBe('Platform authenticator');
    expect(sec.kindSecurityKey).toBe('Security key');
    expect(sec.kindPasskey).toBe('Passkey');
    expect(sec.registered).toBe('Registered {date}');
    expect(sec.nickname).toBe('Nickname (optional)');
    expect(sec.nicknameExample).toBe('e.g. Work laptop');
    expect(sec.authenticatorType).toBe('Authenticator type');
    expect(sec.attachAuto).toBe('Let device decide');
    expect(sec.attachPlatform).toBe('Device passkey');
    expect(sec.add).toBe('Add passkey');
    expect(sec.starting).toBe('Starting…');
    expect(sec.deleteSuccess).toBe('Passkey deleted.');
    expect(sec.deleteError).toBe('Couldn’t delete passkey');
    expect(sec.registerSuccess).toBe('Passkey registered.');
    expect(sec.registerError).toBe('Couldn’t register the passkey.');
    expect(sec.registerCancelled).toBe('Registration was cancelled or timed out — try again.');
    expect(sec.deleteConfirm).toBe(
      'Deleting this passkey is permanent and cannot be undone — devices using it will fall back to your other sign-in methods.',
    );
    expect(sec.deleteConfirmButton).toBe('Delete passkey');
    expect(sec.whatTitle).toBe('What is a passkey?');
    expect(sec.whatBody).toBe(
      'A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks.',
    );
    expect(sec.notesTitle).toBe('Security notes');
    expect(sec.noteDevice).toBe('Passkeys are unique to each device and cannot be reused if lost.');
    expect(sec.noteBackup).toBe('Keep backup codes or alternative login methods in a safe place.');
    expect(sec.notePermanent).toBe('Deleting a passkey is permanent and cannot be undone.');
    expect(sec.notePlatform).toBe(
      'Platform authenticators (like Touch ID or Windows Hello) require the specific device.',
    );
  });
});
