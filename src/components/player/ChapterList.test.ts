/**
 * ChapterList (S-ui-once-08 / phlix-ui-once-015) — direct behavior tests for the
 * chapter overlay's shipped surface: the `seek` emit contract (row click emits
 * the chapter's exact start seconds then closes — the dpad path Tizen/Windows
 * drive), label derivation (`Chapter N` fallback, whitespace-only titles), the
 * formatTime start/duration meta (duration only for end > start), the empty
 * state, the focus-trap Escape dismissal, click-outside close (inside keeps it
 * open), and catalog-key resolution (player.chapters / player.chapterList /
 * player.noChapters).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import ChapterList from './ChapterList.vue';
import type { ChapterDisplay } from './ChapterList.vue';

function mountList(
  props: Partial<{ chapters: ChapterDisplay[]; open: boolean }> = {},
  messages?: Record<string, Record<string, string>>,
) {
  const w = mount(ChapterList, {
    props: { chapters: [], open: false, ...props },
    global: messages ? { provide: { phlixConfig: { messages } } } : {},
    attachTo: document.body,
  });
  return w;
}

async function flushPanel() {
  await nextTick();
  await nextTick();
}

const CHAPTERS: ChapterDisplay[] = [
  { start: 0, end: 145, title: 'Cold Open' },
  { start: 145, title: 'Main Feature' },
  { start: 3700, title: null },
  { start: 7300, end: 7200, title: '   ' },
];

const trigger = (w: ReturnType<typeof mount>) => w.find('.chapterlist__btn');
const panel = (w: ReturnType<typeof mount>) => w.find('.chapterlist__panel');
const rows = (w: ReturnType<typeof mount>) => w.findAll('.chapterlist__row');

describe('ChapterList — open/close contract', () => {
  it('renders only the trigger while closed; clicking it requests open', async () => {
    const w = mountList({ chapters: CHAPTERS });
    expect(panel(w).exists()).toBe(false);
    expect(trigger(w).attributes('aria-expanded')).toBe('false');
    expect(trigger(w).attributes('aria-haspopup')).toBe('dialog');
    await trigger(w).trigger('click');
    expect(w.emitted('update:open')?.[0]).toEqual([true]);
  });

  it('the header close button emits update:open false', async () => {
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    await w.find('.chapterlist__head button').trigger('click');
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('closes on the focus-trap Escape (document-level, the Tizen back-button dispatch)', async () => {
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await flushPanel();
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('an outside pointerdown closes; an inside one keeps it open', async () => {
    // Driven through the REAL parent flow: the click-outside listener attaches
    // on the open false→true transition (the watch has no immediate arm), so a
    // test that mounts already-open would not exercise it at all.
    const w = mountList({ chapters: CHAPTERS });
    await trigger(w).trigger('click');
    expect(w.emitted('update:open')?.[0]).toEqual([true]);
    await w.setProps({ open: true }); // v-model applied by the parent
    await flushPanel();
    await trigger(w).trigger('pointerdown'); // inside the root — must stay open, emit nothing
    expect(w.emitted('update:open')).toEqual([[true]]);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await flushPanel();
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
  });
});

describe('ChapterList — row rendering', () => {
  it('lists index, label, start timecode and duration meta in order', async () => {
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    expect(panel(w).attributes('role')).toBe('dialog');
    expect(panel(w).attributes('aria-label')).toBe('Chapter list');
    const list = w.find('.chapterlist__list');
    expect(list.attributes('role')).toBe('listbox');
    expect(list.attributes('aria-label')).toBe('Chapter list');
    expect(w.findAll('.chapterlist__item').every((li) => li.attributes('role') === 'option')).toBe(true);
    expect(w.findAll('.chapterlist__index').map((el) => el.text())).toEqual(['1', '2', '3', '4']);
    // titles fall back to `Chapter N` when null or whitespace-only.
    expect(w.findAll('.chapterlist__name').map((el) => el.text())).toEqual([
      'Cold Open', 'Main Feature', 'Chapter 3', 'Chapter 4',
    ]);
    expect(w.findAll('.chapterlist__time').map((el) => el.text())).toEqual([
      '0:00', '2:25', '1:01:40', '2:01:40',
    ]);
    // Duration appears only where end > start: chapter 1 only (145 - 0 = 2:25);
    // chapter 4 carries end < start and must render NO duration.
    const durations = w.findAll('.chapterlist__duration').map((el) => el.text());
    expect(durations).toEqual(['· 2:25']);
  });

  it('shows the localized empty state and no listbox when no chapters', async () => {
    const w = mountList({ open: true });
    await flushPanel();
    expect(w.find('.chapterlist__list').exists()).toBe(false);
    expect(w.find('.chapterlist__empty').text()).toBe('No chapters');
  });

  it('resolves head/trigger/empty strings through the catalog (German override)', async () => {
    const w = mountList(
      { open: true },
      { player: { chapters: 'Kapitel', chapterList: 'Kapitelliste', noChapters: 'Keine Kapitel' } },
    );
    await flushPanel();
    expect(trigger(w).attributes('aria-label')).toBe('Kapitel');
    expect(panel(w).attributes('aria-label')).toBe('Kapitelliste');
    expect(w.find('.chapterlist__title').text()).toBe('Kapitel');
    expect(w.find('.chapterlist__empty').text()).toBe('Keine Kapitel');
  });
});

describe('ChapterList — seek emit contract (dpad path defended)', () => {
  it('clicking a row emits seek at the chapter start seconds then closes', async () => {
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    await rows(w)[1].trigger('click'); // Main Feature → 145
    expect(w.emitted('seek')?.[0]).toEqual([145]);
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('emits the exact start for hour-crossing and zero-offset chapters', async () => {
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    await rows(w)[2].trigger('click'); // Chapter 3 → 3700 (1:01:40)
    await rows(w)[0].trigger('click'); // Cold Open → 0
    expect(w.emitted('seek')).toEqual([[3700], [0]]);
  });

  it('seeking past a row click never opens an ad-hoc close without the emit', async () => {
    // The close is the SECOND half of the same contract: an emitted update:open
    // false with no preceding seek means the click path diverged from onSeek.
    const w = mountList({ chapters: CHAPTERS, open: true });
    await flushPanel();
    await rows(w)[3].trigger('click'); // Chapter 4 → 7300
    const seek = w.emitted('seek');
    const closed = w.emitted('update:open')?.at(-1);
    expect(seek?.[0]).toEqual([7300]);
    expect(closed).toEqual([false]);
  });
});
