/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';

/**
 * phlix-ui__shell::S-shell-046 (finding ui-shell-058) — the app shell must not
 * statically import player code.
 *
 * Before this step, `src/app/PhlixApp.vue` statically imported MiniPlayer,
 * usePlayerUiStore, useResumeSync and useResumeReporter. MiniPlayer itself
 * statically pulls usePlayerStore, useSyncPlayStore and the HLS playback helper,
 * and both resume composables watch usePlayerStore — so the whole player surface
 * rode in the shell's static closure and shipped to every logged-out screen even
 * though the mount is `v-if="auth.isLoggedIn"`. The cure follows the
 * CommandPalette precedent already in this file: `defineAsyncComponent` behind
 * the existing v-if, and the resume edges behind one login-armed dynamic import.
 *
 * Two independent halves, because a behavior-identical lazy refactor is invisible
 * to purely behavioral tests (the S-shell-017/033/038/041 law):
 *
 *  1. SOURCE FORM — an AST walk (typescript compiler API, so comments can never
 *     satisfy or fake a match) over PhlixApp.vue's TRANSITIVE static import
 *     closure. A static edge back to any player module reddens it; so does a
 *     dropped `defineAsyncComponent(() => import(...))` shape.
 *  2. BUILT CHUNK GRAPH — the committed `dist/phlix-ui.js` entry (the boot bytes
 *     every consumer ships). MiniPlayer is exported ONLY from the `@phlix/ui/player`
 *     secondary entry, never the main barrel, so its presence in the main entry is
 *     exclusively the shell's edge: the entry must not inline its DOM markers or
 *     its source file, and must reference a standalone `MiniPlayer-*.js` chunk
 *     through a DYNAMIC import only. This half is also the anti-hardcode guard:
 *     pasting the component's bytes inline into PhlixApp.vue would pass a naive
 *     source check, but it re-inlines the markers into the entry — red here.
 *
 * Like dist-css-bundle.test.ts this reads the COMMITTED dist/ (no fresh Vite
 * build), so it cannot collide with the build-lock class that intermittently
 * reddens dist-player-split/dist-apex-dedupe; dist:check already gates committed
 * dist/ == src/ byte-for-byte, which is what makes reading it sound.
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const shellPath = join(root, 'src', 'app', 'PhlixApp.vue');
const distDir = join(root, 'dist');

/** Modules that must be unreachable from the shell via STATIC value imports.
 *  These are exactly the player edges finding ui-shell-058 names (MiniPlayer +
 *  the store/composable edges it transitively pulled). `useSyncPlayStore` is
 *  deliberately NOT in this list: it is still reached, but ONLY through
 *  CustodyStarveBanner.vue (a separate shell child, out of this step's Files
 *  scope) — see the residual-edge test below, which proves MiniPlayer's own
 *  pull of it is gone. */
const FORBIDDEN_IN_STATIC_CLOSURE = [
  'src/components/MiniPlayer.vue',
  'src/stores/usePlayerStore.ts',
  'src/stores/usePlayerUiStore.ts',
  'src/composables/useResumeSync.ts',
  'src/composables/useResumeReporter.ts',
  'src/components/player/hls-playback.ts',
];

/** Script text of a .vue SFC (all <script> blocks) or the file itself for .ts. */
function scriptText(absFile: string): string {
  const raw = readFileSync(absFile, 'utf8');
  if (!absFile.endsWith('.vue')) return raw;
  const re = /<script\b[^>]*>([\s\S]*?)<\/script>/g;
  let out = '';
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) out += m[1] + '\n';
  return out;
}

/** The SOURCE FILE TEXT with every comment removed — the S-shell-017 law: a
 *  guard that can be satisfied (or tripped) by what a comment says is a guard
 *  that can be fooled. AST halves below are immune by construction; the raw-text
 *  regex pins run against THIS. */
function stripComments(source: string): string {
  const sf = ts.createSourceFile('x.ts', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const text = sf.text;
  const ranges: [number, number][] = [];
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text);
  for (let token = scanner.scan(); token !== ts.SyntaxKind.EndOfFileToken; token = scanner.scan()) {
    if (token === ts.SyntaxKind.SingleLineCommentTrivia || token === ts.SyntaxKind.MultiLineCommentTrivia) {
      ranges.push([scanner.getTokenPos(), scanner.getTextPos()]);
    }
  }
  let out = '';
  let cursor = 0;
  for (const [pos, end] of ranges) {
    out += text.slice(cursor, pos);
    cursor = end;
  }
  return out + text.slice(cursor);
}

/** Static VALUE import/re-export specifiers of a module (type-only edges are
 *  erased at build time and are legitimately allowed). */
function staticValueSpecifiers(absFile: string): string[] {
  const sf = ts.createSourceFile(absFile, scriptText(absFile), ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const found: string[] = [];
  (function walk(node: ts.Node): void {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      const typeOnly =
        !!clause?.isTypeOnly ||
        (clause != null &&
          !clause.name &&
          clause.namedBindings != null &&
          ts.isNamedImports(clause.namedBindings) &&
          clause.namedBindings.elements.length > 0 &&
          clause.namedBindings.elements.every((e) => e.isTypeOnly));
      if (!typeOnly) found.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) && !node.isTypeOnly) {
      found.push(node.moduleSpecifier.text);
    }
    node.forEachChild(walk);
  })(sf);
  return found;
}

function resolveLocal(fromFile: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null; // bare package specifier — not our graph
  const base = resolve(dirname(fromFile), spec);
  for (const cand of [base, `${base}.ts`, `${base}.vue`, `${base}.js`, join(base, 'index.ts'), join(base, 'index.vue')]) {
    try {
      if (statSync(cand).isFile()) return cand;
    } catch {
      /* next candidate */
    }
  }
  return null;
}

/** Transitive static-value-import closure of the shell, as repo-relative paths.
 *  `pruneOutgoingFrom` names repo-relative files whose OWN static edges are not
 *  followed (the file still counts as reachable, but nothing it imports does) —
 *  used to prove a surface's transitive pull is gone by cutting one alternate
 *  path and showing the target can no longer be reached. */
function shellStaticClosure(pruneOutgoingFrom: ReadonlySet<string> = new Set()): Set<string> {
  const seen = new Set<string>();
  const queue = [shellPath];
  while (queue.length) {
    const f = queue.pop() as string;
    const key = f.slice(root.length + 1);
    if (seen.has(key)) continue;
    seen.add(key);
    if (pruneOutgoingFrom.has(key)) continue;
    for (const spec of staticValueSpecifiers(f)) {
      const r = resolveLocal(f, spec);
      if (r) queue.push(r);
    }
  }
  return seen;
}

describe('S-shell-046 — PhlixApp.vue static closure is player-free (source form)', () => {
  const closure = shellStaticClosure();

  it.each(FORBIDDEN_IN_STATIC_CLOSURE)(
    'does not statically reach %s',
    (mod) => {
      expect(
        closure.has(mod),
        `${mod} is statically reachable from src/app/PhlixApp.vue — the shell re-acquired a static player edge (ui-shell-058 leak)`,
      ).toBe(false);
    },
  );

  it('still imports the shell statically (the closure walk has teeth: it is not empty)', () => {
    // Guards a false-green where a broken resolver would make every "not
    // reachable" assertion above vacuously true.
    expect(closure.has('src/app/AppLayout.vue')).toBe(true);
    expect(closure.has('src/stores/useAuthStore.ts')).toBe(true);
    expect(closure.size).toBeGreaterThan(20);
  });

  it('leaves useSyncPlayStore reachable ONLY via CustodyStarveBanner, not the mini-player (residual, out of scope)', () => {
    // Pre-fix, useSyncPlayStore was pulled TWO ways: through MiniPlayer (this
    // step's edge) AND through CustodyStarveBanner.vue (a different shell child
    // named in no finding this step covers). Cutting the banner's own outgoing
    // edges and re-walking proves the MINI-PLAYER path is gone — the store can
    // only survive via the banner, which is ui-shell-059 / S-shell-047 territory
    // (root-barrel + shell heavy-edge shedding), not ui-shell-058.
    const withoutBanner = shellStaticClosure(new Set(['src/app/CustodyStarveBanner.vue']));
    expect(
      withoutBanner.has('src/stores/useSyncPlayStore.ts'),
      'useSyncPlayStore is still transitively pulled by the shell through a NON-banner path — the mini-player edge (ui-shell-058) leaked back in',
    ).toBe(false);
    // And it IS still there via the banner, so the prune above is a real cut and
    // not an empty-closure artifact: without the prune the store stays reachable.
    expect(closure.has('src/stores/useSyncPlayStore.ts')).toBe(true);
  });

  it('declares MiniPlayer through defineAsyncComponent(() => import(...))', () => {
    const sf = ts.createSourceFile(shellPath, scriptText(shellPath), ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
    let found = false;
    (function walk(node: ts.Node): void {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === 'MiniPlayer' &&
        node.initializer &&
        ts.isCallExpression(node.initializer) &&
        ts.isIdentifier(node.initializer.expression) &&
        node.initializer.expression.text === 'defineAsyncComponent' &&
        node.initializer.arguments.length === 1
      ) {
        const factory = node.initializer.arguments[0];
        // arrow (or fn) whose body is a dynamic import of the MiniPlayer SFC
        const body = ts.isArrowFunction(factory) ? factory.body : undefined;
        if (
          body &&
          ts.isCallExpression(body) &&
          body.expression.kind === ts.SyntaxKind.ImportKeyword &&
          body.arguments.length === 1 &&
          ts.isStringLiteral(body.arguments[0]) &&
          body.arguments[0].text === '../components/MiniPlayer.vue'
        ) {
          found = true;
        }
      }
      node.forEachChild(walk);
    })(sf);
    expect(found, 'MiniPlayer must be a defineAsyncComponent(() => import("../components/MiniPlayer.vue")) (CommandPalette precedent)').toBe(true);
  });

  it('keeps the lazy MiniPlayer behind the existing isLoggedIn v-if (template)', () => {
    const raw = readFileSync(shellPath, 'utf8');
    const template = raw.slice(raw.indexOf('<template>'), raw.indexOf('<script'));
    // Comment-stripped check too: an HTML comment quoting the line must not be
    // the only thing satisfying the pin.
    const templateNoComments = template.replace(/<!--[\s\S]*?-->/g, '');
    expect(/<MiniPlayer\b[^>]*v-if="auth\.isLoggedIn"/.test(templateNoComments)).toBe(true);
  });

  it('the comment-stripped script carries no static value import of the player edges', () => {
    // Belt for the AST pins above, phrasing-agnostic: whatever the comments say,
    // the CODE has no `import X from '../components/MiniPlayer.vue'`-style edge.
    const code = stripComments(scriptText(shellPath));
    for (const spec of [
      '../components/MiniPlayer.vue',
      '../stores/usePlayerUiStore',
      '../composables/useResumeSync',
      '../composables/useResumeReporter',
    ]) {
      const re = new RegExp(`\\bimport\\s+(?!type\\b)[^;]*?from\\s*["']${spec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`);
      expect(re.test(code), `static value import of ${spec} is back in the shell source`).toBe(false);
    }
  });

  it('the type-only exceptions are import-type edges, not values (they must stay erased)', () => {
    // The shell legitimately names UseResumeReporter / the store type for its
    // annotations. If one ever reverts to a VALUE import to "fix" a type error,
    // the closure pins above already catch it — this names WHY they are allowed.
    const code = stripComments(scriptText(shellPath));
    expect(/\bimport\s+type\s+/.test(code)).toBe(true);
  });
});

describe('S-shell-046 — committed dist/phlix-ui.js entry does not ship MiniPlayer (chunk graph)', () => {
  const entry = readFileSync(join(distDir, 'phlix-ui.js'), 'utf8');
  const entryMap = JSON.parse(readFileSync(join(distDir, 'phlix-ui.js.map'), 'utf8')) as { sources: string[] };

  /** Matches STATIC import/re-export specifiers only (same shape as
   *  dist-player-split.test.ts) — never dynamic `import(...)`. */
  const STATIC_IMPORT_RE = /(?:\bfrom\s*|(?:^|[;\n])\s*import\s*)["'](\.\/[^"']+\.js)["']/g;

  it('inlines no MiniPlayer DOM marker', () => {
    // 'mini__video' is MiniPlayer's scoped element class — present in the entry
    // exactly while the component's code is inlined there (measured 1 at the
    // pre-fix baseline). A byte-identical hardcoded copy pasted into the shell
    // would re-land it here, which is the point.
    expect(entry.includes('mini__video'), 'MiniPlayer markup is back in the boot entry bytes').toBe(false);
  });

  it('lists no MiniPlayer.vue source in the entry sourcemap', () => {
    const offenders = entryMap.sources.filter((s) => /[\\/]components[\\/]MiniPlayer\.vue$/.test(s));
    expect(offenders, `entry sourcemap still maps MiniPlayer code: ${offenders.join(', ')}`).toEqual([]);
  });

  it('ships MiniPlayer as a standalone chunk the entry only imports dynamically', () => {
    const files = readdirSync(distDir);
    const chunk = files.find((f) => /^MiniPlayer-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(chunk, 'expected a standalone MiniPlayer-*.js chunk (surface must not be inlined into the entry)').toBeTruthy();
    const name = chunk as string;
    const dynamic = new RegExp(`import\\(["']\\./${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\)`);
    expect(dynamic.test(entry), `entry must reference ./${name} via a dynamic import()`).toBe(true);
    STATIC_IMPORT_RE.lastIndex = 0;
    const statics = new Set<string>();
    let m: RegExpExecArray | null;
    while ((m = STATIC_IMPORT_RE.exec(entry)) !== null) statics.add(m[1].replace(/^\.\//, ''));
    expect([...statics], `entry must not statically import ./${name}`).not.toContain(name);
    // The chunk itself carries the component (positive control on the split).
    expect(readFileSync(join(distDir, name), 'utf8').includes('mini__video')).toBe(true);
  });

  it('scopes the claim: the barrel edge for the resume composables is S-shell-047 land', () => {
    // Honest boundary, pinned so a future reader cannot mistake this test's reach.
    // `src/index.ts` STILL statically re-exports useResumeSync/useResumeReporter,
    // so their bytes (e.g. the 'phlix.deviceId' literal) remain in the main entry
    // through the BARREL — that is the root-barrel finding (ui-shell-059,
    // S-shell-047), not this step's shell edge. What this step proved the shell
    // dropped is the MiniPlayer surface (inlining + chunk graph above) and — on
    // the source half — every player store/composable edge out of PhlixApp.vue.
    const indexSrc = readFileSync(join(root, 'src', 'index.ts'), 'utf8');
    expect(indexSrc).toMatch(/export \{ useResumeSync \} from '\.\/composables\/useResumeSync'/);
    expect(indexSrc).toMatch(/export \{ useResumeReporter \} from '\.\/composables\/useResumeReporter'/);
  });
});
