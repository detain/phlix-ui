/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import {
  AdminUsersApi,
  RATING_LABELS,
  RATING_MAX,
  RATING_OPTIONS,
  USER_STATUSES,
  DEFAULT_THROTTLE_BPS,
  THROTTLE_BPS_OPTIONS,
  THROTTLE_BPS_LEVELS,
} from './users';
import type { ApiClient } from '../client';

/** A mock ApiClient whose verbs are vi.fn()s the test can assert on. */
function makeClient() {
  const get = vi.fn();
  const post = vi.fn();
  const put = vi.fn();
  const patch = vi.fn();
  const del = vi.fn();
  const client = { get, post, put, patch, delete: del } as unknown as ApiClient;
  return { api: new AdminUsersApi(client), get, post, put, patch, del };
}

const sampleUser = {
  id: 1,
  username: 'alice',
  email: 'alice@example.com',
  is_admin: 1 as const,
  status: 'active' as const,
  created_at: '2026-05-27T00:00:00Z',
  updated_at: '2026-05-27T00:00:00Z',
};

const sampleProfile = {
  id: 7,
  user_id: 1,
  name: 'Kids',
  pin_hash: null,
  rating: 1,
  created_at: '2026-05-27T00:00:00Z',
};

describe('AdminUsersApi — users', () => {
  it('list() GETs /api/v1/admin/users and unwraps { users }', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ users: [sampleUser] });
    const res = await api.list();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users');
    // `is_admin` is normalized to a real boolean (sampleUser ships `1`).
    expect(res).toEqual([{ ...sampleUser, is_admin: true }]);
  });

  it('list() normalizes is_admin to a boolean for every wire shape', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({
      users: [
        { ...sampleUser, id: 1, is_admin: 1 },
        { ...sampleUser, id: 2, is_admin: true },
        { ...sampleUser, id: 3, is_admin: '1' },
        { ...sampleUser, id: 4, is_admin: 0 },
        { ...sampleUser, id: 5, is_admin: '0' },
        { ...sampleUser, id: 6, is_admin: false },
      ],
    });
    const res = await api.list();
    expect(res.map((u) => u.is_admin)).toEqual([true, true, true, false, false, false]);
    // Every value is a real boolean, never a number/string.
    expect(res.every((u) => typeof u.is_admin === 'boolean')).toBe(true);
  });

  it('list() degrades to [] when users is not an array', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({});
    expect(await api.list()).toEqual([]);
  });

  it('list({ status }) appends ?status= and unwraps { users }', async () => {
    const { api, get } = makeClient();
    const pending = { ...sampleUser, id: 5, status: 'pending' as const };
    get.mockResolvedValue({ users: [pending] });
    const res = await api.list({ status: 'pending' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?status=pending');
    // `is_admin` is normalized to a real boolean (pending inherits sampleUser's `1`).
    expect(res).toEqual([{ ...pending, is_admin: true }]);
  });

  it('list() with no status omits the query string', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ users: [] });
    await api.list({});
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users');
  });

  it('carries the status field through on each row', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ users: [{ ...sampleUser, status: 'disabled' }] });
    const res = await api.list();
    expect(res[0].status).toBe('disabled');
  });

  it('approve() POSTs /{id}/approve', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'approved' });
    const res = await api.approve(5);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/5/approve');
    expect(res).toEqual({ message: 'approved' });
  });

  it('disable() POSTs /{id}/disable', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'disabled' });
    const res = await api.disable(5);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/5/disable');
    expect(res).toEqual({ message: 'disabled' });
  });

  it('reject() POSTs /{id}/reject', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'rejected' });
    const res = await api.reject(5);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/5/reject');
    expect(res).toEqual({ message: 'rejected' });
  });

  it('get(id) GETs /api/v1/admin/users/{id} and unwraps { user }', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ user: sampleUser });
    const res = await api.get(1);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1');
    // `is_admin` is normalized to a real boolean (sampleUser ships `1`).
    expect(res).toEqual({ ...sampleUser, is_admin: true });
  });

  it('get(id) normalizes is_admin to a boolean (e.g. wire "0")', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ user: { ...sampleUser, is_admin: '0' } });
    const res = await api.get(1);
    expect(res.is_admin).toBe(false);
    expect(typeof res.is_admin).toBe('boolean');
  });

  it('create() POSTs the body and returns { user_id, message }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ user_id: 9, message: 'User created.' });
    const res = await api.create({
      username: 'bob',
      email: 'bob@example.com',
      password: 'secret123',
    });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users', {
      username: 'bob',
      email: 'bob@example.com',
      password: 'secret123',
    });
    expect(res).toEqual({ user_id: 9, message: 'User created.' });
  });

  it('create() forwards is_admin when provided', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ user_id: 9, message: 'ok' });
    await api.create({
      username: 'bob',
      email: 'bob@example.com',
      password: 'secret123',
      is_admin: true,
    });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users', {
      username: 'bob',
      email: 'bob@example.com',
      password: 'secret123',
      is_admin: true,
    });
  });

  it('update() PUTs only the provided fields', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ message: 'updated' });
    const res = await api.update(1, { username: 'alice2' });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1', { username: 'alice2' });
    expect(res).toEqual({ message: 'updated' });
  });

  it('remove() DELETEs /api/v1/admin/users/{id}', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue({ message: 'deleted' });
    const res = await api.remove(1);
    expect(del).toHaveBeenCalledWith('/api/v1/admin/users/1');
    expect(res).toEqual({ message: 'deleted' });
  });

  it('setAdmin() POSTs /{id}/set-admin with { is_admin: bool }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'admin updated' });
    const res = await api.setAdmin(1, true);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/set-admin', { is_admin: true });
    expect(res).toEqual({ message: 'admin updated' });
  });

  it('setAdmin() sends a real boolean false (not 0)', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'ok' });
    await api.setAdmin(2, false);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/2/set-admin', { is_admin: false });
  });

  it('resetPassword() POSTs /{id}/reset-password and parses { message, new_password }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'Password reset.', new_password: 'TempPass99' });
    const res = await api.resetPassword(1);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/reset-password');
    expect(res).toEqual({ message: 'Password reset.', new_password: 'TempPass99' });
  });

  it('propagates a rejection from the client (e.g. last-admin delete)', async () => {
    const { api, del } = makeClient();
    del.mockRejectedValue(new Error('Cannot delete the last admin'));
    await expect(api.remove(1)).rejects.toThrow('Cannot delete the last admin');
  });
});

describe('AdminUsersApi — profiles', () => {
  it('listProfiles() GETs /users/{userId}/profiles and unwraps { profiles }', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ profiles: [sampleProfile] });
    const res = await api.listProfiles(1);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1/profiles');
    expect(res).toEqual([sampleProfile]);
  });

  it('listProfiles() degrades to [] when profiles is not an array', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({});
    expect(await api.listProfiles(1)).toEqual([]);
  });

  it('createProfile() POSTs the body and returns { profile_id, message }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ profile_id: 12, message: 'Profile created.' });
    const res = await api.createProfile(1, { name: 'Kids', rating: 1 });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/profiles', { name: 'Kids', rating: 1 });
    expect(res).toEqual({ profile_id: 12, message: 'Profile created.' });
  });

  it('getProfile() GETs /profiles/{id} and unwraps { profile }', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ profile: sampleProfile });
    const res = await api.getProfile(7);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/profiles/7');
    expect(res).toEqual(sampleProfile);
  });

  it('getProfile() URL-encodes a string id', async () => {
    // `user_profiles.id` is CHAR(36) server-side, so a real id is a UUID string.
    const { api, get } = makeClient();
    get.mockResolvedValue({ profile: sampleProfile });
    await api.getProfile('a b/c');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/profiles/a%20b%2Fc');
  });

  it('getProfile() propagates the failure rather than returning a blank profile', async () => {
    const { api, get } = makeClient();
    get.mockRejectedValue(new Error('Profile not found'));
    await expect(api.getProfile(7)).rejects.toThrow('Profile not found');
  });

  it('updateProfile() PUTs /profiles/{id}', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ message: 'updated' });
    const res = await api.updateProfile(7, { name: 'Teens', rating: 2 });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/profiles/7', { name: 'Teens', rating: 2 });
    expect(res).toEqual({ message: 'updated' });
  });

  it('removeProfile() DELETEs /profiles/{id}', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue({ message: 'deleted' });
    const res = await api.removeProfile(7);
    expect(del).toHaveBeenCalledWith('/api/v1/admin/profiles/7');
    expect(res).toEqual({ message: 'deleted' });
  });

  it('setPin() POSTs /profiles/{id}/pin with { pin }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ message: 'PIN set' });
    const res = await api.setPin(7, '1234');
    expect(post).toHaveBeenCalledWith('/api/v1/admin/profiles/7/pin', { pin: '1234' });
    expect(res).toEqual({ message: 'PIN set' });
  });

  it('clearPin() DELETEs /profiles/{id}/pin', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue({ message: 'PIN cleared' });
    const res = await api.clearPin(7);
    expect(del).toHaveBeenCalledWith('/api/v1/admin/profiles/7/pin');
    expect(res).toEqual({ message: 'PIN cleared' });
  });
});

/**
 * S202 — the in-place schedule update.
 *
 * The method exists so the page never has to spell "edit" as DELETE-then-CREATE;
 * these tests are about the WIRE CONTRACT, and the page test is about the calls
 * the page makes. Both halves matter: a correctly-ordered edit that sends keys
 * the server does not read is still a broken edit, and it fails as a bare 400
 * with no field named (S234, live in the mobile and Roku clients).
 */
describe('AdminUsersApi — profile access schedules', () => {
  const SCHEDULE_BODY = {
    name: 'Bedtime',
    start_time: '19:30:00',
    end_time: '21:00:00',
    days_of_week: ['mon', 'tue'],
    is_active: true,
  };

  it('updateProfileSchedule() PUTs /profiles/{id}/schedules/{scheduleId}', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ schedule: { id: 11 }, message: 'Schedule updated successfully' });
    const res = await api.updateProfileSchedule(
      'a3f2c1d4-5e6b-4a7c-8d9e-0f1a2b3c4d5e',
      11,
      'Bedtime',
      '19:30:00',
      '21:00:00',
      ['mon', 'tue'],
      true,
    );
    expect(put).toHaveBeenCalledWith(
      '/api/v1/admin/profiles/a3f2c1d4-5e6b-4a7c-8d9e-0f1a2b3c4d5e/schedules/11',
      SCHEDULE_BODY,
    );
    expect(res).toEqual({ schedule: { id: 11 }, message: 'Schedule updated successfully' });
  });

  it('updateProfileSchedule() sends snake_case keys ONLY, never camelCase', async () => {
    // Asserted as an exact key SET rather than with objectContaining: the handler
    // ignores anything it does not recognise and every field is individually
    // optional, so an extra camelCase alias would not fail loudly anywhere — it
    // would just sit on the wire until someone copied it.
    const { api, put } = makeClient();
    put.mockResolvedValue({ schedule: [], message: 'ok' });
    await api.updateProfileSchedule(7, 11, 'Bedtime', '19:30:00', '21:00:00', ['mon', 'tue'], true);
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual([
      'days_of_week',
      'end_time',
      'is_active',
      'name',
      'start_time',
    ]);
  });

  it('updateProfileSchedule() carries is_active=false rather than dropping it', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ schedule: [], message: 'ok' });
    await api.updateProfileSchedule(7, 11, 'Paused', '19:30:00', '21:00:00', ['mon'], false);
    expect(put).toHaveBeenCalledWith(
      '/api/v1/admin/profiles/7/schedules/11',
      expect.objectContaining({ is_active: false }),
    );
  });

  it('updateProfileSchedule() URL-encodes the profile id', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ schedule: [], message: 'ok' });
    await api.updateProfileSchedule('a b/c', 11, 'Bedtime', '19:30:00', '21:00:00', ['mon'], true);
    expect(put).toHaveBeenCalledWith(
      '/api/v1/admin/profiles/a%20b%2Fc/schedules/11',
      expect.any(Object),
    );
  });

  it('updateProfileSchedule() propagates a failure instead of resolving', async () => {
    const { api, put } = makeClient();
    put.mockRejectedValue(new Error('Schedule not found'));
    await expect(
      api.updateProfileSchedule(7, 11, 'Bedtime', '19:30:00', '21:00:00', ['mon'], true),
    ).rejects.toThrow('Schedule not found');
  });

  it('updateProfileSchedule() tolerates the empty-array schedule the handler can emit', async () => {
    // `$updated?->toArray() ?? []` (AccessScheduleController.php:282) — PHP encodes
    // an empty array as `[]`, so this shape is reachable and must not be narrowed
    // away in the declaration.
    const { api, put } = makeClient();
    put.mockResolvedValue({ schedule: [], message: 'Schedule updated successfully' });
    const res = await api.updateProfileSchedule(7, 11, 'B', '19:30:00', '21:00:00', ['mon'], true);
    expect(res.schedule).toEqual([]);
  });

  it('createProfileSchedule() POSTs the same snake_case body to the collection', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ id: 11, message: 'Schedule created successfully' });
    await api.createProfileSchedule(7, 'Bedtime', '19:30:00', '21:00:00', ['mon', 'tue'], true);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/profiles/7/schedules', SCHEDULE_BODY);
  });

  it('deleteProfileSchedule() DELETEs the one schedule', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue({ message: 'Schedule deleted successfully' });
    await api.deleteProfileSchedule(7, 11);
    expect(del).toHaveBeenCalledWith('/api/v1/admin/profiles/7/schedules/11');
  });
});

describe('rating tables', () => {
  it('RATING_LABELS covers the full 0-12 scale (movies + TV)', () => {
    expect(Object.keys(RATING_LABELS)).toHaveLength(13);
    expect(RATING_MAX).toBe(12);
    expect(RATING_LABELS[0]).toContain('G');
    expect(RATING_LABELS[RATING_MAX]).toContain('UNRATED');
  });

  it('RATING_LABELS includes the expanded US TV vocabulary in age order', () => {
    // Each TV rating is present exactly once, labelled as TV.
    for (const tv of ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']) {
      const hits = Object.values(RATING_LABELS).filter((l) => l.startsWith(`${tv} `));
      expect(hits, `expected one label for ${tv}`).toHaveLength(1);
    }
    // Ascending age order: G < PG < PG-13 < R < NC-17, and TV siblings sit
    // alongside their movie peers (TV-14 after PG-13, TV-MA after R).
    const indexOf = (prefix: string) =>
      Number(Object.entries(RATING_LABELS).find(([, l]) => l.startsWith(`${prefix} `))![0]);
    expect(indexOf('G')).toBeLessThan(indexOf('PG'));
    expect(indexOf('PG')).toBeLessThan(indexOf('PG-13'));
    expect(indexOf('PG-13')).toBeLessThan(indexOf('R'));
    expect(indexOf('R')).toBeLessThan(indexOf('NC-17'));
    expect(indexOf('PG-13')).toBeLessThan(indexOf('TV-14'));
    expect(indexOf('R')).toBeLessThan(indexOf('TV-MA'));
  });

  it('RATING_OPTIONS mirrors RATING_LABELS with numeric values', () => {
    expect(RATING_OPTIONS).toHaveLength(13);
    expect(RATING_OPTIONS[0]).toEqual({ value: 0, label: RATING_LABELS[0] });
    expect(RATING_OPTIONS.every((o) => typeof o.value === 'number')).toBe(true);
  });
});

describe('user statuses', () => {
  it('USER_STATUSES lists the three statuses, pending first', () => {
    expect(USER_STATUSES).toEqual(['pending', 'active', 'disabled']);
  });
});

describe('AdminUsersApi — relay bandwidth (quota + throttle)', () => {
  const rawBandwidth = {
    user_id: 'u-1',
    bytes_in: 1234,
    bytes_out: 56,
    quota_bytes_in: 107374182400, // 100 GiB
    quota_bytes_out: 0,
    max_concurrent_streams: 3,
    throttle_bps: 5000000,
  };

  it('getBandwidth() GETs /api/v1/admin/users/{id}/bandwidth and normalizes', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue(rawBandwidth);
    const res = await api.getBandwidth(1);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1/bandwidth');
    expect(res).toEqual(rawBandwidth);
  });

  it('getBandwidth() coerces string / missing wire values to safe ints', async () => {
    const { api, get } = makeClient();
    // A driver returns some numbers as strings, and omits a field entirely.
    get.mockResolvedValue({
      user_id: 'u-2',
      bytes_in: '999',
      quota_bytes_in: '0',
      throttle_bps: '3000000',
    });
    const res = await api.getBandwidth(2);
    expect(res.bytes_in).toBe(999);
    expect(res.quota_bytes_in).toBe(0);
    expect(res.throttle_bps).toBe(3000000);
    // Omitted fields degrade to 0, not NaN/undefined.
    expect(res.bytes_out).toBe(0);
    expect(res.max_concurrent_streams).toBe(0);
    expect(Number.isNaN(res.max_concurrent_streams)).toBe(false);
  });

  it('setThrottle() PUTs { throttle_bps } to /throttle and returns the rollup', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ ...rawBandwidth, throttle_bps: 10000000 });
    const res = await api.setThrottle(7, 10000000);
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/7/throttle', { throttle_bps: 10000000 });
    expect(res.throttle_bps).toBe(10000000);
  });

  it('setQuota() PUTs the three caps to /quota and returns the rollup', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue(rawBandwidth);
    const res = await api.setQuota(7, {
      quota_bytes_in: 107374182400,
      quota_bytes_out: 0,
      max_concurrent_streams: 3,
    });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/7/quota', {
      quota_bytes_in: 107374182400,
      quota_bytes_out: 0,
      max_concurrent_streams: 3,
    });
    expect(res.max_concurrent_streams).toBe(3);
  });
});

describe('throttle level constants', () => {
  it('THROTTLE_BPS_OPTIONS lists Unlimited + the 1/3/5/10/20/50 Mbps levels in order', () => {
    expect(THROTTLE_BPS_OPTIONS.map((o) => o.value)).toEqual([
      0, 1000000, 3000000, 5000000, 10000000, 20000000, 50000000,
    ]);
    expect(THROTTLE_BPS_OPTIONS[0]).toEqual({ value: 0, label: 'Unlimited' });
    expect(THROTTLE_BPS_OPTIONS.every((o) => typeof o.value === 'number')).toBe(true);
  });

  it('DEFAULT_THROTTLE_BPS is 3 Mbps and is one of the allowed levels', () => {
    expect(DEFAULT_THROTTLE_BPS).toBe(3000000);
    expect(THROTTLE_BPS_LEVELS).toContain(DEFAULT_THROTTLE_BPS);
  });

  it('THROTTLE_BPS_LEVELS mirrors the option values', () => {
    expect([...THROTTLE_BPS_LEVELS]).toEqual(THROTTLE_BPS_OPTIONS.map((o) => o.value));
  });
});

describe('AdminUsersApi — own profiles (listOwnProfiles boundary)', () => {
  const ownProfileRow = {
    id: '8f2a0c4e-0000-0000-0000-000000000001',
    user_id: 'a1b2c3d4-0000-0000-0000-000000000002',
    name: 'Kids',
    avatar_url: null,
    is_active: 1 as const,
    is_admin: 1 as const,
    created_at: '2026-05-27T00:00:00Z',
    updated_at: '2026-05-27T00:00:00Z',
  };

  it('listOwnProfiles() coerces wire 0/1 and "0"/"1" bools to real booleans', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ profiles: [{ ...ownProfileRow, is_admin: 1, is_active: '0' }] });
    const rows = await api.listOwnProfiles();
    expect(rows[0].is_admin).toBe(true);
    expect(rows[0].is_active).toBe(false);
  });

  it('listOwnProfiles() results pass strict-equality consumer checks (=== true)', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ profiles: [{ ...ownProfileRow, is_admin: '1' }] });
    const rows = await api.listOwnProfiles();
    expect(rows[0].is_admin === true).toBe(true);
    expect(rows[0].is_active === true).toBe(true);
  });

  it('listOwnProfiles() passes non-bool fields through verbatim', async () => {
    const { api, get } = makeClient();
    const row = { ...ownProfileRow, is_admin: '0', is_active: '1', rating: 7 };
    get.mockResolvedValue({ profiles: [row] });
    const rows = await api.listOwnProfiles();
    expect(rows).toEqual([{ ...row, is_admin: false, is_active: true }]);
  });

  it('listOwnProfiles() degrades malformed payloads to [] without throwing', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({});
    expect(await api.listOwnProfiles()).toEqual([]);
    get.mockResolvedValue({ profiles: null });
    expect(await api.listOwnProfiles()).toEqual([]);
    get.mockResolvedValue({ profiles: 'not-a-list' });
    expect(await api.listOwnProfiles()).toEqual([]);
  });
});
