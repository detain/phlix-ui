/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * S160 — `src/pages/ParentalControlsPage.vue`, routed at `/app/parental-controls`
 * by `createPhlixApp.ts`. 260 lines of ACCESS-CONTROL surface that shipped with no
 * automated test of any kind; it measured 0/260 lines the moment S139 replaced the
 * coverage allow-list with a whole-tree glob.
 *
 * ── What this suite is actually guarding ──────────────────────────────────────
 *
 * A parental-controls editor that silently fails OPEN is a different severity from
 * an untested list view, so the emphasis here is the DECISIONS, not the render:
 *
 *   1. The profile gate. Nothing is loaded, shown or mutated without a
 *      `?profile=<id>`. An absent, empty, whitespace-only or REPEATED param
 *      (which arrives as an ARRAY) must all fail closed.
 *
 *      ⚠ S209 rewrote this clause. It read "without a valid NUMERIC
 *      `?profile=<id>`", and listed `?profile=abc` and `?profile=0` among the
 *      inputs that must fail closed. That was wrong in the most expensive way an
 *      assertion can be: `user_profiles.id` is `CHAR(36)`, so "numeric" excluded
 *      every id that exists, and the suite was green while the page could not be
 *      opened by anybody. The gate now checks PRESENCE only — a malformed id is
 *      carried to the server, which is the authority on shape, and comes back as
 *      a named 404/400 rather than a blank empty state.
 *
 *      The lesson generalised: the fixture is what made this survivable. A single
 *      `PROFILE = 7` satisfied the only shape the broken gate accepted, so no
 *      assertion in 1,600 lines could see the defect. `PROFILE` is now a real
 *      36-character UUID, so the whole file exercises the real shape.
 *   2. Every mutation is scoped to that id. A restriction must never be written
 *      against a different profile than the one on screen.
 *   3. Validation refuses to persist a meaningless restriction — an unnamed
 *      schedule, a malformed time, a schedule covering ZERO days, a stream cap
 *      below 1. Each of those must block the request, not merely warn.
 *   4. Destruction is two-step. Clicking Delete/Remove in a list opens a
 *      confirmation and must NOT reach the network on its own.
 *
 * ── On the VTU `disabled`-guard trap ──────────────────────────────────────────
 *
 * The program-wide hazard is that `wrapper.trigger('click')` dispatches regardless
 * of a `disabled` attribute, so a test written that way passes whether the guard
 * exists or not. That trap has NO subject here, and this was checked rather than
 * assumed: `ParentalControlsPage.vue` contains no `disabled`, no `aria-disabled`
 * and no `pointer-events` rule anywhere — there is no inertness guard to reach.
 * Every gate on this page is a JavaScript early-return, so each one is proven the
 * only way that bites: by asserting the API mock was NOT called, and by mutating
 * the production guard to confirm the assertion goes red.
 *
 * Form submission is driven with a raw `dispatchEvent` on the real `<form>` rather
 * than a `trigger('click')` on the submit button, so the assertions do not depend
 * on VTU's synthetic-click semantics.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { computed } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import ParentalControlsPage from './ParentalControlsPage.vue';
import Button from '../components/ui/Button.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import { useToastStore } from '../stores/useToastStore';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { DE_MESSAGES } from '../i18n/locales/de';
import { JA_MESSAGES } from '../i18n/locales/ja';
import type { ApiClient } from '../api/client';
import type { AccessSchedule, Profile, ProfileTag, ProfileStreamLimit } from '../api/admin/users';

/**
 * A REAL 36-character profile id (S209).
 *
 * This was the integer `7` until S209, and that single fixture is what let the
 * whole suite pass against a page that could not be opened by any actual user:
 * `7` is the one shape `!isNaN(Number(id))` admitted, and no `user_profiles` row
 * has ever had it. `user_profiles.id` is `CHAR(36)`
 * (`phlix-server/migrations/002_user_profiles_and_parental_controls.sql:6`).
 *
 * Because every URL constant and fixture below derives from this one binding,
 * making it a genuine UUID re-points the ENTIRE file at the real shape rather
 * than adding one UUID test beside 40 numeric ones. Reinstating the numeric gate
 * now fails the suite broadly instead of not at all — which is the property the
 * old fixture silently lacked.
 */
const PROFILE = 'a3f2c1d4-5e6b-4a7c-8d9e-0f1a2b3c4d5e';
const PROFILE_URL = `/api/v1/admin/profiles/${PROFILE}`;
const SCHEDULES_URL = `/api/v1/admin/profiles/${PROFILE}/schedules`;
const TAGS_URL = `/api/v1/admin/profiles/${PROFILE}/tags`;
const LIMITS_URL = `/api/v1/admin/profiles/${PROFILE}/stream-limits`;

const schedule1: AccessSchedule = {
  id: 11,
  profile_id: PROFILE,
  name: 'Weekday Evenings',
  start_time: '18:00:00',
  end_time: '20:30:00',
  days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri'],
  is_active: true,
};
const schedule2: AccessSchedule = {
  id: 12,
  profile_id: PROFILE,
  name: 'Weekend',
  start_time: '09:00:00',
  end_time: '21:00:00',
  days_of_week: ['sat', 'sun'],
  is_active: false,
};

const tagBlocked: ProfileTag = { id: 21, profile_id: PROFILE, tag: 'horror', tag_type: 'blocked' };
const tagAllowed: ProfileTag = { id: 22, profile_id: PROFILE, tag: 'kids', tag_type: 'allowed' };

const limits: ProfileStreamLimit = { max_concurrent_streams: 2, max_total_bandwidth_kbps: 8000 };

const profileRow: Profile = {
  id: PROFILE,
  // `user_profiles.user_id CHAR(36)` (migration 002:7) — a UUID, not `3`.
  user_id: '6b1e0f2a-7c3d-4e5f-9a0b-1c2d3e4f5a6b',
  name: 'Robin',
  pin_hash: null,
  // Honest hydrated wire (phlix-ui-once-001): `rating` is the lossy 0–7 rank
  // (TV-PG → 2 per ContentRating::RANKS); the authoritative string travels in
  // `settings.content_rating`, which is what the badge label now renders from.
  rating: 2,
  settings: {
    content_rating: 'TV-PG',
    pin_required_for_admin: false,
    max_daily_watch_time: 0,
    allow_unrated: false,
  },
  created_at: '2026-01-02 03:04:05',
};

interface Seed {
  schedules?: AccessSchedule[];
  tags?: ProfileTag[];
  limits?: ProfileStreamLimit;
  /** The `{ profile }` payload; pass `null` to make the profile GET reject. */
  profile?: Profile | null;
}

function makeClient(seed: Seed = {}) {
  const get = vi.fn(async (url: string): Promise<unknown> => {
    if (url === PROFILE_URL) {
      if (seed.profile === null) throw new Error('profile boom');
      return { profile: seed.profile ?? profileRow };
    }
    if (url === SCHEDULES_URL) return { schedules: seed.schedules ?? [schedule1, schedule2] };
    if (url === TAGS_URL) return { tags: seed.tags ?? [tagBlocked, tagAllowed] };
    // Wire truth (S-admin-002): the stream-limits route answers the ENVELOPE
    // `{ stream_limits: {…} }` (StreamLimitController :82) and `AdminUsersApi`
    // unwraps it. Seeding the flat object here is what let the passthrough bug
    // hide — the mock matched the lie in the old return type instead of the
    // server, so the page looked correct while a real reply read as "no caps".
    if (url === LIMITS_URL) return { stream_limits: seed.limits ?? limits };
    throw new Error(`unexpected GET ${url}`);
  });
  const post = vi.fn(async () => ({ id: 99, message: 'ok' }));
  const put = vi.fn(async () => ({ message: 'ok' }));
  const del = vi.fn(async () => ({ message: 'ok' }));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { client, get, post, put, del };
}

/**
 * A `get` mock that always satisfies the S203 profile fetch and delegates every
 * other URL to `rest`.
 *
 * Routing by URL rather than by call ORDER matters here: the page issues the
 * profile fetch and the section fetch from the same `onMounted`, so an
 * order-based `mockRejectedValueOnce` would attach the rejection to whichever
 * request happened to go first and silently stop testing what it names.
 */
function getWithProfile(rest: (url: string) => Promise<unknown>) {
  return vi.fn(async (url: string): Promise<unknown> => {
    if (url === PROFILE_URL) return { profile: profileRow };
    return rest(url);
  });
}

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/parental-controls', name: 'parental', component: { template: '<div/>' } },
    ],
  });
}

/**
 * Errors Vue routed out of a component handler during the current test.
 *
 * Installed as `app.config.errorHandler` on every mount for two reasons. First it
 * is an assertion surface: a handler that throws before its `try` block writes
 * NOTHING and shows NO message, so "the API mock was not called" alone cannot tell
 * a working guard apart from a crash — see the stream-limits defect below, which
 * looks exactly like a successful validation refusal from the outside. Second,
 * without a handler Vue's dev-mode `logError` re-throws inside a `.catch`, which
 * surfaces as an unhandled rejection and fails the file.
 */
let componentErrors: unknown[] = [];

async function mountPage(
  client: ApiClient,
  query = `?profile=${PROFILE}`,
): Promise<VueWrapper> {
  setActivePinia(createPinia());
  const router = makeRouter();
  await router.push(`/app/parental-controls${query}`);
  await router.isReady();
  const w = mount(ParentalControlsPage, {
    props: { client },
    attachTo: document.body,
    global: {
      plugins: [router],
      provide: { apiBase: 'https://media.test' },
      config: { errorHandler: (err: unknown) => { componentErrors.push(err); } },
    },
  });
  await flushPromises();
  return w;
}

/** The currently-open modal panel, teleported to <body> by Modal.vue. */
function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1]!;
}

function anyModalOpen(): boolean {
  return document.querySelectorAll('.phlix-modal__panel').length > 0;
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w
    .findAllComponents(Button)
    .find((b) => b.text().trim() === text && root.contains(b.element));
}

/** Set a `.phlix-input__field` by index within the open modal. */
async function setInput(idx: number, value: string): Promise<void> {
  const el = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field')[idx]!;
  el.value = value;
  el.dispatchEvent(new Event('input'));
  await flushPromises();
}

/**
 * Submit the open modal's form with a REAL submit event on the real `<form>`,
 * rather than a synthetic click on the submit button. `@submit.prevent` is bound
 * to the form element, so this exercises the same listener the browser would.
 */
async function submitForm(): Promise<void> {
  const form = modalPanel().querySelector('form')!;
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await flushPromises();
}

/** Click a tab in the Tabs strip by its visible label. */
async function clickTab(w: VueWrapper, label: string): Promise<void> {
  const tab = w.findAll('[role="tab"]').find((t) => t.text().trim() === label)!;
  await tab.trigger('click');
  await flushPromises();
}

/** The error paragraph inside the open modal, or '' when none is rendered. */
function formError(): string {
  return modalPanel().querySelector('.parental-form__error')?.textContent?.trim() ?? '';
}

beforeEach(() => {
  localStorage.clear();
  componentErrors = [];
});
afterEach(() => {
  vi.restoreAllMocks();
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 1. The profile gate — fail CLOSED                                          */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — the profile gate (fail closed)', () => {
  it('renders the page shell and heading', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    expect(w.find('.parental-page__title').text()).toBe('Parental controls');
    expect(w.find('.parental-page__eyebrow').text()).toBe('Profile controls');
  });

  it('with NO ?profile= shows the empty state, renders no tabs and calls NOTHING', async () => {
    const { client, get, post, put, del } = makeClient();
    const w = await mountPage(client, '');

    expect(w.find('.parental-page__no-profile').exists()).toBe(true);
    expect(w.findComponent(EmptyState).text()).toContain('No profile selected');
    // The whole control surface is absent, not merely hidden.
    expect(w.findAll('[role="tab"]').length).toBe(0);
    expect(findBtn(w, 'Create schedule')).toBeUndefined();
    expect(findBtn(w, 'Add tag')).toBeUndefined();
    expect(findBtn(w, 'Update limits')).toBeUndefined();
    // And no request of ANY verb was issued.
    expect(get).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  /**
   * S209 — "no id was given" is the ONLY thing this gate may refuse.
   *
   * `?profile=` and a whitespace-only value carry no id at all. A REPEATED
   * `?profile=a&profile=b` arrives from vue-router as an array, and there is no
   * defensible way to pick one of two ids on an access-control screen, so it is
   * treated as absent rather than silently resolved to the first.
   *
   * ⚠ This list is deliberately SHORTER than it was. It used to include
   * `?profile=abc` and `?profile=7abc` under the labels "a non-numeric id" and
   * "a partly-numeric id" — see the `passes a malformed id through` test below
   * for why both were wrong, and note that a UUID *is* "a non-numeric id", so
   * that row was asserting the exact rejection that broke the page.
   */
  it.each([
    ['an empty value', '?profile='],
    ['a whitespace-only value', '?profile=%20%20'],
    ['a repeated param, which arrives as an array', `?profile=${PROFILE}&profile=b0a1`],
  ])('fails closed for %s', async (_label, query) => {
    const { client, get, post, put, del } = makeClient();
    const w = await mountPage(client, query);
    expect(w.findComponent(EmptyState).text()).toContain('No profile selected');
    expect(w.findAll('[role="tab"]').length).toBe(0);
    expect(get).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  /**
   * The emptiness half of the gate, pinned on the STATE rather than the DOM.
   *
   * Found by mutation: deleting `&& queryProfileId.trim() !== ''` left all 111
   * tests green. `?profile=` sets the id to `''`, and `''` is falsy, so every
   * downstream `if (!profileId)` / `v-if="!selectedProfileId"` behaves exactly as
   * if it were `null` and nothing on screen differs. The check is invisible, not
   * useless — it holds the invariant that `selectedProfileId` is `null` or a
   * non-empty trimmed id, never `''`.
   *
   * That invariant is worth a test because the value's job is to be interpolated
   * into a URL: `api.getProfile('')` would request `/api/v1/admin/profiles/` —
   * the COLLECTION, not a member. Today `loadProfiles()`'s falsy check stops
   * that, so the two guards agree; the moment one is tightened to
   * `profileId === null` they would not, and the failure would be a request for
   * the wrong resource rather than a visible error. Asserting the state directly
   * is the only way to reach a guard that has no rendered consequence.
   */
  it.each([
    ['an empty value', '?profile='],
    ['a whitespace-only value', '?profile=%20%20'],
  ])('leaves the id null, not an empty string, for %s', async (_label, query) => {
    const { client } = makeClient();
    const w = await mountPage(client, query);
    const vm = w.vm as unknown as { selectedProfileId: string | null };
    expect(vm.selectedProfileId).toBeNull();
  });

  /**
   * S209 — a malformed id is the SERVER's to reject, and the page must carry it
   * there rather than swallowing it.
   *
   * This inverts `fails closed for ?profile=0 — a falsy id is never a real
   * profile`. That test passed for a reason that has nothing to do with `0` being
   * unreal: `Number('0')` is `0`, which is falsy, so the id fell out of a
   * truthiness check. The same accident rejected every UUID. Once ids are opaque
   * strings there is no "falsy id" left to key on, and inventing a special case
   * for `'0'` would re-introduce a client-side format rule — precisely the class
   * of thing that caused this bug.
   *
   * Letting it through is also the better failure: `AdminProfileController::get`
   * 404s an unknown id and the parental sub-resource controllers 400 a malformed
   * one, so S203's "Unidentified profile #<id>" badge names what went wrong,
   * where the numeric gate rendered a blank "No profile selected". Nothing can be
   * written against the id either way — every mutation re-validates server-side.
   */
  it.each([['0'], ['abc'], ['7abc']])(
    'passes a malformed id %s through to the server instead of hiding it',
    async (raw) => {
      const get = vi.fn(async () => {
        throw new Error('Profile not found');
      });
      const client = {
        get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn(),
      } as unknown as ApiClient;
      const w = await mountPage(client, `?profile=${raw}`);
      // It reached the network — the gate did not silently absorb it.
      expect(get).toHaveBeenCalledWith(`/api/v1/admin/profiles/${raw}`);
      // And the failure is NAMED, not rendered as "nothing was selected".
      expect(w.find('.parental-page__no-profile').exists()).toBe(false);
      const badge = w.find('.parental-page__profile-badge');
      expect(badge.classes()).toContain('parental-page__profile-badge--unknown');
      expect(badge.text()).toContain(`Unidentified profile #${raw}`);
    },
  );

  it('opens the control surface for a real UUID id and loads THAT profile', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    expect(w.find('.parental-page__no-profile').exists()).toBe(false);
    expect(w.findAll('[role="tab"]').map((t) => t.text().trim())).toEqual([
      'Schedules',
      'Tags',
      'Stream limits',
    ]);
    // Scoped to THIS profile — and to nothing else.
    expect(get).toHaveBeenCalledWith(SCHEDULES_URL);
    // Every call is either the profile itself or a sub-resource OF that profile.
    expect(
      get.mock.calls.every(
        (c) => String(c[0]) === PROFILE_URL || String(c[0]).startsWith(`${PROFILE_URL}/`),
      ),
    ).toBe(true);
  });

  /**
   * S209 acceptance criterion, stated so it cannot be satisfied by accident.
   *
   * The two halves are both load-bearing. The first pins the FIXTURE: a suite
   * that proves "the page opens" using `?profile=7` proves nothing, because `7`
   * is the one shape the broken gate already accepted — so this asserts the id
   * really is 36 characters and really is not numeric, and fails if anyone
   * narrows `PROFILE` back to an integer. The second pins the BEHAVIOUR through
   * the full path: query → gate → fetch → rendered name.
   *
   * Reinstating `!isNaN(Number(queryProfileId))` makes the second half red, since
   * `Number()` of this id is `NaN` and no request is issued at all.
   */
  it('AC: a real 36-char UUID opens the page and renders the profile name', async () => {
    expect(PROFILE).toHaveLength(36);
    expect(Number.isNaN(Number(PROFILE))).toBe(true);
    expect(PROFILE).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);

    const { client, get } = makeClient();
    const w = await mountPage(client, `?profile=${PROFILE}`);

    expect(get).toHaveBeenCalledWith(PROFILE_URL);
    expect(w.find('.parental-page__no-profile').exists()).toBe(false);
    const badge = w.find('.parental-page__profile-badge');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('Robin');
    expect(badge.classes()).not.toContain('parental-page__profile-badge--unknown');
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 2. Schedules — listing, loading, errors                                    */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — schedules list', () => {
  it('renders one row per schedule with times trimmed to HH:MM and day labels', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    const rows = w.findAll('.parental-section__item');
    expect(rows.length).toBe(2);
    expect(rows[0]!.find('.parental-section__item-name').text()).toBe('Weekday Evenings');
    const meta = rows[0]!.find('.parental-section__item-meta').text().replace(/\s+/g, ' ');
    expect(meta).toContain('18:00');
    expect(meta).toContain('20:30');
    expect(meta).toContain('Mon, Tue, Wed, Thu, Fri');
    expect(rows[1]!.find('.parental-section__item-meta').text()).toContain('Sat, Sun');
  });

  it('badges an active schedule Active and an inactive one Inactive', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    const rows = w.findAll('.parental-section__item');
    expect(rows[0]!.text()).toContain('Active');
    expect(rows[1]!.text()).toContain('Inactive');
  });

  it('passes through an unknown day code rather than dropping it', async () => {
    // `formatDays` falls back to the raw code. A schedule whose day list the UI
    // cannot label must still show the day — silently omitting it would misreport
    // when the restriction applies.
    const odd = { ...schedule1, days_of_week: ['mon', 'funday'] };
    const { client } = makeClient({ schedules: [odd] });
    const w = await mountPage(client);
    expect(w.find('.parental-section__item-meta').text()).toContain('Mon, funday');
  });

  it('marks the clicked row as selected', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    const rows = w.findAll('.parental-section__item');
    expect(rows[0]!.classes()).toContain('is-selected');
    // S-ui-pages-20 re-anchor: `rows[1].trigger('click')` on the bare <div>
    // WAS the defect contract (a click-only row no remote can focus). The
    // user-visible promise — clicking a row selects it and only it — is
    // kept, driven through the row's real select button.
    await rows[1]!.find('button.parental-section__item-select').trigger('click');
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');
    expect(w.findAll('.parental-section__item')[0]!.classes()).not.toContain('is-selected');
  });

  it('shows a skeleton while schedules are loading', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = getWithProfile((url: string) =>
      url === SCHEDULES_URL ? new Promise((r) => { resolve = r; }) : Promise.resolve({}),
    );
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: { client },
      attachTo: document.body,
      global: { plugins: [router], provide: { apiBase: '' } },
    });
    await flushPromises();
    expect(w.find('.parental-section__loading').exists()).toBe(true);
    resolve({ schedules: [schedule1] });
    await flushPromises();
    expect(w.find('.parental-section__loading').exists()).toBe(false);
    expect(w.findAll('.parental-section__item').length).toBe(1);
  });

  it('shows an empty state when the profile has no schedules', async () => {
    const { client } = makeClient({ schedules: [] });
    const w = await mountPage(client);
    expect(w.text()).toContain('No access schedules');
  });

  it('shows an error state carrying the server message, and retries', async () => {
    let firstSchedulesCall = true;
    const get = getWithProfile(async () => {
      if (firstSchedulesCall) {
        firstSchedulesCall = false;
        throw new Error('schedules boom');
      }
      return { schedules: [schedule1] };
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    expect(w.text()).toContain("Couldn’t load schedules");
    expect(w.text()).toContain('schedules boom');
    // An error must not read as "no restrictions configured".
    expect(w.text()).not.toContain('No access schedules');

    await findBtn(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.text()).not.toContain("Couldn’t load schedules");
    expect(w.findAll('.parental-section__item').length).toBe(1);
  });

  it('falls back to a generic message when the failure carries none', async () => {
    const get = getWithProfile(async () => { throw {}; });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    expect(w.text()).toContain("Couldn’t load schedules.");
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 3. Schedule validation — refuse to persist a meaningless restriction       */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — schedule validation blocks the write', () => {
  async function openCreate(w: VueWrapper): Promise<void> {
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
  }

  it('seeds the create form with sane defaults', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    const inputs = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field');
    expect(inputs[0]!.value).toBe('');
    expect(inputs[1]!.value).toBe('08:00');
    expect(inputs[2]!.value).toBe('22:00');
    expect(modalPanel().textContent).toContain('Create schedule');
  });

  it('refuses an unnamed schedule', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await submitForm();
    expect(formError()).toBe('Name is required.');
    expect(post).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(true);
  });

  it('refuses a whitespace-only name', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, '     ');
    await submitForm();
    expect(formError()).toBe('Name is required.');
    expect(post).not.toHaveBeenCalled();
  });

  it('refuses a name longer than 100 characters', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'x'.repeat(101));
    await submitForm();
    expect(formError()).toBe('Name must be 100 characters or less.');
    expect(post).not.toHaveBeenCalled();
  });

  it('accepts a name of exactly 100 characters (boundary)', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'x'.repeat(100));
    await submitForm();
    expect(post).toHaveBeenCalledTimes(1);
  });

  /**
   * S-pages-017 — the old pattern was `^\d{1,2}:\d{2}(:\d{2})?$`: a SHAPE, not
   * a validation. `25:70` passed it, `24:00` passed it, `08:60` passed it, and
   * a seconds tail passed it — and the submit then blindly appended `:00` to
   * whatever had gotten through. The rows below are exactly the values the old
   * regex admitted; each must now block the write.
   */
  it.each([
    ['an empty start time', 1, ''],
    ['a wordy start time', 1, 'morning'],
    ['a start time with no minutes', 1, '8'],
    ['a one-digit hour', 1, '8:00'],
    ['an out-of-range hour and minute (25:70)', 1, '25:70'],
    ['hour 24 — one past the 24-hour boundary', 1, '24:00'],
    ['minute 60 — one past the 60-minute boundary', 1, '08:60'],
    ['an HH:MM:SS seconds input', 1, '08:00:30'],
    ['the wire HH:MM:SS shape itself (08:00:00)', 1, '08:00:00'],
  ])('refuses %s', async (_label, idx, value) => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'Nightly');
    await setInput(idx, value);
    await submitForm();
    expect(formError()).toBe('Invalid start time. Use HH:MM (24-hour).');
    expect(post).not.toHaveBeenCalled();
  });

  it('refuses a malformed end time', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'Nightly');
    await setInput(2, 'later');
    await submitForm();
    expect(formError()).toBe('Invalid end time. Use HH:MM (24-hour).');
    expect(post).not.toHaveBeenCalled();
  });

  /**
   * S-pages-017 — this test used to read `accepts an HH:MM:SS time as well as
   * HH:MM` and asserted `post` fired once for input `08:00:30`. It was pinning
   * the defect: the accepted seconds value then got a second `:00` appended and
   * shipped as `08:00:30:00`. The form speaks HH:MM only now; the wire
   * `HH:MM:SS` is produced by `toWireTime`, never typed.
   */
  it('refuses an HH:MM:SS time on the END field too', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'Nightly');
    await setInput(2, '21:00:30');
    await submitForm();
    expect(formError()).toBe('Invalid end time. Use HH:MM (24-hour).');
    expect(post).not.toHaveBeenCalled();
  });

  /**
   * The sharpest fail-open case on this page: a schedule that covers ZERO days
   * restricts nothing at all, so persisting one would leave an admin looking at a
   * named rule in the list that never applies.
   */
  it('refuses a schedule covering zero days', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'Nightly');
    // Deselect all five default weekdays via the real day toggles.
    const dayButtons = modalPanel().querySelectorAll<HTMLButtonElement>(
      '.parental-form__day-buttons button',
    );
    expect(dayButtons.length).toBe(7);
    for (const b of dayButtons) {
      if (b.className.includes('phlix-btn--solid')) b.click();
    }
    await flushPromises();
    const stillOn = [...modalPanel().querySelectorAll<HTMLButtonElement>(
      '.parental-form__day-buttons button',
    )].filter((b) => b.className.includes('phlix-btn--solid'));
    expect(stillOn.length).toBe(0);

    await submitForm();
    expect(formError()).toBe('At least one day is required.');
    expect(post).not.toHaveBeenCalled();
  });

  it('toggles a day back on and then persists it', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await openCreate(w);
    await setInput(0, 'Weekends too');
    const dayButtons = modalPanel().querySelectorAll<HTMLButtonElement>(
      '.parental-form__day-buttons button',
    );
    dayButtons[5]!.click(); // 'sat'
    await flushPromises();
    await submitForm();
    expect(post).toHaveBeenCalledWith(
      SCHEDULES_URL,
      expect.objectContaining({ days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] }),
    );
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 3b. The schedule-time normalize — toWireTime (S-pages-017)                 */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * ui-pages-022 — the old submit body was a bare `startTime + ':00'` at every
 * call site, no guard: a value that already carried seconds shipped as
 * `08:00:00:00`, a string no TIME parser reads as 8 AM. The strict-HH:MM
 * validator above makes that value unreachable through the form, but the pad
 * itself is guarded too (`time.length === 5 ? time + ':00' : time`), and the
 * guard is what the acceptance names — "'08:00:00' never ships as
 * '08:00:00:00'". So it is pinned DIRECTLY, the way the handleTabChange pin
 * targets its handler rather than its caller: "unreachable through today's
 * validator" is not the same claim as "structurally dead", and a direct call
 * reddens the moment anyone reverts toWireTime to the blind append.
 */
describe('ParentalControlsPage — toWireTime pads once, never twice (S-pages-017)', () => {
  interface PageVm {
    toWireTime: (time: string) => string;
  }

  async function pageVm(): Promise<PageVm> {
    const { client } = makeClient();
    const w = await mountPage(client);
    return w.vm as unknown as PageVm;
  }

  it('AC: a length-8 input is passed through — 08:00:00 never ships as 08:00:00:00', async () => {
    const vm = await pageVm();
    expect(vm.toWireTime('08:00:00')).toBe('08:00:00');
    expect(vm.toWireTime('08:00:00')).not.toBe('08:00:00:00');
  });

  it('pads a length-5 HH:MM exactly once', async () => {
    const vm = await pageVm();
    expect(vm.toWireTime('08:00')).toBe('08:00:00');
    expect(vm.toWireTime('23:59')).toBe('23:59:00');
  });

  it('the create POST carries exactly one :00 pad on each time', async () => {
    // The end-to-end twin: the wire value asserted field-by-field, so a
    // re-introduced double append anywhere between form and payload lands
    // red here even if toWireTime itself stays correct.
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Nightly');
    await setInput(1, '08:00');
    await setInput(2, '22:30');
    await submitForm();
    expect(post).toHaveBeenCalledWith(SCHEDULES_URL, {
      name: 'Nightly',
      start_time: '08:00:00',
      end_time: '22:30:00',
      days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri'],
      is_active: true,
    });
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 4. Schedule create / edit — the exact payload, scoped to the profile       */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — creating and editing a schedule', () => {
  it('POSTs the trimmed name and second-padded times to THIS profile, then refetches', async () => {
    const { client, post, get } = makeClient();
    const w = await mountPage(client);
    const before = get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length;

    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, '  Bedtime  ');
    await setInput(1, '19:30');
    await setInput(2, '21:00');
    await submitForm();

    expect(post).toHaveBeenCalledWith(SCHEDULES_URL, {
      name: 'Bedtime',
      start_time: '19:30:00',
      end_time: '21:00:00',
      days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri'],
      is_active: true,
    });
    expect(useToastStore().toasts.some((t) => t.message === 'Schedule created.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    expect(get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length).toBeGreaterThan(before);
  });

  it('honours the Active switch being turned off', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Paused rule');
    const sw = modalPanel().querySelector<HTMLButtonElement>('.phlix-switch__control')!;
    expect(sw.getAttribute('aria-checked')).toBe('true');
    sw.click();
    await flushPromises();
    await submitForm();
    expect(post).toHaveBeenCalledWith(SCHEDULES_URL, expect.objectContaining({ is_active: false }));
  });

  it('keeps the modal open and shows the server message when the create fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('create boom'));
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Bedtime');
    await submitForm();
    expect(formError()).toBe('create boom');
    expect(anyModalOpen()).toBe(true);
  });

  it('uses a generic message when the create failure carries none', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce({});
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Bedtime');
    await submitForm();
    expect(formError()).toBe("Couldn’t save schedule.");
  });

  it('prefills the edit form from the row and titles the modal Edit schedule', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Edit')!.trigger('click');
    await flushPromises();
    const inputs = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field');
    expect(inputs[0]!.value).toBe('Weekday Evenings');
    // HH:MM:SS from the wire is trimmed to HH:MM for the form.
    expect(inputs[1]!.value).toBe('18:00');
    expect(inputs[2]!.value).toBe('20:30');
    expect(modalPanel().textContent).toContain('Edit schedule');
    expect(findBtnIn(w, modalPanel(), 'Update')).toBeTruthy();
  });

  it('cancels the form without writing anything', async () => {
    const { client, post, del } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    expect(post).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  /**
   * ── S202: an edit is ONE request, and a failed edit destroys NOTHING ────────
   *
   * These two tests replace a pair that pinned the opposite behaviour. Until
   * S202 the page implemented "edit" as DELETE-then-CREATE on the claim that no
   * update endpoint existed; the claim was false (`PUT
   * /profiles/{profileId}/schedules/{scheduleId}` has always been served) and the
   * consequence was that a create failing after the delete committed left the
   * child with NO time restriction. The old tests named that data loss and pinned
   * it as a known defect, which is exactly the shape a regression test must now
   * take the other way round.
   *
   * ⚠ Both tests drive a STUBBED api layer and assert on the CALLS made, never on
   * a live backend. That is not a convenience: every parental-controls request
   * used to 404 on a prefix mismatch (S208), so on those revisions the DELETE
   * never reached the server and "the schedule survived" was true for a reason
   * that has nothing to do with the ordering. Observing survival end-to-end
   * cannot distinguish a safe edit from an unreachable one; observing that no
   * DELETE was ISSUED can.
   */
  it('edits with a single PUT to that schedule, issuing no DELETE and no POST', async () => {
    const { client, post, put, del, get } = makeClient();
    const w = await mountPage(client);
    const before = get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length;

    await findBtn(w, 'Edit')!.trigger('click');
    await flushPromises();
    await setInput(0, '  Weekday Evenings v2  ');
    await submitForm();

    // snake_case, matching what AccessScheduleController::updateSchedule reads.
    expect(put).toHaveBeenCalledWith(`${SCHEDULES_URL}/11`, {
      name: 'Weekday Evenings v2',
      start_time: '18:00:00',
      end_time: '20:30:00',
      days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri'],
      is_active: true,
    });
    expect(put).toHaveBeenCalledTimes(1);
    // The whole point: the destructive verb is never reached on an edit …
    expect(del).not.toHaveBeenCalled();
    // … and neither is the create, so no duplicate row is left behind.
    expect(post).not.toHaveBeenCalled();
    expect(useToastStore().toasts.some((t) => t.message === 'Schedule updated.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    expect(get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length).toBeGreaterThan(before);
  });

  it('AC: a FAILED edit leaves the original schedule intact — nothing is deleted', async () => {
    const { client, post, put, del } = makeClient();
    // BOTH write verbs reject, so the test cannot pass by quietly falling back to
    // the old create path: whichever request the page chooses to make, it fails.
    put.mockRejectedValue(new Error('update boom'));
    post.mockRejectedValue(new Error('create boom'));
    const w = await mountPage(client);
    await findBtn(w, 'Edit')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Weekday Evenings v2');
    await submitForm();

    // The restriction is untouched: no DELETE was ever issued, at any point.
    expect(del).not.toHaveBeenCalled();
    // The failure is reported, not swallowed, and the form stays open to retry.
    expect(formError()).toBe('update boom');
    expect(anyModalOpen()).toBe(true);
    // And the row is still on screen, still carrying its ORIGINAL name and hours.
    const rows = w.findAll('.parental-section__item');
    expect(rows).toHaveLength(2);
    expect(rows[0]!.find('.parental-section__item-name').text()).toBe('Weekday Evenings');
    expect(rows[0]!.find('.parental-section__item-meta').text()).toContain('18:00 – 20:30');
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 5. Deleting a schedule is TWO-STEP                                         */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — deleting a schedule requires confirmation', () => {
  it('opens a confirmation and does NOT reach the network on the first click', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(true);
    expect(modalPanel().textContent).toContain('Delete schedule');
    expect(modalPanel().textContent).toContain('Weekday Evenings');
  });

  it('deletes only after confirming, then refetches', async () => {
    const { client, del, get } = makeClient();
    const w = await mountPage(client);
    const before = get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length;
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith(`${SCHEDULES_URL}/11`);
    expect(useToastStore().toasts.some((t) => t.message === 'Schedule deleted.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    expect(get.mock.calls.filter((c) => c[0] === SCHEDULES_URL).length).toBeGreaterThan(before);
  });

  it('cancelling the confirmation deletes nothing and closes it', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(false);
  });

  it('confirms the SECOND row when the second row is the one actioned', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    const rows = w.findAll('.parental-section__item');
    await findBtnIn(w, rows[1]!.element, 'Delete')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Weekend');
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith(`${SCHEDULES_URL}/12`);
    expect(del).toHaveBeenCalledTimes(1);
  });

  it('toasts and closes the confirmation when the delete fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('delete boom'));
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'delete boom')).toBe(true);
    expect(anyModalOpen()).toBe(false);
  });

  it('uses a generic toast when the delete failure carries no message', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce({});
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === "Couldn’t delete schedule.")).toBe(true);
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 6. Tags                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — tags', () => {
  async function goToTags(w: VueWrapper): Promise<void> {
    await clickTab(w, 'Tags');
  }

  it('loads tags only when the Tags tab is opened', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    expect(get).not.toHaveBeenCalledWith(TAGS_URL);
    await goToTags(w);
    expect(get).toHaveBeenCalledWith(TAGS_URL);
  });

  it('badges a blocked tag as error and an allowed tag as success', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    const rows = w.findAll('.parental-section__item');
    expect(rows.length).toBe(2);
    expect(rows[0]!.find('.parental-section__item-name').text()).toBe('horror');
    // S-pages-025 (ui-pages-032): the badge used to print the RAW WIRE ENUM
    // (`blocked`/`allowed`) — untranslated English shipped straight off
    // `profile_tags.tag_type`. It now resolves through parental.tagBlocked /
    // tagAllowed, the same pair the tag-type <Select> already offers, so the
    // option the admin picked and the badge that came back are one vocabulary.
    // The tone — the actual point of this test — is asserted on the class the
    // tone prop renders, which the raw-enum version left unproven.
    const blockedBadge = rows[0]!.find('.phlix-badge');
    const allowedBadge = rows[1]!.find('.phlix-badge');
    expect(blockedBadge.text()).toBe('Blocked');
    expect(allowedBadge.text()).toBe('Allowed');
    expect(blockedBadge.classes()).toContain('phlix-badge--error');
    expect(allowedBadge.classes()).toContain('phlix-badge--success');
  });

  it('shows an empty state when there are no tags', async () => {
    const { client } = makeClient({ tags: [] });
    const w = await mountPage(client);
    await goToTags(w);
    expect(w.text()).toContain('No tags');
  });

  it('shows an error state and retries', async () => {
    const get = getWithProfile(async (url: string) => {
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw new Error('tags boom');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    await goToTags(w);
    expect(w.text()).toContain("Couldn’t load tags");
    expect(w.text()).toContain('tags boom');
    expect(w.text()).not.toContain('No tags');

    get.mockImplementation(async () => ({ tags: [tagBlocked] }));
    await findBtn(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.findAll('.parental-section__item').length).toBe(1);
  });

  it('falls back to a generic tag-load message', async () => {
    const get = getWithProfile(async (url: string) => {
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw {};
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    await goToTags(w);
    expect(w.text()).toContain("Couldn’t load tags.");
  });

  it('refuses an empty tag', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('Tag name is required.');
    expect(post).not.toHaveBeenCalled();
  });

  it('refuses a whitespace-only tag', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, '   ');
    await submitForm();
    expect(formError()).toBe('Tag name is required.');
    expect(post).not.toHaveBeenCalled();
  });

  it('refuses a tag longer than 100 characters', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'y'.repeat(101));
    await submitForm();
    expect(formError()).toBe('Tag must be 100 characters or less.');
    expect(post).not.toHaveBeenCalled();
  });

  it('POSTs a trimmed tag defaulting to blocked, then refetches', async () => {
    const { client, post, get } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    const before = get.mock.calls.filter((c) => c[0] === TAGS_URL).length;
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, '  gore  ');
    await submitForm();
    // Default must be the RESTRICTIVE option — defaulting to `allowed` would be a
    // fail-open on a form whose type select is easy to overlook.
    expect(post).toHaveBeenCalledWith(TAGS_URL, { tag: 'gore', tag_type: 'blocked' });
    expect(useToastStore().toasts.some((t) => t.message === 'Tag added.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    expect(get.mock.calls.filter((c) => c[0] === TAGS_URL).length).toBeGreaterThan(before);
  });

  it('POSTs tag_type=allowed when the select is switched', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'documentary');
    modalPanel().querySelector<HTMLElement>('.phlix-select__trigger')!.click();
    await flushPromises();
    // phlix-ui-design-016: the tag-type listbox teleports to <body>, so it is no
    // longer inside the modal panel — query the document (trigger stays in-panel).
    const options = document.querySelectorAll<HTMLElement>('.phlix-select__option');
    [...options].find((o) => o.textContent?.includes('Allowed'))!.click();
    await flushPromises();
    await submitForm();
    expect(post).toHaveBeenCalledWith(TAGS_URL, { tag: 'documentary', tag_type: 'allowed' });
  });

  it('keeps the modal open and shows the message when adding a tag fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('tag boom'));
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'gore');
    await submitForm();
    expect(formError()).toBe('tag boom');
    expect(anyModalOpen()).toBe(true);
  });

  it('uses a generic message when the add-tag failure carries none', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce({});
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'gore');
    await submitForm();
    expect(formError()).toBe("Couldn’t add tag.");
  });

  it('removing a tag requires confirmation and does not call the API first', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(modalPanel().textContent).toContain('Remove tag');
    expect(modalPanel().textContent).toContain('horror');
  });

  it('removes the tag after confirming, then refetches', async () => {
    const { client, del, get } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    const before = get.mock.calls.filter((c) => c[0] === TAGS_URL).length;
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Remove')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith(`${TAGS_URL}/21`);
    expect(useToastStore().toasts.some((t) => t.message === 'Tag removed.')).toBe(true);
    expect(get.mock.calls.filter((c) => c[0] === TAGS_URL).length).toBeGreaterThan(before);
  });

  it('cancelling the remove confirmation deletes nothing', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(false);
  });

  it('toasts when removing a tag fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('remove boom'));
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Remove')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'remove boom')).toBe(true);
    expect(anyModalOpen()).toBe(false);
  });

  it('uses a generic toast when the remove failure carries no message', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce({});
    const w = await mountPage(client);
    await goToTags(w);
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Remove')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === "Couldn’t remove tag.")).toBe(true);
  });

  it('marks the clicked tag row as selected', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await goToTags(w);
    // S-ui-pages-20 re-anchor — see the schedules twin: same promise,
    // lawful trigger target.
    await w.findAll('.parental-section__item')[1]!
      .find('button.parental-section__item-select')
      .trigger('click');
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 7. Stream limits                                                           */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — stream limits', () => {
  async function goToLimits(w: VueWrapper): Promise<void> {
    await clickTab(w, 'Stream limits');
  }

  it('loads limits only when the tab is opened and renders both values', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    expect(get).not.toHaveBeenCalledWith(LIMITS_URL);
    await goToLimits(w);
    expect(get).toHaveBeenCalledWith(LIMITS_URL);
    const values = w.findAll('.parental-section__limits-value').map((v) => v.text());
    expect(values).toEqual(['2', '8000']);
  });

  it('renders "Not set" for an absent bandwidth cap', async () => {
    const { client } = makeClient({ limits: { max_concurrent_streams: 1, max_total_bandwidth_kbps: null } });
    const w = await mountPage(client);
    await goToLimits(w);
    expect(w.findAll('.parental-section__limits-value').map((v) => v.text())).toEqual(['1', 'Not set']);
  });

  it('shows an error state and retries', async () => {
    const get = getWithProfile(async (url: string) => {
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw new Error('limits boom');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    await goToLimits(w);
    expect(w.text()).toContain("Couldn’t load stream limits");
    expect(w.text()).toContain('limits boom');

    get.mockImplementation(async () => ({ stream_limits: limits }));
    await findBtn(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.find('.parental-section__limits-card').exists()).toBe(true);
  });

  it('falls back to a generic limits-load message', async () => {
    const get = getWithProfile(async (url: string) => {
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw {};
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    await goToLimits(w);
    expect(w.text()).toContain("Couldn’t load stream limits.");
  });

  it('prefills the edit form from the loaded limits', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    const inputs = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field');
    expect(inputs[0]!.value).toBe('2');
    expect(inputs[1]!.value).toBe('8000');
  });

  /**
   * S-admin-002 regression — the prefill must never overwrite real caps.
   *
   * `AdminUsersApi.profileStreamLimits` used to hand callers the WHOLE
   * `{ stream_limits }` envelope while declaring the flat object, so
   * `streamLimits.value.max_concurrent_streams` and
   * `.max_total_bandwidth_kbps` were BOTH `undefined` against a real server.
   * `openStreamLimitsEdit` then fell through `?? 1` / `?? ''` and seeded the
   * form with DEFAULTS, and the read-only card rendered `'Not set'` for a
   * profile that had caps. The trap is that a save from that form PUTs the
   * defaults, silently RAISING a kid profile's cap to 1 / dropping a bandwidth
   * cap — an access-control regression with no error anywhere on screen.
   *
   * Caps here are deliberately DISTINCT from both the defaults (1 / '') and
   * the shared `limits` fixture (2 / 8000), so a pass cannot come from either.
   */
  it('prefill carries the real caps end-to-end — a save never overwrites them with defaults', async () => {
    const realCaps = { max_concurrent_streams: 5, max_total_bandwidth_kbps: 12000 };
    const { client, put } = makeClient({ limits: realCaps });
    const w = await mountPage(client);
    await goToLimits(w);

    // (1) The read-only card shows the server's numbers, not 'Not set'.
    expect(w.findAll('.parental-section__limits-value').map((v) => v.text())).toEqual([
      '5',
      '12000',
    ]);

    // (2) The edit form is seeded from those numbers, not the ?? 1 / ?? '' arms.
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    const inputs = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field');
    expect(inputs[0]!.value).toBe('5');
    expect(inputs[1]!.value).toBe('12000');

    // (3) Submitting WITHOUT touching a field round-trips the caps unchanged.
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 5,
      max_total_bandwidth_kbps: 12000,
    });
    expect(componentErrors).toEqual([]);
    w.unmount();
  });

  it('defaults to 1 stream and a blank cap when limits failed to load', async () => {
    const get = getWithProfile(async (url: string) => {
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw new Error('nope');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    const inputs = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field');
    expect(inputs[0]!.value).toBe('1');
    expect(inputs[1]!.value).toBe('');
  });

  /**
   * A concurrent-stream cap below 1 is not a stricter limit, it is a nonsensical
   * one — the server would be asked to allow "0 or fewer" simultaneous streams.
   * The guard must BLOCK the write, not clamp it silently.
   */
  it.each(['0', '-3'])('refuses a concurrent-stream cap of %s', async (value) => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, value);
    await submitForm();
    expect(formError()).toBe('Max concurrent streams must be at least 1.');
    expect(put).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(true);
  });

  it('accepts a cap of exactly 1 (boundary), sending a null bandwidth', async () => {
    const { client, put } = makeClient({
      limits: { max_concurrent_streams: 4, max_total_bandwidth_kbps: null },
    });
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, '1');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 1,
      max_total_bandwidth_kbps: null,
    });
    expect(componentErrors).toEqual([]);
  });

  it('PUTs the edited stream cap and the untouched bandwidth cap, toasts and refetches', async () => {
    const { client, put, get } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    const before = get.mock.calls.filter((c) => c[0] === LIMITS_URL).length;
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, '3');
    await submitForm();
    // The prefilled bandwidth is carried through unchanged (8000), parsed out of
    // the string the form was seeded with.
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 3,
      max_total_bandwidth_kbps: 8000,
    });
    expect(useToastStore().toasts.some((t) => t.message === 'Stream limits updated.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    expect(get.mock.calls.filter((c) => c[0] === LIMITS_URL).length).toBeGreaterThan(before);
    expect(componentErrors).toEqual([]);
  });

  /* ────────────────────────────────────────────────────────────────────────── */
  /* S201 — the bandwidth cap is settable, and nothing here can fail silently    */
  /* ────────────────────────────────────────────────────────────────────────── */

  /**
   * These drive the REAL `Input` emit — `setInput` writes the DOM value and
   * dispatches a genuine `input` event, so `Input.vue`'s number branch
   * (`target.value === '' ? '' : Number(target.value)`, UI-m23) runs and the
   * model becomes a NUMBER for typed digits — or the empty STRING for a cleared
   * field — exactly as it does in a browser.
   *
   * ⚠ That is the whole point of the shape. Assigning a string straight to
   * `streamLimitsForm.maxTotalBandwidthKbps` would leave it a string, `.trim()`
   * would work, and the test would pass against the BROKEN code — the S201 defect
   * is only reachable through the component's own emit. Verified by mutation: with
   * `parseNumericInput` reverted to the original
   * `streamLimitsForm.value.maxTotalBandwidthKbps.trim()` above the `try`, every
   * test in this block fails.
   */
  it.each([
    ['a plausible value', '12000', 12000],
    ['a larger value', '250000', 250000],
    ['zero — the field is optional, so no cap', '0', null],
    ['a cleared field', '', null],
  ])('PUTs the bandwidth cap typed into the real number input — %s', async (_label, typed, sent) => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(1, typed);
    await submitForm();

    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 2,
      max_total_bandwidth_kbps: sent,
    });
    expect(useToastStore().toasts.some((t) => t.message === 'Stream limits updated.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    // No throw escaped the handler — the crash this step removed showed up here.
    expect(componentErrors).toEqual([]);
  });

  it('confirms the model really is a NUMBER after typing (the shape the defect needed)', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(1, '4096');
    // Read the live model, not the DOM: `Input.vue` coerces for `type="number"`,
    // so anything downstream that assumes a string is broken.
    const vm = w.vm as unknown as {
      streamLimitsForm: { maxTotalBandwidthKbps: string | number };
    };
    expect(typeof vm.streamLimitsForm.maxTotalBandwidthKbps).toBe('number');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 2,
      max_total_bandwidth_kbps: 4096,
    });
  });

  it('edits BOTH numeric fields in one submit', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, '5');
    await setInput(1, '900');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 5,
      max_total_bandwidth_kbps: 900,
    });
    expect(componentErrors).toEqual([]);
  });

  it('carries the untouched string seed through unchanged', async () => {
    // The bandwidth model is seeded via `.toString()` and stays a STRING until the
    // field is touched, so the parse has to accept both shapes — not just the
    // number the emit produces.
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    const vm = w.vm as unknown as {
      streamLimitsForm: { maxTotalBandwidthKbps: string | number };
    };
    expect(typeof vm.streamLimitsForm.maxTotalBandwidthKbps).toBe('string');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 2,
      max_total_bandwidth_kbps: 8000,
    });
  });

  /**
   * The invariant the S201 defect broke was not "the cap is wrong" — it was that
   * submitting produced NO observable outcome at all. Whatever is in the two
   * fields, exactly one of {a PUT went out, an error is on screen} must hold, and
   * nothing may escape to the error handler.
   */
  it.each([
    ['both blank', '', ''],
    ['a blank cap, a valid stream count', '3', ''],
    ['a zero stream count', '0', '12000'],
    ['a negative stream count', '-2', '12000'],
    ['a negative bandwidth', '2', '-500'],
    ['a fractional bandwidth', '2', '1500.75'],
    ['a huge bandwidth', '2', '999999999'],
  ])('submitting is never silent — %s', async (_label, streamsValue, bwValue) => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, streamsValue);
    await setInput(1, bwValue);
    await submitForm();

    // Asserted FIRST: an escaped throw is the root cause, and reporting it before
    // the outcome check keeps the failure message pointing at the real problem.
    expect(componentErrors).toEqual([]);
    const wrote = put.mock.calls.length > 0;
    const complained = !anyModalOpen() || formError() !== '';
    expect(wrote || complained).toBe(true);
  });

  it('truncates a fractional bandwidth rather than sending a float', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(1, '1500.75');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 2,
      max_total_bandwidth_kbps: 1500,
    });
  });

  it('treats a negative bandwidth as no cap, not as a negative cap', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(1, '-500');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 2,
      max_total_bandwidth_kbps: null,
    });
  });

  it('keeps the modal open and shows the message when the update fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('limits boom'));
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('limits boom');
    expect(anyModalOpen()).toBe(true);
  });

  it('uses a generic message when the update failure carries none', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce({});
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await submitForm();
    expect(formError()).toBe("Couldn’t update stream limits.");
  });

  it('cancels without writing', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await goToLimits(w);
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    expect(anyModalOpen()).toBe(false);
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 8. Tab routing                                                             */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — tab switching loads the matching section', () => {
  it('loads schedules first and each other section on demand, without cross-talk', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    const urls = () => get.mock.calls.map((c) => c[0]);

    // The profile identity is fetched once, on mount, and never re-fetched per tab.
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL]);
    await clickTab(w, 'Tags');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL, TAGS_URL]);
    await clickTab(w, 'Stream limits');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL, TAGS_URL, LIMITS_URL]);
    await clickTab(w, 'Schedules');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL, TAGS_URL, LIMITS_URL, SCHEDULES_URL]);
  });

  it('renders only the active tab panel', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    // S-pages-025 (ui-pages-041): this line used to read `toContain('create')`,
    // which asserted the lowercase text of the `<kbd>c</kbd> create` hint — the
    // fictional keymap the step removed. The pane's presence is owned by the
    // button below it; the hint's absence is what is pinned now.
    expect(w.find('.parental-section__hint').exists()).toBe(false);
    expect(findBtn(w, 'Create schedule')).toBeTruthy();
    expect(findBtn(w, 'Add tag')).toBeUndefined();
    await clickTab(w, 'Tags');
    expect(findBtn(w, 'Create schedule')).toBeUndefined();
    expect(findBtn(w, 'Add tag')).toBeTruthy();
  });

  /**
   * phlix-ui-pages-034 — `handleTabChange` is bound to Tabs'
   * `update:modelValue`, whose contract payload is `string`
   * (`Tabs.vue:50`). An out-of-contract value used to widen silently:
   * `activeTab.value = tab as TabValue` wrote it, the strip rendered a
   * panel that is no `TABS` entry, and `loadSectionData`'s switch
   * matched no case — a wrong UI over a null request trail. The guard
   * now parses the boundary: the value is refused before anything is
   * touched. It is driven by calling the handler directly because the
   * real Tabs can never emit an off-list value — the unchecked cast
   * was the hole, so the pin must target the handler.
   */
  it('refuses an out-of-contract tab value without moving state or firing a section load', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    const vm = w.vm as unknown as {
      activeTab: string;
      handleTabChange: (tab: string) => void;
    };
    const urls = () => get.mock.calls.map((c) => c[0]);
    expect(vm.activeTab).toBe('schedules');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL]);

    vm.handleTabChange('no-such-section');
    await flushPromises();

    // the ref stays, no request fires, the panel is the schedules panel
    expect(vm.activeTab).toBe('schedules');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL]);
    expect(findBtn(w, 'Create schedule')).toBeTruthy();
    expect(findBtn(w, 'Add tag')).toBeUndefined();

    // non-vacuity: a contractual value still passes all the way through
    vm.handleTabChange('tags');
    await flushPromises();
    expect(vm.activeTab).toBe('tags');
    expect(urls()).toEqual([PROFILE_URL, SCHEDULES_URL, TAGS_URL]);
    w.unmount();
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 9. Dismissing a confirmation via the modal chrome                          */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * Both delete confirmations are driven by a WRITABLE computed whose setter clears
 * the pending item (`showDeleteScheduleModal` / `showDeleteTagModal`). The Cancel
 * button is not the only way out — Modal.vue's own close control and its backdrop
 * emit `update:modelValue` straight into that setter. If the setter did not clear
 * the pending item, the next confirmation would open pre-armed with the PREVIOUS
 * target, which on a destructive control is how the wrong rule gets deleted.
 */
describe('ParentalControlsPage — dismissing a confirmation via the modal close control', () => {
  it('cancels a pending schedule delete and does not leave it armed', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Weekday Evenings');

    modalPanel().querySelector<HTMLButtonElement>('.phlix-modal__close')!.click();
    await flushPromises();

    expect(anyModalOpen()).toBe(false);
    expect(del).not.toHaveBeenCalled();

    // Re-arming on the OTHER row must target that row, not the dismissed one.
    const rows = w.findAll('.parental-section__item');
    await findBtnIn(w, rows[1]!.element, 'Delete')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Weekend');
    expect(modalPanel().textContent).not.toContain('Weekday Evenings');
  });

  it('cancels a pending tag removal and does not leave it armed', async () => {
    const { client, del } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Remove')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('horror');

    modalPanel().querySelector<HTMLButtonElement>('.phlix-modal__close')!.click();
    await flushPromises();

    expect(anyModalOpen()).toBe(false);
    expect(del).not.toHaveBeenCalled();

    const rows = w.findAll('.parental-section__item');
    await findBtnIn(w, rows[1]!.element, 'Remove')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('kids');
  });

  it('closes the schedule form via the modal close control without writing', async () => {
    const { client, post, del } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Half-typed');
    modalPanel().querySelector<HTMLButtonElement>('.phlix-modal__close')!.click();
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    expect(post).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  it('closes the tag form via the modal close control without writing', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'half-typed');
    modalPanel().querySelector<HTMLButtonElement>('.phlix-modal__close')!.click();
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    expect(post).not.toHaveBeenCalled();
  });

  it('cancels the tag form with its Cancel button without writing', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'half-typed');
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    expect(post).not.toHaveBeenCalled();
  });

  it('closes the stream-limits form via the modal close control without writing', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Stream limits');
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    modalPanel().querySelector<HTMLButtonElement>('.phlix-modal__close')!.click();
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    expect(put).not.toHaveBeenCalled();
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 10. The API-client seam                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * The `client` prop is a test seam; in production the page builds its own
 * `ApiClient` from the injected `apiBase`, which `useApiBase`-style code may supply
 * either as a plain string (the media server) or as a `ComputedRef` (the hub, whose
 * base tracks the selected server). Both shapes must construct — a page that threw
 * during setup on the hub would take the whole route down.
 */
describe('ParentalControlsPage — builds its own client when no client prop is given', () => {
  async function mountBare(apiBase: unknown): Promise<VueWrapper> {
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase },
        config: { errorHandler: (err: unknown) => { componentErrors.push(err); } },
      },
    });
    await flushPromises();
    return w;
  }

  it('accepts a plain-string apiBase', async () => {
    const w = await mountBare('https://media.test');
    expect(w.findAll('[role="tab"]').length).toBe(3);
    expect(componentErrors).toEqual([]);
  });

  it('accepts a ComputedRef apiBase', async () => {
    const w = await mountBare(computed(() => 'https://hub.test/api/v1/servers/9/proxy'));
    expect(w.findAll('[role="tab"]').length).toBe(3);
    expect(componentErrors).toEqual([]);
  });

  it('accepts no apiBase at all', async () => {
    const w = await mountBare(undefined);
    expect(w.findAll('[role="tab"]').length).toBe(3);
    expect(componentErrors).toEqual([]);
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 11. The profile identity badge                                             */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * S203 — the page must say WHOSE restrictions are on screen.
 *
 * `loadProfiles()` used to be a stub that built `const allProfiles: Profile[] = []`
 * and assigned it, never calling the API, so `selectedProfile` was always null and
 * the header badge never rendered. The profile is chosen by an opaque `?profile=`
 * query param, so with no name rendered there was no on-screen confirmation of
 * which child was being edited — a wrong id was silently unnoticeable.
 *
 * The failure path is deliberate rather than inherited: the old `catch` was a bare
 * `// Silently fail`, which is the one thing this surface cannot afford, because a
 * page that cannot name the profile looks EXACTLY like one that can. So a load
 * failure renders an explicit "Unidentified profile" warning carrying the id and
 * the reason — and does NOT gate the editor, since blocking restriction changes on
 * a name lookup would fail in the more dangerous direction.
 */
describe('ParentalControlsPage — profile identity badge', () => {
  it('fetches the profile named by ?profile= and renders its name and rating', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client);
    expect(get).toHaveBeenCalledWith(PROFILE_URL);
    const badge = w.find('.parental-page__profile-badge');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('Robin');
    // The settings string 'TV-PG' (rank 2) renders its label — not the raw index.
    expect(badge.text()).toContain('TV-PG');
    expect(badge.classes()).not.toContain('parental-page__profile-badge--unknown');
  });

  /**
   * The acceptance criterion stated as a test: `profiles` IS populated, so if the
   * badge does not appear the wiring between the loaded row and the header is
   * broken — which is precisely the state master shipped in.
   */
  it('fails if profiles is populated but no badge appears', async () => {
    const { client } = makeClient({
      profile: { ...profileRow, name: 'Sam', rating: 0, settings: { ...profileRow.settings!, content_rating: 'G' } },
    });
    const w = await mountPage(client);
    const vm = w.vm as unknown as { profiles: Profile[] };
    expect(vm.profiles.length).toBe(1);
    expect(w.find('.parental-page__profile-badge').exists()).toBe(true);
    expect(w.find('.parental-page__profile-badge').text()).toContain('Sam');
    expect(w.find('.parental-page__profile-badge').text()).toContain('G —');
  });

  /**
   * The `String()` on BOTH sides of the identity match must stay live.
   *
   * This test used to seed a STRING wire id against a number parsed from the
   * query. S209 inverted the two: the local id is now the query string itself, so
   * a string wire id no longer exercises anything — it would compare equal even
   * with both `String()` calls deleted. The remaining way the compare can break is
   * a driver handing back a NUMBER, so that is what is seeded here. Without this
   * the mutation `String(p.id) === selectedProfileId.value` would go unnoticed.
   */
  it('matches a profile whose wire id arrives as a number, not a string', async () => {
    const get = vi.fn(async (url: string): Promise<unknown> => {
      if (url === '/api/v1/admin/profiles/7') {
        // Same VALUE as the `?profile=7` query, different JS type.
        return { profile: { ...profileRow, id: 7 as unknown as string } };
      }
      if (url === '/api/v1/admin/profiles/7/schedules') return { schedules: [] };
      throw new Error(`unexpected GET ${url}`);
    });
    const client = {
      get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn(),
    } as unknown as ApiClient;
    const w = await mountPage(client, '?profile=7');
    expect(w.find('.parental-page__profile-badge').text()).toContain('Robin');
  });

  it('labels a rank-only row with no settings string Unknown rather than guessing', async () => {
    // A bare integer carries no authoritative rating: the out-of-range rank must
    // never be looked up as if it were an index into the label table (the old
    // defect class), so an honest row WITHOUT settings renders 'Unknown'.
    const { client } = makeClient({ profile: { ...profileRow, rating: 99, settings: undefined } });
    const w = await mountPage(client);
    expect(w.find('.parental-page__profile-badge').text()).toContain('Unknown');
  });

  it('says the profile is UNIDENTIFIED, with the reason, when the load fails', async () => {
    const { client } = makeClient({ profile: null });
    const w = await mountPage(client);
    const badge = w.find('.parental-page__profile-badge');
    expect(badge.exists()).toBe(true);
    expect(badge.classes()).toContain('parental-page__profile-badge--unknown');
    expect(badge.text()).toContain(`Unidentified profile #${PROFILE}`);
    // The reason is shown, not swallowed — the old catch was a bare "silently fail".
    expect(badge.text()).toContain('profile boom');
    expect(componentErrors).toEqual([]);
  });

  it('falls back to a generic reason when the failure carries no message', async () => {
    const get = vi.fn(async (url: string): Promise<unknown> => {
      if (url === PROFILE_URL) throw {};
      if (url === SCHEDULES_URL) return { schedules: [] };
      throw new Error(`unexpected GET ${url}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountPage(client);
    expect(w.find('.parental-page__profile-badge').text()).toContain("Couldn’t load this profile.");
  });

  /**
   * The identity lookup is informational; it must never become a gate. If a failed
   * name fetch disabled the editor, an outage in profile metadata would stop an
   * admin TIGHTENING a child's restrictions — the wrong direction to fail on an
   * access-control surface.
   */
  it('does not gate the editor when the identity is unknown', async () => {
    const { client, put } = makeClient({ profile: null });
    const w = await mountPage(client);
    expect(w.findAll('[role="tab"]').length).toBe(3);
    await clickTab(w, 'Stream limits');
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, '3');
    await submitForm();
    expect(put).toHaveBeenCalledWith(LIMITS_URL, {
      max_concurrent_streams: 3,
      max_total_bandwidth_kbps: 8000,
    });
  });

  it('renders no badge at all — not even the unknown one — with no ?profile=', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client, '');
    expect(w.find('.parental-page__profile-badge').exists()).toBe(false);
    expect(get).not.toHaveBeenCalled();
  });

  /**
   * S209 — the "no id" case is the only one that fetches nothing.
   *
   * This test read `?profile=abc` and was named "fetches no profile for an id
   * that fails the numeric gate". It was testing the bug: the numeric gate is
   * exactly what a UUID fails, so the behaviour it pinned as correct is the
   * behaviour that made the page unreachable. A REPEATED param is the honest
   * subject — it genuinely carries no single id — so the assertion is kept and
   * re-pointed at it rather than deleted.
   */
  it('fetches no profile when the query carries no single id', async () => {
    const { client, get } = makeClient();
    const w = await mountPage(client, `?profile=${PROFILE}&profile=${PROFILE}`);
    expect(get).not.toHaveBeenCalled();
    expect(w.find('.parental-page__profile-badge').exists()).toBe(false);
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 11. Picker rows are keyboard-selectable buttons (S-ui-pages-20 / pages-031) */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * phlix-ui-pages-031 — the schedule and maturity-tag picker rows were bare
 * `<div>`s with `@click`, so a TV remote or a keyboard could NEVER reach the
 * page's core interaction. The cure made the selectable cell a real
 * `<button type="button">` carrying the single-selection state as
 * `aria-current`, with the Edit/Delete/Remove actions as SIBLINGS outside it
 * (an interactive control must never nest inside a button). These pins bind
 * each promise of that shape: tag semantics, aria state through real click AND
 * keyboard, sibling-only action nesting (and its stop-correctness corollary:
 * an action click must not move the selection), and the :focus-visible ring.
 *
 * jsdom synthesizes no activation behavior for keydown on a button (the
 * S-ui-pages-19 precedent that proved it), so Enter/Space are exercised as
 * cancelable events against the template's explicit `.prevent` arms: the
 * assignment must land AND defaultPrevented must be true — a real browser
 * selects exactly once and the row never scrolls the page on Space.
 */
describe('ParentalControlsPage — picker rows are keyboard-selectable buttons (S-ui-pages-20 / pages-031)', () => {
  /**
   * Raw SFC source — jsdom does not apply the component's scoped <style>, so
   * the focus affordance is pinned at the CSS-text level (the repo-proven
   * idiom: Combobox.test.ts's :focus-visible rule pin).
   */
  const pageSource = Object.values(
    import.meta.glob('./ParentalControlsPage.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0]!;

  async function mountedSchedules(): Promise<VueWrapper> {
    const { client } = makeClient();
    return mountPage(client);
  }

  async function mountedTags(): Promise<VueWrapper> {
    const { client } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    return w;
  }

  /** Press a real cancelable key and return the event for defaultPrevented. */
  async function press(el: Element, key: string): Promise<KeyboardEvent> {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    el.dispatchEvent(ev);
    await flushPromises();
    return ev;
  }

  it('every schedule row exposes its select cell as <button type="button">', async () => {
    const w = await mountedSchedules();
    const rows = w.findAll('.parental-section__item');
    expect(rows).toHaveLength(2);
    const cells = w.findAll('button.parental-section__item-select');
    expect(cells).toHaveLength(2);
    for (let i = 0; i < rows.length; i++) {
      const btn = rows[i]!.find('button.parental-section__item-select');
      expect(btn.exists()).toBe(true);
      const el = btn.element as HTMLButtonElement;
      expect(el.tagName).toBe('BUTTON');
      expect(el.type).toBe('button');
      // The cell carries the row's readable content — focus lands on the name.
      expect(btn.text()).toContain(rows[i]!.find('.parental-section__item-name').text());
    }
    w.unmount();
  });

  it('every maturity-tag row exposes the same real button cell', async () => {
    const w = await mountedTags();
    const rows = w.findAll('.parental-section__item');
    expect(rows).toHaveLength(2);
    const cells = w.findAll('button.parental-section__item-select');
    expect(cells).toHaveLength(2);
    for (const cell of cells) {
      const el = cell.element as HTMLButtonElement;
      expect(el.tagName).toBe('BUTTON');
      expect(el.type).toBe('button');
    }
    w.unmount();
  });

  it('a select button contains no nested interactive — actions are siblings', async () => {
    const w = await mountedSchedules();
    for (const row of w.findAll('.parental-section__item')) {
      const btn = row.find('button.parental-section__item-select');
      expect(btn.exists()).toBe(true);
      expect(btn.findAll('button')).toHaveLength(0);
      const actions = row.find('.parental-section__item-actions');
      expect(actions.exists()).toBe(true);
      // Inside the row, OUTSIDE the button.
      expect(btn.element.contains(actions.element)).toBe(false);
      expect(row.element.contains(actions.element)).toBe(true);
      expect(actions.findAll('button')).toHaveLength(2); // Edit + Delete
    }
    w.unmount();
  });

  it('a tag select button contains no nested interactive — Remove is a sibling', async () => {
    const w = await mountedTags();
    for (const row of w.findAll('.parental-section__item')) {
      const btn = row.find('button.parental-section__item-select');
      expect(btn.findAll('button')).toHaveLength(0);
      const actions = row.find('.parental-section__item-actions');
      expect(btn.element.contains(actions.element)).toBe(false);
      expect(actions.findAll('button')).toHaveLength(1); // Remove
    }
    w.unmount();
  });

  it('aria-current marks exactly the selected schedule row, and follows a real click', async () => {
    const w = await mountedSchedules();
    const cells = w.findAll('button.parental-section__item-select');
    expect(cells[0]!.attributes('aria-current')).toBe('true');
    expect(cells[1]!.attributes('aria-current')).toBeUndefined();

    await cells[1]!.trigger('click');
    const after = w.findAll('button.parental-section__item-select');
    expect(after[1]!.attributes('aria-current')).toBe('true');
    expect(after[0]!.attributes('aria-current')).toBeUndefined();
    // The visual contract (is-selected on the row) still rides along.
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');
    w.unmount();
  });

  it('aria-current marks exactly the selected tag row and follows a click', async () => {
    const w = await mountedTags();
    const cells = w.findAll('button.parental-section__item-select');
    expect(cells[0]!.attributes('aria-current')).toBe('true');
    await cells[1]!.trigger('click');
    expect(w.findAll('button.parental-section__item-select')[1]!.attributes('aria-current')).toBe('true');
    expect(w.findAll('button.parental-section__item-select')[0]!.attributes('aria-current')).toBeUndefined();
    w.unmount();
  });

  it('Enter selects the focused schedule row exactly once and prevents the default', async () => {
    const w = await mountedSchedules();
    const cells = w.findAll('button.parental-section__item-select');
    const ev = await press(cells[1]!.element, 'Enter');
    expect(ev.defaultPrevented).toBe(true);
    expect(w.findAll('button.parental-section__item-select')[1]!.attributes('aria-current')).toBe('true');
    expect(w.findAll('.parental-section__item')[0]!.classes()).not.toContain('is-selected');
    w.unmount();
  });

  it('Space selects the focused schedule row (the TV OK key) and cannot scroll the page', async () => {
    const w = await mountedSchedules();
    const cells = w.findAll('button.parental-section__item-select');
    const ev = await press(cells[1]!.element, ' ');
    expect(ev.defaultPrevented).toBe(true);
    expect(w.findAll('button.parental-section__item-select')[1]!.attributes('aria-current')).toBe('true');
    w.unmount();
  });

  it('Enter and Space select on the tag list too', async () => {
    const w = await mountedTags();
    const cells = w.findAll('button.parental-section__item-select');
    const enter = await press(cells[1]!.element, 'Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(w.findAll('button.parental-section__item-select')[1]!.attributes('aria-current')).toBe('true');

    const space = await press(w.findAll('button.parental-section__item-select')[0]!.element, ' ');
    expect(space.defaultPrevented).toBe(true);
    expect(w.findAll('button.parental-section__item-select')[0]!.attributes('aria-current')).toBe('true');
    expect(w.findAll('button.parental-section__item-select')[1]!.attributes('aria-current')).toBeUndefined();
    w.unmount();
  });

  it('clicking an action (Edit/Delete/Remove) does NOT move the selection', async () => {
    const w = await mountedSchedules();
    // Select the SECOND row first.
    await w.findAll('button.parental-section__item-select')[1]!.trigger('click');
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');

    // Row 0's Edit must not re-select row 0 (it opens the form instead).
    const rows = w.findAll('.parental-section__item');
    await findBtnIn(w, rows[0]!.element, 'Edit')!.trigger('click');
    await flushPromises();
    expect(anyModalOpen()).toBe(true);
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');
    expect(w.findAll('.parental-section__item')[0]!.classes()).not.toContain('is-selected');
    w.unmount();
  });

  it('clicking the tag Remove action does NOT move the selection', async () => {
    const w = await mountedTags();
    await w.findAll('button.parental-section__item-select')[1]!.trigger('click');
    const rows = w.findAll('.parental-section__item');
    await findBtnIn(w, rows[0]!.element, 'Remove')!.trigger('click');
    await flushPromises();
    expect(anyModalOpen()).toBe(true); // two-step confirmation armed
    expect(w.findAll('.parental-section__item')[1]!.classes()).toContain('is-selected');
    expect(w.findAll('.parental-section__item')[0]!.classes()).not.toContain('is-selected');
    w.unmount();
  });

  it('the select cell is tabbable — the old div was focus-starved', async () => {
    const { client } = makeClient();
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: { client },
      attachTo: document.body,
      global: { plugins: [router], provide: { apiBase: 'https://media.test' } },
    });
    await flushPromises();
    const el = w.find('button.parental-section__item-select').element as HTMLButtonElement;
    el.focus();
    expect(document.activeElement).toBe(el);
    w.unmount();
  });

  it('the select cell carries its UA-reset and a :focus-visible ring in the stylesheet', () => {
    // The rules jsdom can never exhibit — pinned as CSS text (Combobox.test.ts
    // / S-ui-design-43 idiom): the button is reset so the layout survives the
    // div→button shift, and focus paints the accent ring instead of the UA box.
    expect(pageSource).toMatch(
      /\.parental-section__item-select\s*\{[^}]*flex:\s*1 1 auto;[^}]*padding:\s*0;[^}]*background:\s*none;[^}]*border:\s*0;/,
    );
    expect(pageSource).toMatch(
      /\.parental-section__item-select:focus-visible\s*\{\s*outline:\s*none;\s*box-shadow:\s*0 0 0 3px var\(--accent-ring\);\s*\}/,
    );
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 10. Form-level error banners are announced (phlix-ui-pages-024)            */
/* ══════════════════════════════════════════════════════════════════════════ */

describe('ParentalControlsPage — validation banners carry role="alert" (phlix-ui-pages-024)', () => {
  /**
   * The three `<p class="parental-form__error">` banners are the page's ONLY error
   * surface, and they are FORM-level: the page binds `error` on no Input anywhere
   * (zero `:error` bindings in the SFC — checked, not assumed), so Input.vue's
   * sanctioned `aria-live="polite"` field channel never carries these messages and
   * a screen-reader user hears nothing when an invalid submit makes the text
   * appear. `role="alert"` is the repo's own form-level idiom — McpTokensPage.vue
   * (:506, the page the finding names) and SignupForm.vue's submission banner both
   * wear it on exactly this shape of `<p v-if="error">`.
   *
   * Each test below drives the SAME real validation refusal the guard sections
   * above already exercise, then asserts the ATTRIBUTE on the rendered banner —
   * behaviour-visible in the DOM, so stripping `role="alert"` from any banner
   * reddens exactly its own pin. The pre-existing text/API assertions are carried
   * into each test deliberately: a role pin that only proves the banner exists
   * would pass on an empty paragraph.
   */

  it('the schedule banner announces the refusal to assistive tech (role="alert")', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('Name is required.');
    expect(post).not.toHaveBeenCalled();
    const banner = modalPanel().querySelector('.parental-form__error');
    expect(banner).not.toBeNull();
    expect(banner!.getAttribute('role')).toBe('alert');
    w.unmount();
  });

  it('the tag banner announces the refusal to assistive tech (role="alert")', async () => {
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('Tag name is required.');
    expect(post).not.toHaveBeenCalled();
    const banner = modalPanel().querySelector('.parental-form__error');
    expect(banner).not.toBeNull();
    expect(banner!.getAttribute('role')).toBe('alert');
    w.unmount();
  });

  it('the stream-limits banner announces the refusal to assistive tech (role="alert")', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    await clickTab(w, 'Stream limits');
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    await setInput(0, '0');
    await submitForm();
    expect(formError()).toBe('Max concurrent streams must be at least 1.');
    expect(put).not.toHaveBeenCalled();
    const banner = modalPanel().querySelector('.parental-form__error');
    expect(banner).not.toBeNull();
    expect(banner!.getAttribute('role')).toBe('alert');
    w.unmount();
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 12. Double-submit guards (phlix-ui__pages::S-pages-003)                    */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * ui-pages-003 — every write handler on this page is `async` and was bound
 * straight to its control with no in-flight guard, so a rapid second
 * click/submit reached the network while the first request was still pending:
 * two schedules created, two tags added, a second DELETE issued against a row
 * the first DELETE had already removed. Each of the five handlers now
 * early-returns on its own pending flag (the McpTokensPage `creating` :341
 * idiom) and each control binds that flag as `:loading`.
 *
 * ⚠ The seat wording says "bind :disabled"; the repo's own Button.vue CU-117
 * law forbids exactly that for a loading state: a native-disabled button is
 * dropped from the sequential focus order, so focus on a submit-as-you-save
 * control would vanish to <body> the moment the flag flips true. `loading`
 * blocks click AND form-submit activation (Button.vue's own guards) while the
 * element stays focusable and announces `aria-disabled` — it is the same
 * binding McpTokensPage's create/revoke buttons use (`:loading="creating"`).
 * The JS early-return remains the real guard either way; the binding is
 * chrome, pinned separately in the source test below.
 *
 * Driving shapes, both non-vacuous against the guard:
 *  • Two submit events dispatched on the real `<form>` IN THE SAME TICK (the
 *    file's own submit-drives-the-handler law — a raw `trigger('click')` on a
 *    submit button depends on VTU/jsdom synthetic-click semantics this suite
 *    deliberately avoids). Vue cannot re-render between them, so the Button's
 *    loading-activation guard still sees `loading === false` on the second
 *    dispatch; only the handler's early-return can stop the duplicate.
 *  • Direct handler calls on the `vm` (the `handleTabChange` precedent in
 *    section 8), which bypass all chrome and prove the guard itself.
 * Each guard is paired with a release assertion: the flag must clear in
 * `finally`, or the page would trade double-fires for a one-shot form that
 * silently refuses every legitimate later write.
 */
describe('ParentalControlsPage — double-submit guards (S-pages-003)', () => {
  const pageSource = Object.values(
    import.meta.glob('./ParentalControlsPage.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0]!;

  interface PageVm {
    submitScheduleForm: () => Promise<void>;
    confirmDeleteSchedule: (s: AccessSchedule) => Promise<void>;
    submitTagForm: () => Promise<void>;
    confirmDeleteTag: (t: ProfileTag) => Promise<void>;
    submitStreamLimitsForm: () => Promise<void>;
  }

  /**
   * Two submit events on the open modal's real `<form>` in ONE tick — the
   * rapid-double-click shape — then settle. The form's handler is the page's
   * submit listener; the Button loading-guard cannot interpose between two
   * synchronous dispatches because no re-render happens in between.
   */
  async function doubleSubmit(): Promise<void> {
    const form = modalPanel().querySelector('form')!;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flushPromises();
  }

  /** Hold the page's write request in flight until `release` is called. */
  function held(fn: ReturnType<typeof vi.fn>) {
    let release: (v: unknown) => void = () => {};
    fn.mockImplementation(() => new Promise((r) => { release = r; }));
    return { release: (v: unknown) => release(v) };
  }

  it('AC: a rapid double-click on Create creates ONE schedule', async () => {
    const { client, post } = makeClient();
    const gate = held(post);
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Bedtime');

    await doubleSubmit();
    expect(post.mock.calls).toHaveLength(1);

    gate.release({ id: 99, message: 'ok' });
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'Schedule created.')).toBe(true);
    expect(anyModalOpen()).toBe(false);
    w.unmount();
  });

  it('AC: a rapid double-click on Add tag creates ONE tag', async () => {
    const { client, post } = makeClient();
    const gate = held(post);
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'gore');

    await doubleSubmit();
    expect(post.mock.calls).toHaveLength(1);

    gate.release({ id: 99, message: 'ok' });
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    w.unmount();
  });

  it('AC: a rapid double-click on the schedule delete confirmation fires ONE DELETE', async () => {
    const { client, del } = makeClient();
    const gate = held(del);
    const w = await mountPage(client);
    await findBtn(w, 'Delete')!.trigger('click');
    await flushPromises();

    // The confirmation button is a plain @click control, so the literal
    // double-click is drivable here: two synchronous clicks on the same
    // element, before Vue can re-render it inert.
    const confirm = findBtnIn(w, modalPanel(), 'Delete')!.element as HTMLButtonElement;
    confirm.click();
    confirm.click();
    await flushPromises();
    expect(del.mock.calls).toHaveLength(1);
    expect(del).toHaveBeenCalledWith(`${SCHEDULES_URL}/11`);

    gate.release({ message: 'ok' });
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    w.unmount();
  });

  it('confirmDeleteSchedule called twice cannot DELETE the second row, and releases after', async () => {
    const { client, del } = makeClient();
    const gate = held(del);
    const w = await mountPage(client);
    const vm = w.vm as unknown as PageVm;

    const inFlight = vm.confirmDeleteSchedule(schedule1);
    void vm.confirmDeleteSchedule(schedule2);
    await flushPromises();
    expect(del.mock.calls).toHaveLength(1);
    expect(del).toHaveBeenCalledWith(`${SCHEDULES_URL}/11`);

    gate.release({ message: 'ok' });
    await inFlight;
    await flushPromises();
    // Non-latching: the next legitimate delete still goes through.
    del.mockImplementation(async () => ({ message: 'ok' }));
    await vm.confirmDeleteSchedule(schedule2);
    expect(del.mock.calls).toHaveLength(2);
    expect(del).toHaveBeenLastCalledWith(`${SCHEDULES_URL}/12`);
    w.unmount();
  });

  it('submitScheduleForm called twice in one tick POSTs once, and releases after', async () => {
    const { client, post } = makeClient();
    const gate = held(post);
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Bedtime');
    const vm = w.vm as unknown as PageVm;

    const inFlight = vm.submitScheduleForm();
    void vm.submitScheduleForm();
    await flushPromises();
    expect(post.mock.calls).toHaveLength(1);

    gate.release({ id: 99, message: 'ok' });
    await inFlight;
    await flushPromises();
    post.mockImplementation(async () => ({ id: 99, message: 'ok' }));
    await vm.submitScheduleForm();
    expect(post.mock.calls).toHaveLength(2);
    w.unmount();
  });

  it('submitTagForm called twice in one tick POSTs once, and releases after', async () => {
    const { client, post } = makeClient();
    const gate = held(post);
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    await findBtn(w, 'Add tag')!.trigger('click');
    await flushPromises();
    await setInput(0, 'gore');
    const vm = w.vm as unknown as PageVm;

    const inFlight = vm.submitTagForm();
    void vm.submitTagForm();
    await flushPromises();
    expect(post.mock.calls).toHaveLength(1);

    gate.release({ id: 99, message: 'ok' });
    await inFlight;
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    post.mockImplementation(async () => ({ id: 99, message: 'ok' }));
    await vm.submitTagForm();
    expect(post.mock.calls).toHaveLength(2);
    w.unmount();
  });

  it('confirmDeleteTag called twice cannot remove the second tag, and releases after', async () => {
    const { client, del } = makeClient();
    const gate = held(del);
    const w = await mountPage(client);
    await clickTab(w, 'Tags');
    const vm = w.vm as unknown as PageVm;

    const inFlight = vm.confirmDeleteTag(tagBlocked);
    void vm.confirmDeleteTag(tagAllowed);
    await flushPromises();
    expect(del.mock.calls).toHaveLength(1);
    expect(del).toHaveBeenCalledWith(`${TAGS_URL}/21`);

    gate.release({ message: 'ok' });
    await inFlight;
    await flushPromises();
    del.mockImplementation(async () => ({ message: 'ok' }));
    await vm.confirmDeleteTag(tagAllowed);
    expect(del).toHaveBeenLastCalledWith(`${TAGS_URL}/22`);
    w.unmount();
  });

  it('submitStreamLimitsForm called twice in one tick PUTs once, and releases after', async () => {
    const { client, put } = makeClient();
    const gate = held(put);
    const w = await mountPage(client);
    await clickTab(w, 'Stream limits');
    await findBtn(w, 'Update limits')!.trigger('click');
    await flushPromises();
    const vm = w.vm as unknown as PageVm;

    const inFlight = vm.submitStreamLimitsForm();
    void vm.submitStreamLimitsForm();
    await flushPromises();
    expect(put.mock.calls).toHaveLength(1);

    gate.release({ message: 'ok' });
    await inFlight;
    await flushPromises();
    expect(anyModalOpen()).toBe(false);
    put.mockImplementation(async () => ({ message: 'ok' }));
    await vm.submitStreamLimitsForm();
    expect(put.mock.calls).toHaveLength(2);
    w.unmount();
  });

  it('a validation refusal never latches the flag — the next valid submit writes', async () => {
    // The guard sits ABOVE validation and the flag ABOVE the request: a
    // refused submit must leave `savingSchedule` false, or one typo would
    // disarm the form permanently.
    const { client, post } = makeClient();
    const w = await mountPage(client);
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await submitForm(); // no name → validation refusal, no request
    expect(post).not.toHaveBeenCalled();

    await setInput(0, 'Bedtime');
    await submitForm();
    expect(post).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('all five guarded controls bind their flag as :loading in the SFC source', () => {
    // The chrome half of the fix, pinned as source text (the section-11
    // idiom): a dropped binding would silently restore the double-clickable
    // button even while the JS guard still holds.
    for (const flag of [
      'savingSchedule', 'deletingSchedule', 'savingTag', 'deletingTag', 'savingStreamLimits',
    ]) {
      expect(pageSource).toContain(`:loading="${flag}"`);
    }
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 13. ?profile= reactivity + loadGen supersede (phlix-ui__pages::S-pages-002) */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * ui-pages-002 — the page read `?profile=` exactly once, in `onMounted`. The
 * admin users list pushes a NEW QUERY ON THE SAME ROUTE RECORD, so the
 * component is reused and `onMounted` never re-runs: the pane kept showing —
 * and every submit kept WRITING to — the profile first arrived with, while
 * the URL named another child. On an access-control surface that is the worst
 * stale state there is, so the cure has two halves:
 *
 *   1. `watch(parseProfileQuery(route.query.profile))` re-selects, reloads the
 *      header AND reloads the active tab — the same pair `onMounted` issues.
 *   2. A loadGen supersede stamp on all four loaders (the SeasonPage /
 *      BookDetailPage idiom, BookDetailPage.vue:60) so a slow arrival for the
 *      OLD profile cannot repaint the NEW one's pane when it lands.
 *
 * Both halves are driven through a real `router.push` on a MOUNTED page — the
 * exact reuse shape the defect needs — never through a remount, which would
 * pass without the watch existing at all.
 */
describe('ParentalControlsPage — ?profile= change re-selects and re-loads (S-pages-002)', () => {
  const PROFILE_B = 'b7e4d3c2-1a6f-4b8d-9c0e-2f3a4b5c6d7e';
  const PROFILE_B_URL = `/api/v1/admin/profiles/${PROFILE_B}`;
  const SCHEDULES_B_URL = `${PROFILE_B_URL}/schedules`;

  const profileRowB: Profile = { ...profileRow, id: PROFILE_B, name: 'Juno' };
  const scheduleB: AccessSchedule = {
    id: 31,
    profile_id: PROFILE_B,
    name: 'Lights out',
    start_time: '20:00:00',
    end_time: '20:30:00',
    days_of_week: ['sun'],
    is_active: true,
  };

  function makeTwoProfileClient() {
    const get = vi.fn(async (url: string): Promise<unknown> => {
      if (url === PROFILE_URL) return { profile: profileRow };
      if (url === SCHEDULES_URL) return { schedules: [schedule1, schedule2] };
      if (url === PROFILE_B_URL) return { profile: profileRowB };
      if (url === SCHEDULES_B_URL) return { schedules: [scheduleB] };
      throw new Error(`unexpected GET ${url}`);
    });
    const post = vi.fn(async (_url: string, _body: unknown) => ({ id: 99, message: 'ok' }));
    const put = vi.fn(async () => ({ message: 'ok' }));
    const del = vi.fn(async () => ({ message: 'ok' }));
    const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
    return { client, get, post, put, del };
  }

  /** Mount at `?profile=<id>` and hand back the router so a test can MOVE. */
  async function mountedLive(
    client: ApiClient,
    profileId: string,
  ): Promise<{ w: VueWrapper; router: Router }> {
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${profileId}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: { client },
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase: 'https://media.test' },
        config: { errorHandler: (err: unknown) => { componentErrors.push(err); } },
      },
    });
    await flushPromises();
    return { w, router };
  }

  function idOf(w: VueWrapper): string | null {
    return (w.vm as unknown as { selectedProfileId: string | null }).selectedProfileId;
  }

  it('AC: query change A→B swaps the selection and the subsequent submit writes B', async () => {
    const { client, get, post } = makeTwoProfileClient();
    const { w, router } = await mountedLive(client, PROFILE);
    expect(w.find('.parental-page__profile-badge').text()).toContain('Robin');
    expect(idOf(w)).toBe(PROFILE);

    await router.push(`/app/parental-controls?profile=${PROFILE_B}`);
    await flushPromises();

    // The selection swapped on the STATE, not just somewhere in the DOM.
    expect(idOf(w)).toBe(PROFILE_B);
    // The header re-fetched B and the badge shows WHOSE controls these are now.
    expect(get).toHaveBeenCalledWith(PROFILE_B_URL);
    expect(w.find('.parental-page__profile-badge').text()).toContain('Juno');
    // The ACTIVE tab re-loaded for B — the schedules on screen are B's.
    expect(get).toHaveBeenCalledWith(SCHEDULES_B_URL);
    expect(w.findAll('.parental-section__item-name').map((r) => r.text())).toEqual(['Lights out']);

    // The whole point: a write started after the swap lands on B.
    await findBtn(w, 'Create schedule')!.trigger('click');
    await flushPromises();
    await setInput(0, 'Homework hour');
    await submitForm();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(SCHEDULES_B_URL, expect.objectContaining({ name: 'Homework hour' }));
    expect(post).not.toHaveBeenCalledWith(SCHEDULES_URL, expect.anything());
    expect(componentErrors).toEqual([]);
    w.unmount();
  });

  /**
   * The loadGen half, isolated: A's header AND schedules are held in flight
   * across the move to B, then land LATE. Without the stamp the profile
   * arrival would overwrite the badge with 'Robin' and the schedules arrival
   * would repaint A's two rows over B's one — the last ARRIVAL wins, not the
   * last route. With it, both stale writes are dropped at the check.
   */
  it('a late arrival for the OLD profile cannot repaint the NEW profile pane', async () => {
    const resolvers: Array<(v: unknown) => void> = [];
    const get = vi.fn((url: string): Promise<unknown> => {
      // A's two mount loads park; B's watch loads resolve immediately.
      if (url === PROFILE_URL || url === SCHEDULES_URL) {
        return new Promise((r) => { resolvers.push(r); });
      }
      if (url === PROFILE_B_URL) return Promise.resolve({ profile: profileRowB });
      if (url === SCHEDULES_B_URL) return Promise.resolve({ schedules: [scheduleB] });
      return Promise.reject(new Error(`unexpected GET ${url}`));
    });
    const client = {
      get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn(),
    } as unknown as ApiClient;
    const { w, router } = await mountedLive(client, PROFILE);
    expect(resolvers).toHaveLength(2); // header + active tab, both A's, both in flight

    await router.push(`/app/parental-controls?profile=${PROFILE_B}`);
    await flushPromises();
    expect(w.find('.parental-page__profile-badge').text()).toContain('Juno');
    expect(w.findAll('.parental-section__item-name').map((r) => r.text())).toEqual(['Lights out']);

    // A's stale arrivals land now — the generation stamp must drop both.
    resolvers[0]!({ profile: profileRow });
    resolvers[1]!({ schedules: [schedule1, schedule2] });
    await flushPromises();

    const badge = w.find('.parental-page__profile-badge');
    expect(badge.text()).toContain('Juno');
    expect(badge.text()).not.toContain('Robin');
    expect(w.findAll('.parental-section__item-name').map((r) => r.text())).toEqual(['Lights out']);
    // The stale schedules arrival must not re-arm A's loading flag either.
    expect(w.find('.parental-section__loading').exists()).toBe(false);
    expect(componentErrors).toEqual([]);
    w.unmount();
  });

  it('an unrelated query change on the SAME profile re-fetches nothing', async () => {
    // The watch keys on the PARSED id, not the query object: `A` → `A&x=1`
    // must not double-fetch the header and the active tab for a no-op move.
    const { client, get } = makeTwoProfileClient();
    const { w, router } = await mountedLive(client, PROFILE);
    const before = get.mock.calls.length;
    await router.push(`/app/parental-controls?profile=${PROFILE}&x=1`);
    await flushPromises();
    expect(get.mock.calls.length).toBe(before);
    expect(idOf(w)).toBe(PROFILE);
    w.unmount();
  });

  it('dropping ?profile= mid-session returns the page to the fail-closed empty state', async () => {
    const { client } = makeTwoProfileClient();
    const { w, router } = await mountedLive(client, PROFILE);
    await router.push('/app/parental-controls');
    await flushPromises();
    expect(idOf(w)).toBeNull();
    expect(w.find('.parental-page__no-profile').exists()).toBe(true);
    expect(w.findAll('[role="tab"]').length).toBe(0);
    expect(componentErrors).toEqual([]);
    w.unmount();
  });

  /**
   * The extraction is load-bearing for the watch: the S209 parse (single
   * non-empty string, arrays refused) now guards BOTH entry paths. A
   * repeated param arriving through the watch must fail closed exactly as it
   * does at mount — not silently take the first of two ids.
   */
  it('a repeated ?profile= arriving through the watch is treated as no id', async () => {
    const { client } = makeTwoProfileClient();
    const { w, router } = await mountedLive(client, PROFILE);
    await router.push(`/app/parental-controls?profile=${PROFILE}&profile=${PROFILE_B}`);
    await flushPromises();
    expect(idOf(w)).toBeNull();
    expect(w.find('.parental-page__no-profile').exists()).toBe(true);
    w.unmount();
  });
});

/* ══════════════════════════════════════════════════════════════════════════ */
/* 13. The copy sweep — S-pages-025 (ui-pages-032 / ui-pages-041)              */
/* ══════════════════════════════════════════════════════════════════════════ */

/**
 * ACCEPTANCE: "sweep test finds zero raw English sentences on the page".
 *
 * Two independent mechanisms, because they catch different regressions:
 *
 *   A. A SOURCE scan (`handCodedRails.test.ts`, whose `NAMED_PAGES` roster this
 *      page joined at this step) — any quoted multi-word English literal in the
 *      page reddens it, whether or not it is reachable on screen.
 *   B. This RENDERED scan — the page is mounted under `locale: 'de'` and driven
 *      through every state it can reach, and NOTHING in the resulting DOM may
 *      be one of the English catalog's own sentences. B is the stronger claim
 *      for the acceptance, because it observes what actually ships to a German
 *      session rather than what the source merely contains: a re-inlined
 *      sentence here shows up as English text inside a German pane, which is
 *      precisely the defect ui-pages-032 reported.
 *
 * The banned set is DERIVED from `DEFAULT_MESSAGES`, not typed out by hand: every
 * multi-word English value in the `parental` group plus the `common` verbs this
 * page renders. A key added to the group is swept automatically, so the pin
 * cannot quietly under-cover as the catalog grows — the failure mode that made
 * the old hand-maintained rosters leak. Values whose German translation is
 * byte-identical are excluded (there is no English to find), and placeholder
 * templates are matched on their stem so `Delete schedule {name}?` still bites
 * once `{name}` is filled with a real schedule.
 */
describe('ParentalControlsPage — zero raw English on the German surface (S-pages-025)', () => {
  /** The `common` keys this page renders; the ban list walks exactly these. */
  const COMMON_KEYS = [
    'edit', 'delete', 'remove', 'cancel', 'create', 'update', 'notSet', 'notFound',
  ] as const;

  /**
   * English copy this page owns, reduced to the stem a rendered node carries.
   * Multi-word only: single-word values (`Tags`, `Active`) collide with wire
   * enums, CSS and prop tokens — the same noise class the source gate skips.
   */
  function englishSurface(): string[] {
    const out: string[] = [];
    const groups: Array<[string, Record<string, string>, Record<string, string>]> = [
      ['parental', DEFAULT_MESSAGES.parental as unknown as Record<string, string>, DE_MESSAGES.parental],
      [
        'common',
        Object.fromEntries(COMMON_KEYS.map((k) => [k, DEFAULT_MESSAGES.common[k]])) as Record<string, string>,
        Object.fromEntries(COMMON_KEYS.map((k) => [k, DE_MESSAGES.common[k]])) as Record<string, string>,
      ],
    ];
    for (const [, en, de] of groups) {
      for (const [key, value] of Object.entries(en)) {
        if (!/\s/.test(value)) continue;
        if (de?.[key] === value) continue; // identical in German: nothing to find
        // `{param}` slots are filled at render; match the stem before the first one.
        const stem = value.split('{')[0].trim();
        if (stem && /\s/.test(stem)) out.push(stem);
      }
    }
    return [...new Set(out)];
  }

  const BANNED = englishSurface();

  /**
   * The English weekday short forms. They are NOT in the catalog — they were the
   * hardcoded `dayLabels` map ui-pages-041 names — so the derived list above
   * cannot see them, and they are pinned here by hand for exactly that reason.
   */
  const BANNED_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  /** The raw wire enums ui-pages-032 found printed as badges; also off-catalog. */
  const BANNED_ENUMS = ['blocked', 'allowed'];

  async function mountDe(
    client: ApiClient,
    query = `?profile=${PROFILE}`,
  ): Promise<VueWrapper> {
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls${query}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: { client },
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: {
          apiBase: 'https://media.test',
          // locale + bundle together: `locale` alone would leave the English
          // values in place and the sweep would prove nothing about the chrome.
          phlixConfig: { locale: 'de', messages: DE_MESSAGES },
        },
        config: { errorHandler: (err: unknown) => { componentErrors.push(err); } },
      },
    });
    await flushPromises();
    return w;
  }

  /** Everything the German session can see: the page plus its teleported modals. */
  function germanSurface(): string {
    return document.body.textContent ?? '';
  }

  /** The one assertion the acceptance is stated in, reused by every arm below. */
  function expectNoEnglish(where: string): void {
    const text = germanSurface();
    for (const sentence of BANNED) {
      expect(text, `${where}: English “${sentence}” rendered into the German pane`).not.toContain(sentence);
    }
    for (const day of BANNED_DAYS) {
      expect(text, `${where}: English weekday “${day}” rendered into the German pane`).not.toContain(day);
    }
    for (const value of BANNED_ENUMS) {
      expect(text, `${where}: raw wire enum “${value}” rendered as copy`).not.toContain(value);
    }
  }

  // Modals teleport to <body> and prior suites mount without unmounting, so the
  // surface this sweep reads is cleared before every arm — otherwise English
  // chrome left behind by an earlier file would be charged to this page.
  beforeEach(() => {
    document.body.innerHTML = '';
  });
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('the derived ban list actually has teeth (hostile fixture, never shipped)', () => {
    // A sweep that bans nothing passes forever, which is the same as no sweep.
    // This pins the list against the exact strings the page used to hardcode, so
    // the list cannot silently empty out (a renamed group, a moved catalog).
    for (const sentence of [
      'Profile controls', 'Parental control sections', 'Delete schedule', 'Remove tag',
      'Update stream limits', 'Name is required.', 'At least one day is required.',
      'Max concurrent streams must be at least 1.', 'Not set', 'Not found',
      'Invalid start time. Use HH:MM (24-hour).', 'Name must be 100 characters or less.',
    ]) {
      expect(BANNED, `sweep lost “${sentence}” from its banned surface`).toContain(sentence);
    }
    // …and the gate bites: English on the surface it inspects must be rejected.
    document.body.innerHTML = '<p>Name is required.</p>';
    expect(() => expectNoEnglish('hostile fixture')).toThrow();
    document.body.innerHTML = '<p>Mon, Tue</p>';
    expect(() => expectNoEnglish('hostile fixture: weekday')).toThrow();
    document.body.innerHTML = '<p>blocked</p>';
    expect(() => expectNoEnglish('hostile fixture: wire enum')).toThrow();
    document.body.innerHTML = '';
  });

  it('the header, tabs and schedule list render in German', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    expect(germanSurface()).toContain('Profilsteuerung');      // parental.eyebrow
    expect(germanSurface()).toContain('Kindersicherung');      // parental.title
    expect(germanSurface()).toContain('Bearbeiten');          // common.edit
    expect(germanSurface()).toContain('Löschen');              // common.delete
    // ui-pages-041: the labels are the LOCALE's short weekdays, not 'Mon'…'Sun'.
    expect(germanSurface()).toContain('Mo, Di, Mi, Do, Fr');
    expect(germanSurface()).toContain('Sa, So');
    expectNoEnglish('schedules tab');
    w.unmount();
  });

  it('names the tablist in German', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    expect(w.find('[role="tablist"]').attributes('aria-label')).toBe(
      'Abschnitte der Kindersicherung',
    );
    expectNoEnglish('tablist label');
    w.unmount();
  });

  it('every schedule validation arm speaks German', async () => {
    const { client, post } = makeClient();
    const w = await mountDe(client);
    const create = w.findAllComponents(Button).find((b) => b.text().trim() === 'Zeitplan erstellen');
    expect(create, 'German create-schedule button missing').toBeTruthy();
    await create!.trigger('click');

    await submitForm();
    expect(formError()).toBe('Ein Name ist erforderlich.');
    await setInput(0, 'Abends');

    await setInput(1, '25:70');
    await submitForm();
    expect(formError()).toBe('Ungültige Startzeit. Format: HH:MM (24-Stunden).');

    await setInput(1, '18:00');
    await setInput(2, '99:99');
    await submitForm();
    expect(formError()).toBe('Ungültige Endzeit. Format: HH:MM (24-Stunden).');

    await setInput(2, '22:00');
    await submitForm();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(
      SCHEDULES_URL,
      expect.objectContaining({ name: 'Abends' }),
    );
    expectNoEnglish('schedule form');
    w.unmount();
  });

  it('the zero-days and over-length arms speak German too', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    const create = w.findAllComponents(Button).find((b) => b.text().trim() === 'Zeitplan erstellen');
    await create!.trigger('click');
    await setInput(0, 'x'.repeat(101));
    await submitForm();
    expect(formError()).toBe('Der Name darf höchstens 100 Zeichen lang sein.');

    await setInput(0, 'Nacht');
    const dayButtons = [...modalPanel().querySelectorAll<HTMLButtonElement>(
      '.parental-form__day-buttons button',
    )];
    for (const b of dayButtons) if (b.className.includes('phlix-btn--solid')) b.click();
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('Mindestens ein Tag ist erforderlich.');
    expectNoEnglish('zero-days / over-length arms');
    w.unmount();
  });

  it('the delete and remove confirmations speak German', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    const del = w.findAllComponents(Button).find((b) => b.text().trim() === 'Löschen');
    await del!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Zeitplan löschen');
    expect(modalPanel().textContent).toContain('Abbrechen');
    expectNoEnglish('delete-schedule modal');
    w.unmount();
  });

  it('the tag surface badges localized types and validates in German', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    const tagsTab = w.findAll('[role="tab"]').find((t) => t.text().trim() === 'Tags');
    await tagsTab!.trigger('click');
    await flushPromises();
    const rows = w.findAll('.parental-section__item');
    // ui-pages-032: the badge resolves through the catalog, not the wire enum.
    expect(rows[0]!.find('.phlix-badge').text()).toBe('Blockiert');
    expect(rows[1]!.find('.phlix-badge').text()).toBe('Erlaubt');
    const remove = w.findAllComponents(Button).find((b) => b.text().trim() === 'Entfernen');
    await remove!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Tag entfernen');
    expectNoEnglish('tag remove modal');
    w.unmount();
  });

  it('the tag form validates in German', async () => {
    const { client } = makeClient();
    const w = await mountDe(client);
    const tagsTab = w.findAll('[role="tab"]').find((t) => t.text().trim() === 'Tags');
    await tagsTab!.trigger('click');
    await flushPromises();
    const add = w.findAllComponents(Button).find((b) => b.text().trim() === 'Tag hinzufügen');
    await add!.trigger('click');
    await submitForm();
    expect(formError()).toBe('Ein Tag-Name ist erforderlich.');
    await setInput(0, 'x'.repeat(101));
    await submitForm();
    expect(formError()).toBe('Der Tag darf höchstens 100 Zeichen lang sein.');
    expectNoEnglish('tag form');
    w.unmount();
  });

  it('the stream-limits card and modal speak German', async () => {
    // An absent bandwidth cap is the `?? t('common.notSet')` arm ui-pages-032
    // found hardcoded as 'Not set'.
    const { client } = makeClient({
      limits: { max_concurrent_streams: 2, max_total_bandwidth_kbps: null },
    });
    const w = await mountDe(client);
    const limitsTab = w.findAll('[role="tab"]').find((t) => t.text().trim() === 'Stream-Limits');
    await limitsTab!.trigger('click');
    await flushPromises();
    expect(germanSurface()).toContain('Nicht festgelegt');
    const update = w.findAllComponents(Button).find((b) => b.text().trim() === 'Limits aktualisieren');
    await update!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('Stream-Limits aktualisieren');
    const field = modalPanel().querySelectorAll<HTMLInputElement>('.phlix-input__field')[0]!;
    field.value = '0';
    field.dispatchEvent(new Event('input'));
    await flushPromises();
    await submitForm();
    expect(formError()).toBe('Die maximale Anzahl gleichzeitiger Streams muss mindestens 1 sein.');
    expectNoEnglish('stream-limits modal');
    w.unmount();
  });

  it('the unidentified-profile badge speaks German', async () => {
    // The `?? t('common.notFound')` arm renders when the fetch SUCCEEDS but
    // answers a profile that is not the one asked for: profilesError stays
    // null (nothing threw) while selectedProfile is null, and the badge falls
    // back to the plain 'Not found' chrome ui-pages-032 found hardcoded.
    const { client } = makeClient({
      profile: { ...profileRow, id: 'ffffffff-5e6b-4a7c-8d9e-0f1a2b3c4d5e' },
    });
    const w = await mountDe(client);
    expect(germanSurface()).toContain(`Nicht identifiziertes Profil #${PROFILE}`);
    expect(germanSurface()).toContain('Nicht gefunden');
    expectNoEnglish('unidentified badge');
    w.unmount();
  });

  it('the unidentified badge carries a localized load error when one threw', async () => {
    // The sibling arm: a REJECTED fetch replaces the fallback with the
    // localized wire line — both halves of the badge resolve through the
    // catalog, and neither can print raw English.
    const { client } = makeClient({ profile: null });
    const w = await mountDe(client);
    expect(germanSurface()).toContain(`Nicht identifiziertes Profil #${PROFILE}`);
    expectNoEnglish('unidentified badge with load error');
    w.unmount();
  });

  it('the empty states speak German', async () => {
    const { client } = makeClient({ schedules: [] });
    const w = await mountDe(client);
    expect(germanSurface()).toContain('Keine Zugangszeitpläne');
    expectNoEnglish('schedules empty state');
    w.unmount();
  });

  it('renders no fictional keyboard shortcut hint (ui-pages-041)', async () => {
    // The toolbars advertised c/E/x/r/u bindings the page never handled. The
    // smallest honest cure is removal, so the surface must carry no <kbd> at
    // all — a hint that names an unhandled key is a promise the UI breaks.
    const { client } = makeClient();
    const w = await mountDe(client);
    expect(document.body.querySelectorAll('kbd').length).toBe(0);
    expect(w.find('.parental-section__hint').exists()).toBe(false);
    w.unmount();
  });
});

/**
 * ui-pages-041's second half: the day labels are LOCALE-DERIVED, and the API
 * that does it is pinned rather than assumed.
 *
 * The seat names `Intl.DisplayNames`. That API cannot serve this surface — its
 * spec `type` options are `locale | region | script | currency | calendar |
 * dateTimeField`, and `day` is none of them, so `new Intl.DisplayNames(loc,
 * { type: 'day' })` throws a `RangeError` in every engine, jsdom included. The
 * API that actually localizes a weekday name is `Intl.DateTimeFormat(locale,
 * { weekday: 'short' })`, and that is what the page uses. These pins record the
 * deviation mechanically: the first two prove the cure is the formatter and
 * locale-driven across three locales, the third pins WHY DisplayNames is absent
 * so no later reader "upgrades" the working call to a throwing one.
 */
describe('ParentalControlsPage — dayLabels are locale-derived (ui-pages-041)', () => {
  const pageSrc = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './ParentalControlsPage.vue'),
    'utf8',
  );

  /** Mount under `locale` with that bundle, read the first schedule's meta row. */
  async function metaFor(locale: 'en' | 'de' | 'ja', bundle?: Record<string, unknown>): Promise<string> {
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: { client: makeClient().client },
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: {
          apiBase: 'https://media.test',
          phlixConfig: bundle ? { locale, messages: bundle } : { locale },
        },
      },
    });
    await flushPromises();
    const meta = w.find('.parental-section__item-meta').text();
    w.unmount();
    document.body.innerHTML = '';
    return meta;
  }

  it('the labels come from Intl.DateTimeFormat, not a hand-written map', () => {
    expect(pageSrc).toContain("new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })");
    // The defect itself: the English map ui-pages-041 names.
    expect(pageSrc).not.toMatch(/mon:\s*'Mon'/);
    expect(pageSrc).not.toMatch(/sun:\s*'Sun'/);
  });

  it('the same codes render in each locale’s own short weekday names', async () => {
    // en is the English DEFAULT (no bundle): the cure must not re-word what the
    // old map shipped, byte-for-byte (translation-anchor law).
    expect(await metaFor('en')).toContain('Mon, Tue, Wed, Thu, Fri');
    expect(await metaFor('de', DE_MESSAGES as unknown as Record<string, unknown>)).toContain(
      'Mo, Di, Mi, Do, Fr',
    );
    expect(await metaFor('ja', JA_MESSAGES as unknown as Record<string, unknown>)).toContain(
      '月, 火, 水, 木, 金',
    );
  });

  it('Intl.DisplayNames cannot render weekday names at all (why the seat’s API is absent)', () => {
    // Pinned as a fact about the platform, not a preference: `type: 'day'` is
    // outside DisplayNames' spec enum, so it throws before formatting anything.
    // The options are held in a loose variable because TS is RIGHT that 'day'
    // is not a `DisplayNamesType` — the throw is the runtime proof of that.
    const notASpecType = { type: 'day' } as unknown as Intl.DisplayNamesOptions;
    expect(() => new Intl.DisplayNames(['en'], notASpecType)).toThrow(RangeError);
    // …while the formatter the page does use answers every shipped locale tag,
    // including the underscore form the config carries (pt_BR → pt-BR).
    const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' });
    expect(fmt.format(new Date(Date.UTC(2026, 0, 5)))).toBe('seg.');
    expect(() => new Intl.DateTimeFormat('pt_BR', { weekday: 'short' })).toThrow(RangeError);
  });

  it('an unknown day code passes through rather than vanishing', async () => {
    // The S203 posture of this page: never silently drop what is on screen.
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const w = mount(ParentalControlsPage, {
      props: {
        client: makeClient({
          schedules: [{
            id: 13,
            profile_id: PROFILE,
            name: 'Odd',
            start_time: '01:00:00',
            end_time: '02:00:00',
            days_of_week: ['mon', 'funday'],
            is_active: true,
          }],
        }).client,
      },
      attachTo: document.body,
      global: { plugins: [router], provide: { apiBase: 'https://media.test' } },
    });
    await flushPromises();
    expect(w.find('.parental-section__item-meta').text()).toContain('Mon, funday');
    w.unmount();
    document.body.innerHTML = '';
  });

  it('the German form day toggles carry German labels and keep the wire codes', async () => {
    // The visible chip is localized; the VALUE persisted is still the wire code.
    // A label swap that moved the code would corrupt the schedule server-side.
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push(`/app/parental-controls?profile=${PROFILE}`);
    await router.isReady();
    const { client, post } = makeClient();
    const w = mount(ParentalControlsPage, {
      props: { client },
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase: 'https://media.test', phlixConfig: { locale: 'de', messages: DE_MESSAGES } },
        config: { errorHandler: (err: unknown) => { componentErrors.push(err); } },
      },
    });
    await flushPromises();
    const create = w.findAllComponents(Button).find((b) => b.text().trim() === 'Zeitplan erstellen');
    await create!.trigger('click');
    await setInput(0, 'Wochenende');
    const chips = [...modalPanel().querySelectorAll<HTMLButtonElement>(
      '.parental-form__day-buttons button',
    )];
    // VALID_DAYS is mon…sun, so chip 5 is 'sat' and chip 6 is 'sun'.
    expect(chips.map((c) => c.textContent?.trim())).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']);
    chips[5]!.click(); // 'sat'
    await flushPromises();
    await submitForm();
    expect(post).toHaveBeenCalledWith(
      SCHEDULES_URL,
      expect.objectContaining({ days_of_week: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] }),
    );
    w.unmount();
    document.body.innerHTML = '';
  });
});
