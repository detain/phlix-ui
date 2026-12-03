import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { n } from "./useMessages-ToYaSjFX.js";
import { b as r } from "./client-B9-TpTBU.js";
import { n as i } from "./useApiBase-DXTBY90j.js";
import { i as a, t as o } from "./useSyncPlayStore-B38L3Ult.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { computed as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createVNode as f, defineComponent as p, inject as m, normalizeClass as h, onScopeDispose as g, openBlock as _, ref as v, toDisplayString as y, unref as b, watch as x } from "vue";
import { defineStore as S } from "pinia";
// src/components/player/hls-playback.ts
var C = "phlix-bandwidth-estimate";
function w(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function T() {
	try {
		let e = localStorage.getItem(C);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? w(t) : 0;
	} catch {
		return 0;
	}
}
function E(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(C, String(e));
	} catch {}
}
function D(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function O(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var k = /* @__PURE__ */ new Set();
function A(e) {
	k.has(e) && E(e.hls.bandwidthEstimate);
}
async function j(e, t, n = {}) {
	if (typeof MediaSource > "u" && D(e)) {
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
	let { default: r } = await import("./hls-fNqmoNsg.js");
	if (r.isSupported()) {
		let i = T(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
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
		k.add(o), o.interval = setInterval(() => A(o), 3e4);
		function s() {
			k.has(o) && (u(), E(a.bandwidthEstimate), k.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => O(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var M = S("phlix-player-ui", () => {
	let e = v(!1);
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
}), N = {
	key: 0,
	class: "syncplay-controls"
}, P = ["aria-label"], F = { class: "syncplay-controls__wait-label" }, I = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, L = { class: "syncplay-controls__reconnect-label" }, R = { class: "syncplay-controls__transport" }, z = ["aria-label"], B = ["aria-label"], V = ["aria-label"], H = { class: "syncplay-controls__status-label" }, U = 10, W = /*#__PURE__*/ t(/* @__PURE__ */ p({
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
	setup(t, { emit: p }) {
		let S = t, C = p, { t: w } = n(), T = o(), E = s(), D = m("phlixConfig", null), O = i(), k = c(() => S.apiBase ?? O.value);
		a((e) => {
			E.error(r(e, D?.locale, w("syncplay.commandRejected")));
		}), g(() => a(null));
		let A = v(!1), j = c(() => A.value || T.syncStatus === "re-syncing");
		function M() {
			T.retryRealtimeConnection();
		}
		async function W() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "play"), C("play");
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function G() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "pause"), C("pause");
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function K() {
			S.isPlaying ? await G() : await W();
		}
		async function q(e) {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "seek", { position: e }), C("seek", e);
			} catch {
				E.error(w("syncplay.commandFailed"));
			}
		}
		async function J() {
			await q(Math.max(0, S.position - U));
		}
		async function Y() {
			await q(Math.min(S.duration, S.position + U));
		}
		return x(() => T.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => b(T).isInRoom ? (_(), u("div", N, [
			j.value ? (_(), u("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": b(w)("syncplay.waitingForMembers")
			}, [f(e, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), d("span", F, y(b(w)("syncplay.waitingForMembers")), 1)], 8, P)) : l("", !0),
			b(T).reconnectExhausted ? (_(), u("div", I, [
				f(e, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				d("span", L, y(b(w)("syncplay.reconnectExhausted")), 1),
				d("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, y(b(w)("common.retry")), 1)
			])) : l("", !0),
			d("div", R, [
				d("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": b(w)("syncplay.rewind"),
					onClick: J
				}, [f(e, { name: "rewind" })], 8, z),
				d("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": t.isPlaying ? b(w)("syncplay.pauseAll") : b(w)("syncplay.playAll"),
					onClick: K
				}, [f(e, { name: t.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, B),
				d("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": b(w)("syncplay.fastForward"),
					onClick: Y
				}, [f(e, { name: "forward" })], 8, V)
			]),
			d("div", { class: h(["syncplay-controls__status", `syncplay-controls__status--${b(T).syncStatus}`]) }, [f(e, {
				name: b(T).syncStatus === "synced" ? "check" : b(T).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), d("span", H, y(b(T).syncStatus === "synced" ? b(w)("syncplay.synced") : b(T).syncStatus === "outOfSync" ? b(w)("syncplay.outOfSync") : b(w)("syncplay.reSyncing")), 1)], 2)
		])) : l("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
export { M as n, j as r, W as t };

//# sourceMappingURL=SyncPlayControls-BFxpFxfm.js.map