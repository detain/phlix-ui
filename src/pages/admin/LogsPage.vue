<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin LogsPage (RA.1) — view & tail the server log files, ported from the
 * deleted React `LogsPage` onto the `@phlix/ui` primitives. Lists `.log` files,
 * tails the selected one (or all merged), and can auto-refresh every 5s. Errors
 * surface as toasts; the view pins to the newest lines; timers clear on unmount.
 */
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import { AdminLogsApi, ALL_LOGS, type LogFile } from '../../api/admin/logs';
import { useToastStore } from '../../stores/useToastStore';
import { plural, pluralCount } from '../../utils/plural';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import { useMessages } from '../../composables/useMessages';
import Select from '../../components/ui/Select.vue';
import Input from '../../components/ui/Input.vue';
import Chip from '../../components/ui/Chip.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Switch from '../../components/ui/Switch.vue';
import Button from '../../components/ui/Button.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import type { SelectOptionInput } from '../../components/ui/listbox';

const LINE_OPTIONS = [200, 500, 1000, 2000];
const AUTO_REFRESH_MS = 5000;

// ---------------------------------------------------------------------------
// Log levels — the full Monolog/PSR-3 set. Some collapse onto a shared badge
// "tone" (colour) since we only carry five badge palettes.
type LogLevel =
  | 'debug'
  | 'info'
  | 'notice'
  | 'warning'
  | 'error'
  | 'critical'
  | 'alert'
  | 'emergency';

type LevelTone = 'debug' | 'info' | 'warning' | 'error' | 'critical';

/** Map each Monolog level onto one of the five badge colour tones. */
const LEVEL_TONE: Record<LogLevel, LevelTone> = {
  debug: 'debug',
  info: 'info',
  notice: 'info',
  warning: 'warning',
  error: 'error',
  critical: 'critical',
  alert: 'critical',
  emergency: 'critical',
};

// Fallback keyword detection (severity-descending) for lines we can't parse
// structurally — e.g. bare stack-trace continuations without a Monolog header.
const LOG_LEVEL_PATTERNS: ReadonlyArray<readonly [LogLevel, RegExp]> = [
  ['critical', /\b(critical|crit|alert|emerg)\b/i],
  ['error', /\b(error|err)\b/i],
  ['warning', /\b(warning|warn)\b/i],
  ['notice', /\bnotice\b/i],
  ['info', /\binfo\b/i],
  ['debug', /\bdebug\b/i],
];

/**
 * Strip the rotation date suffix from a log filename.
 * Monolog rotates with a HYPHEN separator (`app-2026-07-18.log`); older files
 * used a dot (`app.2026-07-18.log`). Accept both → "app".
 */
function stripDateFromFilename(filename: string): string {
  return filename.replace(/[.-]\d{4}-\d{2}-\d{2}\.log$/, '');
}

/**
 * Detect syslog log level from a log line.
 * Only searches the syslog prefix (first 100 chars) to avoid false matches
 * when the message content happens to contain level keywords.
 */
function detectLogLevel(line: string): LogLevel | null {
  const prefix = line.slice(0, 100);
  for (const [level, pattern] of LOG_LEVEL_PATTERNS) {
    if (pattern.test(prefix)) {
      return level;
    }
  }
  return null;
}

/**
 * Remove trailing empty JSON array " []" from a line.
 */
function stripEmptyJson(line: string): string {
  return line.replace(/\s+\[\]$/, '');
}

/**
 * Apply basic JSON syntax highlighting to text.
 * Returns HTML string with <span> elements wrapping highlighted tokens.
 *
 * CU-102 (ui__secaudit #2): this pass used to escape ONLY `< > &` inline and
 * interpolate the captured fragments into the span markup as-is — `"` and `'`
 * rode straight through, a hand-rolled copy of the escaping law that the
 * file's own complete 5-entity {@link escapeHtml} already enforces (UI-m19).
 * The walk now runs over the RAW text and every fragment — the inter-match
 * text and each captured key/value — goes through escapeHtml. The sink is
 * v-html (:557): with a whole-fragment escape there is no character from the
 * log line that can open a tag or land inside a markup quote; the span
 * classes stay fixed strings. Visual text is unchanged (`&quot;` renders as a
 * quote), the span taxonomy (json-key/json-string/json-boolean/json-null/
 * json-number) is preserved, and `formatLine` keeps feeding the raw message.
 */
function highlightJson(text: string): string {
  // Match JSON-like segments: "key": value patterns (over the raw text — the
  // escaping moved from a pre-pass into every emitted fragment).
  const pattern = /("([^"]+)":\s*)("(?:[^"\\]|\\.)*"|\d+\.?\d*|true|false|null)/g;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text)) !== null) {
    out += escapeHtml(text.slice(last, m.index));
    // keyPart (m[1]) includes the quoted key and colon.
    let highlightedValue: string;
    if (m[3].startsWith('"')) {
      // String value
      highlightedValue = `<span class="json-string">${escapeHtml(m[3])}</span>`;
    } else if (m[3] === 'true' || m[3] === 'false') {
      highlightedValue = `<span class="json-boolean">${escapeHtml(m[3])}</span>`;
    } else if (m[3] === 'null') {
      highlightedValue = `<span class="json-null">${escapeHtml(m[3])}</span>`;
    } else {
      // The value alternation leaves only numbers here (was: !isNaN branch).
      highlightedValue = `<span class="json-number">${escapeHtml(m[3])}</span>`;
    }
    out += `<span class="json-key">${escapeHtml(m[1])}</span>` + highlightedValue;
    last = m.index + m[0].length;
  }
  out += escapeHtml(text.slice(last));
  return out;
}

export interface ProcessedLine {
  level: LogLevel | null;
  content: string;
  /**
   * The row's visible text with no markup (see {@link plainLine}) — what the
   * client-side text filter searches. Carried per row rather than re-derived:
   * a 5s tick re-runs the narrowing over the whole window and must not pay for
   * a second strip of every row.
   */
  text: string;
  /**
   * Stable v-for render key (ui-admin-028): a content fingerprint, with an
   * ordinal suffix only when two identical rows collide in the same pass.
   * Content-derived, so a row keeps its key across polls even after the
   * tail window slides — the keyed diff reuses DOM nodes instead of
   * re-patching every v-html row on every 5s refresh.
   */
  key: string;
}

interface RawLine {
  /** The original, untouched log line (useful for tooltips/debugging). */
  raw: string;
  /** Epoch milliseconds parsed from the ISO timestamp; NaN when absent/unparseable. */
  timestamp: number;
  /** Formatted local time string for display. */
  localTime: string;
  /** Source log file, date-stripped (from the tail-all column or the selection). */
  source: string;
  /** Monolog channel (e.g. "http"), rendered as its own badge. */
  channel: string;
  level: LogLevel | null;
  /** The message body, with timestamp/channel/level/inline-prefix removed. */
  message: string;
}

/**
 * Escape HTML special characters. Both quote families are covered because the
 * output is concatenated into HTML strings fed to `v-html`: text position is
 * safe without them, single-quoted attribute interpolation would not be
 * (UI-m19; enforced repo-wide by `__tests__/escape-html-quotes.test.ts`).
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Level badge HTML. `level` is a controlled enum, but we escape defensively.
 * The colour comes from the mapped tone; the text shows the true level.
 */
function getLevelBadgeHtml(level: LogLevel): string {
  const tone = LEVEL_TONE[level] ?? 'debug';
  return `<span class="log-badge log-badge--${tone}">${escapeHtml(level.toUpperCase())}</span>`;
}

/**
 * Channel badge HTML. The channel is derived from raw log text, so it MUST be
 * HTML-escaped before it reaches `v-html`.
 */
function getChannelBadgeHtml(channel: string): string {
  return `<span class="log-badge log-badge--channel">${escapeHtml(channel)}</span>`;
}

/** Normalize a Phlix config locale tag for Intl: `pt_BR` → `pt-BR`; empty or
 *  absent degrades to the canonical operator English (`en`), mirroring the
 *  error-catalog law in `src/i18n/errors.ts` (unknown tag ⇒ English). */
function intlTag(locale: string | null | undefined): string {
  const tag = (locale ?? '').trim().replace(/_/g, '-');
  return tag === '' ? 'en' : tag;
}

/** Cached hour-cycle resolution per Intl tag. `config.locale` is a config-time
 *  value (no runtime switch), so this sees at most a couple of tags per mount. */
const HOUR_CYCLE_BY_TAG = new Map<string, 'h12' | 'h23'>();

/**
 * The hour cycle Intl should apply for a tag (ui-admin-066). Phlix's canonical
 * `en` is the OPERATOR default and means 24-hour syslog order (`h23`), even
 * though CLDR resolves bare `en` to 12-hour — operators read `HH:mm:ss`
 * everywhere else. An explicit regional tag keeps its CLDR cycle, so `en-US`
 * remains the available 12-hour override; the six catalog locales
 * (`de`/`fr`/`es`/`it`/`pt_BR`/`ja`) all resolve to 24-hour today. A
 * malformed tag degrades to the canonical English view, like the
 * error-catalog law.
 */
function hourCycleForTag(tag: string): 'h12' | 'h23' {
  const hit = HOUR_CYCLE_BY_TAG.get(tag);
  if (hit) return hit;
  let cycle: 'h12' | 'h23' = 'h23';
  if (tag !== 'en') {
    try {
      const resolved = new Intl.DateTimeFormat(tag, { hour: 'numeric' }).resolvedOptions()
        .hourCycle;
      cycle = resolved === 'h11' || resolved === 'h12' ? 'h12' : 'h23';
    } catch {
      cycle = 'h23';
    }
  }
  HOUR_CYCLE_BY_TAG.set(tag, cycle);
  return cycle;
}

/** Cached wall-clock formatters keyed `tag|hourCycle` (ui-admin-028 render
 *  law: every cache-missed line is formatted, so never rebuild Intl per line). */
const TIME_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function timeFormatter(tag: string, hourCycle: 'h12' | 'h23'): Intl.DateTimeFormat {
  const key = `${tag}|${hourCycle}`;
  let fmt = TIME_FORMATTERS.get(key);
  if (!fmt) {
    const opts: Intl.DateTimeFormatOptions = {
      hourCycle,
      // Syslog pads the hour field; the 12-hour view keeps the legacy bare hour.
      hour: hourCycle === 'h23' ? '2-digit' : 'numeric',
      minute: '2-digit',
      second: '2-digit',
    };
    try {
      fmt = new Intl.DateTimeFormat(tag, opts);
    } catch {
      fmt = new Intl.DateTimeFormat('en', { ...opts, hourCycle: 'h23', hour: '2-digit' });
    }
    TIME_FORMATTERS.set(key, fmt);
  }
  return fmt;
}

/**
 * Format an ISO timestamp for display in the viewer's LOCAL timezone, with the
 * hour cycle taken from the configured locale (ui-admin-066).
 *
 * 24-hour locales (including canonical `en`) render syslog-style order
 * `HH:mm:ss.<micros>`; 12-hour ones (e.g. the `en-US` override) keep the
 * legacy `h:mm:ss.<micros>AM/PM`. When the entry's local date is not today, a
 * compact `YYYY-MM-DD ` prefix is prepended (ISO date order, unchanged).
 * Sub-second precision is preserved from the RAW ISO string (JS `Date`
 * truncates to milliseconds, so we splice the original micro-/nanoseconds
 * back in). This is deliberately the one place that owns the wall-clock
 * format, so it is easy to tweak.
 *
 * @param d   the already-parsed Date (its offset came from the raw string).
 * @param iso the raw ISO string, used only to recover fractional seconds.
 * @param now injectable "today" reference (defaults to real now).
 * @param locale the configured UI locale (`config.locale`, already threaded
 *   into this page); absent/unknown ⇒ canonical `en` ⇒ 24-hour.
 */
function formatLocalTimestamp(
  d: Date,
  iso: string,
  now: Date = new Date(),
  locale: string | null | undefined = 'en',
): string {
  if (isNaN(d.getTime())) return iso;

  // Recover the full fractional seconds from the raw string (Date loses them).
  const fracMatch = iso.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/);
  const frac = fracMatch ? `.${fracMatch[1]}` : '';

  const tag = intlTag(locale);
  const hourCycle = hourCycleForTag(tag);
  const timeParts = timeFormatter(tag, hourCycle).formatToParts(d);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    timeParts.find((p) => p.type === type)?.value ?? '';
  const period = hourCycle === 'h12' ? part('dayPeriod') : '';
  const time = `${part('hour')}:${part('minute')}:${part('second')}${frac}${period}`;

  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return time;

  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
  return `${date} ${time}`;
}

/** Inline `[LEVEL] YYYY-MM-DD HH:MM:SS(.mmm) ` prefix some legacy lines carry. */
const INLINE_LEVEL_PREFIX =
  /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;

/**
 * Parse a single log line into a structured {@link RawLine}.
 *
 * Handles both shapes identically:
 *  - single-file:  `[2026-07-18T07:09:44.079957+00:00] http.DEBUG: msg [ctx]`
 *  - tail-all:     `app-2026-07-18.log     [2026-07-18T…] http.DEBUG: msg [ctx]`
 *    (the server glues a `sprintf('%-22s %s', file, line)` filename column on).
 *
 * @param fallbackSource used as the source when no filename column is present
 *   (i.e. the single-file view's selected file), so `source` is populated in
 *   both shapes.
 * @param locale the configured UI locale driving the timestamp hour cycle
 *   (ui-admin-066); defaults to the canonical operator `en` (24-hour).
 */
function processLine(
  line: string,
  fallbackSource = '',
  isCombined = false,
  locale: string | null | undefined = 'en',
): RawLine {
  const raw = line;
  let cleaned = stripEmptyJson(line);

  // 1. Peel off the tail-all filename column. In the combined "All logs" view the
  //    server prepends a padded `sprintf('%-22s %s', file, line)` filename to
  //    EVERY line — INCLUDING bracket-less continuation lines (stack traces that
  //    inherit the previous entry's timestamp). Strip the leading `\S+\.log`
  //    token unconditionally in combined mode — NOT gated on a following `[` — so
  //    the column is consumed for continuation lines too and never leaks into the
  //    message. Single-file lines carry no column, so we never strip there.
  let source = fallbackSource;
  if (isCombined) {
    const fileMatch = cleaned.match(/^(\S+\.log)\s+/i);
    if (fileMatch) {
      source = stripDateFromFilename(fileMatch[1]);
      cleaned = cleaned.slice(fileMatch[0].length);
    }
  }

  // 2. Fully consume the ISO timestamp bracket (offset/fraction included).
  //    Lines with no parseable timestamp keep NaN so they can never chain-merge
  //    with each other (see the |Δts| ≤ 1000ms combine check below).
  let timestamp = NaN;
  let localTime = '';
  const tsMatch = cleaned.match(/^\[([^\]]+)\]\s*/);
  if (tsMatch) {
    const iso = tsMatch[1];
    // The raw string already carries its offset (e.g. +00:00) — do NOT add 'Z'.
    const d = new Date(iso);
    if (!isNaN(d.getTime())) {
      timestamp = d.getTime();
      localTime = formatLocalTimestamp(d, iso, new Date(), locale);
    } else {
      localTime = iso;
    }
    cleaned = cleaned.slice(tsMatch[0].length);
  }

  // 3. Split `channel.LEVEL:` into a channel + level, stripping it from the msg.
  let channel = '';
  let level: LogLevel | null = null;
  const clMatch = cleaned.match(
    /^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i,
  );
  if (clMatch) {
    channel = clMatch[1];
    level = clMatch[2].toLowerCase() as LogLevel;
    cleaned = cleaned.slice(clMatch[0].length);
  }

  // 4. Defensively strip a redundant inline `[LEVEL] datetime ` message prefix.
  cleaned = cleaned.replace(INLINE_LEVEL_PREFIX, '');

  // 5. Only fall back to keyword sniffing for lines we couldn't parse.
  if (level === null && channel === '') {
    level = detectLogLevel(cleaned);
  }

  return { raw, timestamp, localTime, source, channel, level, message: cleaned.trim() };
}

/**
 * Build the display HTML for a processed line.
 *
 * Layout: `source  localTime  [channel] [LEVEL]: message`, where `channel` and
 * `LEVEL` are separate badges (never duplicated as plain text). Every fragment
 * derived from raw log text is HTML-escaped before it reaches `v-html`:
 * `source`/`channel` via {@link escapeHtml}, the message via {@link highlightJson}
 * (which escapes every fragment through {@link escapeHtml}). This is the XSS
 * boundary for log content.
 *
 * @param combinedSources overrides `info.source` when several files' identical
 *   lines were merged into one row (comma-joined source list).
 */
function formatLine(info: RawLine, combinedSources?: string): string {
  const sourceStr = combinedSources ?? info.source;
  const sourceHtml = sourceStr ? `${escapeHtml(sourceStr)} ` : '';
  const timeHtml = info.localTime ? `${escapeHtml(info.localTime)} ` : '';
  const channelHtml = info.channel ? `${getChannelBadgeHtml(info.channel)} ` : '';
  const levelHtml = info.level ? `${getLevelBadgeHtml(info.level)}: ` : '';
  // highlightJson escapes every fragment itself (CU-102) — pass the raw
  // message (no double-escape).
  const messageHtml = info.message ? highlightJson(info.message) : '';
  return `${sourceHtml}${timeHtml}${channelHtml}${levelHtml}${messageHtml}`;
}

/**
 * The row's PLAIN text — the same columns {@link formatLine} lays out, minus
 * every span and entity. ui-admin-069 (S-admin-042) needs it because the
 * client-side filter searches what the reader SEES: matching against
 * `formatLine`'s HTML would let a query like 'debug' or 'span' hit the badge
 * markup of a row that carries no DEBUG badge at all. Layout parity is what
 * makes the text pin honest — source, local time, channel, level and message
 * are the five things rendered.
 */
function plainLine(info: RawLine, combinedSources?: string): string {
  const sourceStr = combinedSources ?? info.source;
  return [sourceStr, info.localTime, info.channel, info.level ?? '', info.message]
    .filter((part) => part !== '')
    .join(' ');
}

/**
 * 32-bit FNV-1a content fingerprint in base36, salted with the length so
 * distinct rows practically never collide. Cheap enough to run over every
 * rendered row; the per-line pass caches the result on the rendered entry.
 */
function contentFingerprint(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${(h >>> 0).toString(36)}:${text.length}`;
}

/**
 * ui-admin-028 render-cost cure: a line's parse + decorate result depends
 * only on the raw text and the view context (selected file / combined mode,
 * the configured locale, plus the viewer's LOCAL calendar day —
 * `formatLocalTimestamp` bakes a "today or not" date prefix into every row,
 * so the context rolls over once
 * per day and cached rows re-render after local midnight), so each distinct
 * line is processed once per context. A background poll mostly re-delivers
 * the same window — cache hits skip the regex/Date/escapeHtml/highlightJson
 * walk entirely. Size-evicted so a long-lived tail cannot grow it unbounded;
 * rebuilt whenever the context changes.
 */
interface RenderedLine {
  info: RawLine;
  /** `formatLine(info)` — this line's row HTML when it stands alone. */
  single: string;
  /** `plainLine(info)` — the same row with no markup, for the text filter. */
  plain: string;
  /** {@link contentFingerprint} of {@link single}. */
  fingerprint: string;
}
const RENDER_CACHE_MAX = 6000; // headroom over the 2000-line window ceiling
let renderCache = new Map<string, RenderedLine>();
let renderCacheContext = '';

const props = defineProps<{
  /** Inject a pre-built API for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminLogsApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();
// ui-admin-069: the filter chrome is the page's first catalog-bound surface
// (src/i18n/ADMIN_ADOPTION.md — the admin body-copy carve-out is retired; this
// step adopts the copy IT introduces, it is not the page's full sweep).
const { t } = useMessages();

const files = ref<LogFile[]>([]);
const selected = ref<string>('');
const lineCount = ref<number>(200);
const lines = ref<string[]>([]);
const truncated = ref(false);
const loading = ref(false);
const listLoading = ref(true);
const listError = ref<string | null>(null);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const CONTENT_LOAD_ERROR = "Couldn’t read log";
const contentError = ref<string | null>(null);

const preEl = ref<HTMLElement | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;

// ---------------------------------------------------------------------------
// ui-admin-031 — tail-follow discipline. The pane used to write
// `scrollTop = scrollHeight` on EVERY apply(), so a reader scrolling up into
// history was yanked back to the bottom by the next 5s tick. Autoscroll is
// now earned: it fires only while the viewport sits within AT_TAIL_PX of the
// bottom (or the pane has not mounted yet — the first fill still pins to the
// newest line). Arrivals that land while the reader is off-tail accumulate
// in missedLines and raise a "Jump to latest" affordance instead; scrolling
// back down by hand retires it. A deliberate re-view (file or line-count
// change) is not a poll: it pins to the bottom like before, since the old
// scroll position belongs to content that is being replaced.
// ---------------------------------------------------------------------------
const AT_TAIL_PX = 40;
const missedLines = ref(0);
/** `${file}|${count}` of the last applied view — a change means a re-view, not a poll. */
let appliedView: string | null = null;

/** True when the pane's viewport is within AT_TAIL_PX of its bottom edge. */
function isAtTail(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= AT_TAIL_PX;
}

function onPreScroll(): void {
  if (preEl.value && isAtTail(preEl.value)) missedLines.value = 0;
}

function jumpToLatest(): void {
  if (preEl.value) preEl.value.scrollTop = preEl.value.scrollHeight;
  missedLines.value = 0;
}

/**
 * phlix-ui-admin-017 — sequencing lanes for the two request streams.
 * The list and the tail are different endpoints on different cadences, so
 * each gets its own generation lane (a fresh list read must never cancel an
 * in-flight tail and vice versa). Without sequencing, flipping the selected
 * file while a tail was in flight let the older file's response — or its
 * rejection — land on the newer view: stale lines under a fresh heading, a
 * stale error toast, the spinner released by the wrong run.
 */
const listFetch = useSequencedFetch();
const tailFetch = useSequencedFetch();

const fileOptions = computed<SelectOptionInput[]>(() => {
  if (files.value.length === 0) return [{ value: '', label: '(no log files)' }];
  return [
    { value: ALL_LOGS, label: 'All logs (combined)' },
    ...files.value.map((f) => ({ value: f.name, label: stripDateFromFilename(f.name) })),
  ];
});

/**
 * The render context (ui-admin-028): everything a line's parse + decorate
 * result depends on besides the line itself — the selected file / combined
 * mode, the configured locale, plus the viewer's LOCAL calendar day.
 *
 * `formatLocalTimestamp` bakes a "today or not" date prefix into every row, so
 * the context rolls over once per day and cached rows re-render after local
 * midnight. Local components, NOT toISOString (UTC), so the rebuild lands on
 * the same boundary the formatter uses. The configured locale (ui-admin-066)
 * joins it: it is config-time, so this only makes the cache-context law
 * explicit — the baked hour cycle changes with the tag, never mid-mount.
 *
 * ui-admin-069 lifted this out of the computed so the 5s tick's apply path can
 * judge an arriving line through the SAME parse the render path uses — one
 * pipeline, not a second hand-rolled sniff of the raw text.
 */
function viewContext(): {
  isCombined: boolean;
  fallbackSource: string;
  localeKey: string;
  context: string;
} {
  const isCombined = selected.value === ALL_LOGS;
  // In the single-file view the lines carry no filename column, so seed the
  // source from the selected file; the combined view leaves it to the column.
  const fallbackSource =
    selected.value && selected.value !== ALL_LOGS ? stripDateFromFilename(selected.value) : '';
  const now = new Date();
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const localeKey = config?.locale ?? 'en';
  return {
    isCombined,
    fallbackSource,
    localeKey,
    context: `${isCombined ? 'all' : 'file'}|${fallbackSource}|${dayKey}|${localeKey}`,
  };
}

/**
 * Parse + decorate one raw line, through the size-evicted per-context cache
 * (ui-admin-028 render-cost law: a background poll mostly re-delivers the same
 * window, so a cache hit skips the regex/Date/escapeHtml/highlightJson walk
 * entirely; rebuilt whenever the context changes, evicted wholesale so a
 * long-lived tail cannot grow it unbounded).
 */
function renderLine(l: string): RenderedLine {
  const { isCombined, fallbackSource, localeKey, context } = viewContext();
  if (context !== renderCacheContext) {
    renderCache = new Map();
    renderCacheContext = context;
  }
  const hit = renderCache.get(l);
  if (hit) return hit;
  const info = processLine(l, fallbackSource, isCombined, localeKey);
  const single = formatLine(info);
  const entry: RenderedLine = {
    info,
    single,
    plain: plainLine(info),
    fingerprint: contentFingerprint(single),
  };
  if (renderCache.size >= RENDER_CACHE_MAX) renderCache.clear();
  renderCache.set(l, entry);
  return entry;
}

/** Computed processed log lines with deduplication and level badges */
const processedLines = computed<ProcessedLine[]>(() => {
  const rawLines = lines.value.map(renderLine);
  const result: ProcessedLine[] = [];
  const ordinals = new Map<string, number>();
  const pushRow = (line: RenderedLine, combinedSources?: string): void => {
    const standalone = combinedSources === undefined;
    const content = standalone ? line.single : formatLine(line.info, combinedSources);
    const text = standalone ? line.plain : plainLine(line.info, combinedSources);
    const base = standalone ? line.fingerprint : contentFingerprint(content);
    const seen = ordinals.get(base) ?? 0;
    ordinals.set(base, seen + 1);
    result.push({
      level: line.info.level,
      content,
      text,
      key: seen === 0 ? base : `${base}#${seen}`,
    });
  };
  let i = 0;
  while (i < rawLines.length) {
    const line = rawLines[i];
    if (Number.isNaN(line.info.timestamp) && line.info.source === '') {
      pushRow(line);
      i++;
      continue;
    }
    const group: RenderedLine[] = [line];
    const groupSources = new Set<string>([line.info.source]);
    let lastTs = line.info.timestamp;
    let j = i + 1;
    while (j < rawLines.length) {
      const next = rawLines[j];
      if (
        Math.abs(next.info.timestamp - lastTs) <= 1000 &&
        next.info.message === line.info.message &&
        !groupSources.has(next.info.source)
      ) {
        group.push(next);
        groupSources.add(next.info.source);
        lastTs = next.info.timestamp;
        j++;
      } else {
        break;
      }
    }
    if (group.length === 1) {
      pushRow(line);
    } else {
      const sources = [...new Set(group.map((l) => l.info.source))].sort().join(', ');
      pushRow(line, sources);
    }
    i = j;
  }
  return result;
});
const lineOptions = computed<SelectOptionInput[]>(() => LINE_OPTIONS.map((n) => ({ value: n, label: String(n) })));

// ---------------------------------------------------------------------------
// ui-admin-069 (S-admin-042) — client-side narrowing over the fetched tail.
// The wire has no filter parameter: the server hands back the last N lines of
// one file (or of every file merged) and that window is what the pane holds.
// So the filter is a VIEW on the render path, never a second read and never a
// second parse: `filteredLines` narrows `processedLines` and is the ONLY set
// the <pre> iterates. That placement is also what makes the filter survive a
// 5s tick — a poll replaces `lines`, the computed re-narrows the new window,
// and the filter state is untouched by anything the fetch does. The tick's own
// arrival accounting routes through the SAME predicate, so the delta note and
// the missed-arrival debt count only lines the reader can actually see.
// ---------------------------------------------------------------------------

/** Free-text query, lower-cased and trimmed: the filter's text arm. */
const filterText = ref('');
/** Badge tones the reader switched on. Empty set = no level narrowing. */
const activeTones = ref<Set<LevelTone>>(new Set());

/**
 * The chip vocabulary, DERIVED from {@link LEVEL_TONE} rather than listed
 * beside it: the chips must offer exactly the five badge palettes the rows can
 * render, so a sixth tone added to the badge map appears as a chip with no
 * extra edit — and the CRITICAL chip honestly covers the alert/emergency rows
 * that already collapse onto that tone. (A hand-copied list here would be a
 * second source of truth for one fact — the shell-017 law.)
 */
const CHIP_TONES: readonly LevelTone[] = [...new Set(Object.values(LEVEL_TONE))];

const filterQuery = computed(() => filterText.value.trim().toLowerCase());

/** True when either arm of the filter can exclude a row. */
const filterActive = computed(() => filterQuery.value !== '' || activeTones.value.size > 0);

/**
 * Does one row survive the active filter? ONE predicate, called from the
 * render computed AND from the poll's apply path — the two consumers of this
 * page must never disagree about what is visible.
 *
 * A row the parser gave no level (a bare stack frame, a wrapped continuation)
 * is hidden while any chip is active: it is not an INFO line and not an ERROR
 * line, and quietly promoting it into whichever chip the reader picked would
 * put a row on screen that no badge supports.
 */
function linePassesFilter(level: LogLevel | null, text: string): boolean {
  if (activeTones.value.size > 0) {
    if (level === null || !activeTones.value.has(LEVEL_TONE[level])) return false;
  }
  const q = filterQuery.value;
  return q === '' || text.toLowerCase().includes(q);
}

/** The rows the pane renders: the processed window, narrowed by the filter. */
const filteredLines = computed<ProcessedLine[]>(() =>
  filterActive.value
    ? processedLines.value.filter((row) => linePassesFilter(row.level, row.text))
    : processedLines.value,
);

function toggleTone(tone: LevelTone): void {
  const next = new Set(activeTones.value);
  if (next.has(tone)) next.delete(tone);
  else next.add(tone);
  activeTones.value = next;
}

/** Back to the whole fetched tail — the empty state's one action. */
function clearFilters(): void {
  filterText.value = '';
  activeTones.value = new Set();
}

async function loadList(): Promise<void> {
  listLoading.value = true;
  listError.value = null;
  // admin-017: only the newest list read may replace `files` / prune the
  // selection; a superseded response discards its whole continuation.
  await listFetch.run(() => api.list(), {
    apply: (list) => {
      files.value = list;
      if (list.length > 0 && selected.value === '') selected.value = ALL_LOGS;
      // ui-admin-039: after a server log rotation the selected file can vanish
      // from the list while the dropdown still points at it and the pane keeps
      // a stale tail. Prune a stale selection back to the combined view (the
      // selection watcher then re-tails so the pane stays truthful).
      if (
        selected.value !== '' &&
        selected.value !== ALL_LOGS &&
        !list.some((f) => f.name === selected.value)
      ) {
        selected.value = ALL_LOGS;
      }
    },
    fail: (e) => {
      listError.value = wireErrorLine(e, 'Couldn’t list logs.', config?.locale);
      toasts.error(listError.value);
    },
    settle: () => {
      listLoading.value = false;
    },
  });
}

/** CU-116: timestamp label of the most recent failed read (null = healthy). */
const pollFailedAt = ref<string | null>(null);
/** CU-116: consecutive-failure counter — only the 0→1 transition toasts. */
let failureStreak = 0;
/** CU-116 (webux #12): delta announcement replacing the <pre>-wide aria-live. */
const updateNote = ref('');

/**
 * CU-116 (review ui__webux #11/#12) — the background-poll discipline:
 *   • a failed tick NEVER blanks what is already on screen: last-good lines
 *     stay, a small timestamped toolbar note says the update failed, and the
 *     full-pane EmptyState is reserved for the honest case (nothing loaded).
 *   • toasts fire for interactive attempts (`manual` — the Refresh/Retry
 *     buttons) or the FIRST failure of a background streak. A 5s auto-refresh
 *     failure used to toast every tick forever; the UI-M18 stack cap only hid
 *     the stream behind eviction, it did not stop it.
 *   • success clears the failure state and announces the DELTA (count of
 *     lines new since the previous read) through the small status element —
 *     the blanket `aria-live` on the <pre> used to re-announce every visible
 *     byte on every tick (webux #12).
 *
 * phlix-ui-admin-017 adds the sequencing lane: the tail request is captured
 * for one (file, lineCount) view at entry, and only the newest run may write
 * lines/toast/release the spinner. Flipping files mid-flight no longer lets
 * the older file's tail — or its failure — render under the newer selection.
 */
async function refresh(manual = false): Promise<void> {
  const file = selected.value;
  if (file === '') return;
  const count = lineCount.value;
  loading.value = true;
  await tailFetch.run(
    // Both tail shapes carry lines+truncated; the pane only consumes those, so
    // the lane is typed on the structural join instead of the file/tail union.
    async (): Promise<{ lines: string[]; truncated: boolean }> =>
      file === ALL_LOGS ? api.tailAll(count) : api.tail(file, count),
    {
      apply: (res) => {
        // ui-admin-031: a change of the (file, lineCount) pair is a deliberate
        // re-view, not a poll — the reader's old scroll position belongs to the
        // content being replaced, so the pane pins to the bottom like the first
        // fill does. Same view + new response is the auto-refresh case.
        const view = `${file}|${count}`;
        const reView = view !== appliedView;
        appliedView = view;
        const prev = new Set(lines.value);
        let arrived = 0;
        let arrivedVisible = 0;
        for (const l of res.lines) {
          if (prev.has(l)) continue;
          arrived++;
          // ui-admin-069: the tick judges every arriving line through the
          // SAME predicate the render path uses, so the delta note and the
          // missed-arrival debt track visible arrivals. That tracking is an
          // APPROXIMATION, though: it runs on the line's STANDALONE
          // projection, while the pane renders the MERGED one. In the
          // combined view a cross-file merge inserts ", <source>" between the
          // source and time columns, so a query that straddles that boundary
          // can match standalone yet miss merged — and the reverse (a merged
          // row matches while its standalone line does not). The
          // announcement channel can therefore disagree with the pane by the
          // straddling rows; the rendered set itself stays correct, because
          // filteredLines narrows the merged text. Deriving arrivedVisible
          // from the post-write filtered rows would close the gap — a
          // behavior change, left as a follow-on.
          const row = renderLine(l);
          if (linePassesFilter(row.info.level, row.plain)) arrivedVisible++;
        }
        // ui-admin-055: a no-op poll over the same view keeps the OLD array
        // identity. Nothing arrived, so the whole row list (up to 2000
        // v-html-highlighted rows) must not re-diff just because the wire
        // handed back a fresh reference with the same contents.
        if (arrived > 0 || reView) lines.value = res.lines;
        truncated.value = res.truncated;
        contentError.value = null;
        pollFailedAt.value = null;
        failureStreak = 0;
        // The FIRST fill of an empty pane is not an arrival — there is nothing to
        // have missed. Only re-reads over existing content announce a delta.
        updateNote.value = arrivedVisible > 0 && prev.size > 0
          ? `${arrivedVisible} new ${plural(arrivedVisible, { one: 'line', other: 'lines' })}`
          : '';
        // ui-admin-031: autoscroll is earned. Follow the tail only when the
        // reader was already within AT_TAIL_PX of the bottom (measured on the
        // PRE-update layout — the DOM has not re-rendered yet), or this is a
        // re-view / a pane that has not mounted (both pin, as before). An
        // off-tail reader keeps their position; the arrivals wait in
        // missedLines behind the "Jump to latest" button.
        const el = preEl.value;
        if (reView || el === null || isAtTail(el)) {
          missedLines.value = 0;
          void nextTick(() => {
            if (preEl.value) preEl.value.scrollTop = preEl.value.scrollHeight;
          });
        } else {
          missedLines.value += arrivedVisible;
        }
      },
      fail: (e) => {
        const msg = wireErrorLine(e, CONTENT_LOAD_ERROR, config?.locale);
        if (lines.value.length === 0) {
          // Nothing to preserve — the pane-level error state is the honest view.
          contentError.value = msg;
        }
        pollFailedAt.value = new Date().toLocaleTimeString();
        if (manual || failureStreak === 0) {
          toasts.error(msg);
        }
        failureStreak++;
      },
      settle: () => {
        loading.value = false;
      },
    },
  );
}


function stopTimer(): void {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function syncTimer(): void {
  stopTimer();
  if (autoRefresh.value && selected.value !== '') {
    timer = setInterval(() => void refresh(), AUTO_REFRESH_MS);
  }
}

// ---------------------------------------------------------------------------
// Visibility-aware polling: pause auto-refresh when the tab is hidden and
// resume it when the tab becomes visible again (if conditions still met).
// ---------------------------------------------------------------------------

function handleVisibilityChange(): void {
  if (document.hidden) {
    stopTimer();
  } else {
    // ui-admin-039: resume through syncTimer, which stops any live interval
    // before arming — the bare re-arm used to stack a second 5s interval
    // whenever the tab flipped visible while one was still running.
    syncTimer();
  }
}

const autoRefresh = ref(false);

watch([selected, lineCount], () => void refresh());
watch([autoRefresh, selected, lineCount], syncTimer);

onMounted(() => {
  loadList();
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onBeforeUnmount(() => {
  stopTimer();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>

<template>
  <section class="admin-logs" aria-labelledby="logs-heading">
    <header class="admin-logs__head">
      <h1 id="logs-heading" class="admin-logs__title">Logs</h1>
    </header>

    <PageHint :links="adminPageHelp.logs.links" :details="adminPageHelp.logs.details">
      Read the server's log files to troubleshoot problems. Pick a file with the
      <strong>File</strong> menu (or <strong>All logs</strong> to merge them), set how many recent
      lines to show with <strong>Lines</strong>, and press <strong>Refresh</strong> to reload.
      Turn on <strong>Auto-refresh</strong> to keep the newest entries streaming in every few
      seconds.
    </PageHint>

    <div class="admin-logs__controls">
      <label class="admin-logs__field">
        <span class="admin-logs__label">File</span>
        <Select v-model="selected" :options="fileOptions" label="Log file" />
      </label>
      <label class="admin-logs__field">
        <span class="admin-logs__label">Lines</span>
        <Select
          :model-value="lineCount"
          :options="lineOptions"
          label="Line count"
          @update:model-value="(v) => (lineCount = Number(v))"
        />
      </label>
      <Button variant="outline" size="sm" :loading="loading" :disabled="selected === ''" @click="() => void refresh(true)">
        Refresh
      </Button>
      <Switch v-model="autoRefresh" label="Auto-refresh (5s)" class="admin-logs__toggle" />
    </div>

    <!-- ui-admin-069 (S-admin-042): client-side narrowing over the window that
         is already on screen. It is a VIEW filter, not a query: the wire has no
         filter parameter, so the label says what it narrows and the count line
         below says how much survives. Neither arm re-reads the tail, and a 5s
         tick re-narrows the NEW window through the same predicate — the filter
         is never reset by arriving. -->
    <div class="admin-logs__filterbar">
      <Input
        v-model="filterText"
        class="admin-logs__filter-field"
        data-testid="logs-filter-text"
        :label="t('admin.logs.filterLabel')"
        :placeholder="t('admin.logs.filterPlaceholder')"
      />
      <div class="admin-logs__levels" role="group" :aria-label="t('admin.logs.levelsLabel')">
        <span class="admin-logs__label">{{ t('admin.logs.levelsLabel') }}</span>
        <div class="admin-logs__chips">
          <Chip
            v-for="tone in CHIP_TONES"
            :key="tone"
            :selected="activeTones.has(tone)"
            :aria-label="t('admin.logs.levelChip', { level: tone.toUpperCase() })"
            @update:selected="() => toggleTone(tone)"
          >{{ tone.toUpperCase() }}</Chip>
        </div>
      </div>
    </div>

    <p v-if="filterActive" class="admin-logs__filtered" data-testid="logs-filtered-count">
      {{ t('admin.logs.filteredCount', { shown: filteredLines.length, total: processedLines.length }) }}
    </p>

    <!-- CU-116 (webux #11): failed background ticks leave the visible tail alone
         and mark themselves here instead of blanking the pane and toasting. -->
    <p v-if="pollFailedAt" class="admin-logs__poll-error" role="status">
      Last update failed at {{ pollFailedAt }} — showing the most recent successful read.
    </p>
    <!-- CU-116 (webux #12): the compact announcement channel — a line COUNT,
         not the log body. -->
    <p v-if="updateNote" class="admin-logs__update" role="status" data-testid="logs-update-note">
      {{ updateNote }}
    </p>
    <!-- ui-admin-031: an off-tail reader is never yanked to the bottom by a
         poll; the arrivals they did not see wait behind this button, and
         scrolling back down by hand (or pressing it) retires it. Inserted
         BEFORE the loading/EmptyState/pre v-else chain so the chain stays
         contiguous. -->
    <Button
      v-if="missedLines > 0"
      class="admin-logs__jump"
      variant="outline"
      size="sm"
      left-icon="arrow-down"
      data-testid="logs-jump-latest"
      @click="jumpToLatest"
    >
      Jump to latest ({{ missedLines }} new {{ plural(missedLines, { one: 'line', other: 'lines' }) }})
    </Button>

    <p v-if="truncated" class="admin-logs__truncated" role="note">
      Showing the most recent {{ pluralCount(lineCount, 'line', 'lines') }}
      ({{ selected === ALL_LOGS ? 'more lines available across files' : 'file is larger' }}).
    </p>

    <div v-if="(listLoading || loading) && lines.length === 0" class="admin-logs__loading" aria-hidden="true">
      <Skeleton variant="text" :lines="8" />
    </div>
    <EmptyState
      v-else-if="listError"
      icon="alert"
      title="Couldn’t load log files"
      :description="listError"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadList">Retry</Button>
      </template>
    </EmptyState>
    <EmptyState
      v-else-if="contentError"
      icon="alert"
      :title="CONTENT_LOAD_ERROR"
      :description="contentError && contentError !== CONTENT_LOAD_ERROR ? contentError : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="() => void refresh(true)">Retry</Button>
      </template>
    </EmptyState>
    <!-- ui-admin-069: an over-narrow filter is an EMPTY RESULT, not a blank
         pane — and it is a different claim from the honest "(no output)" of a
         tail that holds nothing. Only a filtered-away non-empty window gets
         this state; the pane it replaced is the v-else below. -->
    <EmptyState
      v-else-if="filterActive && filteredLines.length === 0 && processedLines.length > 0"
      icon="search"
      data-testid="logs-filter-empty"
      :title="t('admin.logs.noMatchesTitle')"
      :description="t('admin.logs.noMatchesHint')">
      <template #actions>
        <Button variant="solid" size="sm" data-testid="logs-clear-filter-empty" @click="clearFilters">
          {{ t('admin.logs.clearFilters') }}
        </Button>
      </template>
    </EmptyState>
    <!-- CU-116 (webux #12): the WHOLE tail used to carry aria-live="polite",
       so every 5s tick re-announced every visible byte. The delta note below is
       the announcement channel now. -->
    <pre v-else ref="preEl" class="admin-logs__output" data-testid="logs-output" @scroll="onPreScroll"><template v-if="filteredLines.length === 0">(no output)</template><template v-else v-for="line in filteredLines" :key="line.key"><span v-html="line.content"></span>&#10;</template></pre>
  </section>
</template>

<style scoped>
.admin-logs {
  /* Use (almost) the full available width so long log lines wrap far less than
     at the old fixed 1100px document width. */
  max-width: 100%;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-logs__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin-bottom: var(--space-4);
}
.admin-logs__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}
.admin-logs__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-logs__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-logs__toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-muted);
}
/* ui-admin-069: the filter sits on its own row under the view controls — it
   narrows what is on screen, so it reads as a property of the pane, not as a
   fourth wire control. */
.admin-logs__filterbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-3);
}
.admin-logs__filter-field {
  flex: 1 1 16rem;
  min-width: 12rem;
  max-width: 34rem;
}
.admin-logs__levels {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-logs__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.admin-logs__filtered {
  margin: 0 0 var(--space-2);
  color: var(--text-subtle);
  font-size: var(--text-2xs);
}
.admin-logs__poll-error {
  margin: 0 0 var(--space-2);
  color: var(--warning);
  font-size: var(--text-xs);
}
/* phlix-tokens-010: the update line is read for information — route it to
   --text-subtle (lightest AA-pinned tier); the faint tier is decorative-only. */
.admin-logs__update {
  margin: 0 0 var(--space-2);
  color: var(--text-subtle);
  font-size: var(--text-2xs);
}
/* ui-admin-031: sits directly above the pane it acts on. */
.admin-logs__jump {
  margin-bottom: var(--space-2);
}
.admin-logs__truncated {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin-bottom: var(--space-2);
}
.admin-logs__output {
  max-height: 60vh;
  overflow: auto;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.5;
  color: var(--text-muted);
  /* Don't wrap long log lines — scroll horizontally instead, so each entry stays
     on one line and is far easier to scan (the container is now full-width). */
  white-space: pre;
  overflow-x: auto;
}

/* Log level badges — :deep needed because badge HTML is injected via v-html */
:deep(.log-badge) {
  display: inline-block;
  padding: 0.1em 0.4em;
  border-radius: 3px;
  font-size: 0.85em;
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  vertical-align: middle;
}
/* ui-admin-032 (S-admin-025): the severity palette rides the Badge.vue token
   idiom — tone ink on the tone's translucent tile — so every level is
   theme-adaptive (the old Tailwind hexes were legible only on Nocturne).
   The token universe ships four status tones for five badge palettes, so
   critical shares the error tone (alert/emergency already collapse onto it)
   and is told from error by its full-strength border and bold weight.
   The debug seat takes the Badge neutral surface (--text on
   --surface-glass-strong); its AA pair is locked in
   src/tokens/contrast.test.ts. */
:deep(.log-badge--info) {
  background: var(--info-bg);
  color: var(--info);
  border: 1px solid color-mix(in srgb, var(--info) 35%, transparent);
}
:deep(.log-badge--debug) {
  background: var(--surface-glass-strong);
  color: var(--text);
  border: 1px solid var(--border-strong);
}
:deep(.log-badge--warning) {
  background: var(--warning-bg);
  color: var(--warning);
  border: 1px solid color-mix(in srgb, var(--warning) 35%, transparent);
}
:deep(.log-badge--error) {
  /* No --error-bg tile here: the badges rest on the output pane
     (--surface-1 = --surface-2), and --error ink on its 0.14 alpha tile over
     the Nocturne surface-2 computes 4.30:1 — below AA. Bare --error ink is
     5.16:1+ on every resting surface; the border carries the tone. */
  background: transparent;
  color: var(--error);
  border: 1px solid color-mix(in srgb, var(--error) 35%, transparent);
}
:deep(.log-badge--critical) {
  background: transparent;
  color: var(--error);
  border: 1px solid var(--error);
  font-weight: var(--font-bold);
}
/* Channel badge — distinct from level tones; keep the channel's own casing.
   Identity colour, not a severity tone or json token: no purple counterpart
   exists in the pinned @phlix/tokens universe, so it stays outside the
   S-admin-025 cure (disclosed in the commit body). */
:deep(.log-badge--channel) {
  background: rgba(139, 92, 246, 0.15);
  color: #8b5cf6;
  border: 1px solid rgba(139, 92, 246, 0.3);
  text-transform: none;
  letter-spacing: 0;
}

/* JSON syntax highlighting — ui-admin-032 (S-admin-025): the pane's base is
   --surface-1 (= --surface-2), so each json ink is a bare AA-pinned theme
   token (the old Tailwind hexes were Nocturne-only). boolean rides --error,
   null the lightest AA tier --text-subtle. Locked in contrast.test.ts. */
:deep(.json-key) {
  color: var(--info);
}
:deep(.json-string) {
  color: var(--success);
}
:deep(.json-number) {
  color: var(--warning);
}
:deep(.json-boolean) {
  color: var(--error);
}
:deep(.json-null) {
  color: var(--text-subtle);
}
/* CU-076 (review ui__crossfe) — CSS floor law: color-mix() needs Chrome/Edge
   111+ (2023) while the declared floor is 85+ (Tizen 6.5's Chromium predates
   it), where the whole border shorthand is DROPPED at parse time. Static
   approximations from the default (Nocturne) palette, per the repo's own
   @supports-not doctrine (cf. the .admin-users__pending block in
   UsersPage.vue). Full shorthand, not border-color: the base .log-badge rule
   declares no border, so a dropped shorthand leaves border-style: none and a
   lone border-color would paint nothing. Themed consumers get the
   default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  :deep(.log-badge--info) { border: 1px solid rgba(90, 169, 214, 0.35); }
  :deep(.log-badge--warning) { border: 1px solid rgba(232, 163, 61, 0.35); }
  :deep(.log-badge--error) { border: 1px solid rgba(239, 94, 87, 0.35); }
}
</style>
