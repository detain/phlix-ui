import { a as e, d as t } from "./usePreferencesStore-C7JiIWty.js";
// src/components/player/hls-playback.ts
var n = "phlix-bandwidth-estimate", r = "networkError";
function i(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function a() {
	try {
		let e = localStorage.getItem(n);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? i(t) : 0;
	} catch {
		return 0;
	}
}
function o(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(n, String(e));
	} catch {}
}
function s(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var c = /* @__PURE__ */ new Set();
async function l(n, i, l = {}) {
	if (typeof MediaSource > "u" && function(e) {
		let t = e.canPlayType("application/vnd.apple.mpegurl");
		return t === "probably" || t === "maybe";
	}(n)) {
		let e = l.startPosition && l.startPosition > 0 ? l.startPosition : 0, t = () => {
			if (e <= 0) return;
			let t = e;
			e = 0;
			try {
				n.currentTime = t;
			} catch {}
		}, r = () => {
			t(), l.onReady?.();
		}, a = () => l.onError?.("native hls error");
		n.addEventListener("loadedmetadata", r), n.addEventListener("error", a), n.src = i, n.readyState >= 1 && t();
		let o = !1;
		return {
			destroy() {
				o = !0, e = 0, n.removeEventListener("loadedmetadata", r), n.removeEventListener("error", a), n.removeAttribute("src"), n.load();
			},
			levels: [],
			getCurrentLevel: () => -1,
			setCurrentLevel: () => !1,
			setNextLevel: () => !1,
			autoLevelEnabled: !0,
			bandwidthEstimate: 0,
			onLevelSwitched: () => () => void 0,
			audioTracks: [],
			getCurrentAudioTrack: () => -1,
			setAudioTrack: () => !1,
			onAudioTrackSwitched: () => () => void 0,
			loadSource(e) {
				return !o && (n.src = e, !0);
			},
			onLevelLoaded: () => () => void 0,
			hasAudio: () => !1
		};
	}
	let { default: u } = await import("./hls-Df8fQsM9.js");
	if (u.isSupported()) {
		let d = a(), f = new u({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: l.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: d,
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
			...l.hlsConfig,
			xhrSetup: (e) => {
				let t = l.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), p = {
			hls: f,
			interval: null
		};
		c.add(p), p.interval = setInterval(() => function(e) {
			c.has(e) && o(e.hls.bandwidthEstimate);
		}(p), 3e4);
		let m = !1;
		function h() {
			m = !0, c.has(p) && (S(), o(f.bandwidthEstimate), c.delete(p), p.interval !== null && clearInterval(p.interval));
		}
		let g = 0, _ = !1, v = null;
		function y(e) {
			l.onError?.(e), h(), f.destroy();
		}
		let b = null, x = null;
		function S() {
			b = null, x = null;
		}
		f.on(u.Events.MANIFEST_PARSED, () => {
			S(), g = 0, l.onReady?.();
		}), f.on(u.Events.ERROR, (e, t) => {
			if (!t?.fatal) return;
			let n = t.details ?? "fatal hls error";
			if (t.type === r) {
				let e = t.response?.code;
				if (e === 401 || e === 403) {
					if (v) return;
					if (_ || !l.onAuthExpired) {
						y(n);
						return;
					}
					_ = !0, v = Promise.resolve().then(() => l.onAuthExpired?.()).then((e) => {
						v = null, m || (e === !1 ? y(n) : f.startLoad());
					}, () => {
						v = null, m || y(n);
					});
					return;
				}
				if (g >= 3) {
					y(n);
					return;
				}
				g += 1, f.startLoad();
			} else y(n);
		});
		let C = [];
		return f.on(u.Events.LEVEL_LOADED, () => {
			S(), g = 0;
			for (let e of [...C]) e();
		}), f.loadSource(i), f.attachMedia(n), {
			destroy() {
				h();
				try {
					f.destroy();
				} catch {}
			},
			get levels() {
				return b ||= f.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				}));
			},
			getCurrentLevel() {
				return f.currentLevel;
			},
			setCurrentLevel(e) {
				return !m && (f.currentLevel = e, !0);
			},
			setNextLevel(e) {
				return !m && (f.nextLevel = e, !0);
			},
			get autoLevelEnabled() {
				return f.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return f.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return f.on(u.Events.LEVEL_SWITCHED, t), () => f.off(u.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return x ||= (f.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				}));
			},
			getCurrentAudioTrack() {
				return f.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				return !m && (f.audioTrack = e, !0);
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return f.on(u.Events.AUDIO_TRACK_SWITCHED, t), () => f.off(u.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return C.push(e), () => {
					let t = C.indexOf(e);
					t >= 0 && C.splice(t, 1);
				};
			},
			hasAudio() {
				return (f.audioTracks?.length ?? 0) > 0 || f.levels.some((e) => s(e.audioCodec));
			},
			loadSource(e) {
				return !m && (f.loadSource(e), !0);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
export { l as t };

//# sourceMappingURL=hls-playback-DcW4cTGl.js.map