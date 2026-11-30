/**
 * phlix-ui-once-055: the package declares US spelling as its standard (README
 * "Spelling standard"). The parity gate guards structure, not prose, so this
 * source gate carries the teeth the value/comment forward-fixes need: it
 * convicts any reintroduced British spelling in the English catalog source or
 * the README, pins the single dated key hold (settings.themeCatalogueUnavailable
 * — renaming it rides the next MAJOR per the release policy), and fails if an
 * undeclared British-spelled key id appears; a US-spelled alias is convicted
 * not here but by the locales.test.ts mirror-parity and measured-leaf-count
 * pins. Locale bundles are deliberately NOT scanned: a French -ogue form there
 * is correct French, not contamination (locale-language-integrity law).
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
const messagesSrc = readFileSync(join(here, 'messages.ts'), 'utf8');
const readme = readFileSync(join(here, '../../README.md'), 'utf8');

/** Word-bounded British variants (camelCase ids like themeCatalogueUnavailable
 *  sit inside identifiers and are exempt by construction). */
const BRITISH = /\b(colour|colours|catalogue|catalogues|artefact|artefacts|behaviour|behaviours|favourite|centre|licence|organis[a-z]*|recognis[a-z]*|analyse)\b/i;

/** Catalog leaf key names carrying a British spelling inside the identifier. */
const BRITISH_KEY = /(?:[A-Za-z])?([Cc]atalogue|[Cc]olour|[Aa]rtefact)/;

function leafPaths(messages: Record<string, unknown>, prefix = ''): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') paths.push(path);
    else if (value && typeof value === 'object') paths.push(...leafPaths(value as Record<string, unknown>, path));
  }
  return paths;
}

describe('phlix-ui-once-055 — US spelling is the declared standard', () => {
  it('messages.ts source carries no word-bounded British spellings', () => {
    const offenders = messagesSrc.split('\n').filter((line) => BRITISH.test(line));
    expect(offenders, `British spellings in messages.ts:\n${offenders.join('\n')}`).toEqual([]);
  });

  it('README carries no word-bounded British spellings', () => {
    const offenders = readme.split('\n').filter((line) => BRITISH.test(line));
    expect(offenders, `British spellings in README.md:\n${offenders.join('\n')}`).toEqual([]);
  });

  it('every English catalog value is spelled US-standard', () => {
    const offenders: string[] = [];
    for (const group of Object.values(DEFAULT_MESSAGES)) {
      if (!group || typeof group !== 'object') continue;
      for (const [key, value] of Object.entries(group as Record<string, unknown>)) {
        if (typeof value === 'string' && BRITISH.test(value)) offenders.push(`${key}: ${value}`);
      }
    }
    expect(offenders, `British spellings in catalog values:\n${offenders.join('\n')}`).toEqual([]);
  });

  it('the README declares the standard', () => {
    expect(readme).toContain('**Spelling standard.**');
    expect(readme).toContain('US spelling');
    expect(readme).toContain('phlix-ui-once-055');
  });

  it('exactly one catalog key id carries the British spelling and it is the dated hold', () => {
    const britishKeys = leafPaths(DEFAULT_MESSAGES as unknown as Record<string, unknown>)
      .filter((path) => BRITISH_KEY.test(path.split('.').pop() ?? ''));
    expect(britishKeys, `alias/extra British key ids must not appear: ${britishKeys.join(', ')}`)
      .toEqual(['settings.themeCatalogueUnavailable']);

    // The held key line must carry the dated-hold marker within the 10 lines
    // above it — the hold is documented, not folkloric (S-ui-once-09 policy).
    const lines = messagesSrc.split('\n');
    const keyLine = lines.findIndex((line) => line.trimStart().startsWith('themeCatalogueUnavailable:'));
    expect(keyLine).toBeGreaterThan(-1);
    const windowAbove = lines.slice(Math.max(0, keyLine - 10), keyLine).join('\n');
    expect(windowAbove).toMatch(/DATED KEY HOLD/);
    expect(windowAbove).toContain('phlix-ui-once-055');
  });
});
