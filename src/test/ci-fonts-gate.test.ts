/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

/**
 * S-once-040 — ui-once-063: copy-fonts.mjs used to filter the src listing to
 * `.woff2`/`.css` and silently DROP everything else, so an added .woff/.ttf/.otf
 * asset (or a fonts.css @font-face pointing at one) shipped as a silent
 * fallback render with no gate red. This file is the anti-neutering guard for
 * the fail-loud rewrite, written against the same TEXT-pins + imported-real-code
 * doctrine as ci-audit-gate.test.ts: every asserted string is a token a
 * softening edit must touch, and the exit-code probes spawn the actual script
 * against planted fixtures (the .ttf probe the plan's acceptance names).
 *
 * Pinned shape:
 *  - package.json's build still ends with `node scripts/copy-fonts.mjs`.
 *  - KNOWN_FONT_EXTS is exactly ['.woff2', '.css'] — adopting a format is a
 *    deliberate edit that must rotate this pin with it.
 *  - the main guard: importing the module never touches dist.
 *  - classifyFiles: non-.md assets always reach `copy` (copied, never dropped),
 *    unknown extensions are named, .md is docs.
 *  - cssUrlRefs: url() basenames only — local()/data: are not files.
 *  - spawned run(): exit 0 on the real tree; the planted .ttf probe exits 1;
 *    a fonts.css reference to a filtered (.md) file exits 1; a stale dist file
 *    breaks set equality and exits 1.
 *  - committed dist/fonts is set-equal to src/assets/fonts right now.
 */
const root = resolve(__dirname, '../..');
const scriptPath = resolve(root, 'scripts', 'copy-fonts.mjs');
const gateSource = readFileSync(scriptPath, 'utf8');
const srcFontsDir = resolve(root, 'src', 'assets', 'fonts');
const distFontsDir = resolve(root, 'dist', 'fonts');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>;
};

/** Lane token — single code home for the S-once-040 fail-loud rewrite. */
export const FONTS_GATE_TOKEN = 'SONCE040FONTSFAILLOUDT2M';

interface CopyFontsModule {
    EXIT_OK: number;
    EXIT_VIOLATION: number;
    KNOWN_FONT_EXTS: string[];
    DOC_EXTS: string[];
    classifyFiles: (files: string[]) => { copy: string[]; known: string[]; docs: string[]; unknown: string[] };
    cssUrlRefs: (cssText: string) => string[];
    run: (srcDir: string, destDir: string) => number;
}

/**
 * Imported through a variable specifier so TS/vue-tsc cannot statically resolve
 * (or type-stub) the .mjs — the structural CopyFontsModule interface above IS
 * the typing contract (same pattern as ci-audit-gate.test.ts).
 */
const gateSpecifier = pathToFileURL(scriptPath).href;
const gate = (await import(gateSpecifier)) as CopyFontsModule;

/** Spawn the real script with argv dir overrides in a throwaway sandbox. */
function spawnGate(srcDir: string, destDir: string) {
    const r = spawnSync(process.execPath, [scriptPath, srcDir, destDir], { encoding: 'utf8' });
    return { status: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

/** mkdtemp sandbox that cleans itself up after the callback. */
function withSandbox<T>(fn: (dir: string) => T): T {
    const dir = mkdtempSync(join(tmpdir(), 'px-fonts-gate-'));
    try {
        return fn(dir);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

describe('copy-fonts fail-loud gate (S-once-040, ui-once-063)', () => {
    it('the build script still runs the real gate as its last step', () => {
        expect(pkg.scripts.build.endsWith('&& node scripts/copy-fonts.mjs')).toBe(true);
    });

    it('the lane token pairs the script to this guard', () => {
        expect(gateSource).toContain(FONTS_GATE_TOKEN);
    });

    it('importing the module never copies (main guard)', () => {
        expect(gateSource).toContain('process.argv[1] === fileURLToPath(import.meta.url)');
    });

    it('the recognized font-extension set is exactly woff2 + css', () => {
        // A new format must be adopted HERE, deliberately — the spawn probes
        // below prove anything else reddens the build instead of shipping dark.
        expect(gate.KNOWN_FONT_EXTS).toEqual(['.woff2', '.css']);
        expect(gate.DOC_EXTS).toEqual(['.md']);
    });

    describe('classifyFiles', () => {
        it('a planted .ttf lands in copy AND unknown — copied, never silently dropped', () => {
            const c = gate.classifyFiles(['fonts.css', 'a.woff2', 'probe.ttf']);
            expect(c.copy).toEqual(['fonts.css', 'a.woff2', 'probe.ttf']);
            expect(c.unknown).toEqual(['probe.ttf']);
            expect(c.docs).toEqual([]);
        });

        it('.md is docs and excluded from copy', () => {
            const c = gate.classifyFiles(['fonts.css', 'a.woff2', 'README.md']);
            expect(c.copy).toEqual(['fonts.css', 'a.woff2']);
            expect(c.docs).toEqual(['README.md']);
        });

        it('extension matching is case-insensitive', () => {
            const c = gate.classifyFiles(['A.WOFF2', 'notes.MD']);
            expect(c.known).toEqual(['A.WOFF2']);
            expect(c.docs).toEqual(['notes.MD']);
        });

        it('the real src tree classifies clean: four known assets, zero unknown, zero docs', () => {
            const c = gate.classifyFiles(readdirSync(srcFontsDir));
            expect(c.unknown).toEqual([]);
            expect(c.docs).toEqual([]);
            expect([...c.copy].sort()).toEqual([
                'fonts.css',
                'fraunces-var-latin.woff2',
                'hanken-grotesk-var-latin.woff2',
                'jetbrains-mono-var-latin.woff2',
            ]);
        });
    });

    describe('cssUrlRefs', () => {
        it('the real fonts.css references exactly the three shipped woff2', () => {
            const refs = gate.cssUrlRefs(readFileSync(join(srcFontsDir, 'fonts.css'), 'utf8'));
            expect([...refs].sort()).toEqual([
                'fraunces-var-latin.woff2',
                'hanken-grotesk-var-latin.woff2',
                'jetbrains-mono-var-latin.woff2',
            ]);
        });

        it('local() fallbacks and data: URIs are not file references; query/hash suffixes are stripped', () => {
            const refs = gate.cssUrlRefs(
                "a{src:url('./f.woff2?v=1#x')} b{src:local('Arial')} c{src:url(data:font/woff2;base64,AAAA)}",
            );
            expect(refs).toEqual(['f.woff2']);
        });
    });

    describe('spawned run() exit codes (planted probes)', () => {
        it('the real src tree copies into a clean sandbox dest with exit 0', () => {
            withSandbox((dir) => {
                const dest = join(dir, 'dist');
                const r = spawnGate(srcFontsDir, dest);
                expect(r.status, r.stderr).toBe(0);
                expect([...readdirSync(dest)].sort()).toEqual(
                    [...readdirSync(srcFontsDir)].sort(),
                );
            });
        });

        it('planted .ttf probe: exits non-zero, names the file, and the asset still got copied', () => {
            withSandbox((dir) => {
                const src = join(dir, 'src');
                mkdirSync(src);
                copyFileSync(join(srcFontsDir, 'fonts.css'), join(src, 'fonts.css'));
                writeFileSync(join(src, 'probe.ttf'), 'not really a font');
                const r = spawnGate(src, join(dir, 'dist'));
                expect(r.status).toBe(gate.EXIT_VIOLATION);
                expect(r.stderr).toContain('probe.ttf');
                // fail-loud, not fail-silent-and-drop: the copy happened first.
                expect(readdirSync(join(dir, 'dist'))).toContain('probe.ttf');
            });
        });

        it('fonts.css referencing a filtered .md file: exits non-zero, names the reference', () => {
            withSandbox((dir) => {
                const src = join(dir, 'src');
                mkdirSync(src);
                writeFileSync(join(src, 'fonts.css'), "@font-face{src:url('./notes.md')}");
                writeFileSync(join(src, 'notes.md'), '# docs stay out of dist');
                const r = spawnGate(src, join(dir, 'dist'));
                expect(r.status).toBe(gate.EXIT_VIOLATION);
                expect(r.stderr).toContain('notes.md');
                // The .md was still never shipped.
                expect(readdirSync(join(dir, 'dist'))).not.toContain('notes.md');
            });
        });

        it('set equality: a stale file left in dest reddens the gate', () => {
            withSandbox((dir) => {
                const dest = join(dir, 'dist');
                expect(spawnGate(srcFontsDir, dest).status).toBe(0);
                writeFileSync(join(dest, 'gone-to-seed.woff2'), 'stale');
                const r = spawnGate(srcFontsDir, dest);
                expect(r.status).toBe(gate.EXIT_VIOLATION);
                expect(r.stderr).toContain('gone-to-seed.woff2');
                expect(r.stderr).toContain('stale');
            });
        });

        it('a missing fonts.css is a structural error, not a silent zero-file copy', () => {
            withSandbox((dir) => {
                const src = join(dir, 'src');
                mkdirSync(src);
                writeFileSync(join(src, 'a.woff2'), 'x');
                const r = spawnGate(src, join(dir, 'dist'));
                expect(r.status).toBe(gate.EXIT_VIOLATION);
                expect(r.stderr).toContain('fonts.css is missing');
            });
        });
    });

    it('committed dist/fonts is set-equal to src/assets/fonts at this HEAD', () => {
        expect([...readdirSync(distFontsDir)].sort()).toEqual(
            [...readdirSync(srcFontsDir)].sort(),
        );
    });
});
