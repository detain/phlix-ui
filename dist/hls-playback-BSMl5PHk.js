import { a as e, u as t } from "./usePreferencesStore-BFGGFj-4.js";
// src/components/player/hls-playback.ts
var n = "phlix-bandwidth-estimate";
function r(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function i() {
	try {
		let e = localStorage.getItem(n);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? r(t) : 0;
	} catch {
		return 0;
	}
}
function a(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(n, String(e));
	} catch {}
}
function o(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var s = /* @__PURE__ */ new Set();
async function c(n, r, c = {}) {
	if (typeof MediaSource > "u" && function(e) {
		let t = e.canPlayType("application/vnd.apple.mpegurl");
		return t === "probably" || t === "maybe";
	}(n)) {
		let e = c.startPosition && c.startPosition > 0 ? c.startPosition : 0, t = () => {
			if (e <= 0) return;
			let t = e;
			e = 0;
			try {
				n.currentTime = t;
			} catch {}
		}, i = () => {
			t(), c.onReady?.();
		}, a = () => c.onError?.("native hls error");
		return n.addEventListener("loadedmetadata", i), n.addEventListener("error", a), n.src = r, n.readyState >= 1 && t(), {
			destroy() {
				e = 0, n.removeEventListener("loadedmetadata", i), n.removeEventListener("error", a), n.removeAttribute("src"), n.load();
			},
			levels: [],
			getCurrentLevel: () => -1,
			setCurrentLevel: () => void 0,
			setNextLevel: () => void 0,
			autoLevelEnabled: !0,
			bandwidthEstimate: 0,
			onLevelSwitched: () => () => void 0,
			audioTracks: [],
			getCurrentAudioTrack: () => -1,
			setAudioTrack: () => void 0,
			onAudioTrackSwitched: () => () => void 0,
			loadSource(e) {
				n.src = e;
			},
			onLevelLoaded: () => () => void 0,
			hasAudio: () => !1
		};
	}
	let { default: l } = await import("./hls-Df8fQsM9.js");
	if (l.isSupported()) {
		let u = i(), d = new l({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: c.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: u,
			minAutoBitrate: function() {
				try {
					return e().audioQualityMinAutoBitrate();
				} catch {
					return t(void 0);
				}
			}(),
			renderTextTracksNatively: !1,
			fragLoadPolicy: { default: {
				maxTimeToFirstByteMs: 3e4,
				maxLoadTimeMs: 12e4,
				timeoutRetry: {
					maxNumRetry: 4,
					retryDelayMs: 0,
					maxRetryDelayMs: 0
				},
				errorRetry: {
					maxNumRetry: 6,
					retryDelayMs: 1e3,
					maxRetryDelayMs: 8e3
				}
			} },
			...c.hlsConfig,
			xhrSetup: (e) => {
				let t = c.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), f = {
			hls: d,
			interval: null
		};
		s.add(f), f.interval = setInterval(() => function(e) {
			s.has(e) && a(e.hls.bandwidthEstimate);
		}(f), 3e4);
		function p() {
			s.has(f) && (g(), a(d.bandwidthEstimate), s.delete(f), f.interval !== null && clearInterval(f.interval));
		}
		let m = null, h = null;
		function g() {
			m = null, h = null;
		}
		d.on(l.Events.MANIFEST_PARSED, () => {
			g(), c.onReady?.();
		}), d.on(l.Events.ERROR, (e, t) => {
			t?.fatal && (c.onError?.(t.details ?? "fatal hls error"), p(), d.destroy());
		});
		let _ = [];
		return d.on(l.Events.LEVEL_LOADED, () => {
			g();
			for (let e of [..._]) e();
		}), d.loadSource(r), d.attachMedia(n), {
			destroy() {
				p();
				try {
					d.destroy();
				} catch {}
			},
			get levels() {
				return m ||= d.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				}));
			},
			getCurrentLevel() {
				return d.currentLevel;
			},
			setCurrentLevel(e) {
				d.currentLevel = e;
			},
			setNextLevel(e) {
				d.nextLevel = e;
			},
			get autoLevelEnabled() {
				return d.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return d.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return d.on(l.Events.LEVEL_SWITCHED, t), () => d.off(l.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return h ||= (d.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				}));
			},
			getCurrentAudioTrack() {
				return d.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				d.audioTrack = e;
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return d.on(l.Events.AUDIO_TRACK_SWITCHED, t), () => d.off(l.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return _.push(e), () => {
					let t = _.indexOf(e);
					t >= 0 && _.splice(t, 1);
				};
			},
			hasAudio() {
				return (d.audioTracks?.length ?? 0) > 0 || d.levels.some((e) => o(e.audioCodec));
			},
			loadSource(e) {
				d.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
export { c as t };

//# sourceMappingURL=hls-playback-BSMl5PHk.js.map