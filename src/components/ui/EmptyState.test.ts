/**
 * S-design-025 — EmptyState gains an additive `role` prop (assertive for errors).
 *
 * The NOTE:contract line on the seat is the load-bearing half of this step:
 * `role` is additive and the DEFAULT stays `status`, so every caller that never
 * heard of the prop keeps its polite live-region byte-for-byte. The pins below:
 *
 *   1. pin the unchanged default (the seat's acceptance: "test pins default
 *      unchanged") — deleting the `role: 'status'` default or flipping it to
 *      'alert' reddens this file;
 *   2. pin the opt-in (`role="alert"` renders an assertive live region);
 *   3. prove the pins are non-inert the S232 way — a source-level census of the
 *      error-mode call sites: every `<EmptyState>` whose branch is an error
 *      condition carries `role="alert"`, and no other EmptyState site passes a
 *      `role` at all (the default must stay the posture for empty/no-results).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import EmptyState from './EmptyState.vue';

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = join(here, '../..');

describe('EmptyState role prop (S-design-025)', () => {
  it('DEFAULTS to role="status" — the contract posture, unchanged', () => {
    const w = mount(EmptyState, { props: { title: 'Nothing here' } });
    expect(w.find('.phlix-empty').attributes('role')).toBe('status');
  });

  it('an error-mode caller opts into role="alert" (assertive)', () => {
    const w = mount(EmptyState, {
      props: { title: 'Couldn’t load', role: 'alert' },
    });
    expect(w.find('.phlix-empty').attributes('role')).toBe('alert');
    expect(w.find('[role="status"]').exists()).toBe(false);
  });

  it('the rest of the surface is untouched by the prop', () => {
    const w = mount(EmptyState, {
      props: { icon: 'search', title: 'No results', description: 'Try again', role: 'alert' },
      slots: { actions: '<button>Retry</button>' },
    });
    expect(w.find('.phlix-empty__icon svg').exists()).toBe(true);
    expect(w.find('.phlix-empty__title').text()).toBe('No results');
    expect(w.find('.phlix-empty__desc').text()).toBe('Try again');
    expect(w.find('.phlix-empty__actions button').text()).toBe('Retry');
  });
});

/** Every `<EmptyState ...>` opening tag under src/, with its source text. */
function collectEmptyStateTags(): Array<{ file: string; tag: string }> {
  const out: Array<{ file: string; tag: string }> = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) {
        if (name !== 'node_modules') walk(p);
      } else if (name.endsWith('.vue') && !p.endsWith('EmptyState.vue')) {
        const s = readFileSync(p, 'utf8');
        let at = s.indexOf('<EmptyState');
        while (at !== -1) {
          let i = at + '<EmptyState'.length;
          let inq: string | null = null;
          while (i < s.length && s[i] !== '>') {
            if (inq) {
              if (s[i] === inq) inq = null;
            } else if (s[i] === '"' || s[i] === "'") {
              inq = s[i];
            }
            i += 1;
          }
          out.push({ file: relative(srcRoot, p), tag: s.slice(at, i + 1) });
          at = s.indexOf('<EmptyState', i + 1);
        }
      }
    }
  };
  walk(srcRoot);
  return out;
}

/** `attr="value"` / `:attr="value"` lookup inside one opening tag. */
function attr(tag: string, name: string): string | undefined {
  const m = new RegExp(`(?:^|\\s)${name}=(?:"([^"]*)"|\\{([^}]*)\\})`).exec(tag);
  if (!m) return undefined;
  return m[1] ?? m[2];
}

/**
 * The seat's "error-mode" definition, shared by both census pins: the site
 * renders from an error condition (`error`, `store.error`, `errorIncoming`,
 * `backupsError`, … — but NOT an empty-collection check that happens to name
 * `errors`), or its title is load-failure copy. One rule for both pins, so
 * they can never drift into disagreeing with each other.
 */
function isErrorBranchSite(tag: string): boolean {
  const cond = attr(tag, 'v-if') ?? attr(tag, 'v-else-if') ?? '';
  const title = attr(tag, 'title') ?? attr(tag, ':title') ?? '';
  const errorCondition = /rror/.test(cond) && !/errors\.length\s*===?\s*0/.test(cond);
  const failureCopy = /Couldn['’]t|failed|went wrong|load error/i.test(title);
  return errorCondition || failureCopy;
}

/** The written `role` attribute, static or bound — undefined when absent. */
function roleAttr(tag: string): string | undefined {
  return attr(tag, 'role') ?? attr(tag, ':role');
}

describe('EmptyState error-mode call sites (S-design-025 acceptance)', () => {
  const tags = collectEmptyStateTags();

  it('the census is non-inert (the S232 detector trap)', () => {
    expect(tags.length).toBeGreaterThan(100);
  });

  it('every error-branch site passes role="alert"', () => {
    const missing: string[] = [];
    for (const { file, tag } of tags) {
      if (isErrorBranchSite(tag) && roleAttr(tag) !== 'alert') missing.push(file);
    }
    expect(missing).toEqual([]);
  });

  it('no non-error site overrides the status default', () => {
    const stray: string[] = [];
    for (const { file, tag } of tags) {
      if (!isErrorBranchSite(tag) && roleAttr(tag) !== undefined) stray.push(file);
    }
    expect(stray).toEqual([]);
  });
});
