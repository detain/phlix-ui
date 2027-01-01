import { a as e, d as t } from "./usePreferencesStore-C7JiIWty.js";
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
		n.addEventListener("loadedmetadata", i), n.addEventListener("error", a), n.src = r, n.readyState >= 1 && t();
		let o = !1;
		return {
			destroy() {
				o = !0, e = 0, n.removeEventListener("loadedmetadata", i), n.removeEventListener("error", a), n.removeAttribute("src"), n.load();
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
		let p = !1;
		function m() {
			p = !0, s.has(f) && (_(), a(d.bandwidthEstimate), s.delete(f), f.interval !== null && clearInterval(f.interval));
		}
		let h = null, g = null;
		function _() {
			h = null, g = null;
		}
		d.on(l.Events.MANIFEST_PARSED, () => {
			_(), c.onReady?.();
		}), d.on(l.Events.ERROR, (e, t) => {
			t?.fatal && (c.onError?.(t.details ?? "fatal hls error"), m(), d.destroy());
		});
		let v = [];
		return d.on(l.Events.LEVEL_LOADED, () => {
			_();
			for (let e of [...v]) e();
		}), d.loadSource(r), d.attachMedia(n), {
			destroy() {
				m();
				try {
					d.destroy();
				} catch {}
			},
			get levels() {
				return h ||= d.levels.map((e, t) => ({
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
				return !p && (d.currentLevel = e, !0);
			},
			setNextLevel(e) {
				return !p && (d.nextLevel = e, !0);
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
				return g ||= (d.audioTracks ?? []).map((e, t) => ({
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
				return !p && (d.audioTrack = e, !0);
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return d.on(l.Events.AUDIO_TRACK_SWITCHED, t), () => d.off(l.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return v.push(e), () => {
					let t = v.indexOf(e);
					t >= 0 && v.splice(t, 1);
				};
			},
			hasAudio() {
				return (d.audioTracks?.length ?? 0) > 0 || d.levels.some((e) => o(e.audioCodec));
			},
			loadSource(e) {
				return !p && (d.loadSource(e), !0);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
export { c as t };

//# sourceMappingURL=hls-playback-Cl-wV0VX.js.map