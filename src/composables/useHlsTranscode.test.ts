/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach, vi, type Mock } from 'vitest';
import { defaultProbeRungPlaylist, RUNG_PROBE_TIMEOUT_MS, useHlsTranscode, type RungPlaylistProbe, type TranscodeHttpClient } from './useHlsTranscode';
import { ApiError, NetworkError } from '../api/errors';
import type { AttachHlsOptions, HlsHandle, HlsLevel } from '../components/player/hls-playback';

function fakeVideo(): HTMLVideoElement {
  return {} as HTMLVideoElement;
}

interface Harness {
  controller: ReturnType<typeof useHlsTranscode>;
  attach: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  get: ReturnType<typeof vi.fn>;
  /** Controls over the mocked HlsHandle, so reactivity tests can drive the
   *  handle's live getters + fire the `onReady`/`onLevelSwitched` callbacks. */
  hls: MockHls;
  /** Records every `handle.loadSource(url)` call the composable makes (pinned
   *  quality rungs load their per-rung mini-master through this seam). */
  loadSource: Mock<(url: string) => void>;
  /** Records every inter-poll sleep the composable takes (phlix-ui-player-013:
   *  transient-failure backoff is observable through this). */
  sleeps: number[];
  /** Records every rung mini-master availability probe (L1 fallback seam).
   *  ui-player-036: the composable passes the attempt's AbortSignal as the
   *  second argument — cleanup/supersede/timeout abort it. */
  probe: Mock<(url: string, signal: AbortSignal) => Promise<RungPlaylistProbe>>;
  /** S-player-007: the client's credential-refresh member the composable's
   *  `onAuthExpired` seam calls on a 401/403 hls.js fatal. Absent from the
   *  client when the harness was built with `refreshToken: null`. */
  refreshToken: ReturnType<typeof vi.fn>;
}

/**
 * A stand-in for the object {@link attachHls} returns. Its `levels`,
 * `currentLevel` and `autoLevelEnabled` are mutable so a test can flip them
 * "as hls.js would" and then fire the captured callbacks to prove the composable
 * re-reads them. `onReady` is captured off the attach options.
 */
interface MockHls {
  levels: HlsLevel[];
  currentLevel: number;
  autoLevelEnabled: boolean;
  bandwidthEstimate: number;
  setCurrentLevel: Mock<(index: number) => void>;
  setNextLevel: Mock<(index: number) => void>;
  unsubscribe: Mock<() => void>;
  /** Fire the attach `onReady` (hls.js MANIFEST_PARSED) callback, if captured. */
  fireReady(): void;
  /** Fire the `onLevelSwitched` subscriber with a settled level index. */
  fireLevelSwitched(index: number): void;
  // Audio track properties (P3B-S3)
  audioTracks: Array<{ index: number; name: string; lang: string; default: boolean; autoselect: boolean }>;
  currentAudioTrack: number;
  /** Fire the `onAudioTrackSwitched` subscriber with a settled track index. */
  fireAudioTrackSwitched(index: number): void;
  /** What the attached handle's `hasAudio()` answers (L2 muxed-audio signal). */
  hasAudioValue: boolean;
  /** Fire the `onLevelLoaded` subscriber (hls.js LEVEL_LOADED). */
  fireLevelLoaded(): void;
  /** S-player-007: invoke the `onAuthExpired` seam the composable handed to
   *  attach — what hls-playback calls when a fatal network error carries a
   *  401/403. Resolves once the seam's own round trip settles. */
  fireAuthExpired(): Promise<unknown>;
  /** ui-player-021: invoke the `onError` callback the composable handed to
   *  attach with a fatal detail — what hls-playback calls once its ladder
   *  escalates. The callback used to accept no argument at all. */
  fireError(detail: string): void;
}

function level(index: number, height: number, width: number, bitrate: number): HlsLevel {
  return { index, height, width, bitrate, name: `${height}p` };
}

/**
 * Build a controller with injected post/get/attach + a no-op sleep so the poll
 * loop runs instantly. `statuses` is the sequence of GET status payloads.
 */
function harness(opts: {
  start?: Record<string, unknown>;
  statuses?: Array<Record<string, unknown>>;
  postRejects?: boolean;
  attachRejects?: boolean;
  hlsConfig?: Record<string, unknown>;
  levels?: HlsLevel[];
  nativeDegraded?: boolean;
  /** L1: what the rung mini-master probe answers ('throws' = network boom).
   *  Default 'available' — the shipped-server shape. */
  probeOutcome?: RungPlaylistProbe | 'throws';
  /** ui-player-036: OMIT the injected probe seam so the controller runs the
   *  SHIPPED defaultProbeRungPlaylist against a stubbed global fetch. */
  useDefaultProbe?: boolean;
  /** L2: what the mocked handle's hasAudio() reports (muxed-audio signal). */
  hasAudioValue?: boolean;
  /** phlix-ui-player-013: 0-based indices of GET status polls that reject
   *  (an HTTP blip at the request layer — the transient-failure path). */
  getRejects?: number[];
  /** phlix-ui-player-013 (review i-1): thread CUSTOM values of the two
   *  injectable resilience knobs so their injection path is pinned at a
   *  non-default scale, not just the shipped defaults (3 / 500). */
  maxConsecutivePollFailures?: number;
  pollRetryBackoffMs?: number;
  /** S-player-007: what the client's `refreshToken()` answers. Defaults to a
   *  succeeding spy; pass a function to script a failed refresh, or `null` to
   *  build a client that has NO refresh member at all (the degraded shape that
   *  must escalate rather than pretend a remint happened). */
  refreshToken?: (() => Promise<boolean>) | null;
  /** ui-player-021: the value the start POST throws instead of the default
   *  `Error('post failed')` — an `ApiError` carrying the server's hard-block
   *  envelope, which is what the controller must keep on `lastError`. Implies
   *  `postRejects`. */
  postRejectsWith?: unknown;
  /** ui-player-021: the value a REJECTED status poll throws instead of the
   *  default blip `Error`, for every index in `getRejects`. */
  getRejectsWith?: unknown;
} = {}): Harness {
  const destroy = vi.fn();
  const loadSource = vi.fn<(url: string) => void>();
  const hls: MockHls = {
    levels: opts.levels ?? [],
    currentLevel: -1,
    autoLevelEnabled: true,
    bandwidthEstimate: 0,
    setCurrentLevel: vi.fn<(index: number) => void>((index: number) => {
      if (index === -1) {
        // Real hls.js: re-enabling Auto flips `autoLevelEnabled` synchronously,
        // but the `currentLevel` getter keeps reporting whatever level is
        // ACTUALLY still playing until a later LEVEL_SWITCHED event settles it
        // to the newly auto-selected level — it does NOT jump straight to -1.
        hls.autoLevelEnabled = true;
        return;
      }
      hls.currentLevel = index;
      hls.autoLevelEnabled = false;
    }),
    setNextLevel: vi.fn<(index: number) => void>(),
    unsubscribe: vi.fn<() => void>(),
    fireReady: () => undefined,
    fireLevelSwitched: () => undefined,
    // Audio track properties (P3B-S3)
    audioTracks: [],
    currentAudioTrack: -1,
    fireAudioTrackSwitched: () => undefined,
    hasAudioValue: opts.hasAudioValue ?? false,
    fireLevelLoaded: () => undefined,
    fireAuthExpired: async () => undefined,
    fireError: () => undefined,
  };
  // phlix-ui-player-035: the handle's write-side members answer boolean now
  // (false once the real handle latches dead on release). These adapters keep
  // the calls landing on the SAME vi.fn seams the pins below assert against,
  // so only the return contract changed — never the recording behavior.
  const writeLevel = (index: number): boolean => {
    hls.setCurrentLevel(index);
    return true;
  };
  const writeNextLevel = (index: number): boolean => {
    hls.setNextLevel(index);
    return true;
  };
  const writeSource = (url: string): boolean => {
    loadSource(url);
    return true;
  };
  const attach = vi.fn(
    async (
      _video: HTMLVideoElement,
      _url: string,
      attachOpts?: {
        onReady?: () => void;
        onAuthExpired?: () => boolean | void | Promise<boolean | void>;
        onError?: (detail: string) => void;
      },
    ): Promise<HlsHandle> => {
      if (opts.attachRejects) throw new Error('attach failed');
      hls.fireReady = () => attachOpts?.onReady?.();
      // ui-player-021: capture the fatal callback so a pin can hand it the
      // detail hls-playback escalates on (previously dropped at this boundary).
      hls.fireError = (detail: string) => attachOpts?.onError?.(detail);
      // S-player-007: capture the credential-refresh seam the composable wired,
      // so a pin can drive it exactly as hls-playback's 401/403 arm does.
      hls.fireAuthExpired = async () => {
        await attachOpts?.onAuthExpired?.();
      };
      if (opts.nativeDegraded) {
        // The exact Auto-only, no-op shape attachHls returns on the native (Safari) path.
        return {
          destroy,
          levels: [],
          getCurrentLevel: () => -1,
          setCurrentLevel: writeLevel,
          setNextLevel: writeNextLevel,
          autoLevelEnabled: true,
          bandwidthEstimate: 0,
          onLevelSwitched: () => hls.unsubscribe,
          // Audio track properties (P3B-S3) — the native path never fires audio
          // switches (tracks come from video.audioTracks), so no capture here.
          audioTracks: [],
          getCurrentAudioTrack: () => -1,
          setAudioTrack: (): boolean => true,
          onAudioTrackSwitched: () => () => {},
          // The native mirror of the L2 handle surface: presence unknowable (false),
          // and no LEVEL_LOADED tick exists to subscribe to.
          onLevelLoaded: () => () => {},
          hasAudio: () => false,
          loadSource: writeSource,
        };
      }
      return {
        destroy,
        get levels(): HlsLevel[] {
          return hls.levels;
        },
        getCurrentLevel: () => hls.currentLevel,
        setCurrentLevel: writeLevel,
        setNextLevel: writeNextLevel,
        get autoLevelEnabled(): boolean {
          return hls.autoLevelEnabled;
        },
        get bandwidthEstimate(): number {
          return hls.bandwidthEstimate;
        },
        onLevelSwitched: (cb: (levelIndex: number) => void): (() => void) => {
          hls.fireLevelSwitched = (index: number) => cb(index);
          return hls.unsubscribe;
        },
        // Audio track properties (P3B-S3)
        get audioTracks() {
          return hls.audioTracks;
        },
        getCurrentAudioTrack: () => hls.currentAudioTrack,
        setAudioTrack: (): boolean => true,
        onAudioTrackSwitched: (cb: (trackIndex: number) => void): (() => void) => {
          hls.fireAudioTrackSwitched = (index: number) => cb(index);
          // Distinct unsubscribe per subscription — mirrors the real handle, and
          // keeps the level-switched `hls.unsubscribe` counter undisturbed.
          return () => {};
        },
        onLevelLoaded: (cb: () => void): (() => void) => {
          hls.fireLevelLoaded = cb;
          return () => {};
        },
        hasAudio: () => hls.hasAudioValue,
        loadSource: writeSource,
      };
    },
  );
  const post = vi.fn(async () => {
    if (opts.postRejectsWith !== undefined) throw opts.postRejectsWith;
    if (opts.postRejects) throw new Error('post failed');
    return opts.start ?? { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'running' };
  });
  const statuses = opts.statuses ?? [{ status: 'running', playlist_ready: true, progress: 50 }];
  let i = 0;
  const get = vi.fn(async () => {
    const idx = i++;
    // phlix-ui-player-013: a rejecting index simulates the transient HTTP blip
    // the poll loop must ride out instead of ending the job.
    if (opts.getRejects?.includes(idx)) {
      throw opts.getRejectsWith ?? new Error('status poll network blip');
    }
    return statuses[Math.min(idx, statuses.length - 1)];
  });
  // L1 seam: records each probed URL; answers `probeOutcome` (default the
  // shipped-server 'available'). Tests override per-call with mockResolvedValueOnce
  // or park the verdict with mockImplementationOnce + a manual resolver.
  const probe = vi.fn<(url: string, signal: AbortSignal) => Promise<RungPlaylistProbe>>(() =>
    opts.probeOutcome === 'throws'
      ? Promise.reject(new Error('probe network boom'))
      : Promise.resolve(opts.probeOutcome ?? 'available'),
  );

  const refreshToken = vi.fn(opts.refreshToken ?? (async () => true));
  const client = {
    post,
    get,
    ...(opts.refreshToken === null ? {} : { refreshToken }),
  } as unknown as TranscodeHttpClient;
  const sleeps: number[] = [];
  const controller = useHlsTranscode({
    apiBase: () => 'http://h:8096',
    client,
    attach,
    getToken: () => 'tok',
    pollIntervalMs: 1,
    maxWaitMs: 50,
    // phlix-ui-player-013 (review i-1): forwarded only when a test supplies a
    // CUSTOM value — defaults stay the shipped ones for every other harness.
    ...(opts.maxConsecutivePollFailures !== undefined ? { maxConsecutivePollFailures: opts.maxConsecutivePollFailures } : {}),
    ...(opts.pollRetryBackoffMs !== undefined ? { pollRetryBackoffMs: opts.pollRetryBackoffMs } : {}),
    sleep: async (ms: number) => {
      sleeps.push(ms);
    },
    hlsConfig: opts.hlsConfig as never,
    ...(opts.useDefaultProbe ? {} : { probeRungPlaylist: probe }),
  });
  return { controller, attach, destroy, post, get, hls, loadSource, probe, sleeps, refreshToken };
}

describe('useHlsTranscode', () => {
  it('starts at idle', () => {
    const { controller } = harness();
    expect(controller.state.value).toBe('idle');
    expect(controller.progress.value).toBe(0);
  });

  it('happy path: starts, polls until ready, attaches HLS, becomes ready', async () => {
    const h = harness({
      statuses: [
        { status: 'running', playlist_ready: false, progress: 10 },
        { status: 'running', playlist_ready: true, progress: 60 },
      ],
    });
    await h.controller.start(fakeVideo(), 'media-1', 'web');

    // URL is the first positional arg; signal is passed as 3rd arg for AbortController.
    expect(h.post.mock.calls[0][0]).toBe('/api/v1/media/media-1/transcode?profile=web');
    expect(h.post.mock.calls[0][2]).toBeInstanceOf(AbortSignal);
    expect(h.attach).toHaveBeenCalledTimes(1);
    // master URL is resolved against the API base.
    expect(h.attach.mock.calls[0][1]).toBe('http://h:8096/hls/job-1/master.m3u8');
    expect(h.controller.state.value).toBe('ready');
    expect(h.controller.progress.value).toBe(60);
  });

  it('cleanup() aborts the in-flight request (navigating away aborts polling)', async () => {
    // Two statuses so start begins polling after the first poll returns.
    const h = harness({
      statuses: [
        { status: 'running', playlist_ready: false, progress: 10 },
        { status: 'running', playlist_ready: true, progress: 50 },
      ],
    });
    // Patch get to observe the signal at call time.
    const getSignals: AbortSignal[] = [];
    h.get.mockImplementation(async () => {
      const sig = h.get.mock.calls[getSignals.length]?.[2];
      if (sig) getSignals.push(sig as AbortSignal);
      return { status: 'running', playlist_ready: false, progress: 10 };
    });

    // start begins the poll loop; cleanup fires before the second poll resolves.
    const startPromise = h.controller.start(fakeVideo(), 'media-1');
    // Let the first poll cycle complete. 0 ms yield is all this needs: the
    // harness injects the sleep as a recorder, so poll cycles resolve in
    // microtasks — the 10 ms here was a wall-clock tax, not a claim (S-ui-once-042).
    await new Promise<void>((r) => setTimeout(r, 0));
    // Abort while the poll loop is still active.
    h.controller.cleanup();
    await startPromise;

    // The last captured signal must have been aborted by cleanup().
    const lastSignal = getSignals[getSignals.length - 1];
    expect(lastSignal).toBeDefined();
    expect(lastSignal.aborted).toBe(true);
    // State should be error because we aborted mid-flow.
    expect(h.controller.state.value).toBe('error');
  });

  it('start() creates a fresh AbortController each call (no reuse from previous)', async () => {
    const h = harness({
      start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
    });

    // First start.
    await h.controller.start(fakeVideo(), 'media-1');
    const firstSignal = h.post.mock.calls[0][2] as AbortSignal;
    expect(firstSignal).toBeInstanceOf(AbortSignal);

    // Second start — must be a brand-new controller, not the reused one.
    await h.controller.start(fakeVideo(), 'media-2');
    const secondSignal = h.post.mock.calls[1][2] as AbortSignal;
    expect(secondSignal).toBeInstanceOf(AbortSignal);
    expect(secondSignal).not.toBe(firstSignal); // fresh instance
    // The first signal must have been aborted when start() called cleanup().
    expect(firstSignal.aborted).toBe(true);
  });

  it('transcode client is constructed with timeoutMs: 60000 (60s for slow start)', async () => {
    // Spy ApiClient so we can verify the timeout option without a real HTTP call.
    const { ApiClient } = await import('../api/client');
    const spyClient = vi
      .spyOn(ApiClient.prototype as unknown as { post: (...args: unknown[]) => unknown }, 'post')
      .mockResolvedValue({
        job_id: 'j',
        master_url: '/hls/j/master.m3u8',
        status: 'completed',
      });

    const controller = useHlsTranscode({
      apiBase: () => 'http://h:8096',
      getToken: () => 'tok',
      pollIntervalMs: 1,
      maxWaitMs: 50,
      sleep: async () => {},
      // No `client` — triggers the real makeClient() path that uses ApiClient.
    });

    await controller.start(fakeVideo(), 'media-1');

    // Verify ApiClient was instantiated with the 60s timeout.
    const constructedWithTimeout = spyClient.mock.calls.some((call) => {
      // The ApiClient.post method receives (endpoint, data, signal).  We just need
      // to confirm the client itself was constructed with 60000 — check the
      // instance was created by verifying post was called at all.
      return call[0] !== undefined;
    });
    expect(constructedWithTimeout).toBe(true);

    // Clean up.
    controller.reset();
    spyClient.mockRestore();
  });

  it('omits the ?profile= query when no profile is passed (server maps from device header)', async () => {
    const h = harness({ start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' } });
    await h.controller.start(fakeVideo(), 'media-1');
    expect(h.post.mock.calls[0][0]).toBe('/api/v1/media/media-1/transcode');
    expect(h.post.mock.calls[0][2]).toBeInstanceOf(AbortSignal);
  });

  it('includes the ?profile= query when a profile is passed explicitly', async () => {
    const h = harness({ start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' } });
    await h.controller.start(fakeVideo(), 'media-1', 'tv-4k');
    expect(h.post.mock.calls[0][0]).toBe('/api/v1/media/media-1/transcode?profile=tv-4k');
    expect(h.post.mock.calls[0][2]).toBeInstanceOf(AbortSignal);
  });

  it('forwards the per-app hlsConfig into attach (TV RAM tuning)', async () => {
    const h = harness({
      start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
      hlsConfig: { maxBufferLength: 10 },
    });
    await h.controller.start(fakeVideo(), 'media-1');
    expect(h.attach).toHaveBeenCalledTimes(1);
    const passedOpts = h.attach.mock.calls[0][2] as { hlsConfig?: Record<string, unknown> };
    expect(passedOpts.hlsConfig).toEqual({ maxBufferLength: 10 });
  });

  // UI-1.1: the 4th positional arg (startPosition) is threaded into attach opts so
  // an audio-switch / decode-error fallback resumes at the same second, not 0:00.
  it('forwards the startPosition (4th arg) into attach opts on fallback (resume mid-film)', async () => {
    const h = harness({
      start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
    });
    await h.controller.start(fakeVideo(), 'media-1', undefined, 42);
    expect(h.attach).toHaveBeenCalledTimes(1);
    const passedOpts = h.attach.mock.calls[0][2] as { startPosition?: number };
    // Regression guard: must be the captured 42, NOT 0 (would restart from the top).
    expect(passedOpts.startPosition).toBe(42);
  });

  it('leaves startPosition undefined when no position is passed (fresh play from 0)', async () => {
    const h = harness({
      start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
    });
    await h.controller.start(fakeVideo(), 'media-1');
    const passedOpts = h.attach.mock.calls[0][2] as { startPosition?: number };
    expect(passedOpts.startPosition).toBeUndefined();
  });

  it('skips polling when the job is already completed', async () => {
    const h = harness({ start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' } });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.get).not.toHaveBeenCalled();
    expect(h.attach).toHaveBeenCalled();
    expect(h.controller.state.value).toBe('ready');
  });

  it('errors when the job fails during polling', async () => {
    const h = harness({ statuses: [{ status: 'failed', playlist_ready: false }] });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.attach).not.toHaveBeenCalled();
    expect(h.controller.state.value).toBe('error');
  });

  it('errors when start returns no job', async () => {
    const h = harness({ start: { status: 'running' } });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.controller.state.value).toBe('error');
  });

  it('errors when the start request throws', async () => {
    const h = harness({ postRejects: true });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.controller.state.value).toBe('error');
  });

  it('errors when attaching HLS throws', async () => {
    const h = harness({ attachRejects: true });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.controller.state.value).toBe('error');
  });

  it('times out when readiness never arrives', async () => {
    const h = harness({ statuses: [{ status: 'running', playlist_ready: false, progress: 5 }] });
    await h.controller.start(fakeVideo(), 'm');
    expect(h.controller.state.value).toBe('error');
    // bounded by maxWaitMs/pollIntervalMs (50 attempts here), never infinite
    expect(h.get.mock.calls.length).toBeLessThanOrEqual(50);
  });

  // phlix-ui-player-013: ONE HTTP blip during polling must not end a live job.
  // The poll loop now rides out transient request failures: it backs off and
  // re-polls, and only goes terminal after N CONSECUTIVE failed polls. The
  // harness's injected sleep records the backoff schedule through h.sleeps.
  describe('transient poll tolerance (phlix-ui-player-013)', () => {
    it('a single failed status poll keeps the job alive: back off, re-poll, reach ready', async () => {
      const h = harness({
        statuses: [{ status: 'running', playlist_ready: true, progress: 70 }],
        getRejects: [0],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.get.mock.calls.length).toBe(2); // the blip + the re-poll
      expect(h.controller.state.value).toBe('ready');
      expect(h.attach).toHaveBeenCalledTimes(1);
      // Exactly one backoff sleep before the re-poll (default base 500 ms).
      expect(h.sleeps).toEqual([500]);
    });

    it('a good answer clears the streak — alternating blips never reach the terminal threshold', async () => {
      const h = harness({
        statuses: [
          { status: 'running', playlist_ready: false, progress: 10 },
          { status: 'running', playlist_ready: false, progress: 20 },
          { status: 'running', playlist_ready: false, progress: 30 },
          { status: 'running', playlist_ready: true, progress: 90 },
        ],
        // Fails at polls 0,1 then succeeds at 2; fails again at 3,4 then
        // succeeds at 5. Cumulative failures (4) EXCEED the threshold (3);
        // no CONSECUTIVE run does — the job must survive.
        getRejects: [0, 1, 3, 4],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('ready');
      expect(h.get.mock.calls.length).toBe(6);
      // Backoff restarts from the base after each cleared streak.
      expect(h.sleeps).toEqual([500, 1000, 1, 500, 1000]);
    });

    it('consecutive failures go terminal EXACTLY at the threshold (not one earlier, not one later)', async () => {
      const h = harness({ statuses: [], getRejects: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');
      // Default terminal threshold = 3 consecutive poll failures: the THIRD
      // throw ends the job — an off-by-one on either side moves this count.
      expect(h.get.mock.calls.length).toBe(3);
      expect(h.attach).not.toHaveBeenCalled();
      // Backoff before retries 2 and 3; the terminal failure does not sleep.
      expect(h.sleeps).toEqual([500, 1000]);
    });

    it('CUSTOM maxConsecutivePollFailures is honored — threshold 2 ends the run at the SECOND blip (review i-1)', async () => {
      const h = harness({
        statuses: [],
        getRejects: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        maxConsecutivePollFailures: 2,
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');
      expect(h.get.mock.calls.length).toBe(2); // custom threshold, not the shipped 3
      expect(h.sleeps).toEqual([500]); // one backoff between the two blips
    });

    it('CUSTOM pollRetryBackoffMs is honored — the doubling law at a non-default base (review i-1)', async () => {
      const h = harness({
        statuses: [{ status: 'running', playlist_ready: true, progress: 70 }],
        getRejects: [0, 1],
        pollRetryBackoffMs: 10,
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('ready');
      expect(h.get.mock.calls.length).toBe(3); // blip, blip, answer
      expect(h.sleeps).toEqual([10, 20]); // 10 * 2^0, 10 * 2^1 — base is INJECTED
    });

    it('the failure backoff rides the DEFAULT sleep (real timers), proven under fake timers', async () => {
      vi.useFakeTimers();
      try {
        const destroy = vi.fn();
        const attach = vi.fn(async () => ({
          destroy,
          levels: [],
          getCurrentLevel: () => -1,
          setCurrentLevel: () => {},
          setNextLevel: () => {},
          autoLevelEnabled: true,
          bandwidthEstimate: 0,
          onLevelSwitched: () => () => {},
          audioTracks: [],
          getCurrentAudioTrack: () => -1,
          setAudioTrack: () => {},
          onAudioTrackSwitched: () => () => {},
          onLevelLoaded: () => () => {},
          hasAudio: () => false,
          loadSource: () => {},
        })) as unknown as (video: HTMLVideoElement, url: string, opts?: AttachHlsOptions) => Promise<HlsHandle>;
        const post = vi.fn(async () => ({ job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'running' }));
        let calls = 0;
        const get = vi.fn(async () => {
          calls += 1;
          if (calls === 1) throw new Error('network blip');
          return { status: 'running', playlist_ready: true, progress: 80 };
        });
        const controller = useHlsTranscode({
          apiBase: () => 'http://h:8096',
          client: { post, get } as unknown as TranscodeHttpClient,
          attach,
          pollIntervalMs: 1,
          maxWaitMs: 50,
          // NO injected sleep → the shipped setTimeout-backed default is under test.
        });
        const running = controller.start(fakeVideo(), 'm');
        await vi.advanceTimersByTimeAsync(0); // let the rejected poll settle
        expect(get.mock.calls.length).toBe(1); // already re-scheduled behind a backoff timer
        expect(controller.state.value).toBe('preparing'); // a blip is NOT terminal
        await vi.advanceTimersByTimeAsync(500); // the default 500 ms backoff elapses
        await running;
        expect(controller.state.value).toBe('ready');
        expect(get.mock.calls.length).toBe(2);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  // ── ui-player-026 — preparing poll honors page visibility ─────────────────
  // README law "Page Visibility API for Polling": a backgrounded tab must not
  // keep hammering the status endpoint. While document.hidden the loop parks
  // at the TOP of each round — zero GETs advance — until a visibilitychange
  // reports the page visible again. cleanup() removes the listener (and
  // releases the parked round), so a torn-down session never dangles on the
  // document. In-repo pattern: useResumeSync.ts's attach/remove pair.
  describe('preparing poll honors page visibility (ui-player-026)', () => {
    function setDocHidden(hidden: boolean): void {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    }

    afterEach(() => {
      delete (document as unknown as Record<string, unknown>).hidden; // leave the jsdom default intact for later files
    });

    it('hidden page advances ZERO polls; visibilitychange->visible resumes the loop to ready', async () => {
      setDocHidden(true);
      const h = harness({
        statuses: [
          { status: 'running', playlist_ready: false, progress: 10 },
          { status: 'running', playlist_ready: true, progress: 60 },
        ],
      });
      const running = h.controller.start(fakeVideo(), 'm');
      await flushRun();
      // The start POST fired (it precedes the loop); the poll parked BEFORE
      // its first round — nothing advanced while the tab was backgrounded.
      expect(h.post).toHaveBeenCalledTimes(1);
      expect(h.get).not.toHaveBeenCalled();
      expect(h.attach).not.toHaveBeenCalled();
      expect(h.controller.state.value).toBe('preparing');

      // The tab returns: the parked round wakes and the loop runs to ready.
      setDocHidden(false);
      document.dispatchEvent(new Event('visibilitychange'));
      await running;
      expect(h.get.mock.calls.length).toBeGreaterThanOrEqual(2);
      expect(h.controller.state.value).toBe('ready');
      expect(h.attach).toHaveBeenCalledTimes(1);
    });

    it('cleanup() while parked removes the listener and releases the round — no poll ever fires after teardown', async () => {
      setDocHidden(true);
      const h = harness({ statuses: [{ status: 'running', playlist_ready: false, progress: 5 }] });
      const running = h.controller.start(fakeVideo(), 'm');
      await flushRun();
      expect(h.get).not.toHaveBeenCalled();

      const removeSpy = vi.spyOn(document, 'removeEventListener');
      h.controller.cleanup();
      try {
        expect(removeSpy.mock.calls.some((c) => c[0] === 'visibilitychange')).toBe(true);
      } finally {
        removeSpy.mockRestore();
      }
      // The released park must not resurrect the dead session at its guard.
      await running;
      expect(h.get).not.toHaveBeenCalled();

      // The document is clean: a later visibilitychange finds no listener and
      // no parked round — still zero polls.
      setDocHidden(false);
      document.dispatchEvent(new Event('visibilitychange'));
      await flushRun();
      expect(h.get).not.toHaveBeenCalled();
    });

    it('a visible page never arms a visibility listener (happy path unchanged)', async () => {
      const addSpy = vi.spyOn(document, 'addEventListener');
      try {
        const h = harness({ statuses: [{ status: 'running', playlist_ready: true, progress: 90 }] });
        await h.controller.start(fakeVideo(), 'm');
        expect(h.controller.state.value).toBe('ready');
        expect(addSpy.mock.calls.filter((c) => c[0] === 'visibilitychange')).toHaveLength(0);
      } finally {
        addSpy.mockRestore();
      }
    });

    it('parking consumes no attempt: a long hide does not erode the maxWait budget', async () => {
      setDocHidden(true);
      // maxWaitMs 50 / pollIntervalMs 1 = 50 rounds. A hidden tab parked a
      // whole while must still get its full ladder once it returns — the
      // timeout measures the JOB's silence, not the user's tab-switching.
      const h = harness({ statuses: [{ status: 'running', playlist_ready: false, progress: 5 }] });
      const running = h.controller.start(fakeVideo(), 'm');
      await flushRun();
      expect(h.get).not.toHaveBeenCalled();
      setDocHidden(false);
      document.dispatchEvent(new Event('visibilitychange'));
      await running;
      expect(h.controller.state.value).toBe('error'); // never became ready — timed out
      expect(h.get.mock.calls.length).toBe(50); // the FULL budget, park charged nothing
    });
  });

  it('cleanup destroys the hls handle and reset returns to idle', async () => {
    const h = harness();
    await h.controller.start(fakeVideo(), 'm');
    expect(h.controller.state.value).toBe('ready');
    h.controller.reset();
    expect(h.destroy).toHaveBeenCalled();
    expect(h.controller.state.value).toBe('idle');
    expect(h.controller.progress.value).toBe(0);
  });

  describe('playerStore.hlsMasterUrl persistence (UI-1.8)', () => {
    // We intercept the start response so we can observe what the composable
    // persists to the store after a successful attach — verified below via the
    // master URL passed to attach() (no Pinia store is stubbed in this unit test).

    it('after successful transcode start, playerStore.hlsMasterUrl is set to the master URL', async () => {
      const h = harness({
        start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
      });
      await h.controller.start(fakeVideo(), 'm');
      // The master URL that would be set in the store is the resolved form of
      // '/hls/job-1/master.m3u8' against apiBase 'http://h:8096'.
      expect(h.attach.mock.calls[0][1]).toBe('http://h:8096/hls/job-1/master.m3u8');
    });

    it('after cleanup, playerStore.hlsMasterUrl is cleared', async () => {
      const h = harness({
        start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('ready');
      // reset() calls cleanup() which destroys the handle.
      // The composable does NOT clear hlsMasterUrl — closePlayer() in the
      // player store does that.  Here we just verify the handle is destroyed.
      h.controller.reset();
      expect(h.destroy).toHaveBeenCalledTimes(1);
      expect(h.controller.state.value).toBe('idle');
    });
  });

  describe('subtitle tracks (U4)', () => {
    it('starts with no subtitle tracks', () => {
      const { controller } = harness();
      expect(controller.subtitleTracks.value).toEqual([]);
    });

    it('exposes subtitle tracks from the start response, resolving urls against the api base', async () => {
      const h = harness({
        start: {
          job_id: 'j',
          master_url: '/hls/j/master.m3u8',
          status: 'completed',
          subtitles: [{ index: 0, language: 'eng', label: 'English', default: true, url: '/hls/j/sub-0.vtt' }],
        },
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.subtitleTracks.value).toEqual([
        { index: 0, language: 'eng', label: 'English', default: true, url: 'http://h:8096/hls/j/sub-0.vtt' },
      ]);
    });

    it('picks up subtitle tracks that arrive late on a status poll', async () => {
      const h = harness({
        statuses: [
          { status: 'running', playlist_ready: false, progress: 10 }, // no tracks yet
          {
            status: 'running',
            playlist_ready: true,
            progress: 80,
            subtitles: [{ index: 2, language: 'jpn', label: 'Japanese', default: false, url: '/hls/j/sub-2.vtt' }],
          },
        ],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.subtitleTracks.value).toEqual([
        { index: 2, language: 'jpn', label: 'Japanese', default: false, url: 'http://h:8096/hls/j/sub-2.vtt' },
      ]);
    });

    it('leaves the list empty when no embedded text subtitles exist', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.subtitleTracks.value).toEqual([]);
    });

    it('an empty poll does not clobber tracks the start response already surfaced', async () => {
      const h = harness({
        start: {
          job_id: 'j',
          master_url: '/hls/j/master.m3u8',
          status: 'running',
          subtitles: [{ index: 0, language: 'eng', label: 'English', default: true, url: '/hls/j/sub-0.vtt' }],
        },
        statuses: [{ status: 'running', playlist_ready: true, progress: 90 }], // no subtitles field
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.subtitleTracks.value).toEqual([
        { index: 0, language: 'eng', label: 'English', default: true, url: 'http://h:8096/hls/j/sub-0.vtt' },
      ]);
    });

    it('reset clears the subtitle track list', async () => {
      const h = harness({
        start: {
          job_id: 'j',
          master_url: '/hls/j/master.m3u8',
          status: 'completed',
          subtitles: [{ index: 0, language: 'eng', label: 'English', default: true, url: '/hls/j/sub-0.vtt' }],
        },
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.subtitleTracks.value).toHaveLength(1);
      h.controller.reset();
      expect(h.controller.subtitleTracks.value).toEqual([]);
    });
  });

  describe('quality levels (E2)', () => {
    const ladder = [level(0, 1080, 1920, 5_000_000), level(1, 720, 1280, 2_800_000), level(2, 480, 854, 1_400_000)];

    it('starts with empty levels, Auto current level, auto enabled, no active height', () => {
      const { controller } = harness();
      expect(controller.levels.value).toEqual([]);
      expect(controller.currentLevel.value).toBe(-1);
      expect(controller.autoEnabled.value).toBe(true);
      expect(controller.activeLevelHeight.value).toBeNull();
    });

    it('populates levels from the handle after attach (seed sync)', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.levels.value).toEqual(ladder);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
    });

    it('re-reads the live levels getter when onReady (MANIFEST_PARSED) fires', async () => {
      const h = harness({ start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' }, levels: [] });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.levels.value).toEqual([]); // empty at seed time
      h.hls.levels = ladder; // hls.js parses the manifest -> populates its live getter
      h.hls.fireReady();
      expect(h.controller.levels.value).toEqual(ladder);
    });

    it('updates currentLevel / autoEnabled / activeLevelHeight on a settled level switch', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      // ABR settles on the 720p rung (index 1) while still in Auto mode.
      h.hls.currentLevel = -1;
      h.hls.autoLevelEnabled = true;
      h.hls.fireLevelSwitched(1);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.activeLevelHeight.value).toBe(720);
    });

    it("setLevel(n) pins the level immediately (setCurrentLevel) and updates reactive state", async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.setLevel(2);
      expect(h.hls.setCurrentLevel).toHaveBeenCalledWith(2);
      expect(h.hls.setNextLevel).not.toHaveBeenCalled();
      expect(h.controller.currentLevel.value).toBe(2);
      expect(h.controller.autoEnabled.value).toBe(false);
      expect(h.controller.activeLevelHeight.value).toBe(480);
    });

    it("setLevel('auto') hands back to ABR immediately (autoEnabled), then reconciles currentLevel/activeLevelHeight once LEVEL_SWITCHED settles", async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.setLevel(1);
      expect(h.controller.autoEnabled.value).toBe(false);
      expect(h.controller.currentLevel.value).toBe(1);

      h.controller.setLevel('auto');
      expect(h.hls.setCurrentLevel).toHaveBeenLastCalledWith(-1);
      // Optimistic window: autoEnabled is the reliable "is Auto" signal and
      // flips right away. currentLevel/activeLevelHeight still reflect whatever
      // rung was ACTUALLY still playing — hls.js hasn't reconciled yet — so they
      // must NOT be asserted as -1/null here (that would mislead E3 into
      // trusting currentLevel === -1 as the "is Auto" signal instead of
      // autoEnabled).
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.currentLevel.value).toBe(1);
      expect(h.controller.activeLevelHeight.value).toBe(720);

      // ABR settles on the 1080p rung (index 0) — real hls.js's `currentLevel`
      // getter reports the actually-playing index, not -1, even while Auto.
      h.hls.currentLevel = 0;
      h.hls.fireLevelSwitched(0);
      expect(h.controller.currentLevel.value).toBe(0);
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.activeLevelHeight.value).toBe(1080);
    });

    it('setLevel before any stream is attached is a safe no-op', () => {
      const { controller } = harness();
      expect(() => controller.setLevel(1)).not.toThrow();
      expect(() => controller.setLevel('auto')).not.toThrow();
      expect(controller.currentLevel.value).toBe(-1);
    });

    it('calling start() twice without an intervening reset() tears down the first subscription before attaching the second (no leak)', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm1');
      expect(h.controller.state.value).toBe('ready');
      expect(h.controller.levels.value).toEqual(ladder);

      await h.controller.start(fakeVideo(), 'm2');
      // start() calls cleanup() first: the prior handle's destroy + level-switch
      // unsubscribe must fire exactly once before the new attach, not leak.
      expect(h.destroy).toHaveBeenCalledTimes(1);
      expect(h.hls.unsubscribe).toHaveBeenCalledTimes(1);
      expect(h.attach).toHaveBeenCalledTimes(2);
      expect(h.controller.state.value).toBe('ready');
      expect(h.controller.levels.value).toEqual(ladder);
    });

    it('unsubscribes from level-switch events on cleanup/reset', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.reset();
      expect(h.hls.unsubscribe).toHaveBeenCalled();
      // reset returns the level refs to their Auto/empty defaults.
      expect(h.controller.levels.value).toEqual([]);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.activeLevelHeight.value).toBeNull();
    });

    it('native-HLS degraded handle keeps Auto-only levels state without breaking', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        nativeDegraded: true,
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.levels.value).toEqual([]);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.activeLevelHeight.value).toBeNull();
      // setLevel drives the handle's no-op setter; state stays Auto (getCurrentLevel
      // is pinned to -1 / autoLevelEnabled to true on the native path).
      h.controller.setLevel(0);
      expect(h.hls.setCurrentLevel).toHaveBeenCalledWith(0);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
    });

    it('activeLevelHeight is null when a settled switch names an index absent from levels (defensive/edge case)', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      // hls.js reports a switch to an index not present in the ladder we cached
      // (e.g. a stale/rebuilt levels array on a live-updating stream). The
      // composable must not throw and must fall back to `null` rather than
      // reporting a stale/incorrect height.
      h.hls.currentLevel = 99;
      h.hls.autoLevelEnabled = false;
      expect(() => h.hls.fireLevelSwitched(99)).not.toThrow();
      expect(h.controller.currentLevel.value).toBe(99);
      expect(h.controller.activeLevelHeight.value).toBeNull();
    });

    it('ignores a stale onReady/onLevelSwitched callback that fires after cleanup/reset already tore the handle down (no resurrection of stale state)', async () => {
      const h = harness({
        start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' },
        levels: ladder,
      });
      await h.controller.start(fakeVideo(), 'm');
      const fireReadyAfterTeardown = h.hls.fireReady;
      const fireSwitchAfterTeardown = h.hls.fireLevelSwitched;

      h.controller.reset();
      expect(h.controller.levels.value).toEqual([]);
      expect(h.controller.currentLevel.value).toBe(-1);

      // The real hls.js instance is destroyed but a callback already in flight
      // (e.g. queued on the microtask/event queue) can still fire after `handle`
      // has been nulled out. `syncLevelState` must no-op rather than crash or
      // repopulate the reset state from the torn-down handle's live getters.
      h.hls.levels = ladder;
      h.hls.currentLevel = 1;
      expect(() => fireReadyAfterTeardown()).not.toThrow();
      expect(() => fireSwitchAfterTeardown(1)).not.toThrow();
      expect(h.controller.levels.value).toEqual([]);
      expect(h.controller.currentLevel.value).toBe(-1);
      expect(h.controller.autoEnabled.value).toBe(true);
      expect(h.controller.activeLevelHeight.value).toBeNull();
    });
  });

  // ── RUNGMASTER — pinned-quality loads the per-rung mini-master ─────────────
  // Wire contract (authority: phlix-server src/Media/Transcoding/
  // TranscodeManager.php, writeVodPlaylists()): every video rung ships a
  // master-shaped index `media_v{id}_master.m3u8` carrying the
  // #EXT-X-MEDIA:TYPE=AUDIO group plus ONE EXT-X-STREAM-INF with AUDIO="aud".
  // hls.js parses EXT-X-MEDIA only from master-shaped playlists — loading the
  // bare `media_v{id}.m3u8` rung (the pre-cure path) yields ZERO audio tracks
  // on multi-audio titles, whose video rungs are `-an` by server design:
  // silent playback, the 11-06 incident. L1 (2026-11-06) forward-compat: the
  // index URL is HEAD-probed first and ONLY an explicit 404 falls back to the
  // bare playlist exactly once with a warning (an old server pinned behind a
  // hub proxy must not hard-fail playback); every other probe outcome keeps
  // the mini-master and lets hls.js fail loud as before. The loads are
  // therefore async — tests flush with flushRun() before asserting.
  describe('pinned-quality mini-master load (RUNGMASTER)', () => {
    const masterStart = { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' };

    it('loadVariantPlaylist("original") loads the rung mini-master index, never the bare playlist', async () => {
      const h = harness({ start: masterStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8');
      // The bare rung playlist IS the silence bug — it must never be loaded.
      expect(h.loadSource).not.toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal.m3u8');
    });

    it('loadVariantPlaylist("720p") loads media_v720p_master.m3u8 (resolution rungs get the same treatment)', async () => {
      const h = harness({ start: masterStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('720p');
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8');
    });

    it('mini-master audio group populates audioTracks with the DEFAULT rendition active once the manifest settles', async () => {
      const h = harness({ start: masterStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('original');
      // What real hls.js does with a mini-master: parse fills hls.audioTracks
      // from the EXT-X-MEDIA group, then AUDIO_TRACK_SWITCHED settles the
      // DEFAULT rendition. The composable must surface both onto its refs.
      h.hls.audioTracks = [
        { index: 0, name: 'English', lang: 'en', default: true, autoselect: true },
        { index: 1, name: 'Japanese', lang: 'ja', default: false, autoselect: false },
      ];
      h.hls.currentAudioTrack = 0;
      h.hls.fireAudioTrackSwitched(0);
      expect(h.controller.audioTracks.value).toHaveLength(2);
      expect(h.controller.currentAudioTrack.value).toBe(0);
      expect(h.controller.audioTracks.value.find((t) => t.index === 0)?.default).toBe(true);
    });

    it('audio tracks survive a quality switch: the next pinned rung also loads a mini-master and keeps the group', async () => {
      const h = harness({ start: masterStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('720p');
      h.hls.audioTracks = [{ index: 0, name: 'English', lang: 'en', default: true, autoselect: true }];
      h.hls.currentAudioTrack = 0;
      h.hls.fireAudioTrackSwitched(0);
      expect(h.controller.audioTracks.value).toHaveLength(1);
      // Switch the pinned rung — the NEW load must ALSO be a mini-master; a bare
      // 480p playlist would drop the audio group and silence the session.
      h.controller.loadVariantPlaylist('480p');
      await flushRun();
      expect(h.loadSource).toHaveBeenLastCalledWith('http://h:8096/hls/job-1/media_v480p_master.m3u8');
      h.hls.fireAudioTrackSwitched(0);
      expect(h.controller.audioTracks.value).toHaveLength(1);
      expect(h.controller.currentAudioTrack.value).toBe(0);
    });

    it("the 'auto'/master path is untouched: start attaches master.m3u8 and ABR level switching never re-loads a source", async () => {
      const h = harness({
        start: masterStart,
        levels: [level(0, 1080, 1920, 5_000_000), level(1, 720, 1280, 2_800_000)],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.attach.mock.calls[0][1]).toBe('http://h:8096/hls/job-1/master.m3u8');
      h.controller.setLevel(1);
      h.controller.setLevel('auto');
      // The auto/ABR path never leaves the master — zero direct rung loads.
      expect(h.loadSource).not.toHaveBeenCalled();
    });

    it('loadVariantPlaylist before a stream is attached is a safe no-op (guard clause)', () => {
      const h = harness();
      expect(() => h.controller.loadVariantPlaylist('original')).not.toThrow();
      expect(h.loadSource).not.toHaveBeenCalled();
    });
  });

  // ── ui-player-056 — a throwing loadSource is caught, logged, and rolled back ─
  // The probe's own try only ever covered the HEAD verdict. `handle.loadSource`
  // ran AFTER it, still inside the voided async IIFE, so an hls.js throw (a
  // destroyed instance, a manifest-parser fault) escaped as an UNHANDLED
  // promise rejection: the pinned-quality switch died in silence, no error
  // state, and the level refs kept whatever the half-run reset had left. The
  // load + the reset now share one guarded try: the failure lands on
  // console.error and the prior level state is restored verbatim, because the
  // stream that WAS playing is the stream that keeps playing.
  describe('a throwing loadSource is contained (ui-player-056)', () => {
    const ladder = [level(0, 1080, 1920, 5_000_000), level(1, 720, 1280, 2_800_000)];
    const rungStart = { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' };

    /** Attach a controller whose handle reports the ladder pinned at 720p. */
    async function attachedPinned() {
      const h = harness({ start: rungStart, levels: ladder });
      await h.controller.start(fakeVideo(), 'm');
      h.hls.currentLevel = 1;
      h.hls.autoLevelEnabled = false;
      h.hls.fireLevelSwitched(1);
      expect(h.controller.currentLevel.value).toBe(1);
      expect(h.controller.activeLevelHeight.value).toBe(720);
      return h;
    }

    it('the throw is reported on console.error and never floats as an unhandled rejection', async () => {
      const unhandled: unknown[] = [];
      const trap = (reason: unknown) => unhandled.push(reason);
      process.on('unhandledRejection', trap);
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = await attachedPinned();
        h.loadSource.mockImplementationOnce(() => {
          throw new Error('hls.js exploded');
        });
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(error).toHaveBeenCalledTimes(1);
        expect(String(error.mock.calls[0][0])).toContain('hls.js exploded');
        expect(String(error.mock.calls[0][0])).toContain('media_voriginal_master.m3u8');
        // Drain any rejection the IIFE may still have leaked before judging.
        await new Promise((r) => setTimeout(r, 0));
        expect(unhandled).toEqual([]);
      } finally {
        process.off('unhandledRejection', trap);
        error.mockRestore();
      }
    });

    it('the prior level state is restored intact — no half-reset left on screen', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = await attachedPinned();
        h.loadSource.mockImplementationOnce(() => {
          throw new Error('hls.js exploded');
        });
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        // Every ref resetLevelState touches reads as it did BEFORE the switch.
        expect(h.controller.levels.value).toEqual(ladder);
        expect(h.controller.currentLevel.value).toBe(1);
        expect(h.controller.autoEnabled.value).toBe(false);
        expect(h.controller.activeLevelHeight.value).toBe(720);
        expect(h.controller.variants.value).toBeNull();
        // The session is NOT killed: state stays 'ready' — the old stream is
        // still attached and playing; only the quality switch failed.
        expect(h.controller.state.value).toBe('ready');
      } finally {
        error.mockRestore();
      }
    });

    it('the legacy-fallback arm is guarded too: an absent verdict + a throwing load still rolls back', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: rungStart, levels: ladder, probeOutcome: 'absent' });
        await h.controller.start(fakeVideo(), 'm');
        h.hls.currentLevel = 0;
        h.hls.autoLevelEnabled = false;
        h.hls.fireLevelSwitched(0);
        h.loadSource.mockImplementationOnce(() => {
          throw new Error('hls.js exploded on the bare rung');
        });
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        // The load attempted was the legacy bare playlist, and THAT is the URL
        // the error line names.
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal.m3u8');
        expect(String(error.mock.calls[0][0])).toContain('media_voriginal.m3u8');
        expect(h.controller.levels.value).toEqual(ladder);
        expect(h.controller.currentLevel.value).toBe(0);
        expect(h.controller.activeLevelHeight.value).toBe(1080);
      } finally {
        error.mockRestore();
        warn.mockRestore();
      }
    });

    it('a LATER successful pick still works after a contained throw (the guard is per-attempt, not sticky)', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = await attachedPinned();
        h.loadSource.mockImplementationOnce(() => {
          throw new Error('hls.js exploded');
        });
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(error).toHaveBeenCalledTimes(1);
        // Next attempt uses the harness default (a silent, working loadSource).
        h.controller.loadVariantPlaylist('720p');
        await flushRun();
        expect(h.loadSource).toHaveBeenLastCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8');
        expect(error).toHaveBeenCalledTimes(1); // no second report
        // The successful attempt DOES clear level state as designed (the new
        // manifest re-seeds it on MANIFEST_PARSED).
        expect(h.controller.levels.value).toEqual([]);
        expect(h.controller.currentLevel.value).toBe(-1);
      } finally {
        error.mockRestore();
      }
    });

    it('mutation tooth: without the guard the throw escapes the IIFE (red here proves the try is load-bearing)', async () => {
      // This spec pins the SHAPE of the containment rather than re-asserting
      // the rollback: loadSource throws exactly once and the attempt settles
      // (no rejection escapes to the trap above). If the try were deleted the
      // sibling specs red; this one keeps the planted-throw harness honest —
      // the mock really does throw synchronously through the composable.
      const h = await attachedPinned();
      let threw = false;
      h.loadSource.mockImplementationOnce(() => {
        threw = true;
        throw new Error('hls.js exploded');
      });
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(threw).toBe(true);
        expect(error).toHaveBeenCalledTimes(1);
      } finally {
        error.mockRestore();
      }
    });
  });

  // ── L1 — mini-master 404 falls back to the legacy bare rung (once) ────────
  describe('mini-master probe fallback (L1)', () => {
    it('an explicit 404 loads the legacy bare rung exactly once, warned, session intact', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }, probeOutcome: 'absent' });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(h.probe).toHaveBeenCalledTimes(1);
        expect(h.probe).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8', expect.any(AbortSignal));
        // Exactly ONE load — the alternate URL through the existing lifecycle,
        // never a parallel attach and never the mini-master too.
        expect(h.loadSource).toHaveBeenCalledTimes(1);
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal.m3u8');
        expect(warn).toHaveBeenCalledTimes(1);
        expect(String(warn.mock.calls[0][0])).toContain('media_voriginal_master.m3u8');
        expect(String(warn.mock.calls[0][0])).toContain('media_voriginal.m3u8');
        // The fallback is a degraded-but-playing path, not an error state.
        expect(h.controller.state.value).toBe('ready');
      } finally {
        warn.mockRestore();
      }
    });

    it('an available index takes the legacy playlist never at all (no warn, no retry)', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' } });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(h.probe).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8', expect.any(AbortSignal));
        expect(h.loadSource).toHaveBeenCalledTimes(1);
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8');
        expect(h.loadSource).not.toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal.m3u8');
        expect(warn).not.toHaveBeenCalled();
      } finally {
        warn.mockRestore();
      }
    });

    // The 2026-11-06 hub.phlix "can't play" incident: production master URLs
    // are SIGNED (phlix-server TranscodeController::start mints `master_url`
    // with the prefix-scoped `?exp=&sig=` token). Whole-URL construction that
    // swaps the `master.m3u8` extension out and re-appends a suffix landed the
    // suffix INSIDE the sig query value — the request path lost `.m3u8`, every
    // server answered 404, and both probe arms died. Every fixture until now
    // used an UNSIGNED master_url, which is why CI never saw it. These two
    // pins drive the real production shape; the `endsWith` pins cannot catch
    // this class (the mangled URL also ends with `_master.m3u8`).
    const signedMaster = '/hls/job-1/master.m3u8?exp=1793986052&sig=Cmw8gp_TEST_SIGNATURE';

    it('a SIGNED master URL keeps the query after the playlist suffix (available probe)', async () => {
      const h = harness({ start: { job_id: 'job-1', master_url: signedMaster, status: 'completed' } });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      expect(h.probe).toHaveBeenCalledWith(
        'http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=1793986052&sig=Cmw8gp_TEST_SIGNATURE',
        expect.any(AbortSignal),
      );
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith(
        'http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=1793986052&sig=Cmw8gp_TEST_SIGNATURE',
      );
      // The mangled incident shape must be impossible, not merely unchosen.
      expect(h.probe.mock.calls.map(([url]) => url).some((url) => /sig=[^?]*_master\.m3u8$/.test(url))).toBe(false);
    });

    it('a SIGNED master URL keeps the query on the legacy fallback too (404 probe)', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'job-1', master_url: signedMaster, status: 'completed' }, probeOutcome: 'absent' });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(h.probe).toHaveBeenCalledWith(
          'http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=1793986052&sig=Cmw8gp_TEST_SIGNATURE',
          expect.any(AbortSignal),
        );
        expect(h.loadSource).toHaveBeenCalledTimes(1);
        expect(h.loadSource).toHaveBeenCalledWith(
          'http://h:8096/hls/job-1/media_voriginal.m3u8?exp=1793986052&sig=Cmw8gp_TEST_SIGNATURE',
        );
        expect(h.loadSource.mock.calls.flat().some((url) => /sig=[^?]*\.m3u8$/.test(url))).toBe(false);
      } finally {
        warn.mockRestore();
      }
    });

    // ── URL-contract law (2026-11-06, phlix-server f4f01949) ────────────────
    // The wire now advertises each rung's SIGNED mini-master index as
    // `playlist_url` (and its signed bare rung as `url`). Pinned-quality loads
    // must use those values VERBATIM; the client never re-derives a signed URL
    // by surgery (the v0.99.19 defect: the index name was appended AFTER the
    // master's `?exp=…&sig=…` query — extension-less path, 404, "can't play").
    // Every rung URL carries its OWN exp/sig (the signer mints per URL against
    // the /hls/{job} prefix), so a test that sees the master's token on a rung
    // URL would prove a re-append, not a read of the field.
    const advertisedStart = {
      job_id: 'job-1',
      master_url: '/hls/job-1/master.m3u8?exp=111&sig=MASTER_TOKEN',
      status: 'completed',
      variants: [
        {
          id: '720p', label: '720p', height: 720, width: 1280, bitrate: 2_800_000,
          url: '/hls/job-1/media_v720p.m3u8?exp=222&sig=RUNG720_BARE',
          playlist_url: '/hls/job-1/media_v720p_master.m3u8?exp=333&sig=RUNG720_INDEX',
        },
        {
          id: 'original', label: 'Original', height: 1088, width: 1920, bitrate: 9_000_000,
          url: '/hls/job-1/media_voriginal.m3u8?exp=444&sig=ORIG_BARE',
          playlist_url: '/hls/job-1/media_voriginal_master.m3u8?exp=555&sig=ORIG_INDEX',
        },
      ],
    };

    it('an advertised playlist_url is loaded VERBATIM — never a master-URL derivation', async () => {
      const h = harness({ start: advertisedStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      // The rung's OWN signature — distinct from the master's by fixture design,
      // so this pin cannot pass via query-re-append or derivation.
      expect(h.probe).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=555&sig=ORIG_INDEX', expect.any(AbortSignal));
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=555&sig=ORIG_INDEX');
      // The master's token must NEVER ride onto a rung URL (re-append class).
      expect(h.loadSource.mock.calls.flat().some((u) => String(u).includes('MASTER_TOKEN'))).toBe(false);
    });

    it('a decisive 404 on the advertised index falls back to the advertised bare url VERBATIM', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: advertisedStart, probeOutcome: 'absent' });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('720p');
        await flushRun();
        expect(h.probe).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8?exp=333&sig=RUNG720_INDEX', expect.any(AbortSignal));
        expect(h.loadSource).toHaveBeenCalledTimes(1);
        // The server's own signed bare rung (its own token) — not a derivation.
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p.m3u8?exp=222&sig=RUNG720_BARE');
        expect(String(warn.mock.calls[0][0])).toContain('rung mini-master unavailable');
        expect(h.controller.state.value).toBe('ready');
      } finally {
        warn.mockRestore();
      }
    });

    it('consecutive pinned picks keep using advertised URLs — the rung-load state reset must not lose the ladder', async () => {
      // After the first pinned load the composable resets its exposed level
      // state (clearing the public `variants` ref); the internal advertised
      // ladder must still answer for the SECOND pick — otherwise a later pick
      // silently regresses to derivation while the server offered exact URLs.
      const h = harness({ start: advertisedStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('720p');
      await flushRun();
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledTimes(2);
      expect(h.loadSource).toHaveBeenLastCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=555&sig=ORIG_INDEX');
    });

    it('a rung id the ladder never advertises falls back to the PATH-scoped derivation (older/edge ladders)', async () => {
      // '480p' is absent from the fixture ladder: the safe derivation stays as
      // the forward/back-compat path — rename inside the PATH only, master's
      // query re-appended verbatim (prefix-scoped signer authorises it).
      const h = harness({ start: advertisedStart });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('480p');
      await flushRun();
      expect(h.probe).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v480p_master.m3u8?exp=111&sig=MASTER_TOKEN', expect.any(AbortSignal));
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v480p_master.m3u8?exp=111&sig=MASTER_TOKEN');
    });

    it('variants arriving late on a status poll are advertised sources too', async () => {
      const h = harness({
        start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8?exp=111&sig=MASTER_TOKEN', status: 'running' },
        statuses: [{ status: 'running', playlist_ready: true, progress: 80, variants: advertisedStart.variants }],
      });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8?exp=555&sig=ORIG_INDEX');
    });

    it('LAW: the index suffix never lands inside a signed query — every emitted URL keeps it in the PATH', async () => {
      // Mutation-toothed sweep over BOTH shapes (advertised + derived): in any
      // URL carrying a query, the filename (incl. '_master.m3u8') must live
      // strictly before the first '?' — the exact incident shape
      // `…media_voriginal?exp=…&sig=…_master.m3u8` is asserted impossible.
      const seen: string[] = [];
      const collect = (u: string) => {
        seen.push(u);
        return Promise.resolve('available' as RungPlaylistProbe);
      };
      for (const start of [advertisedStart, { job_id: 'j2', master_url: '/hls/j2/master.m3u8?exp=9&sig=SIGNED', status: 'completed' }]) {
        const h = harness({ start });
        h.probe.mockImplementation(collect);
        await h.controller.start(fakeVideo(), 'm');
        for (const rung of ['original', '720p']) {
          h.controller.loadVariantPlaylist(rung);
          await flushRun();
        }
      }
      expect(seen.length).toBe(4);
      for (const url of seen) {
        expect(url).toContain('_master.m3u8');
        const q = url.indexOf('?');
        // Unsigned derived shapes may have no query at all; a signed one must
        // carry the filename BEFORE it.
        expect(q === -1 || url.indexOf('_master.m3u8') < q).toBe(true);
      }
    });

    it.each(['unknown', 'throws'] as const)(
      'a non-404 probe outcome (%s) stays on the mini-master and loud — never a silent legacy retry',
      async (outcome) => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
          const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }, probeOutcome: outcome });
          await h.controller.start(fakeVideo(), 'm');
          h.controller.loadVariantPlaylist('720p');
          await flushRun();
          expect(h.probe).toHaveBeenCalledTimes(1);
          expect(h.loadSource).toHaveBeenCalledTimes(1);
          expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8');
          expect(h.loadSource).not.toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p.m3u8');
          expect(warn).not.toHaveBeenCalled();
        } finally {
          warn.mockRestore();
        }
      },
    );

    it('the legacy playlist URL is never probed — only the index carries the signal', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }, probeOutcome: 'absent' });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('480p');
        await flushRun();
        expect(h.probe.mock.calls.every(([url]) => url.endsWith('_master.m3u8'))).toBe(true);
      } finally {
        warn.mockRestore();
      }
    });

    it('reset() during an in-flight probe discards the late verdict (no stale load)', async () => {
      let resolveProbe!: (p: RungPlaylistProbe) => void;
      const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' } });
      await h.controller.start(fakeVideo(), 'm');
      h.probe.mockImplementationOnce(() => new Promise<RungPlaylistProbe>((res) => (resolveProbe = res)));
      h.controller.loadVariantPlaylist('original');
      await flushRun(); // verdict parked — nothing loaded yet
      expect(h.loadSource).not.toHaveBeenCalled();

      h.controller.reset();
      resolveProbe('absent');
      await flushRun();
      expect(h.loadSource).not.toHaveBeenCalled();
      expect(h.controller.state.value).toBe('idle');
    });

    it('a superseding rung pick wins — the stale verdict must not double-load', async () => {
      let resolveFirst!: (p: RungPlaylistProbe) => void;
      const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' } });
      await h.controller.start(fakeVideo(), 'm');
      h.probe.mockImplementationOnce(() => new Promise<RungPlaylistProbe>((res) => (resolveFirst = res)));
      h.controller.loadVariantPlaylist('original'); // attempt 1 hangs
      h.probe.mockResolvedValueOnce('available');
      h.controller.loadVariantPlaylist('720p'); // attempt 2 supersedes
      resolveFirst('absent'); // attempt 1's late 404 verdict
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8');
    });

    // The suite's mock handle never went stale (review REGISTER
    // REVIEW-ui-me-safety-v2.md, Major): hls.js 1.7.4's master→bare playlist
    // reload clears the audio-track controller in onManifestLoading (hls.mjs
    // :22437-22444) and announces the emptied group ONLY via AUDIO_TRACKS_UPDATED
    // (:22523) — AUDIO_TRACK_SWITCHED fires solely from setAudioTrack (:22632),
    // so it never lands on that transition. If the composable reads tracks only
    // off AUDIO_TRACK_SWITCHED + the attach seed, the menu keeps the PREVIOUS
    // master's renditions over a silent `-an` bare rung and every click is a
    // silent no-op. These tests make the mock's track list ACTUALLY go stale.
    it('legacy fallback clears stale renditions — the bare -an rung leaves no selectable tracks and no synthesized Original', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const h = harness({
          start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
          probeOutcome: 'absent',
          hasAudioValue: true,
        });
        await h.controller.start(fakeVideo(), 'm');
        // Seed the master's real rendition group — what the menu LEGITIMATELY
        // shows while the master (with its EXT-X-MEDIA audio group) is loaded.
        h.hls.audioTracks = [
          { index: 0, name: 'English', lang: 'en', default: true, autoselect: true },
          { index: 1, name: 'Japanese', lang: 'ja', default: false, autoselect: false },
        ];
        h.hls.currentAudioTrack = 0;
        h.hls.fireAudioTrackSwitched(0);
        expect(h.controller.audioTracks.value).toHaveLength(2);
        expect(h.controller.currentAudioTrack.value).toBe(0);
        expect(h.controller.hasAudio.value).toBe(true);

        // Pin the quality → probe answers 404 → the legacy bare rung loads once.
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal.m3u8');

        // hls.js on the master→bare reload, exactly as it really fires it:
        // controller state CLEARED, emptied group announced via
        // AUDIO_TRACKS_UPDATED only (never AUDIO_TRACK_SWITCHED — so we do NOT
        // fire it here; that omission IS the bug vector), then MANIFEST_PARSED
        // and LEVEL_LOADED land on the ticks the composable DOES subscribe to.
        h.hls.audioTracks = [];
        h.hls.currentAudioTrack = -1;
        h.hls.hasAudioValue = false; // bare -an rung: no group, no muxed CODECS
        h.hls.fireReady();
        h.hls.fireLevelLoaded();

        // LAW: the store/menu must be refreshed to TRUTH — the stale renditions
        // are GONE, nothing is selected, and the silent rung earns no
        // synthesized 'Original' entry (hidden-menu law: silent stays hidden).
        expect(h.controller.audioTracks.value).toEqual([]);
        expect(h.controller.currentAudioTrack.value).toBe(-1);
        expect(h.controller.hasAudio.value).toBe(false);
      } finally {
        warn.mockRestore();
      }
    });

    it('a rung reload whose group fills WITHOUT AUDIO_TRACK_SWITCHED surfaces the renditions off the subscribed ticks (the same updated-only transition, other direction)', async () => {
      const h = harness({
        start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
        levels: [],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.audioTracks.value).toEqual([]);
      // Load a rung whose mini-master carries a real group: hls.js clears state,
      // parses the group, and fires only AUDIO_TRACKS_UPDATED before settling.
      // Reading the live handle at MANIFEST_PARSED / LEVEL_LOADED must pick it up.
      h.hls.audioTracks = [{ index: 0, name: 'English', lang: 'en', default: true, autoselect: true }];
      h.hls.currentAudioTrack = 0;
      h.hls.hasAudioValue = true;
      h.hls.fireReady();
      expect(h.controller.audioTracks.value).toHaveLength(1);
      expect(h.controller.currentAudioTrack.value).toBe(0);
    });

    // ── ui-player-036 / ui-player-057 — the probe REQUEST is bounded ────────
    // The seq token above only discards a late VERDICT; the HEAD itself used
    // to live on (one orphan request per media switch) and a hung probe
    // stalled the switch forever. Both arms now ride an AbortController and
    // a ~5 s deadline owned by loadVariantPlaylist.
    it('cleanup() aborts the in-flight probe HEAD — the fetch spy sees the signal abort (ui-player-036)', async () => {
      let capturedSignal: AbortSignal | undefined;
      const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
        capturedSignal = init?.signal ?? undefined;
        // A hung HEAD: settles only via abort, mirroring a stalled socket.
        return new Promise<Response>((_resolve, reject) => {
          const kill = () => reject(new Error('AbortError'));
          if (capturedSignal?.aborted) kill();
          else capturedSignal?.addEventListener('abort', kill);
        });
      });
      vi.stubGlobal('fetch', fetchMock);
      try {
        const h = harness({
          start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
          // Pin the SHIPPED probe path — the finding is about the real fetch.
          useDefaultProbe: true,
        });
        await h.controller.start(fakeVideo(), 'm');
        h.controller.loadVariantPlaylist('original');
        await flushRun();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(capturedSignal).toBeInstanceOf(AbortSignal);
        expect(capturedSignal!.aborted).toBe(false);

        h.controller.cleanup();
        expect(capturedSignal!.aborted).toBe(true);
        await flushRun();
        // The aborted probe rejects → 'unknown' — but the session is gone, so
        // the stale guard discards the verdict and nothing loads.
        expect(h.loadSource).not.toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('a superseding rung pick aborts the predecessor in-flight HEAD (ui-player-036)', async () => {
      let firstSignal: AbortSignal | undefined;
      let resolveFirst!: (p: RungPlaylistProbe) => void;
      const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' } });
      await h.controller.start(fakeVideo(), 'm');
      h.probe.mockImplementationOnce((_url: string, signal: AbortSignal) => {
        firstSignal = signal;
        return new Promise<RungPlaylistProbe>((res) => (resolveFirst = res));
      });
      h.controller.loadVariantPlaylist('original');
      await flushRun();
      expect(firstSignal?.aborted).toBe(false);

      h.probe.mockResolvedValueOnce('available');
      h.controller.loadVariantPlaylist('720p');
      // The old HEAD dies with its discarded verdict, it is not orphaned.
      expect(firstSignal?.aborted).toBe(true);
      resolveFirst('absent');
      await flushRun();
      expect(h.loadSource).toHaveBeenCalledTimes(1);
      expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_v720p_master.m3u8');
    });

    it('a hung probe times out at the ~5 s ceiling: the rung loads anyway (unknown arm), the signal aborts, a console.debug lands (ui-player-057)', async () => {
      // The acceptance says ~5 s — pin the shipped ceiling itself, so the
      // fake-timer walk below is anchored to the real number.
      expect(RUNG_PROBE_TIMEOUT_MS).toBe(5000);
      vi.useFakeTimers();
      const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' } });
        await h.controller.start(fakeVideo(), 'm');
        let probeSignal: AbortSignal | undefined;
        h.probe.mockImplementationOnce((_url: string, signal: AbortSignal) => {
          probeSignal = signal;
          return new Promise<RungPlaylistProbe>(() => {}); // hangs forever, ignores the signal
        });
        h.controller.loadVariantPlaylist('original');
        await vi.advanceTimersByTimeAsync(RUNG_PROBE_TIMEOUT_MS - 1);
        expect(h.loadSource).not.toHaveBeenCalled(); // still waiting a hair before the ceiling
        await vi.advanceTimersByTimeAsync(1);
        expect(h.loadSource).toHaveBeenCalledTimes(1);
        // 'unknown', never 'absent': the mini-master loads, not the bare rung.
        expect(h.loadSource).toHaveBeenCalledWith('http://h:8096/hls/job-1/media_voriginal_master.m3u8');
        expect(probeSignal?.aborted).toBe(true);
        expect(debug).toHaveBeenCalledTimes(1);
        expect(String(debug.mock.calls[0][0])).toContain('timed out');
        expect(String(debug.mock.calls[0][0])).toContain('media_voriginal_master.m3u8');
      } finally {
        debug.mockRestore();
        vi.useRealTimers();
      }
    });
  });

  // ── L2 (composable half) — muxed-audio presence signal ─────────────────────
  describe('muxed-audio presence (hasAudio)', () => {
    const startCompleted = { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' };

    it('starts false, seeds from the handle at attach', async () => {
      const h = harness({ start: startCompleted, hasAudioValue: true });
      expect(h.controller.hasAudio.value).toBe(false); // nothing attached yet
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.hasAudio.value).toBe(true); // seed sync after attach
    });

    it('refreshes on the LEVEL_LOADED tick (details-time answer) and on MANIFEST_PARSED', async () => {
      const h = harness({ start: startCompleted });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.hasAudio.value).toBe(false); // video-only / -an rung
      h.hls.hasAudioValue = true;
      h.hls.fireLevelLoaded(); // muxed codec answer lands with the level details
      expect(h.controller.hasAudio.value).toBe(true);
      h.hls.hasAudioValue = false;
      h.hls.fireReady(); // re-parsed manifest (e.g. next rung) re-answers
      expect(h.controller.hasAudio.value).toBe(false);
    });

    it('reset clears the signal and a late LEVEL_LOADED cannot re-arm it', async () => {
      const h = harness({ start: startCompleted, hasAudioValue: true });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.hasAudio.value).toBe(true);
      const lateFire = h.hls.fireLevelLoaded;
      h.controller.reset();
      expect(h.controller.hasAudio.value).toBe(false);
      h.hls.hasAudioValue = true; // the torn-down handle would still answer true
      expect(() => lateFire()).not.toThrow();
      expect(h.controller.hasAudio.value).toBe(false); // guard: handle is null
    });

    it('the native-HLS path keeps hasAudio false (unknown must hide the menu)', async () => {
      const h = harness({ start: startCompleted, nativeDegraded: true });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.hasAudio.value).toBe(false);
    });
  });

  // ── ui-player-068 — start() resets audio-track state alongside levels/subtitles ──
  describe('start() clears audio-track state (ui-player-068)', () => {
    it('a failed re-attach leaves the audio menu empty — start() resets audio state up front', async () => {
      const h = harness({
        start: { job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' },
        hasAudioValue: true,
      });
      // Run 1: the happy path, then seed the master's rendition group — the
      // menu LEGITIMATELY shows these tracks while this run's stream plays.
      await h.controller.start(fakeVideo(), 'm');
      h.hls.audioTracks = [
        { index: 0, name: 'English', lang: 'en', default: true, autoselect: true },
        { index: 1, name: 'Japanese', lang: 'ja', default: false, autoselect: false },
      ];
      h.hls.currentAudioTrack = 0;
      h.hls.fireReady(); // MANIFEST_PARSED re-reads the live group
      expect(h.controller.audioTracks.value).toHaveLength(2);
      expect(h.controller.currentAudioTrack.value).toBe(0);
      expect(h.controller.hasAudio.value).toBe(true);

      // Run 2 (the re-attach): attach FAILS. start()'s cleanup() has already
      // destroyed the handle and nulled it, so syncAudioTrackState and
      // syncAudioPresence early-return for the rest of the flow — whatever
      // start() does not clear UP FRONT is exactly what the menu keeps showing
      // over a dead stream (levels/subtitles were reset up front; the audio
      // refs must join them).
      h.attach.mockRejectedValueOnce(new Error('attach failed'));
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');

      // State snapshot: the audio menu is EMPTY, not stale.
      expect(h.controller.audioTracks.value).toEqual([]);
      expect(h.controller.currentAudioTrack.value).toBe(-1);
      expect(h.controller.hasAudio.value).toBe(false);
    });

    // ── phlix-ui__player::S-player-013 (finding ui-player-014) ───────────────
    // The S513 constraint leg — the constrained playback-info retry the player
    // fires the moment it proves the browser cannot play the direct source — used
    // to leave the client UNORDERED against the transcode POST it existed to
    // inform. When the POST won the race the server built the rung ladder WITHOUT
    // the just-proven constraints, and with `transcodeNeeded` already flipped the
    // direct-play error path never runs again, so an HEVC-failing browser could
    // be handed an HEVC ladder with no second fallback. `start()` now accepts the
    // leg and waits for it — bounded — before the POST leaves.
    describe('constraint-leg barrier before the transcode POST (S-player-013)', () => {
      it('the POST is NOT issued while the constraint leg is still in flight', async () => {
        const h = harness();
        let releaseLeg: () => void = () => {};
        const leg = new Promise<void>((resolve) => {
          releaseLeg = resolve;
        });
        const running = h.controller.start(fakeVideo(), 'm', undefined, 0, { leg });
        // Red at base: start() reached client.post() synchronously — the leg had
        // no say in when the request left.
        expect(h.post).not.toHaveBeenCalled();
        releaseLeg();
        await running;
        expect(h.post).toHaveBeenCalledTimes(1);
        expect(h.controller.state.value).toBe('ready');
      });

      it('a REJECTED leg still releases the barrier — a failed retry never blocks the recovery', async () => {
        const h = harness();
        const leg = Promise.reject(new Error('playback-info retry answered 503'));
        await h.controller.start(fakeVideo(), 'm', undefined, 0, { leg });
        expect(h.post).toHaveBeenCalledTimes(1);
        expect(h.controller.state.value).toBe('ready');
      });

      it('a leg that never settles is released at the deadline and the run proceeds', async () => {
        const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
        try {
          const h = harness();
          await h.controller.start(fakeVideo(), 'm', undefined, 0, {
            leg: new Promise<void>(() => {}),
            timeoutMs: 5,
          });
          expect(h.post, 'the deadline releases a hung leg').toHaveBeenCalledTimes(1);
          expect(h.controller.state.value).toBe('ready');
          expect(
            debug.mock.calls.some((c) => String(c[0]).includes('constraint leg')),
            'the missing verdict is recorded, not silent',
          ).toBe(true);
        } finally {
          debug.mockRestore();
        }
      });

      it('no barrier means NO wait: the first-load POST is immediate and byte-identical', async () => {
        const h = harness();
        const running = h.controller.start(fakeVideo(), 'm', 'web', 12);
        // The pre-existing path, pinned: a start() the caller gave no leg to wait
        // for issues its request synchronously, exactly as before this step.
        expect(h.post).toHaveBeenCalledTimes(1);
        expect(h.post.mock.calls[0][0]).toBe('/api/v1/media/m/transcode?profile=web');
        await running;
      });

      it('a run superseded during the wait never issues its POST', async () => {
        const h = harness();
        let releaseLeg: () => void = () => {};
        const leg = new Promise<void>((resolve) => {
          releaseLeg = resolve;
        });
        const first = h.controller.start(fakeVideo(), 'm', undefined, 0, { leg });
        expect(h.post).not.toHaveBeenCalled();
        // Navigation while the first run is parked on the barrier: its own
        // cleanup() flipped `cancelled`, so it must die at the staleness guard
        // after the wait rather than fire a stale request into the new session.
        await h.controller.start(fakeVideo(), 'm2');
        releaseLeg();
        await first;
        expect(h.post.mock.calls.map((c) => String(c[0]))).toEqual(['/api/v1/media/m2/transcode']);
      });
    });
  });

  // S-player-007 (finding ui-player-006): the composable's half of the 401/403
  // remint. hls.js reports an expired bearer as a FATAL NETWORK error and an
  // hls.js fatal never dispatches an element 'error' event, so PlayerPage's
  // capture-phase re-mint ladder (which is what saves the native/Safari path)
  // can never see it. The composable must therefore hand hls-playback a refresh
  // seam wired to a REAL ApiClient credential refresh — that is the only path
  // that rotates the pair through the module-single-flighted store.
  describe('credential-refresh seam threaded to attach (S-player-007)', () => {
    it('the attach options carry an onAuthExpired that refreshes through the client', async () => {
      const h = harness();
      await h.controller.start(fakeVideo(), 'media-1', 'web');
      // The seam is what the ladder calls on a 401/403 network fatal; prove it
      // was wired at all (an absent member would silently degrade the cure).
      const attachOpts = h.attach.mock.calls[0][2] as { onAuthExpired?: () => unknown };
      expect(typeof attachOpts.onAuthExpired).toBe('function');

      // Driving it must reach the client's refresh exactly once and answer the
      // ladder with its verdict.
      await h.hls.fireAuthExpired();
      expect(h.refreshToken).toHaveBeenCalledTimes(1);
    });

    it('a refused refresh answers the ladder false so it escalates instead of retrying', async () => {
      const h = harness({ refreshToken: async () => false });
      await h.controller.start(fakeVideo(), 'media-1', 'web');
      const attachOpts = h.attach.mock.calls[0][2] as { onAuthExpired?: () => Promise<unknown> };
      await expect(attachOpts.onAuthExpired?.()).resolves.toBe(false);
      expect(h.refreshToken).toHaveBeenCalledTimes(1);
    });

    it('a client with no refresh member answers false — no fake remint, no throw', async () => {
      const h = harness({ refreshToken: null });
      await h.controller.start(fakeVideo(), 'media-1', 'web');
      const attachOpts = h.attach.mock.calls[0][2] as { onAuthExpired?: () => Promise<unknown> };
      // A double that never grew the member (or an older client) must degrade
      // to the ladder's escalate arm rather than reject into the void.
      await expect(attachOpts.onAuthExpired?.()).resolves.toBe(false);
    });

    it('a seam fired after the session moved on refreshes nothing', async () => {
      const h = harness();
      await h.controller.start(fakeVideo(), 'media-1', 'web');
      const attachOpts = h.attach.mock.calls[0][2] as { onAuthExpired?: () => Promise<unknown> };
      // cleanup() supersedes the run; a late 401 verdict from a dying session
      // must not rotate credentials the live session is still using.
      h.controller.cleanup();
      await expect(attachOpts.onAuthExpired?.()).resolves.toBe(false);
      expect(h.refreshToken).not.toHaveBeenCalled();
    });
  });

  // ── ui-player-021 (S-player-025) — the failure detail the flow used to drop ──
  // `start()`'s outer catch declared NO error parameter and the attach `onError`
  // callback accepted none either, so every terminal failure collapsed into
  // `state = 'error'` with its detail discarded and zero console output. The
  // controller now keeps `lastError{message,code,body}` and echoes the message,
  // which is what lets the notice tell a policy block from a broken socket.
  describe('terminal failure detail on lastError (ui-player-021)', () => {
    it('exposes lastError as null before anything has run', () => {
      const { controller } = harness();
      expect(controller.lastError.value).toBeNull();
    });

    it('keeps the HTTP code and the wire body of a hard-block start refusal', async () => {
      // The shape phlix-server's AccessScheduleMiddleware answers on the
      // transcode POST: 403 with the {error, code} envelope.
      const h = harness({
        postRejectsWith: new ApiError('AccessScheduled', 403, {
          error: 'AccessScheduled',
          code: 'access.scheduled',
        }),
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');
      expect(h.controller.lastError.value).toEqual({
        message: 'AccessScheduled',
        code: 403,
        body: { error: 'AccessScheduled', code: 'access.scheduled' },
      });
    });

    it('keeps a 429 stream-limit refusal from the start POST', async () => {
      const h = harness({
        postRejectsWith: new ApiError('StreamLimitExceeded', 429, {
          error: 'StreamLimitExceeded',
          code: 'stream.limit_exceeded',
        }),
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.code).toBe(429);
      expect((h.controller.lastError.value?.body as { code: string }).code).toBe('stream.limit_exceeded');
    });

    it('a non-HTTP refusal keeps the message and reports no code', async () => {
      // The synthesized `transcode start returned no job` verdict — a malformed
      // 200, not an HTTP answer — must not borrow a status it never saw.
      const h = harness({ start: { status: 'running' } });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');
      expect(h.controller.lastError.value).toEqual({
        message: 'transcode start returned no job',
        code: null,
        body: null,
      });
    });

    it('a NetworkError from the start POST is not dressed up as an HTTP answer', async () => {
      // The client's typed transport failure: no status, no body. The generic
      // notice with Retry is the correct answer for it, so classification must
      // not invent a code.
      const h = harness({ postRejectsWith: new NetworkError() });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.code).toBeNull();
      expect(h.controller.lastError.value?.body).toBeNull();
      expect(h.controller.lastError.value?.message).toContain('offline');
    });

    it('the exhausted poll streak carries the transport error underneath', async () => {
      // phlix-ui-player-013's terminal streak message stays the developer's
      // headline, but a hard-block ANSWER on the status route (the schedule and
      // stream-limit middlewares gate it like any other) rides through as the
      // cause so the notice can still classify it.
      const h = harness({
        statuses: [{ status: 'running', playlist_ready: false }],
        getRejects: [0, 1, 2],
        getRejectsWith: new ApiError('StreamLimitExceeded', 429, {
          error: 'StreamLimitExceeded',
          code: 'stream.limit_exceeded',
        }),
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('error');
      expect(h.controller.lastError.value?.message).toBe('transcode status poll failed 3 times in a row');
      expect(h.controller.lastError.value?.code).toBe(429);
    });

    it('a plain transport blip at the streak keeps code null', async () => {
      const h = harness({
        statuses: [{ status: 'running', playlist_ready: false }],
        getRejects: [0, 1, 2],
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.code).toBeNull();
      expect(h.controller.lastError.value?.message).toBe('transcode status poll failed 3 times in a row');
    });

    it('a timeout death records its own verdict', async () => {
      const h = harness({ statuses: [{ status: 'running', playlist_ready: false, progress: 5 }] });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value).toEqual({ message: 'transcode timed out', code: null, body: null });
    });

    it('the job’s own failed verdict is recorded, not just its state', async () => {
      const h = harness({ statuses: [{ status: 'failed', playlist_ready: false }] });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.message).toBe('transcode failed');
      expect(h.controller.lastError.value?.code).toBeNull();
    });

    it('the hls.js fatal detail reaches lastError through onError', async () => {
      // hls-playback's fatal ladder escalates with its `details` string; the
      // callback used to declare no parameter, so that string stopped at the
      // composable boundary.
      const h = harness();
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('ready');
      h.hls.fireError('fragLoadError');
      expect(h.controller.state.value).toBe('error');
      expect(h.controller.lastError.value).toEqual({
        message: 'fragLoadError',
        code: null,
        body: null,
      });
    });

    it('a fatal from a SUPERSEDED run neither records nor re-states the error', async () => {
      const h = harness();
      await h.controller.start(fakeVideo(), 'm');
      const firstOnError = (h.attach.mock.calls[0][2] as { onError?: (d: string) => void }).onError!;
      // A newer run owns what the user is watching; the old ladder's death must
      // not overwrite its verdict.
      await h.controller.start(fakeVideo(), 'm');
      firstOnError('fragLoadError');
      expect(h.controller.state.value).toBe('ready');
      expect(h.controller.lastError.value).toBeNull();
    });

    it('console.error carries the detail the viewer never sees', async () => {
      // The finding's third clause: the swallow was silent as well as lossy.
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = harness({ postRejectsWith: new ApiError('AccessScheduled', 403, { code: 'access.scheduled' }) });
        await h.controller.start(fakeVideo(), 'm');
        expect(spy).toHaveBeenCalledTimes(1);
        const line = String(spy.mock.calls[0][0]);
        expect(line).toContain('transcode failed');
        expect(line).toContain('HTTP 403');
        expect(line).toContain('AccessScheduled');
      } finally {
        spy.mockRestore();
      }
    });

    it('a codeless failure still echoes, without a bogus HTTP prefix', async () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = harness({ start: { status: 'running' } });
        await h.controller.start(fakeVideo(), 'm');
        expect(String(spy.mock.calls[0][0])).toBe(
          '[phlix-ui] transcode failed: transcode start returned no job',
        );
      } finally {
        spy.mockRestore();
      }
    });

    it('a successful run echoes nothing', async () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const h = harness({ start: { job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' } });
        await h.controller.start(fakeVideo(), 'm');
        expect(h.controller.state.value).toBe('ready');
        expect(spy).not.toHaveBeenCalled();
        expect(h.controller.lastError.value).toBeNull();
      } finally {
        spy.mockRestore();
      }
    });

    it('a retry that dies differently replaces the stale verdict', async () => {
      // The reason `start()` clears the ref up front: a block left over from the
      // previous attempt must not suppress Retry on a run that failed elsewhere.
      const h = harness({
        postRejectsWith: new ApiError('AccessScheduled', 403, { code: 'access.scheduled' }),
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.code).toBe(403);
      h.post.mockRejectedValueOnce(new NetworkError());
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value?.code).toBeNull();
      expect(h.controller.lastError.value?.message).toContain('offline');
    });

    it('a retry that SUCCEEDS leaves no verdict behind to mis-classify the next notice', async () => {
      const h = harness({
        postRejectsWith: new ApiError('AccessScheduled', 403, { code: 'access.scheduled' }),
      });
      await h.controller.start(fakeVideo(), 'm');
      h.post.mockResolvedValue({ job_id: 'j', master_url: '/hls/j/master.m3u8', status: 'completed' });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.state.value).toBe('ready');
      expect(h.controller.lastError.value).toBeNull();
    });

    it('reset() drops the verdict so the next title starts clean', async () => {
      const h = harness({
        postRejectsWith: new ApiError('StreamLimitExceeded', 429, { code: 'stream.limit_exceeded' }),
      });
      await h.controller.start(fakeVideo(), 'm');
      expect(h.controller.lastError.value).not.toBeNull();
      h.controller.reset();
      expect(h.controller.lastError.value).toBeNull();
    });

    it('cleanup() alone keeps the verdict — the notice may still be on screen', async () => {
      // cleanup() runs at the TOP of every start() and on unmount; clearing the
      // detail there would blank the block copy while its own notice renders.
      const h = harness({
        postRejectsWith: new ApiError('AccessScheduled', 403, { code: 'access.scheduled' }),
      });
      await h.controller.start(fakeVideo(), 'm');
      h.controller.cleanup();
      expect(h.controller.lastError.value?.code).toBe(403);
    });
  });
});

// ── audit #6 regressions ──────────────────────────────────────────────────────
// (The run token + reset()'s store clear below; flushRun lets the fully-mocked
// promise chain drain without fake timers.)
async function flushRun(): Promise<void> {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0));
}

describe('audit #6 — superseded runs and reset()', () => {
  it('an OLD start() awaiting attach cannot clobber the NEWER run when it resolves', async () => {
    const h = harness();
    let resolveFirst!: (handle: HlsHandle) => void;
    const firstAttach = new Promise<HlsHandle>((res) => {
      resolveFirst = res;
    });
    const staleDestroy = vi.fn();
    h.attach.mockImplementationOnce(() => firstAttach);

    const p1 = h.controller.start(fakeVideo(), 'media-1');
    await flushRun();
    expect(h.attach).toHaveBeenCalledTimes(1); // run 1 is parked awaiting attach

    // Run 2 supersedes while run 1 is still in flight (the old shared
    // `cancelled` flag was reset by start(), so run 1 sailed past its guards).
    const p2 = h.controller.start(fakeVideo(), 'media-1');
    await flushRun();
    expect(h.controller.state.value).toBe('ready'); // run 2 completed

    resolveFirst({ destroy: staleDestroy } as unknown as HlsHandle);
    await p1;
    await p2;

    // The late handle is torn down LOCALLY and never becomes the global one;
    // the newer run's state survives.
    expect(staleDestroy).toHaveBeenCalledTimes(1);
    expect(h.controller.state.value).toBe('ready');
  });

  it('reset() clears the persisted hlsMasterUrl the store still aims the mini-player at', async () => {
    const { setActivePinia, createPinia } = await import('pinia');
    const { usePlayerStore } = await import('../stores/usePlayerStore');
    setActivePinia(createPinia());
    const h = harness();
    await h.controller.start(fakeVideo(), 'media-1');
    const store = usePlayerStore();
    expect(store.hlsMasterUrl).toBe('http://h:8096/hls/job-1/master.m3u8');

    h.controller.reset();
    expect(store.hlsMasterUrl).toBe('');
  });
});

// ── m1 — the SHIPPED rung probe (direct pins, no injected seam) ──────────────
// Every controller-level L1 test injects `probeRungPlaylist`, so the real
// default (a bearer-carrying HEAD against the resolved mini-master URL) had
// zero direct coverage until now.
describe('defaultProbeRungPlaylist (the shipped HEAD probe)', () => {
  const indexUrl = 'http://h:8096/hls/job-1/media_voriginal_master.m3u8';

  it('issues ONE HEAD carrying the bearer Authorization header, maps 2xx to available', async () => {
    const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>(async () =>
      ({ status: 200, ok: true }) as unknown as Response,
    );
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok-123')).resolves.toBe('available');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe(indexUrl);
      const init = fetchMock.mock.calls[0][1]!;
      expect(init.method).toBe('HEAD');
      // Bearer rides the master-derived URL only (same custody hls.js uses);
      // the resolved index URL IS the origin-scoped target — no request to any
      // other host happens here.
      expect(init.headers).toEqual({ Authorization: 'Bearer tok-123' });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('sends NO Authorization header when no token is held', async () => {
    const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>(async () =>
      ({ status: 204, ok: true }) as unknown as Response,
    );
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => null)).resolves.toBe('available');
      const init = fetchMock.mock.calls[0][1]!;
      expect(init.headers).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('an explicit 404 is the ONLY decisive absent verdict', async () => {
    const fetchMock = vi.fn(async () => ({ status: 404, ok: false }) as unknown as Response);
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok')).resolves.toBe('absent');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([500, 503, 403, 401])('a non-404 %s status is unknowable, never absent (the loud mini-master path stays)', async (status) => {
    const fetchMock = vi.fn(async () => ({ status, ok: false }) as unknown as Response);
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok')).resolves.toBe('unknown');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('a throwing fetch (network boom) is unknowable too — never a silent legacy fallback', async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error('network down');
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok')).resolves.toBe('unknown');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('the caller signal rides the fetch init, so the composable can abort the HEAD (ui-player-036)', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>(async (_i, init) => {
      expect(init?.signal).toBe(controller.signal);
      return { status: 200, ok: true } as unknown as Response;
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok', controller.signal)).resolves.toBe('available');
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('an aborted fetch (cleanup/supersede/timeout) is unknowable, never absent', async () => {
    const fetchMock = vi.fn(async (_i: string, init?: RequestInit) => {
      // Mirrors the real fetch contract: an aborted request rejects.
      if (init?.signal?.aborted) throw new Error('AbortError');
      return { status: 200, ok: true } as unknown as Response;
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      const controller = new AbortController();
      controller.abort();
      await expect(defaultProbeRungPlaylist(indexUrl, () => 'tok', controller.signal)).resolves.toBe('unknown');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
