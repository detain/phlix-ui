/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { defineComponent } from 'vue';
import { mount } from '@vue/test-utils';
import { rectCenter, bestCandidate, type Candidate, type Rect } from './spatial-nav';
import { focusable, focusableRegistry, setSpatialStampsEnabled } from '../directives/focusable';
import {
  useSpatialNav,
  captureFocusToken,
  restoreFocusToken,
  restoreFocusTokenAfterScroll,
  FOCUS_ID_ATTR,
} from './useSpatialNav';

/** A 10x10 box at (x,y) top-left. */
function box(x: number, y: number, w = 10, h = 10): Rect {
  return { left: x, top: y, right: x + w, bottom: y + h };
}
function cand(id: string, x: number, y: number, w = 10, h = 10): Candidate {
  return { id, rect: box(x, y, w, h) };
}

describe('rectCenter', () => {
  it('returns the geometric center', () => {
    expect(rectCenter(box(0, 0, 10, 20))).toEqual({ x: 5, y: 10 });
  });
});

describe('bestCandidate', () => {
  const origin = box(100, 100); // center (105,105)

  it('returns null for an empty set', () => {
    expect(bestCandidate(origin, 'right', [])).toBeNull();
  });

  it('picks the aligned neighbour in each direction', () => {
    const cands = [
      cand('right', 200, 100), // center x=205 > 105, y-aligned
      cand('left', 0, 100),
      cand('up', 100, 0),
      cand('down', 100, 200),
    ];
    expect(bestCandidate(origin, 'right', cands)?.id).toBe('right');
    expect(bestCandidate(origin, 'left', cands)?.id).toBe('left');
    expect(bestCandidate(origin, 'up', cands)?.id).toBe('up');
    expect(bestCandidate(origin, 'down', cands)?.id).toBe('down');
  });

  it('ignores candidates behind the origin (wrong half-plane)', () => {
    // only a left-side candidate; asking for 'right' yields null
    expect(bestCandidate(origin, 'right', [cand('l', 0, 100)])).toBeNull();
    expect(bestCandidate(origin, 'down', [cand('u', 100, 0)])).toBeNull();
  });

  it('prefers an axis-overlapping candidate over a closer off-axis one', () => {
    // 'near' is closer in raw distance but off-axis (no vertical overlap);
    // 'aligned' is farther horizontally but overlaps the origin's row.
    const near = cand('near', 130, 0); // center (135,5): up-and-right, no row overlap
    const aligned = cand('aligned', 300, 100); // center (305,105): same row, overlaps
    expect(bestCandidate(origin, 'right', [near, aligned])?.id).toBe('aligned');
  });

  it('among off-axis candidates, minimises projection-biased distance', () => {
    // neither overlaps the row; the one with smaller cross-axis drift wins
    const a = cand('a', 200, 60); // center (205,65): cross |65-105|=40
    const b = cand('b', 200, 0); // center (205,5):  cross |5-105|=100
    expect(bestCandidate(origin, 'right', [a, b])?.id).toBe('a');
  });

  it('breaks exact ties by smallest id', () => {
    // two identical rects in the right half-plane → same score, id 'a' < 'b'
    const a: Candidate = { id: 'a', rect: box(200, 100) };
    const b: Candidate = { id: 'b', rect: box(200, 100) };
    expect(bestCandidate(origin, 'right', [b, a])?.id).toBe('a');
    expect(bestCandidate(origin, 'right', [a, b])?.id).toBe('a');
  });
});

// ---------------------------------------------------------------------------
// S-ui-pages-24 (phlix-ui-pages-011) — WIRING: with the spatial host enabled,
// `v-focusable` stamping provably fills the registry the engine reads, and the
// ordered-registry/`focusFirst` seam consumes the stamped `data-focus-order`.
// These pins run against the REAL directive + the REAL composable — the empty
// registry was the finding; an engine that cannot see stamped pages is still
// theater.
// ---------------------------------------------------------------------------

describe('spatial host wiring (v-focusable → registry → engine)', () => {
  beforeEach(() => {
    focusableRegistry.clear();
    setSpatialStampsEnabled(true);
  });
  afterEach(() => {
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });

  /** Host that mounts the engine and stamps three buttons via the REAL directive. */
  function makeStampedHost(engineEnabled?: boolean) {
    let handle!: ReturnType<typeof useSpatialNav>;
    const Host = defineComponent({
      directives: { focusable },
      setup() {
        // undefined engineEnabled ⇒ SpatialNavOptions default (FALSE):
        // stamping happens, the engine stays gated off.
        handle = useSpatialNav(engineEnabled === undefined ? {} : { enabled: engineEnabled });
      },
      template: `
        <div>
          <button v-focusable="{ group: 'rail', order: 2 }">second</button>
          <button v-focusable="{ group: 'rail', order: 1 }">first</button>
          <button v-focusable>unordered</button>
        </div>
      `,
    });
    const w = mount(Host, { attachTo: document.body });
    return { w, handle };
  }

  it('host enabled: registry is provably NON-EMPTY with group/order stamped', () => {
    const { w } = makeStampedHost(true);
    const els = Array.from(focusableRegistry);
    expect(els.length).toBe(3);
    const byId = new Map(els.map((el) => [el.textContent, el]));
    const second = byId.get('second') as HTMLElement;
    const first = byId.get('first') as HTMLElement;
    expect(second.getAttribute('data-focus-group')).toBe('rail');
    expect(second.getAttribute('data-focus-order')).toBe('2');
    expect(first.getAttribute('data-focus-order')).toBe('1');
    expect((byId.get('unordered') as HTMLElement).hasAttribute('data-focusable')).toBe(true);
    w.unmount();
    expect(focusableRegistry.size).toBe(0);
  });

  it('focusFirst honours the stamped order (1 before 2, unordered last)', () => {
    const { w, handle } = makeStampedHost(true);
    handle.focusFirst();
    expect((document.activeElement as HTMLElement).textContent).toBe('first');
    w.unmount();
  });

  it('engine default (no options) keeps stamped pages web-identical: arrows inert', () => {
    const { w, handle } = makeStampedHost();
    expect(handle.registry.size).toBe(3); // stamped — the registry fills on the OPT-IN…
    const before = document.activeElement;
    const e = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    document.dispatchEvent(e);
    expect(document.activeElement).toBe(before); // …but a default-gated engine moves nothing.
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });
});

describe('focus tokens — capture/restore (S-ui-shell-21, phlix-ui-shell-029)', () => {
  let host: HTMLDivElement;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });
  afterEach(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active && typeof active.blur === 'function') active.blur();
    host.remove();
  });

  it('captures nothing while <body> holds focus', () => {
    expect(document.activeElement).toBe(document.body);
    expect(captureFocusToken()).toBeNull();
  });

  it('prefers the #id shortcut when the focused element has one', () => {
    host.innerHTML = '<button id="tile-42">x</button>';
    const btn = host.querySelector<HTMLButtonElement>('#tile-42')!;
    btn.focus();
    expect(document.activeElement).toBe(btn);
    expect(captureFocusToken()).toBe('#tile-42');
    expect(restoreFocusToken('#tile-42')).toBe(true);
  });

  it('builds an nth-of-type path and restores focus through a full re-render', () => {
    host.innerHTML =
      '<ul><li><button>1</button></li><li><button>2</button></li><li><button>3</button></li></ul>';
    const tile = host.querySelectorAll('li button')[1] as HTMLButtonElement;
    tile.focus();
    const token = captureFocusToken();
    expect(token).toBeTruthy();
    expect(token).toContain(':nth-of-type(2)');
    tile.blur();
    // The pop re-creates the whole subtree — fresh elements, same structure.
    host.innerHTML =
      '<ul><li><button>1</button></li><li><button>2</button></li><li><button>3</button></li></ul>';
    expect(document.activeElement).toBe(document.body);
    expect(restoreFocusToken(token!)).toBe(true);
    const restored = host.querySelectorAll('li button')[1] as HTMLButtonElement;
    expect(document.activeElement).toBe(restored);
    expect((document.activeElement as HTMLButtonElement).textContent).toBe('2');
  });

  it('restore is false for a token that no longer resolves — and never throws', () => {
    expect(restoreFocusToken('#definitely-not-mounted-shell-21')).toBe(false);
    expect(restoreFocusToken('##!! broken selector !!##')).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('restore survives engines without scrollIntoView (jsdom): focus lands anyway', () => {
    // jsdom ships NO scrollIntoView/scrollIntoViewIfNeeded — the WebKit belt in
    // restoreFocusToken must degrade to focus-only instead of throwing.
    expect(typeof (Element.prototype as unknown as { scrollIntoView?: unknown }).scrollIntoView).not.toBe('function');
    host.innerHTML = '<button id="belt-1">x</button>';
    const btn = host.querySelector<HTMLButtonElement>('#belt-1')!;
    btn.focus();
    const token = captureFocusToken();
    btn.blur();
    expect(restoreFocusToken(token!)).toBe(true);
    expect(document.activeElement).toBe(btn);
  });
});

describe('focus tokens — stable identity + post-scroll restore (phlix-ui__shell::S-shell-005, ui-shell-005)', () => {
  let host: HTMLDivElement;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });
  afterEach(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active && typeof active.blur === 'function') active.blur();
    vi.unstubAllGlobals();
    host.remove();
  });

  /** A virtualized window of cards; each card's root names its item, its
   *  first child is the D-pad control. `ids` are the items currently in band. */
  function windowCards(ids: string[]): void {
    host.innerHTML = ids
      .map((id) => `<article class="card" ${FOCUS_ID_ATTR}="${id}"><button>${id}</button></article>`)
      .join('');
  }
  const cardFor = (id: string): HTMLElement | null =>
    host.querySelector<HTMLElement>(`[${FOCUS_ID_ATTR}="${id}"]`);

  it('capture is IDENTITY-FIRST: a data-focus-id on the card wins over the positional chain', () => {
    windowCards(['A', 'B', 'C']);
    const btn = cardFor('B')!.querySelector('button')!;
    btn.focus();
    const token = captureFocusToken();
    // The token names the ITEM, not slot 2 — and keeps a `> button` tail for
    // sub-card precision (which control inside the card held focus).
    expect(token).toBe(`[${FOCUS_ID_ATTR}="B"] > button`);
  });

  it('an unusable stamp (empty) is skipped — the walk climbs to a stable id', () => {
    host.innerHTML = '<div id="grid-anchor"><article data-focus-id=""><button>x</button></article></div>';
    const btn = host.querySelector('button')!;
    btn.focus();
    const token = captureFocusToken();
    // The empty `data-focus-id` on the card must NOT anchor the chain; the walk
    // keeps climbing and anchors at the nearest real id, carrying the tail down.
    expect(token).toBe('#grid-anchor > article > button');
  });

  it('a data-focus-id carrying a double-quote is escaped and still resolves', () => {
    const tricky = 'he"llo';
    host.innerHTML = `<article><button>x</button></article>`;
    const card = host.querySelector('article')!;
    card.setAttribute(FOCUS_ID_ATTR, tricky);
    const btn = card.querySelector('button')!;
    btn.focus();
    const token = captureFocusToken();
    expect(token).toBe(`[${FOCUS_ID_ATTR}="he\\"llo"] > button`);
    btn.blur();
    expect(restoreFocusToken(token!)).toBe(true);
    expect(document.activeElement).toBe(btn);
  });

  it('the VIRTUALIZED-GRID case: focus lands on the SAME card after re-windowing', () => {
    // The finding verbatim: a positional chain resolves a slot in the CURRENT
    // window, so after the band slides the pop lands on a DIFFERENT card.
    windowCards(['A', 'B', 'C']);
    const btnB = cardFor('B')!.querySelector('button')!;
    btnB.focus();
    const token = captureFocusToken();
    btnB.blur();

    // Re-window: the viewer scrolled, so the band now holds B, C, D — B moved
    // from slot 2 to slot 1, and whatever sat at slot 2 before is gone.
    windowCards(['B', 'C', 'D']);

    // A positional `:nth-of-type(2)` restore would now hit C — the wrong title.
    // The identity restore must find B regardless of where it sits.
    expect(restoreFocusToken(token!)).toBe(true);
    const landed = document.activeElement as HTMLElement;
    expect(landed.tagName.toLowerCase()).toBe('button');
    expect(landed.textContent).toBe('B');
    expect(landed.closest(`[${FOCUS_ID_ATTR}]`)?.getAttribute(FOCUS_ID_ATTR)).toBe('B');
  });

  it('restore enters a NON-focusable container through its first control', () => {
    // A bare identity token (the focused element WAS the card root) names an
    // <article>; `.focus()` on it is a silent no-op, so restore must descend.
    windowCards(['A', 'B']);
    const target = cardFor('A')!.querySelector('button')!;
    expect(restoreFocusToken(`[${FOCUS_ID_ATTR}="A"]`)).toBe(true);
    expect(document.activeElement).toBe(target);
  });

  it('restore is still false for an identity that no longer resolves', () => {
    windowCards(['A']);
    expect(restoreFocusToken(`[${FOCUS_ID_ATTR}="ghost-005"]`)).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('restoreFocusTokenAfterScroll defers the restore to the next frame', async () => {
    // The router applies its scroll AFTER scrollBehavior returns, so the grid
    // re-windows one frame later. A synchronous restore ran against the
    // PRE-scroll DOM; the deferred one must wait for the frame.
    let frameCb: FrameRequestCallback | null = null;
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frameCb = cb;
      return 1;
    });
    windowCards(['A', 'B']);
    const btn = cardFor('B')!.querySelector('button')!;
    const token = `[${FOCUS_ID_ATTR}="B"] > button`;

    const pending = restoreFocusTokenAfterScroll(token);
    // The rAF was REQUESTED (the callback is captured) but has NOT run yet, so
    // the restore has not happened — focus is still on <body>. This is the whole
    // point of the deferral: the router gets to apply its scroll first.
    expect(typeof frameCb).toBe('function');
    expect(document.activeElement).toBe(document.body);

    // Fire the frame: the restore runs and resolves with its verdict. TS cannot
    // see the closure assignment below `null`, so the read-back goes through
    // `unknown`.
    (frameCb as unknown as FrameRequestCallback)(0);
    expect(await pending).toBe(true);
    expect(document.activeElement).toBe(btn);
  });

  it('restoreFocusTokenAfterScroll restores inline when the engine has no rAF (SSR belt)', async () => {
    vi.stubGlobal('requestAnimationFrame', undefined);
    windowCards(['A', 'B']);
    const btn = cardFor('B')!.querySelector('button')!;
    const verdict = await restoreFocusTokenAfterScroll(`[${FOCUS_ID_ATTR}="B"] > button`);
    expect(verdict).toBe(true);
    expect(document.activeElement).toBe(btn);
  });
});
