/**
 * BulkActionBar unit pins (S-ui-once-18). The bar is presentational: these
 * tests hold the contract the pages rely on — count text, the disabled floor,
 * action gating, the lazy playlist request (fired ONCE), and the confirm
 * payload of the add-to-playlist disclosure. No store, no fetch: the bar
 * never touches either.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect } from 'vitest';
import { mount, DOMWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import BulkActionBar from './BulkActionBar.vue';
import type { PlaylistSummary } from '../../api/client';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
// phlix-ui-design-016: teleported lists live on document.body. @vue/test-utils
// (v2) has no `screen` export, so bind document-scope queries through DOMWrapper —
// same chain API (text/classes/attributes/trigger/exists) works on body-level nodes.
type ScreenFn = ((sel: string) => DOMWrapper<Element>) & { findAll: (sel: string) => DOMWrapper<Element>[] };
const screen = ((sel: string) =>
  new DOMWrapper(document.querySelector(sel) ?? document.body)) as ScreenFn;
screen.findAll = (sel: string) =>
  Array.from(document.querySelectorAll(sel)).map((el) => new DOMWrapper(el));

/** Catalog-truth helpers: the bar renders `t()` output — assert against the
 *  en catalog, never a re-typed literal (locale copy is release territory). */
const selectedLabel = (n: number) => DEFAULT_MESSAGES.bulk.selected.replace('{total}', String(n));
const noPlaylistsCopy = DEFAULT_MESSAGES.playlist.noPlaylistsHint;

const ROWS: PlaylistSummary[] = [
  {
    id: 'pl1',
    name: 'Faves',
    library_id: 'lib-1',
    created_by: 'u1',
    created_at: '2026-10-01 10:00:00',
    updated_at: '2026-10-02 10:00:00',
    smart_playlist_id: null,
  },
];

function mountBar(props: Record<string, unknown> = {}) {
  return mount(BulkActionBar, {
    props: {
      count: 2,
      total: 10,
      actions: ['add-to-playlist', 'mark-watched', 'remove-from-playlist'],
      ...props,
    },
    global: { provide: { apiBase: '', mediaApiBase: '' } },
  });
}

const btn = (w: ReturnType<typeof mountBar>, label: string) =>
  w.findAll('button').find((b) => b.text() === label);

describe('BulkActionBar', () => {
  it('renders the selected count and every offered action', () => {
    const w = mountBar();
    expect(w.find('.bulk-action-bar__count').text()).toBe(selectedLabel(2));
    expect(btn(w, 'Mark watched')).toBeTruthy();
    expect(btn(w, 'Remove from playlist')).toBeTruthy();
  });

  it('disables the action buttons with nothing selected and enables them with a selection', async () => {
    const w = mountBar({ count: 0 });
    expect(btn(w, 'Mark watched')?.attributes('disabled')).toBeDefined();
    expect(btn(w, 'Remove from playlist')?.attributes('disabled')).toBeDefined();
    expect(btn(w, 'Select all')?.attributes('disabled')).toBeUndefined();
    await w.setProps({ count: 1 });
    expect(btn(w, 'Mark watched')?.attributes('disabled')).toBeUndefined();
  });

  it('gates offered actions: remove-from-playlist is absent when not in `actions`', () => {
    const w = mountBar({ actions: ['add-to-playlist', 'mark-watched'] });
    expect(btn(w, 'Remove from playlist')).toBeUndefined();
    expect(btn(w, 'Mark watched')).toBeTruthy();
  });

  it('Select all emits once; clear emits', async () => {
    const w = mountBar();
    await btn(w, 'Select all')?.trigger('click');
    expect(w.emitted('select-all')).toHaveLength(1);
    await btn(w, 'Clear selection')?.trigger('click');
    expect(w.emitted('clear')).toHaveLength(1);
  });

  it('Select all is disabled when the selection already covers the list', () => {
    const w = mountBar({ count: 10, total: 10 });
    expect(btn(w, 'Select all')?.attributes('disabled')).toBeDefined();
  });

  it('busy locks every control', () => {
    const w = mountBar({ busy: true });
    for (const b of w.findAll('button')) {
      expect(b.attributes('disabled')).toBeDefined();
    }
  });

  it('re-asks for playlists on every open while unloaded; the page dedupes', async () => {
    // The bar is honest about intent: each open with no list in hand emits.
    // `onRequestPlaylists` on the pages carries the once-guard (loading/null
    // check), so a double-open is one fetch — the contract lives at the page.
    const w = mountBar();
    await btn(w, 'Add to playlist')?.trigger('click');
    await btn(w, 'Add to playlist')?.trigger('click');
    expect(w.emitted('request-playlists')).toHaveLength(2);
  });

  it('a loaded playlist list renders the picker; confirming emits the picked id', async () => {
    const w = mountBar({ playlists: ROWS });
    await btn(w, 'Add to playlist')?.trigger('click');
    expect(w.emitted('request-playlists')).toBeUndefined();
    expect(w.find('.phlix-select').exists()).toBe(true);
    // Confirm is dead until a pick exists.
    const confirms = () => w.findAll('button').filter((b) => b.text() === 'Add to playlist');
    expect(confirms()[1]?.attributes('disabled')).toBeDefined();
    // ui/Select is a custom combobox, not a native select: open, click the option.
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    const option = screen.findAll('.phlix-select__option').find((o) => o.text() === 'Faves');
    expect(option).toBeTruthy();
    await option?.trigger('click');
    await nextTick();
    expect(confirms()[1]?.attributes('disabled')).toBeUndefined();
    await confirms()[1]?.trigger('click');
    expect(w.emitted('add-to-playlist')).toEqual([['pl1']]);
  });

  it('an empty loaded list shows the no-playlists hint instead of a picker', async () => {
    const w = mountBar({ playlists: [] });
    await btn(w, 'Add to playlist')?.trigger('click');
    expect(w.find('.phlix-select').exists()).toBe(false);
    expect(w.find('.bulk-action-bar__empty').text()).toBe(noPlaylistsCopy);
  });

  // S-pages-034 (ui-pages-048): a FAILED fetch is NOT an empty library. The bar
  // renders the load-failed line (role=alert) with a Retry that re-issues
  // `request-playlists`, instead of the no-playlists hint.
  it('the error arm shows the failed-load line with a Retry, not the empty hint', async () => {
    const w = mountBar({ playlists: null, playlistsError: true });
    await btn(w, 'Add to playlist')?.trigger('click');
    const seat = w.find('.bulk-action-bar__empty');
    expect(seat.exists()).toBe(true);
    expect(seat.attributes('role')).toBe('alert');
    expect(seat.text()).toContain(DEFAULT_MESSAGES.playlist.loadListFailed);
    expect(seat.text()).not.toContain(noPlaylistsCopy);
  });

  it('the Retry click re-issues request-playlists (the page refetches a null list)', async () => {
    const w = mountBar({ playlists: null, playlistsError: true });
    await btn(w, 'Add to playlist')?.trigger('click');
    const before = (w.emitted('request-playlists') ?? []).length;
    await btn(w, DEFAULT_MESSAGES.common.retry)?.trigger('click');
    expect((w.emitted('request-playlists') ?? []).length).toBe(before + 1);
  });

  it('a Retry is dead while a bulk fan-out is busy (the disabled floor holds)', async () => {
    // Open the disclosure on a NOT-busy bar first: the trigger itself is
    // disabled while busy, so the arm can only be reached by flipping busy on
    // an already-open picker.
    const w = mountBar({ playlists: null, playlistsError: true });
    await btn(w, 'Add to playlist')?.trigger('click');
    expect(btn(w, DEFAULT_MESSAGES.common.retry)?.attributes('disabled')).toBeUndefined();
    await w.setProps({ busy: true });
    expect(btn(w, DEFAULT_MESSAGES.common.retry)?.attributes('disabled')).toBeDefined();
  });

  it('Close hides the disclosure and the bar resets when the selection drops', async () => {
    const w = mountBar({ playlists: ROWS });
    await btn(w, 'Add to playlist')?.trigger('click');
    expect(w.find('.phlix-select').exists()).toBe(true);
    await btn(w, 'Close')?.trigger('click');
    expect(w.find('.phlix-select').exists()).toBe(false);

    await btn(w, 'Add to playlist')?.trigger('click');
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    await screen
      .findAll('.phlix-select__option')
      .find((o) => o.text() === 'Faves')
      ?.trigger('click');
    await nextTick();
    await w.setProps({ count: 0 });
    await nextTick();
    // An emptied selection RESETS the disclosure (watch closes it and drops the
    // stale pick). Restoring a selection and reopening must therefore start
    // un-picked: the confirm sits disabled until a new option is chosen.
    await w.setProps({ count: 1 });
    await nextTick();
    // Reopening after an emptied selection must not remember the old pick.
    await btn(w, 'Add to playlist')?.trigger('click');
    const confirms = w.findAll('button').filter((b) => b.text() === 'Add to playlist');
    expect(confirms[1]?.attributes('disabled')).toBeDefined();
  });

  it('a playlist list refresh drops a stale picked id', async () => {
    const w = mountBar({ playlists: ROWS });
    await btn(w, 'Add to playlist')?.trigger('click');
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    await screen
      .findAll('.phlix-select__option')
      .find((o) => o.text() === 'Faves')
      ?.trigger('click');
    await nextTick();
    await w.setProps({ playlists: [{ ...ROWS[0], id: 'pl2', name: 'Other' }] });
    await nextTick();
    const confirms = w.findAll('button').filter((b) => b.text() === 'Add to playlist');
    expect(confirms[1]?.attributes('disabled')).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui__design::S-design-017 (findings ui-design-021 / ui-design-027) —
// the disclosure's own buttons must not strand focus on <body> when they
// close it. At the anchor the whole picker row sat under `v-if="pickOpen"`,
// so clicking Close (or confirming an add) destroyed the button that held
// focus and focus parked on <body> — there is no trap here whose
// MutationObserver could rescue it. Cure: hand focus back to the disclosure
// trigger BEFORE the row unmounts (the focus() runs synchronously in the
// handler; Vue's DOM update is a later microtask). v-show was rejected: it
// keeps the node in the DOM but HIDES the focused control, which a real
// browser blurs to <body> anyway — jsdom-green over browser-still-broken is
// the dishonest half of this bug class.
// ─────────────────────────────────────────────────────────────────────────
describe('BulkActionBar — disclosure close keeps focus on a real node (phlix-ui__design::S-design-017)', () => {
  function mountAttached(props: Record<string, unknown> = {}) {
    return mount(BulkActionBar, {
      props: { count: 2, total: 10, actions: ['add-to-playlist'], playlists: ROWS, ...props },
      global: { provide: { apiBase: '', mediaApiBase: '' } },
      attachTo: document.body,
    });
  }

  it('Close hands focus back to the disclosure trigger instead of parking it on <body>', async () => {
    const w = mountAttached();
    const openBtn = btn(w, 'Add to playlist')!.element;
    await btn(w, 'Add to playlist')?.trigger('click'); // open the disclosure
    const closeBtn = btn(w, 'Close')!.element;
    closeBtn.focus(); // the user's focus sits on a node the close will destroy
    expect(document.activeElement).toBe(closeBtn);
    await btn(w, 'Close')?.trigger('click');
    await nextTick();
    expect(w.find('.bulk-action-bar__pick').exists(), 'the row still unmounts (contract unchanged)').toBe(false);
    expect(document.activeElement, 'focus must land on the trigger, not body').toBe(openBtn);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });

  it('confirming an add hands focus back to the trigger too (the confirm button unmounts)', async () => {
    const w = mountAttached();
    await btn(w, 'Add to playlist')?.trigger('click');
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    await screen.findAll('.phlix-select__option').find((o) => o.text() === 'Faves')?.trigger('click');
    await nextTick();
    const adds = () => w.findAll('button').filter((b) => b.text() === 'Add to playlist');
    const openBtn = adds()[0]!.element;
    const confirmBtn = adds()[1]!.element;
    confirmBtn.focus();
    await new DOMWrapper(confirmBtn).trigger('click');
    await nextTick();
    expect(w.emitted('add-to-playlist')).toEqual([['pl1']]);
    expect(document.activeElement, 'focus must land on the trigger, not body').toBe(openBtn);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });

  it('a close while focus is OUTSIDE the row does not steal it (hand-back is a rescue, not a yank)', async () => {
    const w = mountAttached();
    await btn(w, 'Add to playlist')?.trigger('click');
    const clearBtn = btn(w, 'Clear selection')!.element;
    clearBtn.focus(); // focus elsewhere on the bar
    await btn(w, 'Close')?.trigger('click');
    await nextTick();
    expect(w.find('.bulk-action-bar__pick').exists()).toBe(false);
    expect(document.activeElement, 'an unmounted-focus rescue must not move focus from a surviving node').toBe(clearBtn);
    w.unmount();
  });

  it('the selection-drop watch hands focus back too: count→0 with focus inside the open row lands on the trigger', async () => {
    // phlix-ui__design::S-design-017 r1 MAJOR cure. rescueFocusBeforeClose()
    // has THREE call sites: closePicker, confirmAdd, and the hasSelection
    // watch (BulkActionBar.vue:120 — the arm that fires when the PAGE clears
    // the selection while the picker is open, e.g. LibraryPage's
    // bulkAddToPlaylist fan-out). The first two are convicted by the pins
    // above; this one drives the row's death through the WATCH ONLY — no
    // Close click, no confirm — so neither of the other legs runs. The pin
    // therefore reddens if and only if the watch-leg call is dropped: a
    // mutation removing closePicker's or confirmAdd's call leaves this test
    // green (their paths never execute here), which is exactly the
    // specificity the verdict demands.
    const w = mountAttached();
    const openBtn = btn(w, 'Add to playlist')!.element;
    await btn(w, 'Add to playlist')?.trigger('click'); // open the disclosure
    const closeBtn = btn(w, 'Close')!.element;
    closeBtn.focus(); // focus sits on a node the watch-close will destroy
    expect(document.activeElement).toBe(closeBtn);
    await w.setProps({ count: 0 }); // the page empties the selection
    await nextTick();
    expect(w.find('.bulk-action-bar__pick').exists(), 'the row still unmounts via the watch (contract unchanged)').toBe(false);
    expect(document.activeElement, 'the watch leg must hand focus back to the trigger before the row unmounts').toBe(openBtn);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });
});
