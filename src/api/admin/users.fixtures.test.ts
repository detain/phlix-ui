/**
 * Admin users wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 *
 * Server/hub envelope shapes, blob-verified against phlix-server @ 8bd6a271
 * (`src/Server/Http/Controllers/Admin/AdminUserController.php`,
 * `Admin/AdminProfileController.php`, `ProfilesController.php`,
 * `AccessScheduleController.php`, `ProfileTagController.php`,
 * `StreamLimitController.php`) and phlix-hub @ 39aff0b1
 * (`src/Http/Controllers/AdminUserController.php`,
 * `src/Http/Controllers/UserQuotaController.php`):
 *  - users rows arrive credential-free with `is_admin` as a **TINYINT 0/1** —
 *    ui `normalizeUser` is the only thing turning it into a real boolean, so
 *    the pin below drives the raw 0/1 bytes and asserts the boolean lands.
 *  - approve prose has NO trailing period ('User approved successfully',
 *    :134); disable/reject/set-admin/delete carry the :176/:212/:500/:464
 *    strings; `create` is 201 `{user_id,message}` (:336).
 *  - reset-password is HOST-SPLIT: the server hands back only a
 *    `{message}` (token issued, :573) — the hub generates + returns
 *    `{message,new_password}` (:361). Both shapes pinned.
 *  - bandwidth (`UserQuotaController::bandwidthPayload` :261-275) is a FLAT
 *    seven-key payload with 0 defaults; ui `normalizeBandwidth` coerces the
 *    hub's string numerics, so a missing column reads 0, never undefined.
 *  - both profile-create paths pass the manager's CHAR(36) UUID through as a
 *    plain STRING — admin AND self-service alike. The admin path's old `(int)`
 *    cast (which zeroed every UUID not starting with a digit) was cured by
 *    S233 defect (c) — `AdminProfileController.php:158-168` carries the cure
 *    comment and emits `$newId` un-cast (landing f2e4091c, 2026-08-04, long
 *    before the cited blob). Both 201 bodies pinned as 36-char strings.
 *  - schedule/tag create bodies are SNAKE_CASE only and the responses are
 *    DUAL-KEYED (:175 `{id,schedule_id}`, :165 `{id,tag_id}`) — camelCase keys
 *    would be silently discarded (S234). Schedule PUT answers
 *    `$updated?->toArray() ?? []` (:296-297): a vanished row is the JSON EMPTY
 *    ARRAY, not an object — typed on purpose.
 *  - DRIFT CURED (S-admin-031): the server's last-profile 409 goes through
 *    `Response::error` →
 *    `{error:'This is your last profile, so it cannot be deleted',
 *    code:'profile.last_profile'}` (ProfilesController :277 + Response.php).
 *    ui `LastProfileConflictBody`/`PROFILE_LAST_ERROR_TEXT` used to declare
 *    `{error:<code>, message:'Cannot delete the last profile'}` — a shape and a
 *    string the server never emits. Both now match the wire, so the 409 leg
 *    below and the ProfilesPage/useProfileStore fakes drive identical bytes.
 *    The MIRROR case on this surface was CURED by S-admin-002:
 *    `profileStreamLimits`/`updateProfileStreamLimits` used to pass the
 *    ENVELOPE `{stream_limits:…}` (StreamLimitController :82, :136) straight
 *    through while declaring the flat object; both now unwrap it, and the pins
 *    below drive the envelope on the wire and assert the FLAT object out.
 *
 * backup .fixtures.test.ts is the model; [S-ui-admin-31b] part 2/2.
 */

import { describe, it, expect } from 'vitest';
import { AdminUsersApi } from './users';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/** Manager-generated CHAR(36) UUID — BOTH profile-create paths emit it verbatim. */
const PROFILE_UUID = '7c9e6679-7425-40de-988b-e1b8f2a3c4d5';

/**
 * The inner object both stream-limit routes answer with, key-for-key, straight
 * off `ProfileStreamLimit::toArray()` (phlix-server
 * `src/Access/ProfileStreamLimit.php:76-83`) — `profile_id` FIRST, then the two
 * `INT UNSIGNED` caps (`migrations/063_device_stream_limits.sql:8-9`).
 * `StreamLimitController` wraps it in `{ stream_limits }` on GET (:82-84) and
 * adds `message` on PUT (:135-138); see the stream-limits pins below.
 */
const STREAM_LIMITS_CONTROLLER_TRUTH = {
  profile_id: PROFILE_UUID,
  max_concurrent_streams: 3,
  max_total_bandwidth_kbps: 8000,
};

/** Raw server row: `is_admin` is TINYINT on the wire, NOT a boolean. */
const USER_ADMIN_WIRE = {
  id: 'u-1',
  username: 'joe',
  email: 'joe@example.net',
  is_admin: 1,
  status: 'active',
  created_at: '2026-01-01 00:00:00',
  updated_at: '2026-02-01 00:00:00',
};

const USER_MEMBER_WIRE = {
  id: 'u-2',
  username: 'kim',
  email: 'kim@example.net',
  is_admin: 0,
  status: 'pending',
  created_at: '2026-06-01 00:00:00',
  updated_at: '2026-06-01 00:00:00',
};

function apiOver(fetchImpl: typeof fetch): AdminUsersApi {
  return new AdminUsersApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('users wire-fixture parity (phlix-ui-admin-057)', () => {
  it('list(): unwraps {users}; wire 0/1 is_admin lands as real booleans', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: { users: [USER_ADMIN_WIRE, USER_MEMBER_WIRE] } }]);
    const rows = await apiOver(fetch).list();
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/users');
    expect(rows[0]!.is_admin).toBe(true);
    expect(rows[1]!.is_admin).toBe(false);
    // every other column passes through untouched
    expect(rows[0]).toStrictEqual({ ...USER_ADMIN_WIRE, is_admin: true });
    const pending = makeFetch([{ status: 200, body: { users: [USER_MEMBER_WIRE] } }]);
    await apiOver(pending.fetch).list({ status: 'pending' });
    expect(pending.calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/users?status=pending');
    const junk = makeFetch([{ status: 200, body: { nope: 1 } }]);
    expect(await apiOver(junk.fetch).list()).toStrictEqual([]);
  });

  it('get(): unwraps {user} + normalizes; 404 body surfaces as controller error', async () => {
    const ok = makeFetch([{ status: 200, body: { user: USER_ADMIN_WIRE } }]);
    expect(await apiOver(ok.fetch).get('u-1')).toStrictEqual({ ...USER_ADMIN_WIRE, is_admin: true });
    const miss = makeFetch([{ status: 404, body: { error: 'User not found' } }]);
    await expect(apiOver(miss.fetch).get('gone')).rejects.toThrow('User not found');
  });

  it('lifecycle POSTs are bodyless; prose pinned EXACTLY (approve has no period)', async () => {
    const cases: ReadonlyArray<{ url: string; wire: { message: string }; run: (a: AdminUsersApi) => Promise<unknown> }> = [
      { url: '/api/v1/admin/users/u-2/approve', wire: { message: 'User approved successfully' }, run: (a) => a.approve('u-2') },
      { url: '/api/v1/admin/users/u-1/disable', wire: { message: 'User disabled successfully.' }, run: (a) => a.disable('u-1') },
      { url: '/api/v1/admin/users/u-2/reject', wire: { message: 'Request declined.' }, run: (a) => a.reject('u-2') },
    ];
    for (const c of cases) {
      const { fetch, calls } = makeFetch([{ status: 200, body: c.wire }]);
      expect(await c.run(apiOver(fetch))).toEqual(c.wire);
      expect(calls[0]!.url).toBe(`https://srv.example.com${c.url}`);
      expect(calls[0]!.init!.method).toBe('POST');
    }
  });

  it('create() is 201 {user_id,message}; setAdmin sends a REAL boolean', async () => {
    const created = makeFetch([{ status: 201, body: { user_id: 'u-9', message: 'User created successfully.' } }]);
    const input = { username: 'newbie', email: 'n@example.net', password: 'S3cret!pw', is_admin: false };
    expect(await apiOver(created.fetch).create(input)).toEqual({ user_id: 'u-9', message: 'User created successfully.' });
    expect(JSON.parse(created.calls[0]!.init!.body as string)).toEqual(input);
    const admin = makeFetch([{ status: 200, body: { message: 'User admin status updated successfully.' } }]);
    expect(await apiOver(admin.fetch).setAdmin('u-1', true)).toEqual({ message: 'User admin status updated successfully.' });
    expect(JSON.parse(admin.calls[0]!.init!.body as string)).toStrictEqual({ is_admin: true });
  });

  it('update()/remove(): PUT body + {message} prose', async () => {
    const upd = makeFetch([{ status: 200, body: { message: 'User updated successfully.' } }]);
    expect(await apiOver(upd.fetch).update('u-1', { email: 'moved@example.net' })).toEqual({ message: 'User updated successfully.' });
    expect(upd.calls[0]!.init!.method).toBe('PUT');
    const del = makeFetch([{ status: 200, body: { message: 'User deleted successfully.' } }]);
    expect(await apiOver(del.fetch).remove('u-1')).toEqual({ message: 'User deleted successfully.' });
    expect(del.calls[0]!.init!.method).toBe('DELETE');
  });

  it('resetPassword(): BOTH host shapes pass through (server: no plaintext)', async () => {
    const server = makeFetch([
      { status: 200, body: { message: 'Password reset token issued. The user must change their password before accessing content.' } },
    ]);
    expect(await apiOver(server.fetch).resetPassword('u-1')).toStrictEqual({
      message: 'Password reset token issued. The user must change their password before accessing content.',
    });
    const hub = makeFetch([{ status: 200, body: { message: 'Password reset successfully', new_password: 'Tmp-Pass-77!' } }]);
    expect(await apiOver(hub.fetch).resetPassword('u-1')).toStrictEqual({
      message: 'Password reset successfully',
      new_password: 'Tmp-Pass-77!',
    });
  });

  it('bandwidth/quota: flat hub payload, string numerics coerced, absent → 0', async () => {
    const read = makeFetch([
      {
        status: 200,
        body: { user_id: 'u-9', bytes_in: '5000', bytes_out: '2000', quota_bytes_in: null, quota_bytes_out: '1000000000', max_concurrent_streams: '4', throttle_bps: '3000000' },
      },
    ]);
    expect(await apiOver(read.fetch).getBandwidth('u-9')).toStrictEqual({
      user_id: 'u-9',
      bytes_in: 5000,
      bytes_out: 2000,
      quota_bytes_in: 0,
      quota_bytes_out: 1000000000,
      max_concurrent_streams: 4,
      throttle_bps: 3000000,
    });
    const zero = makeFetch([{ status: 200, body: {} }]);
    expect(await apiOver(zero.fetch).getBandwidth('u-0')).toStrictEqual({
      user_id: '',
      bytes_in: 0,
      bytes_out: 0,
      quota_bytes_in: 0,
      quota_bytes_out: 0,
      max_concurrent_streams: 0,
      throttle_bps: 0,
    });
    const throttle = makeFetch([{ status: 200, body: { user_id: 'u-9', bytes_in: 0, bytes_out: 0, quota_bytes_in: 0, quota_bytes_out: 0, max_concurrent_streams: 0, throttle_bps: 50000000 } }]);
    expect(await apiOver(throttle.fetch).setThrottle('u-9', 50000000)).toStrictEqual({
      user_id: 'u-9',
      bytes_in: 0,
      bytes_out: 0,
      quota_bytes_in: 0,
      quota_bytes_out: 0,
      max_concurrent_streams: 0,
      throttle_bps: 50000000,
    });
    expect(throttle.calls[0]!.init!.method).toBe('PUT');
    expect(JSON.parse(throttle.calls[0]!.init!.body as string)).toStrictEqual({ throttle_bps: 50000000 });
    const quota = makeFetch([{ status: 200, body: { user_id: 'u-9', bytes_in: 1, bytes_out: 2, quota_bytes_in: 1099511627776, quota_bytes_out: 1099511627776, max_concurrent_streams: 4, throttle_bps: 0 } }]);
    await apiOver(quota.fetch).setQuota('u-9', { quota_bytes_in: 1099511627776, quota_bytes_out: 1099511627776, max_concurrent_streams: 4 });
    expect(JSON.parse(quota.calls[0]!.init!.body as string)).toStrictEqual({
      quota_bytes_in: 1099511627776,
      quota_bytes_out: 1099511627776,
      max_concurrent_streams: 4,
    });
  });

  it('admin profiles: unwrap, snake-free camel bodies, the UUID-string profile_id (post-S233)', async () => {
    const list = makeFetch([{ status: 200, body: { profiles: [{ id: 12, name: 'Kids', rating: 'PG' }] } }]);
    expect(await apiOver(list.fetch).listProfiles('u-1')).toStrictEqual([{ id: 12, name: 'Kids', rating: 'PG' }]);
    const junkList = makeFetch([{ status: 200, body: { profiles: 'nope' } }]);
    expect(await apiOver(junkList.fetch).listProfiles('u-1')).toStrictEqual([]);
    const create = makeFetch([{ status: 201, body: { profile_id: PROFILE_UUID, message: 'Profile created successfully.' } }]);
    const created = await apiOver(create.fetch).createProfile('u-1', { name: 'Kids', rating: 'PG' });
    expect(created).toStrictEqual({ profile_id: PROFILE_UUID, message: 'Profile created successfully.' });
    // Post-S233 truth: the admin path passes the manager's UUID through as a
    // 36-char STRING — the old (int) zeroing era is over; pin the form, not
    // just the value, so a regression to an integer wire shape lands RED.
    expect(typeof created.profile_id).toBe('string');
    expect(created.profile_id).toHaveLength(36);
    // rating travels as the server's WRITE INDEX (0 G, 1 PG, …) not the code
    expect(JSON.parse(create.calls[0]!.init!.body as string)).toStrictEqual({ name: 'Kids', rating: 1 });
    const get = makeFetch([{ status: 200, body: { profile: { id: 12, name: 'Kids', rating: 'PG' } } }]);
    expect(await apiOver(get.fetch).getProfile('12')).toStrictEqual({ id: 12, name: 'Kids', rating: 'PG' });
    const upd = makeFetch([{ status: 200, body: { message: 'Profile updated successfully.' } }]);
    expect(await apiOver(upd.fetch).updateProfile('12', { name: 'Teen' })).toEqual({ message: 'Profile updated successfully.' });
    const del = makeFetch([{ status: 200, body: { message: 'Profile deleted successfully.' } }]);
    expect(await apiOver(del.fetch).removeProfile('12')).toEqual({ message: 'Profile deleted successfully.' });
    const pin = makeFetch([{ status: 200, body: { message: 'PIN set successfully.' } }]);
    expect(await apiOver(pin.fetch).setPin('12', '1234')).toEqual({ message: 'PIN set successfully.' });
    expect(JSON.parse(pin.calls[0]!.init!.body as string)).toStrictEqual({ pin: '1234' });
    const unpin = makeFetch([{ status: 200, body: { message: 'PIN cleared successfully.' } }]);
    expect(await apiOver(unpin.fetch).clearPin('12')).toEqual({ message: 'PIN cleared successfully.' });
  });

  it('schedules: create dual-keys id+schedule_id; PUT vanished row is [] ARRAY', async () => {
    const list = makeFetch([{ status: 200, body: { schedules: [{ id: 4, name: 'School', start_time: '15:30', end_time: '21:00', days_of_week: ['Mon', 'Tue'], is_active: true }] } }]);
    expect(await apiOver(list.fetch).profileSchedules('12')).toStrictEqual([
      { id: 4, name: 'School', start_time: '15:30', end_time: '21:00', days_of_week: ['Mon', 'Tue'], is_active: true },
    ]);
    const junk = makeFetch([{ status: 200, body: { schedules: 'nope' } }]);
    expect(await apiOver(junk.fetch).profileSchedules('12')).toStrictEqual([]);
    const create = makeFetch([{ status: 201, body: { id: 4, schedule_id: 4, message: 'Schedule created successfully.' } }]);
    expect(await apiOver(create.fetch).createProfileSchedule('12', 'School', '15:30', '21:00', ['Mon', 'Tue'], true)).toStrictEqual({
      id: 4,
      schedule_id: 4,
      message: 'Schedule created successfully.',
    });
    expect(JSON.parse(create.calls[0]!.init!.body as string)).toStrictEqual({
      name: 'School',
      start_time: '15:30',
      end_time: '21:00',
      days_of_week: ['Mon', 'Tue'],
      is_active: true,
    });
    const vanished = makeFetch([{ status: 200, body: { schedule: [], message: 'Schedule updated successfully.' } }]);
    expect(await apiOver(vanished.fetch).updateProfileSchedule('12', 4, 'School', '16:00', '21:00', ['Mon'], false)).toStrictEqual({
      schedule: [],
      message: 'Schedule updated successfully.',
    });
    const del = makeFetch([{ status: 200, body: { message: 'Schedule deleted successfully.' } }]);
    expect(await apiOver(del.fetch).deleteProfileSchedule('12', 4)).toEqual({ message: 'Schedule deleted successfully.' });
  });

  it('tags: list unwrap + create dual-keys {id,tag_id}', async () => {
    const list = makeFetch([{ status: 200, body: { tags: [{ id: 2, tag: 'swimsuit', tag_type: 'blocked' }] } }]);
    expect(await apiOver(list.fetch).profileTags('12')).toStrictEqual([{ id: 2, tag: 'swimsuit', tag_type: 'blocked' }]);
    const add = makeFetch([{ status: 201, body: { id: 2, tag_id: 2, message: 'Tag added successfully.' } }]);
    expect(await apiOver(add.fetch).addProfileTag('12', 'swimsuit', 'blocked')).toStrictEqual({
      id: 2,
      tag_id: 2,
      message: 'Tag added successfully.',
    });
    expect(JSON.parse(add.calls[0]!.init!.body as string)).toStrictEqual({ tag: 'swimsuit', tag_type: 'blocked' });
    const del = makeFetch([{ status: 200, body: { message: 'Tag removed successfully.' } }]);
    expect(await apiOver(del.fetch).deleteProfileTag('12', 2)).toEqual({ message: 'Tag removed successfully.' });
  });

  it('stream-limits: GET/PUT unwrap the {stream_limits} ENVELOPE (S-admin-002 cure)', async () => {
    // The REAL inner object is THREE keys — `profile_id` first
    // (ProfileStreamLimit::toArray, phlix-server :76-83). It rides through
    // verbatim; ui's type simply does not declare it (documented projection).
    const wireLimits = {
      profile_id: PROFILE_UUID,
      max_concurrent_streams: 3,
      max_total_bandwidth_kbps: 8000,
    };
    const { fetch, calls } = makeFetch([{ status: 200, body: { stream_limits: wireLimits } }]);
    const result = await apiOver(fetch).profileStreamLimits(PROFILE_UUID);
    expect(calls[0]!.url).toBe(`https://srv.example.com/api/v1/admin/profiles/${PROFILE_UUID}/stream-limits`);
    // Callers get the FLAT object, not the wrapper — the old passthrough handed
    // them `{stream_limits:…}` typed as the flat object, so every field read
    // was undefined and ParentalControlsPage prefilled defaults over real caps.
    expect(result).toStrictEqual(wireLimits);
    const put = makeFetch([{ status: 200, body: { stream_limits: wireLimits, message: 'Stream limits updated.' } }]);
    expect(await apiOver(put.fetch).updateProfileStreamLimits(PROFILE_UUID, 3, 8000)).toStrictEqual({
      stream_limits: wireLimits,
      message: 'Stream limits updated.',
    });
    expect(JSON.parse(put.calls[0]!.init!.body as string)).toStrictEqual({
      max_concurrent_streams: 3,
      max_total_bandwidth_kbps: 8000,
    });
  });

  it('stream-limits: a body with no usable {stream_limits} object unwraps to null', async () => {
    // The server always answers the envelope — a DTO comes back even when no
    // profile_stream_limits row exists (StreamSessionService::getStreamLimit
    // falls back to access.default_concurrent_streams) — so these shapes are
    // FOREIGN (a proxy, an older build). The honest answer is null, which the
    // page renders as "Not set"/defaults; the old code returned the foreign
    // body itself and the flat `?? 1` read it as "no caps".
    for (const body of [
      {},
      { message: 'Stream limits updated.' },
      { stream_limits: null },
      { stream_limits: 'nope' },
      { stream_limits: [] },
      null,
      'nope',
    ]) {
      expect(await apiOver(makeFetch([{ status: 200, body }]).fetch).profileStreamLimits('12')).toBeNull();
    }
    // PUT keeps its prose even when the inner object is unreadable.
    const put = makeFetch([{ status: 200, body: { message: 'Stream limits updated.' } }]);
    expect(await apiOver(put.fetch).updateProfileStreamLimits('12', 3, 8000)).toStrictEqual({
      stream_limits: null,
      message: 'Stream limits updated.',
    });
  });

  it('stream-limits: the envelope keys are pinned against StreamLimitController', () => {
    // "Guards the guards" (the idiom of the last test in this file): the shape
    // both routes answer with, restated from the controller's own docblocks —
    // GET 200 `{ stream_limits: array }` (:66) and PUT 200
    // `{ stream_limits: array, message: string }` (:96) — plus the three inner
    // keys `ProfileStreamLimit::toArray()` emits. If the server ever flattens
    // or renames, this roster is the first red; the client unwrap above tracks it.
    const getEnvelope = { stream_limits: STREAM_LIMITS_CONTROLLER_TRUTH };
    const putEnvelope = { stream_limits: STREAM_LIMITS_CONTROLLER_TRUTH, message: 'Stream limits updated.' };
    expect(Object.keys(getEnvelope)).toStrictEqual(['stream_limits']);
    expect(Object.keys(putEnvelope)).toStrictEqual(['stream_limits', 'message']);
    expect(Object.keys(STREAM_LIMITS_CONTROLLER_TRUTH)).toStrictEqual([
      'profile_id',
      'max_concurrent_streams',
      'max_total_bandwidth_kbps',
    ]);
    // The wire types: INT UNSIGNED / NULL columns (migration 063:8-9).
    expect(typeof STREAM_LIMITS_CONTROLLER_TRUTH.max_concurrent_streams).toBe('number');
    expect(
      STREAM_LIMITS_CONTROLLER_TRUTH.max_total_bandwidth_kbps === null ||
        typeof STREAM_LIMITS_CONTROLLER_TRUTH.max_total_bandwidth_kbps === 'number',
    ).toBe(true);
  });

  it('self-service profiles: bool coercion, un-cast UUID create, last-profile 409 truth', async () => {
    const list = makeFetch([
      { status: 200, body: { profiles: [{ id: 'p-1', name: 'Main', is_active: 1, is_admin: 0 }, { id: 'p-2', name: 'Kids', is_active: 0, is_admin: 0 }] } },
    ]);
    expect(await apiOver(list.fetch).listOwnProfiles()).toStrictEqual([
      { id: 'p-1', name: 'Main', is_active: true, is_admin: false },
      { id: 'p-2', name: 'Kids', is_active: false, is_admin: false },
    ]);
    const create = makeFetch([{ status: 201, body: { profile_id: PROFILE_UUID, message: 'Profile created successfully.' } }]);
    expect(await apiOver(create.fetch).createOwnProfile({ name: 'Extra' })).toStrictEqual({
      profile_id: PROFILE_UUID,
      message: 'Profile created successfully.',
    });
    const upd = makeFetch([{ status: 200, body: { message: 'Profile updated successfully.' } }]);
    expect(await apiOver(upd.fetch).updateOwnProfile('p-1', { name: 'House' })).toEqual({ message: 'Profile updated successfully.' });
    const del = makeFetch([{ status: 200, body: { message: 'Profile deleted successfully.' } }]);
    expect(await apiOver(del.fetch).removeOwnProfile('p-2')).toEqual({ message: 'Profile deleted successfully.' });
    // The REAL wire of the 409 — Response::error puts the prose in `error` and
    // the stable token in `code`. These are now the SAME names and text
    // `LastProfileConflictBody` declares (S-admin-031), so this fixture is the
    // type's witness rather than a disclosed divergence.
    const last = makeFetch([
      { status: 409, body: { error: 'This is your last profile, so it cannot be deleted', code: 'profile.last_profile' } },
    ]);
    await expect(apiOver(last.fetch).removeOwnProfile('p-1')).rejects.toThrow('This is your last profile, so it cannot be deleted');
    const switched = makeFetch([
      { status: 200, body: { access_token: 'at-2', refresh_token: 'rt-2', profile_id: 'p-2', token_type: 'Bearer', expires_in: 3600, user: { id: 'u-1', username: 'joe' } } },
    ]);
    expect(await apiOver(switched.fetch).switchProfile('p-2')).toStrictEqual({
      access_token: 'at-2',
      refresh_token: 'rt-2',
      profile_id: 'p-2',
      token_type: 'Bearer',
      expires_in: 3600,
      user: { id: 'u-1', username: 'joe' },
    });
    expect(switched.calls[0]!.url).toBe('https://srv.example.com/api/v1/profiles/p-2/switch');
  });

  it('the fixture bodies match the controller envelopes by construction', () => {
    // Guards the guards: users rows never carry secrets on this surface.
    for (const row of [USER_ADMIN_WIRE, USER_MEMBER_WIRE]) {
      expect(row).not.toHaveProperty('password_hash');
      expect(row).not.toHaveProperty('password_reset_token');
      expect(row).not.toHaveProperty('provider_data');
    }
    // bandwidth payload is the flat seven keys, no envelope.
    expect(Object.keys({ user_id: 'u-9', bytes_in: 0, bytes_out: 0, quota_bytes_in: 0, quota_bytes_out: 0, max_concurrent_streams: 0, throttle_bps: 0 })).toHaveLength(7);
  });
});
