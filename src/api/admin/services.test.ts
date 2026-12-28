/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { AdminServicesApi } from './services';
import { ApiClient } from '../client';

function clientWith(
  parts: { get?: ReturnType<typeof vi.fn>; post?: ReturnType<typeof vi.fn> } = {},
): ApiClient {
  return { get: parts.get ?? vi.fn(), post: parts.post ?? vi.fn() } as unknown as ApiClient;
}

describe('AdminServicesApi — Trakt', () => {
  it('gets Trakt status, normalising connected/username/configured', async () => {
    const get = vi.fn().mockResolvedValue({ connected: true, username: 'traktuser', configured: true });
    const api = new AdminServicesApi(clientWith({ get }));
    const status = await api.getTraktStatus();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/services/trakt/status');
    expect(status).toEqual({ connected: true, username: 'traktuser', configured: true });
  });

  it('omits configured when the server does not send a boolean', async () => {
    const get = vi.fn().mockResolvedValue({ connected: false, username: null });
    const api = new AdminServicesApi(clientWith({ get }));
    const status = await api.getTraktStatus();
    expect(status).toEqual({ connected: false, username: null });
    expect('configured' in status).toBe(false);
  });

  it('preserves configured:false from the server', async () => {
    const get = vi.fn().mockResolvedValue({ connected: false, username: null, configured: false });
    const api = new AdminServicesApi(clientWith({ get }));
    const status = await api.getTraktStatus();
    expect(status.configured).toBe(false);
  });

  it('degrades a malformed Trakt status payload to safe defaults', async () => {
    const get = vi.fn().mockResolvedValue({});
    const api = new AdminServicesApi(clientWith({ get }));
    const status = await api.getTraktStatus();
    expect(status).toEqual({ connected: false, username: null });
  });

  it('disconnects Trakt, unwrapping { message }', async () => {
    const post = vi.fn().mockResolvedValue({ message: 'Disconnected' });
    const api = new AdminServicesApi(clientWith({ post }));
    const res = await api.disconnectTrakt();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/services/trakt/disconnect');
    expect(res).toEqual({ message: 'Disconnected' });
  });

  it('defends Trakt disconnect against a missing message', async () => {
    const post = vi.fn().mockResolvedValue({});
    const api = new AdminServicesApi(clientWith({ post }));
    expect(await api.disconnectTrakt()).toEqual({ message: '' });
  });

  it('mints the Trakt OAuth URL on the API host for an off-origin consumer (ui-admin-041)', () => {
    // A real client injected with the API's base while the document lives on
    // another origin: the hop must land on the API host, not the SPA's.
    const client = new ApiClient({ baseUrl: 'https://api.test', fetchImpl: vi.fn() as unknown as typeof fetch });
    const api = new AdminServicesApi(client);
    expect(api.traktAuthorizeUrl()).toBe('https://api.test/api/v1/oauth/trakt');
  });

  it('mints a relative Trakt OAuth URL for a same-origin (empty-base) client', () => {
    const client = new ApiClient({ baseUrl: '', fetchImpl: vi.fn() as unknown as typeof fetch });
    const api = new AdminServicesApi(client);
    expect(api.traktAuthorizeUrl()).toBe('/api/v1/oauth/trakt');
  });
});

describe('AdminServicesApi — Last.fm', () => {
  it('gets Last.fm status, normalising connected/username/api_key_set', async () => {
    const get = vi.fn().mockResolvedValue({ connected: true, username: 'lastfmuser', api_key_set: true });
    const api = new AdminServicesApi(clientWith({ get }));
    const status = await api.getLastfmStatus();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/services/lastfm/status');
    expect(status).toEqual({ connected: true, username: 'lastfmuser', api_key_set: true });
  });

  it('degrades a malformed Last.fm status payload to safe defaults', async () => {
    const get = vi.fn().mockResolvedValue({});
    const api = new AdminServicesApi(clientWith({ get }));
    expect(await api.getLastfmStatus()).toEqual({ connected: false, username: null, api_key_set: false });
  });

  it('disconnects Last.fm, unwrapping { message }', async () => {
    const post = vi.fn().mockResolvedValue({ message: 'Gone' });
    const api = new AdminServicesApi(clientWith({ post }));
    const res = await api.disconnectLastfm();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/services/lastfm/disconnect');
    expect(res).toEqual({ message: 'Gone' });
  });

  it('defends Last.fm disconnect against a missing message', async () => {
    const post = vi.fn().mockResolvedValue({});
    const api = new AdminServicesApi(clientWith({ post }));
    expect(await api.disconnectLastfm()).toEqual({ message: '' });
  });

  it('mints the Last.fm OAuth URL on the API host for an off-origin consumer (ui-admin-041)', () => {
    const client = new ApiClient({ baseUrl: 'https://api.test', fetchImpl: vi.fn() as unknown as typeof fetch });
    const api = new AdminServicesApi(client);
    expect(api.lastfmConnectUrl()).toBe('https://api.test/api/v1/oauth/lastfm');
  });

  it('mints a relative Last.fm OAuth URL for a same-origin (empty-base) client', () => {
    const client = new ApiClient({ baseUrl: '', fetchImpl: vi.fn() as unknown as typeof fetch });
    const api = new AdminServicesApi(client);
    expect(api.lastfmConnectUrl()).toBe('/api/v1/oauth/lastfm');
  });
});
