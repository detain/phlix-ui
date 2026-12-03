import { d as e, f as t } from "./messages-DJWXoUr6.js";
import { n } from "./useMessages-BB_tWzWy.js";
import { a as r, u as i } from "./usePreferencesStore-DsvUnnJJ.js";
import { S as a } from "./client-WlRfSKmL.js";
import { n as o } from "./useApiBase-DXTBY90j.js";
import { i as s, t as c } from "./useSyncPlayStore-ByC8H5YU.js";
import { t as l } from "./useToastStore-C4gUSEOn.js";
import { computed as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as _, onScopeDispose as v, openBlock as y, ref as b, toDisplayString as x, unref as S, watch as C } from "vue";
import { defineStore as w } from "pinia";
// src/components/player/hls-playback.ts
var T = "phlix-bandwidth-estimate";
function E(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function D() {
	try {
		let e = localStorage.getItem(T);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? E(t) : 0;
	} catch {
		return 0;
	}
}
function O() {
	try {
		return r().audioQualityMinAutoBitrate();
	} catch {
		return i(void 0);
	}
}
function k(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(T, String(e));
	} catch {}
}
function A(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function j(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var M = /* @__PURE__ */ new Set();
function N(e) {
	M.has(e) && k(e.hls.bandwidthEstimate);
}
async function P(e, t, n = {}) {
	if (typeof MediaSource > "u" && A(e)) {
		let r = n.startPosition && n.startPosition > 0 ? n.startPosition : 0, i = () => {
			if (r <= 0) return;
			let t = r;
			r = 0;
			try {
				e.currentTime = t;
			} catch {}
		}, a = () => {
			i(), n.onReady?.();
		}, o = () => n.onError?.("native hls error");
		return e.addEventListener("loadedmetadata", a), e.addEventListener("error", o), e.src = t, e.readyState >= 1 && i(), {
			destroy() {
				r = 0, e.removeEventListener("loadedmetadata", a), e.removeEventListener("error", o), e.removeAttribute("src"), e.load();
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
			loadSource(t) {
				e.src = t;
			},
			onLevelLoaded: () => () => void 0,
			hasAudio: () => !1
		};
	}
	let { default: r } = await import("./hls-Wck1ilCu.js");
	if (r.isSupported()) {
		let i = D(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: O(),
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
			...n.hlsConfig,
			xhrSetup: (e) => {
				let t = n.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), o = {
			hls: a,
			interval: null
		};
		M.add(o), o.interval = setInterval(() => N(o), 3e4);
		function s() {
			M.has(o) && (u(), k(a.bandwidthEstimate), M.delete(o), o.interval !== null && clearInterval(o.interval));
		}
		let c = null, l = null;
		function u() {
			c = null, l = null;
		}
		a.on(r.Events.MANIFEST_PARSED, () => {
			u(), n.onReady?.();
		}), a.on(r.Events.ERROR, (e, t) => {
			t?.fatal && (n.onError?.(t.details ?? "fatal hls error"), s(), a.destroy());
		});
		let d = [];
		return a.on(r.Events.LEVEL_LOADED, () => {
			u();
			for (let e of [...d]) e();
		}), a.loadSource(t), a.attachMedia(e), {
			destroy() {
				s();
				try {
					a.destroy();
				} catch {}
			},
			get levels() {
				return c || (c = a.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				})), c);
			},
			getCurrentLevel() {
				return a.currentLevel;
			},
			setCurrentLevel(e) {
				a.currentLevel = e;
			},
			setNextLevel(e) {
				a.nextLevel = e;
			},
			get autoLevelEnabled() {
				return a.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return a.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return a.on(r.Events.LEVEL_SWITCHED, t), () => a.off(r.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return l || (l = (a.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				})), l);
			},
			getCurrentAudioTrack() {
				return a.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				a.audioTrack = e;
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return a.on(r.Events.AUDIO_TRACK_SWITCHED, t), () => a.off(r.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return d.push(e), () => {
					let t = d.indexOf(e);
					t >= 0 && d.splice(t, 1);
				};
			},
			hasAudio() {
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => j(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var F = w("phlix-player-ui", () => {
	let e = b(!1);
	function t(t) {
		e.value = t;
	}
	function n() {
		e.value = !1;
	}
	return {
		theaterActive: e,
		setTheaterActive: t,
		reset: n
	};
}), I = {
	key: 0,
	class: "syncplay-controls"
}, L = ["aria-label"], R = { class: "syncplay-controls__wait-label" }, z = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, B = { class: "syncplay-controls__reconnect-label" }, V = { class: "syncplay-controls__transport" }, H = ["aria-label"], U = ["aria-label"], W = ["aria-label"], G = { class: "syncplay-controls__status-label" }, K = 10, q = /*#__PURE__*/ t(/* @__PURE__ */ h({
	__name: "SyncPlayControls",
	props: {
		position: {},
		duration: {},
		isPlaying: { type: Boolean },
		isBuffering: { type: Boolean },
		apiBase: {}
	},
	emits: [
		"seek",
		"play",
		"pause"
	],
	setup(t, { emit: r }) {
		let i = t, h = r, { t: w } = n(), T = c(), E = l(), D = g("phlixConfig", null), O = o(), k = u(() => i.apiBase ?? O.value);
		s((e) => {
			E.error(a(e, D?.locale, w("syncplay.commandRejected")));
		}), v(() => s(null));
		let A = b(!1), j = u(() => A.value || T.syncStatus === "re-syncing");
		function M() {
			T.retryRealtimeConnection();
		}
		async function N() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "play"), h("play");
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function P() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "pause"), h("pause");
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function F() {
			i.isPlaying ? await P() : await N();
		}
		async function q(e) {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "seek", { position: e }), h("seek", e);
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function J() {
			await q(Math.max(0, i.position - K));
		}
		async function Y() {
			await q(Math.min(i.duration, i.position + K));
		}
		return C(() => T.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => S(T).isInRoom ? (y(), f("div", I, [
			j.value ? (y(), f("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": S(w)("syncplay.waitingForMembers")
			}, [m(e, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), p("span", R, x(S(w)("syncplay.waitingForMembers")), 1)], 8, L)) : d("", !0),
			S(T).reconnectExhausted ? (y(), f("div", z, [
				m(e, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				p("span", B, x(S(w)("syncplay.reconnectExhausted")), 1),
				p("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, x(S(w)("common.retry")), 1)
			])) : d("", !0),
			p("div", V, [
				p("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": S(w)("syncplay.rewind"),
					onClick: J
				}, [m(e, { name: "rewind" })], 8, H),
				p("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": t.isPlaying ? S(w)("syncplay.pauseAll") : S(w)("syncplay.playAll"),
					onClick: F
				}, [m(e, { name: t.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, U),
				p("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": S(w)("syncplay.fastForward"),
					onClick: Y
				}, [m(e, { name: "forward" })], 8, W)
			]),
			p("div", { class: _(["syncplay-controls__status", `syncplay-controls__status--${S(T).syncStatus}`]) }, [m(e, {
				name: S(T).syncStatus === "synced" ? "check" : S(T).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), p("span", G, x(S(T).syncStatus === "synced" ? S(w)("syncplay.synced") : S(T).syncStatus === "outOfSync" ? S(w)("syncplay.outOfSync") : S(w)("syncplay.reSyncing")), 1)], 2)
		])) : d("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
export { F as n, P as r, q as t };

//# sourceMappingURL=SyncPlayControls-BHYYbevf.js.map