/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import LogsPage from './LogsPage.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import Button from '../../components/ui/Button.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Input from '../../components/ui/Input.vue';
import Chip from '../../components/ui/Chip.vue';
import { ALL_LOGS } from '../../api/admin/logs';
import { useToastStore } from '../../stores/useToastStore';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { DE_MESSAGES } from '../../i18n/locales/de';
import { ES_MESSAGES } from '../../i18n/locales/es';
import { FR_MESSAGES } from '../../i18n/locales/fr';
import { IT_MESSAGES } from '../../i18n/locales/it';
import { JA_MESSAGES } from '../../i18n/locales/ja';
import { PT_BR_MESSAGES } from '../../i18n/locales/pt_BR';
import type { ApiClient } from '../../api/client';

function makeClient(over: Partial<Record<string, unknown>> = {}) {
  const get = vi.fn(async (endpoint: string, params?: Record<string, string>) => {
    if (endpoint === '/api/v1/admin/logs') {
      return over.list ?? { files: [{ name: 'app.log', size: 1, modified_at: 't' }, { name: 'err.log', size: 2, modified_at: 't' }] };
    }
    if (endpoint === '/api/v1/admin/logs/tail') {
      return { file: params?.file, lines: [`tail of ${params?.file} @ ${params?.lines}`], truncated: false };
    }
    if (endpoint === '/api/v1/admin/logs/tail-all') {
      return { files: ['app.log', 'err.log'], lines: ['merged line'], truncated: true };
    }
    throw new Error(`unexpected ${endpoint}`);
  });
  return { client: { get } as unknown as ApiClient, get };
}

function mountPage(client: ApiClient, config?: Record<string, unknown>) {
  return mount(LogsPage, {
    props: { client },
    attachTo: document.body,
    ...(config ? { global: { provide: { phlixConfig: config } } } : {}),
  });
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Admin LogsPage', () => {
  it('lists files, defaults to the combined "All logs" view, and tails all', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // file + line-count selects present; file options include the combined view
    const selects = w.findAllComponents(Select);
    const fileOpts = selects[0].props('options') as { value: string; label: string }[];
    expect(fileOpts[0]).toEqual({ value: ALL_LOGS, label: 'All logs (combined)' });
    expect(fileOpts.map((o) => o.value)).toContain('app.log');
    // The default selection is the combined view, so it tails every file (not one).
    expect(selects[0].props('modelValue')).toBe(ALL_LOGS);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/logs/tail-all', { lines: '200' });
    expect(get).not.toHaveBeenCalledWith(
      '/api/v1/admin/logs/tail',
      expect.objectContaining({ file: 'app.log' }),
    );
    expect(w.find('[data-testid="logs-output"]').text()).toContain('merged line');
  });

  it('re-tails when the selected file changes', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', 'err.log');
    await flushPromises();
    expect(w.find('[data-testid="logs-output"]').text()).toContain('tail of err.log');
  });

  it('re-tails with a new line count', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    w.findAllComponents(Select)[1].vm.$emit('update:modelValue', 1000);
    await flushPromises();
    // Combined view is the default, so the line-count change re-tails every file.
    expect(get).toHaveBeenCalledWith('/api/v1/admin/logs/tail-all', { lines: '1000' });
  });

  it('tails all files merged and shows the truncated note', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', ALL_LOGS);
    await flushPromises();
    expect(w.find('[data-testid="logs-output"]').text()).toContain('merged line');
    expect(w.find('.admin-logs__truncated').text()).toContain('more lines available across files');
  });

  it('polls on a 5s interval while auto-refresh is on, and stops on unmount', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient();
    const w = mountPage(client);
    await vi.advanceTimersByTimeAsync(0); // flush mount
    // Default selection is the combined view, so polling re-tails via tail-all.
    const tailCalls = () => get.mock.calls.filter((c) => c[0] === '/api/v1/admin/logs/tail-all').length;
    const before = tailCalls();
    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(tailCalls()).toBeGreaterThan(before);
    const afterOne = tailCalls();
    w.unmount();
    await vi.advanceTimersByTimeAsync(10000);
    expect(tailCalls()).toBe(afterOne); // no polling after unmount
  });

  it('shows an in-body EmptyState error (+ toast) when listing fails', async () => {
    const get = vi.fn().mockRejectedValue(new Error('disk gone'));
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(true);
    // R5.3c: the file-list failure now renders an in-body EmptyState instead of a
    // misleading "(no log files)" dropdown option.
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(w.text()).toContain('disk gone');
    expect(w.text()).toContain('load log files');
    w.unmount();
  });

  it('retries the file-list load from the error state', async () => {
    let listCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') {
        listCalls++;
        if (listCalls === 1) throw new Error('disk gone');
        return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      }
      // The default combined view reads content via tail-all after recovery.
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        return { files: ['app.log'], lines: ['recovered line'], truncated: false };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.find('[data-testid="logs-output"]').text()).toContain('recovered line');
    w.unmount();
  });

  it('shows an EmptyState error when reading the log content fails', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      // The default combined view reads content via tail-all.
      if (endpoint === '/api/v1/admin/logs/tail-all') throw new Error('read fail');
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(toasts.toasts.some((t) => t.message === 'read fail')).toBe(true);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(w.text()).toContain('read fail');
    expect(w.text()).toContain('read log');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// Renderer overhaul (U1–U6): parse-model, level+channel badges, local time,
// filename strip, cross-file combine. These exercise the actual parser with
// REAL Monolog-shaped lines and tail-all `%-22s`-prefixed lines.
// ---------------------------------------------------------------------------

type FakeFiles = { name: string; size: number; modified_at: string }[];

function makeRenderClient(opts: { files?: FakeFiles; tail?: string[]; tailAll?: string[] }) {
  const files: FakeFiles = opts.files ?? [{ name: 'app-2026-07-18.log', size: 1, modified_at: 't' }];
  const get = vi.fn(async (endpoint: string, params?: Record<string, string>) => {
    if (endpoint === '/api/v1/admin/logs') return { files };
    if (endpoint === '/api/v1/admin/logs/tail') {
      return { file: params?.file, lines: opts.tail ?? [], truncated: false };
    }
    if (endpoint === '/api/v1/admin/logs/tail-all') {
      return { files: files.map((f) => f.name), lines: opts.tailAll ?? [], truncated: false };
    }
    throw new Error(`unexpected ${endpoint}`);
  });
  return { client: { get } as unknown as ApiClient, get };
}

/** Mount and stay in the combined "All logs" view (the default selection). */
async function mountAll(tailAll: string[], files?: FakeFiles, config?: Record<string, unknown>) {
  const { client } = makeRenderClient({ files, tailAll });
  const w = mountPage(client, config);
  await flushPromises();
  return w;
}

/** Mount and switch to a single file so its `tail` lines render. */
async function mountSingle(
  tail: string[],
  name = 'app-2026-07-18.log',
  config?: Record<string, unknown>,
) {
  const { client } = makeRenderClient({ files: [{ name, size: 1, modified_at: 't' }], tail });
  const w = mountPage(client, config);
  await flushPromises();
  w.findAllComponents(Select)[0].vm.$emit('update:modelValue', name);
  await flushPromises();
  return w;
}

function outText(w: ReturnType<typeof mountPage>): string {
  return w.find('[data-testid="logs-output"]').text();
}
/** Direct-child <span>s of the <pre> = one per rendered (post-combine) row. */
function rowCount(w: ReturnType<typeof mountPage>): number {
  return w.find('[data-testid="logs-output"]').element.querySelectorAll(':scope > span').length;
}
function occurrences(hay: string, needle: string): number {
  return hay.split(needle).length - 1;
}

const REAL_LINE =
  '[2026-07-18T07:09:44.079957+00:00] http.DEBUG: HttpHandler.__invoke Application::dispatch [uid=52b7c64c9e95984e] {"channel":"http"}';

describe('Admin LogsPage — renderer overhaul', () => {
  it('emits exactly one level badge and one channel badge (no duplicate DEBUG)', async () => {
    const w = await mountSingle([REAL_LINE]);
    expect(w.findAll('.log-badge--debug')).toHaveLength(1);
    expect(w.findAll('.log-badge--channel')).toHaveLength(1);
    expect(w.find('.log-badge--debug').text()).toBe('DEBUG');
    expect(w.find('.log-badge--channel').text()).toBe('http');
    const text = outText(w);
    expect(text).not.toContain('http.DEBUG'); // the combined channel.LEVEL token is gone
    expect(occurrences(text, 'DEBUG')).toBe(1); // only the badge — no stray level text
    w.unmount();
  });

  it('keeps the message + context but strips the trailing empty %extra% []', async () => {
    const w = await mountSingle([`${REAL_LINE} []`]);
    const text = outText(w);
    expect(text).toContain('HttpHandler.__invoke Application::dispatch');
    expect(text).toContain('{"channel":"http"}');
    expect(text).not.toMatch(/\[\]\s*$/);
    w.unmount();
  });

  it('splits the tail-all %-22s filename column and strips it from the message', async () => {
    const w = await mountAll([`app-2026-07-18.log     ${REAL_LINE}`]);
    const text = outText(w);
    expect(text).not.toContain('app-2026-07-18.log'); // padded column consumed
    expect(text).not.toContain('.log'); // no filename token leaks into the row
    expect(text.trimStart().startsWith('app ')).toBe(true); // date-stripped source column
    expect(w.findAll('.log-badge--debug')).toHaveLength(1);
    expect(w.findAll('.log-badge--channel')).toHaveLength(1);
    w.unmount();
  });

  it('strips the filename column from bracket-less continuation lines (combined view)', async () => {
    // A normal entry followed by a continuation line (a stack frame) that carries
    // NO `[timestamp]` bracket. The server still prepends the padded filename
    // column to EVERY line, so that column must be consumed on the continuation
    // line too — not rendered verbatim as part of the message.
    const w = await mountAll([
      'app-2026-07-18.log     [2026-07-18T07:09:44.079957+00:00] http.ERROR: Uncaught RuntimeException',
      'app-2026-07-18.log     #0 /var/www/app/Http.php(42): dispatch()',
    ]);
    const rows = w
      .find('[data-testid="logs-output"]')
      .element.querySelectorAll(':scope > span');
    // The NaN-timestamp continuation never chain-merges with the entry above it.
    expect(rows).toHaveLength(2);
    const contText = rows[1].textContent ?? '';
    // The padded filename column is consumed — no filename token leaks through.
    expect(contText).not.toContain('app-2026-07-18.log');
    expect(contText).not.toContain('.log');
    // …yet the source column is still attributed to its file (date-stripped).
    expect(contText.trimStart().startsWith('app ')).toBe(true);
    expect(contText).toContain('#0 /var/www/app/Http.php(42)');
    w.unmount();
  });

  it('renders local 24-hour time with micros (operator default) and OMITS today\'s date', async () => {
    // ui-admin-066: with no configured locale (canonical `en`) the viewer
    // reads syslog-style order, not the legacy US 12-hour AM/PM.
    const iso = new Date().toISOString().replace('Z', '+00:00');
    const w = await mountSingle([`[${iso}] http.INFO: today happened`]);
    const text = outText(w);
    expect(text).toMatch(/\d{2}:\d{2}:\d{2}\.\d+/); // HH:mm:ss.micros
    expect(text).not.toMatch(/(AM|PM)/); // no day-period on the operator default
    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}/); // today's YYYY-MM-DD is dropped
    w.unmount();
  });

  it('includes a compact date for non-today entries and preserves full microseconds', async () => {
    const w = await mountSingle(['[2000-06-15T12:00:00.123456+00:00] http.INFO: long ago']);
    const text = outText(w);
    expect(text).toMatch(/\d{4}-\d{2}-\d{2}/); // date shown for a non-today entry
    expect(text).toContain('2000');
    expect(text).toContain('.123456'); // full sub-second precision retained (beyond ms)
    expect(text).toMatch(/\d{2}:\d{2}:\d{2}\.123456/); // 24-hour order on the default
    w.unmount();
  });

  it('strips the rotation date from filenames in the file dropdown (hyphen separator)', async () => {
    const { client } = makeRenderClient({
      files: [{ name: 'app-2026-07-18.log', size: 1, modified_at: 't' }],
    });
    const w = mountPage(client);
    await flushPromises();
    const opts = w.findAllComponents(Select)[0].props('options') as { value: string; label: string }[];
    expect(opts).toContainEqual({ value: 'app-2026-07-18.log', label: 'app' });
    w.unmount();
  });

  it('defensively strips an inline [LEVEL] datetime prefix from the message body', async () => {
    const legacy =
      '[2026-07-18T07:09:44.079957+00:00] http.DEBUG: [DEBUG] 2026-07-18 07:09:44.000 HttpHandler dispatch';
    const w = await mountSingle([legacy]);
    const text = outText(w);
    expect(text).not.toContain('[DEBUG] 2026-07-18'); // redundant inline prefix removed
    expect(text).toContain('HttpHandler dispatch');
    expect(occurrences(text, 'DEBUG')).toBe(1); // just the badge, no inline duplicate
    w.unmount();
  });

  it('combines identical concurrent lines across files into one row', async () => {
    const tail = '[2026-07-18T07:09:44.079957+00:00] http.DEBUG: same message here {"channel":"http"}';
    const w = await mountAll([
      `app-2026-07-18.log     ${tail}`,
      `events-2026-07-18.log  ${tail}`,
      `plugins-2026-07-18.log ${tail}`,
    ]);
    expect(rowCount(w)).toBe(1); // three files → a single merged row
    const text = outText(w);
    expect(text).toContain('app, events, plugins'); // comma-joined, sorted source list
    expect(w.findAll('.log-badge--debug')).toHaveLength(1); // not one badge per file
    expect(w.findAll('.log-badge--channel')).toHaveLength(1);
    w.unmount();
  });

  // CU-102 (ui__secaudit #2): highlightJson used to hand-escape only `< > &`
  // before interpolating the captured key/value into span markup — quotes rode
  // through unescaped while the file's own complete 5-entity escapeHtml sat
  // unused below. The cure routes EVERY fragment through escapeHtml. The law
  // lives on the STRING fed to v-html (the DOM re-serializes entities back to
  // characters, hiding it), so it is pinned on the function's own output —
  // the script-setup binding, reachable through the dev-mode instance proxy.
  it('JSON decoration escapes quotes through the complete helper (CU-102)', async () => {
    const w = await mountAll(['app-2026-07-18.log     {"user":"a\'b","n":5}']);
    const highlight = (w.vm as unknown as Record<string, unknown>).highlightJson as
      | ((text: string) => string)
      | undefined;
    expect(typeof highlight, 'highlightJson is exposed as a script-setup binding').toBe(
      'function',
    );

    const html = highlight!('{"user":"a\'b <i>","n":5,"ok":true,"gone":null}');
    // Decoration survives: key + all four value classes still emitted.
    expect(html).toContain('<span class="json-key">');
    expect(html).toContain('<span class="json-string">');
    expect(html).toContain('<span class="json-number">');
    expect(html).toContain('<span class="json-boolean">');
    expect(html).toContain('<span class="json-null">');
    // Every quote from the line arrives escaped — &quot; AND &#39; are the
    // two entities the old 3-entity pre-pass dropped (RED AT PARENT).
    expect(html).toContain('&quot;user&quot;');
    expect(html).toContain('&#39;');
    expect(html).toContain('&lt;i&gt;');
    expect(html).not.toMatch(/<span class="json-key">"/);
    w.unmount();
  });

  // Companion to the DOM-level "CU-102 legs" pin below, asserted on the STRING
  // fed to v-html (this file's own doctrine: the DOM re-serializes entities
  // back to characters, hiding the law). Entity-exact coverage of both non-JSON
  // legs: markup between two decorated tokens (loop leg) and an apostrophe
  // after the final token (tail leg). Mutation proof: stripping either leg's
  // escapeHtml call reddens this test and the DOM-level pin.
  it('inter-match and trailing fragments both route through escapeHtml', async () => {
    const w = await mountAll(['app-2026-07-18.log     {"a":1}']);
    const highlight = (w.vm as unknown as Record<string, unknown>).highlightJson as
      | ((text: string) => string)
      | undefined;
    expect(typeof highlight).toBe('function');

    const html = highlight!('{"a":1 <bad> "b":"x" tail\'y}');
    // Loop leg: raw text between matches arrives escaped, never as live markup.
    expect(html).toContain('&lt;bad&gt;');
    expect(html).not.toContain('<bad>');
    // Tail leg: text after the final match escapes the apostrophe entity.
    expect(html).toContain('tail&#39;y');
    expect(html).not.toContain("tail'y");
    w.unmount();
  });

  it('markup payload in a log line stays inert text (regression pin)', async () => {
    const w = await mountAll([
      'app-2026-07-18.log     {"xss":"<img src=x onerror=alert(1)>"}',
    ]);
    const pre = w.find('[data-testid="logs-output"]');
    expect(pre.element.querySelectorAll('img')).toHaveLength(0);
    expect(pre.text()).toContain('{"xss":"<img src=x onerror=alert(1)>"}');
    w.unmount();
  });

  // Banked w11L9 minor: the two escapeHtml legs that carry the PLAIN TEXT
  // between (and after) the JSON matches had zero teeth — both existing pins
  // put the payload INSIDE a matched value, so deleting either leg still
  // passed. Payloads before AND after a real JSON pair hit both legs; mutation
  // proof: stripping either leg's escapeHtml lands live markup in the sink.
  it('markup payloads in the NON-JSON legs around a match stay inert text (CU-102 legs)', async () => {
    const w = await mountAll([
      'app-2026-07-18.log     <img src=x onerror=alert(1)> {"a": 1} <img src=y onerror=alert(2)>',
    ]);
    const pre = w.find('[data-testid="logs-output"]');
    // Inter-match leg + trailing leg both escaped: no live elements from either.
    expect(pre.element.querySelectorAll('img')).toHaveLength(0);
    expect(pre.text()).toContain('<img src=x onerror=alert(1)>');
    expect(pre.text()).toContain('<img src=y onerror=alert(2)>');
    // The JSON decoration itself still rendered (this is not a "no matches"
    // vacuous pass).
    expect(pre.element.querySelector('.json-key')).not.toBeNull();
    expect(pre.element.querySelector('.json-number')).not.toBeNull();
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// ui-admin-066 (S-admin-041): the wall-clock hour cycle follows the
// configured locale (config.locale, already threaded into this page).
// Canonical `en` = operator default = 24-hour syslog order; an explicit
// regional tag keeps its CLDR cycle, so `en-US` is the 12-hour override.
// ---------------------------------------------------------------------------
describe('Admin LogsPage — locale-aware timestamps (ui-admin-066)', () => {
  // A fixed non-today instant so the row also carries its compact date; the
  // assertions below derive the expected local fields from the same Date,
  // so the test holds in any CI timezone.
  const ISO = '2026-07-18T07:09:44.079957+00:00';
  const at = new Date(ISO);
  const hh = String(at.getHours()).padStart(2, '0');
  const hour12 = String(at.getHours() % 12 || 12);
  const period = at.getHours() >= 12 ? 'PM' : 'AM';

  it('canonical en (and the no-config default) renders 24-hour syslog-style order', async () => {
    const expected = `2026-07-18 ${hh}:09:44.079957`; // YYYY-MM-DD HH:mm:ss.micros
    for (const locale of ['en', undefined]) {
      const w = await mountSingle(
        [`[${ISO}] http.INFO: en order`],
        'app-2026-07-18.log',
        locale === undefined ? undefined : { locale },
      );
      const text = outText(w);
      expect(text).toContain(expected);
      expect(text).not.toMatch(/(AM|PM)/); // no day-period in 24-hour order
      w.unmount();
    }
  });

  it('en-US override renders 12-hour order with the day period', async () => {
    const w = await mountSingle(
      [`[${ISO}] http.INFO: us order`],
      'app-2026-07-18.log',
      { locale: 'en-US' },
    );
    const text = outText(w);
    expect(text).toContain(`2026-07-18 ${hour12}:09:44.079957${period}`);
    w.unmount();
  });

  it('catalog locales render 24-hour order (pt_BR tag normalized for Intl)', async () => {
    const w = await mountSingle(
      [`[${ISO}] http.INFO: br order`],
      'app-2026-07-18.log',
      { locale: 'pt_BR' },
    );
    const text = outText(w);
    expect(text).toContain(`2026-07-18 ${hh}:09:44.079957`);
    expect(text).not.toMatch(/(AM|PM)/);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// CU-116 (review ui__webux #11/#12): the background-poll discipline. A failed
// tick keeps what is on screen, marks the toolbar, and toasts at most once per
// streak; the announcement channel is the delta note, not the whole log body.
// ---------------------------------------------------------------------------
describe('Admin LogsPage — background-poll discipline (CU-116)', () => {
  /** List always fine; tail-all succeeds `okRounds` times, then fails forever. */
  function makeFlakyClient(okRounds: number, linesForRound?: (n: number) => string[]) {
    let tails = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') {
        return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      }
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        tails++;
        if (tails > okRounds) throw new Error('tail down');
        return {
          files: ['app.log'],
          lines: linesForRound ? linesForRound(tails) : ['line A', 'line B'],
          truncated: false,
        };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    return { get, tailCount: () => tails };
  }
  const retarget = (w: ReturnType<typeof mountPage>, lines: number) => {
    // Any change of the Lines select re-runs the (non-manual) read path.
    w.findAllComponents(Select)[1].vm.$emit('update:modelValue', lines);
    return flushPromises();
  };

  it('a failed background re-read keeps the visible tail and marks the toolbar', async () => {
    const { get } = makeFlakyClient(1);
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(w.find('[data-testid="logs-output"]').text()).toContain('line A');
    await retarget(w, 1000); // background tick → fails
    expect(w.find('[data-testid="logs-output"]').text(), 'tail preserved').toContain('line A');
    expect(w.findComponent(EmptyState).exists(), 'pane NOT blanked').toBe(false);
    expect(w.find('.admin-logs__poll-error').text()).toContain('Last update failed at');
    w.unmount();
  });

  it('toasts once per failure streak, not once per 5s tick', async () => {
    const { get } = makeFlakyClient(1);
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const errToasts = () => toasts.toasts.filter((t) => t.message === 'tail down').length;
    expect(errToasts()).toBe(0);
    await retarget(w, 1000); // streak starts → exactly one toast
    expect(errToasts()).toBe(1);
    await retarget(w, 1500); // second tick, same streak
    await retarget(w, 2000); // third tick — the old code had toasted 3 times here
    expect(errToasts(), 'stream suppressed within the streak').toBe(1);
    w.unmount();
  });

  it('a manual Retry toasts even mid-streak, and a fresh streak re-alerts', async () => {
    const { get } = makeFlakyClient(1);
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const errToasts = () => toasts.toasts.filter((t) => t.message === 'tail down').length;
    await retarget(w, 1000); // background → toast 1
    const refreshBtn = w.findAllComponents(Button).find((b) => b.text().includes('Refresh'));
    await refreshBtn!.trigger('click'); // manual inside the streak → toast 2
    await flushPromises();
    expect(errToasts()).toBe(2);
    w.unmount();
  });

  it('success clears the failure mark and the next streak starts alerting again', async () => {
    let failNext = false;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        if (failNext) throw new Error('tail down');
        return { files: ['app.log'], lines: ['line A'], truncated: false };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    failNext = true;
    await retarget(w, 1000);
    expect(w.find('.admin-logs__poll-error').exists()).toBe(true);
    failNext = false;
    await retarget(w, 1500); // recovery
    expect(w.find('.admin-logs__poll-error').exists(), 'note cleared on success').toBe(false);
    failNext = true;
    await retarget(w, 2000); // NEW streak → toasts again (not muted by the old one)
    expect(toasts.toasts.filter((t) => t.message === 'tail down').length).toBe(2);
    w.unmount();
  });

  it('the log body is no longer a live region; the delta note is (CU-116 #12)', async () => {
    const { get } = makeFlakyClient(99, (n) => (n === 1 ? ['line A'] : ['line A', 'line B']));
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    const pre = w.find('[data-testid="logs-output"]');
    expect(pre.attributes('aria-live'), 'blanket live region removed').toBeUndefined();
    expect(w.find('[data-testid="logs-update-note"]').exists(), 'quiet until something arrives').toBe(false);
    await retarget(w, 1000);
    expect(w.find('[data-testid="logs-update-note"]').text()).toBe('1 new line');
    w.unmount();
  });
});

/**
 * phlix-ui-admin-017 — the tail read was unsequenced: flipping the selected file
 * while the previous file's tail was still in flight let the OLD file's response
 * land on top of the newer selection's pane (and its failure could toast, stamp
 * the poll-error note, and release the spinner that belonged to the newer run).
 * refresh() now runs the tail through a useSequencedFetch lane: the (file,
 * lineCount) pair is captured at entry and only the newest run may write state.
 */
describe('Admin LogsPage — sequenced tails (admin-017)', () => {
  /**
   * The FIRST app.log tail is held pending (the admin flips to it and away
   * again before it returns); err.log's tail resolves immediately, so the held
   * run is guaranteed to be the older one by the time it lands.
   */
  function makeSequencedClient() {
    let settleApp: ((value: unknown) => void) | undefined;
    let failApp: ((error: unknown) => void) | undefined;
    let heldOnce = false;
    const get = vi.fn((endpoint: string, params?: Record<string, string>): Promise<unknown> => {
      if (endpoint === '/api/v1/admin/logs') {
        return Promise.resolve({
          files: [
            { name: 'app.log', size: 1, modified_at: 't' },
            { name: 'err.log', size: 2, modified_at: 't' },
          ],
        });
      }
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        return Promise.resolve({ files: ['app.log', 'err.log'], lines: ['merged line'], truncated: false });
      }
      if (endpoint === '/api/v1/admin/logs/tail') {
        if (params?.file === 'app.log' && !heldOnce) {
          heldOnce = true;
          return new Promise((resolve, reject) => {
            settleApp = resolve;
            failApp = reject;
          });
        }
        return Promise.resolve({
          file: params?.file,
          lines: [`tail of ${params?.file} @ ${params?.lines}`],
          truncated: false,
        });
      }
      return Promise.reject(new Error(`unexpected ${endpoint}`));
    });
    const client = { get } as unknown as ApiClient;
    return { client, landApp: () => settleApp!, rejectApp: () => failApp! };
  }

  it('an older file tail cannot overwrite the newer file pane (admin-017)', async () => {
    const { client, landApp } = makeSequencedClient();
    const w = mountPage(client);
    await flushPromises();

    // Flip to app.log (held) … then to err.log (immediate, so it lands first).
    w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'app.log');
    await flushPromises();
    w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'err.log');
    await flushPromises();
    expect(w.find('[data-testid="logs-output"]').text()).toContain('tail of err.log');

    // … then the app.log tail resolves LATE. It is stale and must not land.
    landApp()({ file: 'app.log', lines: ['LATE app.log tail'], truncated: false });
    await flushPromises();

    const output = w.find('[data-testid="logs-output"]').text();
    expect(output).toContain('tail of err.log');
    expect(output, 'stale app.log tail discarded').not.toContain('LATE app.log tail');
    w.unmount();
  });

  it('a stale tail failure must not toast, stamp the poll note, or error the pane (admin-017)', async () => {
    const { client, rejectApp } = makeSequencedClient();
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();

    w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'app.log');
    await flushPromises();
    w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'err.log');
    await flushPromises();

    rejectApp()(new Error('late tail boom'));
    await flushPromises();

    expect(
      toasts.toasts.some((t) => t.message === 'late tail boom'),
      'stale failure silenced',
    ).toBe(false);
    expect(w.find('.admin-logs__poll-error').exists(), 'no stale poll-error stamp').toBe(false);
    expect(w.find('[data-testid="logs-output"]').text()).toContain('tail of err.log');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// ui-admin-031 / ui-admin-055 — tail-follow discipline. The pane used to write
// scrollTop = scrollHeight on EVERY apply(): a reader scrolling up into
// history was yanked back to the bottom by the next 5s tick, and even an idle
// poll (arrived===0) replaced the array, re-diffing up to 2000 v-html rows.
// Autoscroll is now earned by sitting within AT_TAIL_PX of the bottom (or by
// a deliberate re-view, which replaces the content the old position belonged
// to); off-tail arrivals wait behind a "Jump to latest" button, and a same-
// view no-op poll keeps the old array identity.
// ---------------------------------------------------------------------------
describe('Admin LogsPage — tail-follow discipline (ui-admin-031/055)', () => {
  /** script-setup binding, unwrapped through the dev-mode instance proxy. */
  function linesArray(w: ReturnType<typeof mountPage>): string[] {
    return (w.vm as unknown as Record<string, unknown>).lines as string[];
  }

  /**
   * Give the <pre> deterministic scroll geometry (jsdom reports 0/0 and its
   * own scrollTop slot is not what the component contract needs pinned).
   */
  function stubPaneScroll(
    w: ReturnType<typeof mountPage>,
    m: { scrollHeight: number; clientHeight: number; scrollTop: number },
  ): { top: number } {
    const el = w.find('[data-testid="logs-output"]').element as HTMLElement;
    const stub = { top: m.scrollTop };
    Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => m.scrollHeight });
    Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => m.clientHeight });
    Object.defineProperty(el, 'scrollTop', {
      configurable: true,
      get: () => stub.top,
      set: (v: number) => {
        stub.top = v;
      },
    });
    return stub;
  }

  /**
   * Combined-view client: tail N returns rounds[N] — always a FRESH array
   * with those contents, so an identity claim is a real same-reference pin,
   * not an artifact of the mock reusing one object.
   */
  function makeGrowingClient(rounds: string[][]) {
    let tails = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') {
        return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      }
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        const lines = rounds[Math.min(tails, rounds.length - 1)];
        tails++;
        return { files: ['app.log'], lines: [...lines], truncated: false };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    return { get, tailCount: () => tails };
  }

  it('a no-op poll over the same view keeps the lines array identity (ui-admin-055)', async () => {
    const { get, tailCount } = makeGrowingClient([['line A', 'line B']]);
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    const before = linesArray(w);
    expect(before).toEqual(['line A', 'line B']);

    const refreshBtn = w.findAllComponents(Button).find((b) => b.text().includes('Refresh'))!;
    await refreshBtn.trigger('click');
    await flushPromises();

    expect(tailCount(), 'the re-read actually happened').toBe(2);
    expect(linesArray(w), 'nothing arrived → the old array survives untouched').toBe(before);
    expect(outText(w)).toContain('line A'); // content still on screen
    w.unmount();
  });

  it('an off-tail reader keeps their position across a 5s tick; arrivals raise Jump to latest (ui-admin-031)', async () => {
    vi.useFakeTimers();
    const { get } = makeGrowingClient([['A', 'B'], ['A', 'B', 'C']]);
    const w = mountPage({ get } as unknown as ApiClient);
    await vi.advanceTimersByTimeAsync(0); // flush mount

    // Scrolled to the TOP of a tall pane: 1000 - 0 - 200 = 800px off the tail.
    const stub = stubPaneScroll(w, { scrollHeight: 1000, clientHeight: 200, scrollTop: 0 });
    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);

    expect(stub.top, 'the tick did NOT yank the reader to the bottom').toBe(0);
    expect(outText(w), 'the new line still arrived in the model').toContain('C');
    const jump = w.find('[data-testid="logs-jump-latest"]');
    expect(jump.exists(), 'the missed arrival is surfaced').toBe(true);
    expect(jump.text()).toContain('Jump to latest');
    expect(jump.text()).toContain('1 new line');

    // Pressing it pins the pane to the bottom and retires the affordance.
    await jump.trigger('click');
    expect(stub.top).toBe(1000);
    expect(w.find('[data-testid="logs-jump-latest"]').exists()).toBe(false);
    w.unmount();
  });

  it('a tail-following poll still autoscrolls (the earned case)', async () => {
    vi.useFakeTimers();
    const { get } = makeGrowingClient([['A', 'B'], ['A', 'B', 'C']]);
    const w = mountPage({ get } as unknown as ApiClient);
    await vi.advanceTimersByTimeAsync(0);

    // 1000 - 800 - 200 = 0px from the bottom → within threshold, tail earned.
    const stub = stubPaneScroll(w, { scrollHeight: 1000, clientHeight: 200, scrollTop: 800 });
    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);

    expect(stub.top, 'the follower is kept pinned to the newest line').toBe(1000);
    expect(w.find('[data-testid="logs-jump-latest"]').exists(), 'nothing was missed').toBe(false);
    w.unmount();
  });

  it('scrolling back down by hand retires the Jump to latest affordance', async () => {
    vi.useFakeTimers();
    const { get } = makeGrowingClient([['A', 'B'], ['A', 'B', 'C']]);
    const w = mountPage({ get } as unknown as ApiClient);
    await vi.advanceTimersByTimeAsync(0);

    const stub = stubPaneScroll(w, { scrollHeight: 1000, clientHeight: 200, scrollTop: 0 });
    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(w.find('[data-testid="logs-jump-latest"]').exists()).toBe(true);

    // The reader scrolls back to within AT_TAIL_PX of the bottom themselves.
    stub.top = 960; // 1000 - 960 - 200 = 40 → at the tail
    await w.find('[data-testid="logs-output"]').trigger('scroll');
    expect(w.find('[data-testid="logs-jump-latest"]').exists(), 'affordance retired').toBe(false);
    w.unmount();
  });

  it('a deliberate re-view (file switch) pins to the bottom even when scrolled up', async () => {
    let fileTails = 0;
    const get = vi.fn(async (endpoint: string, params?: Record<string, string>) => {
      if (endpoint === '/api/v1/admin/logs') {
        return { files: [{ name: 'app.log', size: 1, modified_at: 't' }] };
      }
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        return { files: ['app.log'], lines: ['A', 'B'], truncated: false };
      }
      if (endpoint === '/api/v1/admin/logs/tail') {
        fileTails++;
        return { file: params?.file, lines: [`x${fileTails}`, `y${fileTails}`], truncated: false };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();

    const stub = stubPaneScroll(w, { scrollHeight: 1000, clientHeight: 200, scrollTop: 0 });
    w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'app.log');
    await flushPromises();

    // The old scroll position belonged to the replaced view: re-views pin.
    expect(stub.top, 're-view lands at the bottom').toBe(1000);
    expect(w.find('[data-testid="logs-jump-latest"]').exists(), 'no missed-arrival debt').toBe(false);
    expect(outText(w)).toContain('x1');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// ui-admin-069 (phlix-ui__admin::S-admin-042) — client-side TEXT + LEVEL
// narrowing over the fetched tail. The filter is a view on the ONE render path
// S-admin-024 left behind: every 5s tick lands in `lines`, is processed into
// `processedLines`, and reaches the DOM only through `filteredLines` — so a
// tick can neither bypass nor reset an active filter. The tick pins below
// therefore drive a real interval under fake timers (the estate pattern)
// instead of filtering once and calling that survival.
// ---------------------------------------------------------------------------
describe('Admin LogsPage — client-side text and level filter (ui-admin-069)', () => {
  /** Combined-view fixture tail: four parseable rows across two files. */
  const TAIL = [
    'app-2026-07-18.log     [2026-07-18T07:09:44.079957+00:00] http.INFO: Library scan finished',
    'app-2026-07-18.log     [2026-07-18T07:09:45.000000+00:00] http.ERROR: Uncaught RuntimeException in dispatch',
    'plugins-2026-07-18.log [2026-07-18T07:09:46.000000+00:00] anilist.WARNING: rate limit nearing',
    'app-2026-07-18.log     [2026-07-18T07:09:47.000000+00:00] http.DEBUG: heartbeat tick',
  ];
  /** Round two: the same window plus one DEBUG and one ERROR arrival. */
  const TAIL_PLUS = [
    ...TAIL,
    'app-2026-07-18.log     [2026-07-18T07:09:52.000000+00:00] http.DEBUG: heartbeat tick later',
    'app-2026-07-18.log     [2026-07-18T07:09:53.000000+00:00] http.ERROR: dispatch boom on the socket',
  ];

  /** List + combined-tail client whose Nth tail read answers rounds[N]. */
  function makeFilterClient(rounds: string[][]) {
    let tails = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/logs') {
        return { files: [{ name: 'app-2026-07-18.log', size: 1, modified_at: 't' }] };
      }
      if (endpoint === '/api/v1/admin/logs/tail-all') {
        const round = rounds[Math.min(tails, rounds.length - 1)];
        tails++;
        return { files: ['app-2026-07-18.log'], lines: [...round], truncated: false };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    return { get, tailCount: () => tails };
  }

  /**
   * Flush under whatever clock the test runs on. VTU's `flushPromises` resolves
   * through `setImmediate`, which fake timers also own — so a fake-timer test
   * that awaits it waits on a clock nothing advances. The tick pins therefore
   * flush by advancing the fake clock to zero (which drains microtasks too);
   * real-timer pins keep the plain `flushPromises`.
   */
  type Flush = () => Promise<unknown>;
  const realFlush: Flush = () => flushPromises();
  const fakeFlush: Flush = () => vi.advanceTimersByTimeAsync(0);

  async function mountFilter(rounds: string[][], flush: Flush = realFlush) {
    const client = makeFilterClient(rounds);
    const w = mountPage({ get: client.get } as unknown as ApiClient);
    await flush();
    return { w, client };
  }

  function filterInput(w: ReturnType<typeof mountPage>) {
    // ui-design-028 (S-design-022) rotation: Input.vue binds inheritAttrs:false
    // and re-lands non-prop attrs (data-*, …) on the native <input>, not the
    // wrapper div — so the testid is now ON the control, not an ancestor. The
    // wrapper-tripwire pin in "the text input narrows…" locks the placement.
    return w.find('input[data-testid="logs-filter-text"]');
  }
  /** The field's live value — what a tick must never overwrite. */
  function filterInputValue(w: ReturnType<typeof mountPage>): string {
    return (filterInput(w).element as unknown as HTMLInputElement).value;
  }
  async function setFilterText(w: ReturnType<typeof mountPage>, value: string, flush: Flush = realFlush) {
    await filterInput(w).setValue(value);
    await flush();
  }
  function toneChip(w: ReturnType<typeof mountPage>, tone: string) {
    const chip = w.findAllComponents(Chip).find((c) => c.text().trim() === tone);
    expect(chip, `a ${tone} level chip is rendered`).toBeTruthy();
    return chip!;
  }
  async function clickTone(w: ReturnType<typeof mountPage>, tone: string, flush: Flush = realFlush) {
    await toneChip(w, tone).find('button').trigger('click');
    await flush();
  }
  /** Deterministic off-tail geometry for the <pre> (jsdom reports 0/0). */
  function stubOffTail(w: ReturnType<typeof mountPage>): void {
    const el = w.find('[data-testid="logs-output"]').element as HTMLElement;
    let top = 0;
    Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => 1000 });
    Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => 200 });
    Object.defineProperty(el, 'scrollTop', {
      configurable: true,
      get: () => top,
      set: (v: number) => {
        top = v;
      },
    });
  }

  it('the text input narrows the rendered set with no second wire read', async () => {
    const { w, client } = await mountFilter([TAIL]);
    expect(rowCount(w)).toBe(4);
    expect(w.findAllComponents(Input), 'exactly one filter field').toHaveLength(1);
    // ui-design-028 tripwire: the consumer's data-testid lands on the native
    // control, NOT the wrapper div; the wrapper keeps the class (the layout
    // rule `.admin-logs__filter-field { flex: … }` still styles the root).
    const wrapper = w.find('.admin-logs__filter-field');
    expect(wrapper.exists(), 'class still lands on the root wrapper (Vue 3 does not exempt it under inheritAttrs:false)').toBe(true);
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toContain('phlix-input');
    expect(wrapper.attributes('data-testid'), 'testid must not land on the wrapper div').toBeUndefined();
    expect(filterInput(w).attributes('data-testid')).toBe('logs-filter-text');
    expect(filterInput(w).classes(), 'the layout class must stay on the wrapper, not the control').not.toContain('admin-logs__filter-field');
    const readsBefore = client.tailCount();

    await setFilterText(w, 'dispatch');
    expect(rowCount(w), 'only the matching row survives').toBe(1);
    expect(outText(w)).toContain('Uncaught RuntimeException');
    expect(outText(w)).not.toContain('Library scan');
    expect(client.tailCount(), 'narrowing is client-side over the fetched tail').toBe(readsBefore);

    await setFilterText(w, 'DISPATCH');
    expect(rowCount(w), 'matching is case-insensitive').toBe(1);

    // The query runs against the row's VISIBLE text, not its markup: every
    // badged row's HTML carries the class token, so a markup word matching
    // anything would prove the filter is searching formatLine's spans.
    await setFilterText(w, 'log-badge');
    expect(
      w.find('[data-testid="logs-filter-empty"]').exists(),
      'markup tokens are not searchable text',
    ).toBe(true);
    await setFilterText(w, '');

    await setFilterText(w, 'anilist');
    expect(rowCount(w), 'the channel column is searchable').toBe(1);
    expect(outText(w)).toContain('rate limit nearing');

    await setFilterText(w, '   ');
    expect(rowCount(w), 'whitespace is not a filter').toBe(4);
    w.unmount();
  });

  it('level chips narrow to the selected tone, union across chips, and toggle off', async () => {
    const { w } = await mountFilter([TAIL]);
    await clickTone(w, 'ERROR');
    expect(rowCount(w)).toBe(1);
    expect(outText(w)).toContain('Uncaught RuntimeException');

    await clickTone(w, 'WARNING');
    expect(rowCount(w), 'two active chips are a union').toBe(2);
    expect(outText(w)).toContain('rate limit nearing');

    await clickTone(w, 'ERROR');
    expect(rowCount(w)).toBe(1);
    expect(outText(w)).not.toContain('Uncaught');

    await clickTone(w, 'WARNING');
    expect(rowCount(w), 'no active chip narrows nothing').toBe(4);
    w.unmount();
  });

  it('the CRITICAL chip narrows on the badge TONE, so ALERT and EMERGENCY ride with it', async () => {
    const { w } = await mountFilter([
      [
        'app-2026-07-18.log     [2026-07-18T07:09:44.000000+00:00] http.CRITICAL: critical one',
        'app-2026-07-18.log     [2026-07-18T07:09:45.000000+00:00] http.ALERT: alert two',
        'app-2026-07-18.log     [2026-07-18T07:09:46.000000+00:00] http.EMERGENCY: emergency three',
        'app-2026-07-18.log     [2026-07-18T07:09:47.000000+00:00] http.INFO: info four',
      ],
    ]);
    await clickTone(w, 'CRITICAL');
    expect(rowCount(w), 'the chip covers the tone the badges already collapse to').toBe(3);
    expect(outText(w)).not.toContain('info four');
    w.unmount();
  });

  it('a line the parser gives no level is hidden while any chip is active', async () => {
    const { w } = await mountFilter([
      [
        ...TAIL,
        'app-2026-07-18.log     #0 /var/www/app/Http.php(42): dispatch()',
      ],
    ]);
    expect(rowCount(w)).toBe(5);
    await clickTone(w, 'ERROR');
    expect(rowCount(w), 'a level-less stack frame is not silently promoted to ERROR').toBe(1);
    expect(outText(w)).toContain('Uncaught RuntimeException');
    w.unmount();
  });

  it('text and level filters compose with AND, and the count line names the narrowing', async () => {
    const { w } = await mountFilter([TAIL]);
    await setFilterText(w, 'dispatch');
    expect(rowCount(w), 'the text alone keeps the matching ERROR row').toBe(1);
    expect(w.find('[data-testid="logs-filtered-count"]').text()).toBe('Showing 1 of 4 lines');
    await clickTone(w, 'WARNING');
    // The arms COMPOSE (AND): the WARNING row does not carry the text, so
    // nothing survives — an empty state, not a union.
    expect(w.find('[data-testid="logs-filter-empty"]').exists(), 'AND of the two arms').toBe(true);
    expect(w.find('[data-testid="logs-filtered-count"]').text()).toBe('Showing 0 of 4 lines');
    await clickTone(w, 'ERROR');
    expect(rowCount(w), 'the ERROR row matches BOTH arms').toBe(1);
    expect(outText(w)).toContain('Uncaught RuntimeException');
    expect(w.find('[data-testid="logs-filtered-count"]').text()).toBe('Showing 1 of 4 lines');
    w.unmount();
  });

  it('an over-narrow filter shows the empty-result state, and clearing restores every row', async () => {
    const { w } = await mountFilter([TAIL]);
    await setFilterText(w, 'no-such-token-anywhere');
    const empty = w.find('[data-testid="logs-filter-empty"]');
    expect(empty.exists(), 'the empty-result state renders').toBe(true);
    expect(empty.text()).toContain('No log lines match this filter');
    expect(w.find('[data-testid="logs-output"]').exists(), 'the pane is replaced, not left stale').toBe(false);
    expect(w.find('[data-testid="logs-filtered-count"]').text()).toBe('Showing 0 of 4 lines');

    await empty.find('[data-testid="logs-clear-filter-empty"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-testid="logs-filter-empty"]').exists()).toBe(false);
    expect(filterInputValue(w)).toBe('');
    expect(rowCount(w)).toBe(4);
    w.unmount();
  });

  it('an active level filter SURVIVES a 5s tick: the new window renders through it', async () => {
    vi.useFakeTimers();
    const { w } = await mountFilter([TAIL, TAIL_PLUS], fakeFlush);
    await clickTone(w, 'ERROR', fakeFlush);
    expect(rowCount(w)).toBe(1);

    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);

    const text = outText(w);
    expect(rowCount(w), 'the tick delivered a second ERROR row through the filter').toBe(2);
    expect(text).toContain('dispatch boom');
    expect(text, 'the tick did NOT bypass the filter').not.toContain('heartbeat tick');
    expect(text).not.toContain('Library scan');
    expect(
      toneChip(w, 'ERROR').find('button').attributes('aria-pressed'),
      'the tick did NOT reset the chip',
    ).toBe('true');
    w.unmount();
  });

  it('a text filter survives a tick AND the tick announces visible arrivals only', async () => {
    vi.useFakeTimers();
    const { w } = await mountFilter([TAIL, TAIL_PLUS], fakeFlush);
    await setFilterText(w, 'heartbeat', fakeFlush);
    expect(rowCount(w)).toBe(1);

    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);

    expect(rowCount(w), 'the new matching line arrived').toBe(2);
    expect(outText(w)).toContain('heartbeat tick later');
    expect(outText(w), 'the non-matching arrival stays hidden').not.toContain('dispatch boom');
    // Two lines arrived on the wire, ONE is on screen: the delta note is the
    // tick's user-visible voice, so it counts through the filter too.
    expect(w.find('[data-testid="logs-update-note"]').text()).toBe('1 new line');
    expect(filterInputValue(w), 'the tick did NOT reset the text filter').toBe('heartbeat');
    w.unmount();
  });

  it('an off-tail reader under an active filter is debt-free for hidden arrivals', async () => {
    vi.useFakeTimers();
    const { w } = await mountFilter([TAIL, TAIL_PLUS], fakeFlush);
    await clickTone(w, 'WARNING', fakeFlush);
    stubOffTail(w);

    w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await vi.advanceTimersByTimeAsync(5000);

    expect(
      w.find('[data-testid="logs-jump-latest"]').exists(),
      'nothing the reader can actually see arrived',
    ).toBe(false);
    expect(rowCount(w)).toBe(1);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// ui-admin-069 (S-admin-042) — the structural half of the pins. A behavioral
// suite cannot see a filter that was quietly bypassed on one of the two paths
// that reach this pane (render + tick), so the shape itself is pinned here on
// comment-stripped source, and the new copy is pinned to the catalog across all
// seven bundles (ADMIN_ADOPTION.md every-or-none law).
// ---------------------------------------------------------------------------
describe('Admin LogsPage — filter structure and i18n (ui-admin-069)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const pageSrc = readFileSync(join(here, 'LogsPage.vue'), 'utf8');

  /** Strip HTML + JS block + whole-line // comments (the handCodedRails
   *  idiom): prose ABOUT a table must not satisfy a pin that checks a table is
   *  USED — the shell-017 lesson, where a comment naming the table let a
   *  hardcoded duplicate of it pass the lane's own source assertion. */
  function stripComments(src: string): string {
    return src
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
  }
  const code = stripComments(pageSrc);
  const count = (needle: string): number => code.split(needle).length - 1;

  const FILTER_KEYS = [
    'filterLabel',
    'filterPlaceholder',
    'levelsLabel',
    'levelChip',
    'clearFilters',
    'noMatchesTitle',
    'noMatchesHint',
    'filteredCount',
  ] as const;

  const CATALOGS: Array<[string, Record<string, Record<string, string>>]> = [
    ['en', DEFAULT_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['de', DE_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['es', ES_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['fr', FR_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['it', IT_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['ja', JA_MESSAGES as unknown as Record<string, Record<string, string>>],
    ['pt_BR', PT_BR_MESSAGES as unknown as Record<string, Record<string, string>>],
  ];

  it('the pane renders the FILTERED set, not the processed set', () => {
    expect(code).toContain('v-for="line in filteredLines"');
    expect(
      code,
      'the render path must not be rewired back onto the unfiltered set',
    ).not.toContain('v-for="line in processedLines"');
  });

  it('the filter narrows the processed set through ONE parse path', () => {
    // The narrowing is a view over the existing pipeline, not a second one.
    expect(code).toContain('processedLines.value.filter(');
    // One definition + one call site: a third `processLine(` would be a forked
    // parser, which is exactly the second render path this seat forbids.
    expect(count('processLine('), 'processLine definition + its single call site').toBe(2);
  });

  it('the chip tones are DERIVED from the badge tone table, never re-listed', () => {
    expect(code).toContain('Object.values(LEVEL_TONE)');
    expect(
      code,
      'a hardcoded duplicate of the tone vocabulary is banned (shell-017)',
    ).not.toMatch(/\[\s*'(?:debug|info|notice|warning|error|critical|alert|emergency)'\s*,\s*'(?:debug|info|notice|warning|error|critical|alert|emergency)'/);
    // And the tone map is declared exactly once — no byte-identical twin.
    expect(count("debug: 'debug'"), 'LEVEL_TONE is declared once').toBe(1);
  });

  it('the tick path re-applies the SAME predicate the render path uses', () => {
    // definition + the filteredLines computed + refresh()'s arrival accounting.
    // Drop the apply-path call and this reddens by name, alongside the
    // behavioral "tick announces visible arrivals only" pin.
    expect(count('linePassesFilter('), 'the tick must route through the filter').toBe(3);
  });

  it('every filter string routes through t() and resolves in all seven bundles', () => {
    for (const key of FILTER_KEYS) {
      expect(code, `admin.logs.${key} must render through t()`).toContain(`t('admin.logs.${key}'`);
      for (const [name, catalog] of CATALOGS) {
        const value = catalog.admin?.[`logs.${key}`];
        expect(typeof value, `${name}: admin.logs.${key} is missing`).toBe('string');
        expect((value as string).trim().length, `${name}: admin.logs.${key} is empty`).toBeGreaterThan(0);
      }
    }
  });

  it('the English catalog copy is the anchor the screen renders', () => {
    expect(DEFAULT_MESSAGES.admin['logs.filterLabel']).toBe('Filter (client-side)');
    expect(DEFAULT_MESSAGES.admin['logs.filterPlaceholder']).toBe('Search the lines on screen');
    expect(DEFAULT_MESSAGES.admin['logs.levelsLabel']).toBe('Levels');
    expect(DEFAULT_MESSAGES.admin['logs.levelChip']).toBe('Show only {level} lines');
    expect(DEFAULT_MESSAGES.admin['logs.clearFilters']).toBe('Clear filters');
    expect(DEFAULT_MESSAGES.admin['logs.noMatchesTitle']).toBe('No log lines match this filter');
    expect(DEFAULT_MESSAGES.admin['logs.filteredCount']).toBe('Showing {shown} of {total} lines');
  });

  it('a consumer messages override reaches the rendered filter chrome', async () => {
    const { client } = makeRenderClient({ tailAll: ['[2026-07-18T07:09:44.000000+00:00] http.INFO: one'] });
    const w = mountPage(client, {
      messages: {
        admin: {
          'logs.filterLabel': 'OVERRIDE-LABEL',
          'logs.levelsLabel': 'OVERRIDE-LEVELS',
          'logs.clearFilters': 'OVERRIDE-CLEAR',
        },
      },
    });
    await flushPromises();
    expect(w.text(), 'the field label is catalog-bound').toContain('OVERRIDE-LABEL');
    expect(w.text(), 'the chip group label is catalog-bound').toContain('OVERRIDE-LEVELS');
    await w.find('input[data-testid="logs-filter-text"]').setValue('zzz');
    await flushPromises();
    expect(w.text(), 'the clear action is catalog-bound').toContain('OVERRIDE-CLEAR');
    w.unmount();
  });
});
