import { d as e, f as t } from "./messages-CJrHtZON.js";
import { n } from "./useMessages-YyT0f4xD.js";
import { a as r, u as i } from "./usePreferencesStore-DsvUnnJJ.js";
import { S as a, t as o } from "./client-BgW9vvQv.js";
import { n as s } from "./useApiBase-DXTBY90j.js";
import { i as c, t as l } from "./useSyncPlayStore-CIppCGwH.js";
import { t as u } from "./useToastStore-C4gUSEOn.js";
import { computed as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as v, onScopeDispose as y, openBlock as b, ref as x, toDisplayString as S, unref as C, watch as w } from "vue";
import { defineStore as T } from "pinia";
// src/components/player/hls-playback.ts
var E = "phlix-bandwidth-estimate";
function D(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function O() {
	try {
		let e = localStorage.getItem(E);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? D(t) : 0;
	} catch {
		return 0;
	}
}
function k() {
	try {
		return r().audioQualityMinAutoBitrate();
	} catch {
		return i(void 0);
	}
}
function A(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(E, String(e));
	} catch {}
}
function j(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function M(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var N = /* @__PURE__ */ new Set();
function P(e) {
	N.has(e) && A(e.hls.bandwidthEstimate);
}
async function F(e, t, n = {}) {
	if (typeof MediaSource > "u" && j(e)) {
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
		let i = O(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: k(),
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
		N.add(o), o.interval = setInterval(() => P(o), 3e4);
		function s() {
			N.has(o) && (u(), A(a.bandwidthEstimate), N.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => M(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var I = T("phlix-player-ui", () => {
	let e = x(!1);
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
}), L = {
	key: 0,
	class: "syncplay-controls"
}, R = ["aria-label"], ee = { class: "syncplay-controls__wait-label" }, te = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, ne = { class: "syncplay-controls__reconnect-label" }, re = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, ie = { class: "syncplay-controls__reconnect-label" }, ae = { class: "syncplay-controls__transport" }, oe = ["aria-label"], se = ["aria-label"], ce = ["aria-label"], z = { class: "syncplay-controls__status-label" }, B = 10, V = /*#__PURE__*/ t(/* @__PURE__ */ g({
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
		let i = t, o = r, { t: g } = n(), T = l(), E = u(), D = _("phlixConfig", null), O = s(), k = d(() => i.apiBase ?? O.value);
		c((e) => {
			E.error(a(e, D?.locale, g("syncplay.commandRejected")));
		}), y(() => c(null));
		let A = x(!1), j = d(() => A.value || T.syncStatus === "re-syncing");
		function M() {
			T.retryRealtimeConnection();
		}
		async function N() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "play"), o("play");
			} catch {
				E.error(g("syncplay.commandFailed"));
			}
		}
		async function P() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "pause"), o("pause");
			} catch {
				E.error(g("syncplay.commandFailed"));
			}
		}
		async function F() {
			i.isPlaying ? await P() : await N();
		}
		async function I(e) {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "seek", { position: e }), o("seek", e);
			} catch {
				E.error(g("syncplay.commandFailed"));
			}
		}
		async function V() {
			await I(Math.max(0, i.position - B));
		}
		async function H() {
			await I(Math.min(i.duration, i.position + B));
		}
		return w(() => T.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => C(T).isInRoom ? (b(), p("div", L, [
			j.value ? (b(), p("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": C(g)("syncplay.waitingForMembers")
			}, [h(e, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), m("span", ee, S(C(g)("syncplay.waitingForMembers")), 1)], 8, R)) : f("", !0),
			C(T).reconnectExhausted ? (b(), p("div", te, [
				h(e, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				m("span", ne, S(C(g)("syncplay.reconnectExhausted")), 1),
				m("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, S(C(g)("common.retry")), 1)
			])) : f("", !0),
			C(T).syncPlayCustodyStarved || C(T).hubRelayCustodyStarved ? (b(), p("div", re, [h(e, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), m("span", ie, S(C(g)("syncplay.cookieCustodyUnavailable")), 1)])) : f("", !0),
			m("div", ae, [
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": C(g)("syncplay.rewind"),
					onClick: V
				}, [h(e, { name: "rewind" })], 8, oe),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": t.isPlaying ? C(g)("syncplay.pauseAll") : C(g)("syncplay.playAll"),
					onClick: F
				}, [h(e, { name: t.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, se),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": C(g)("syncplay.fastForward"),
					onClick: H
				}, [h(e, { name: "forward" })], 8, ce)
			]),
			m("div", { class: v(["syncplay-controls__status", `syncplay-controls__status--${C(T).syncStatus}`]) }, [h(e, {
				name: C(T).syncStatus === "synced" ? "check" : C(T).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), m("span", z, S(C(T).syncStatus === "synced" ? C(g)("syncplay.synced") : C(T).syncStatus === "outOfSync" ? C(g)("syncplay.outOfSync") : C(g)("syncplay.reSyncing")), 1)], 2)
		])) : f("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]), H = "/api/v1/cast/devices", U = "/api/v1/roku/devices", W = "/api/v1/airplay/devices", G = "/api/v1/dlna/renderers", le = 1e7, K = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function q(e) {
	return new o({ baseUrl: e });
}
function J(e) {
	return "/" + encodeURIComponent(e);
}
function Y(e, t, n) {
	if (Array.isArray(e)) return e;
	let r = e?.[t];
	if (!Array.isArray(r)) throw new K(n);
	return r;
}
function X(e) {
	return typeof e == "string" && e !== "";
}
function Z(e, t) {
	return Y(e, "devices", t).filter((e) => {
		let t = e;
		return !!t && X(t.device_id) && X(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), typeof e.address == "string" && (t.address = e.address), t;
	});
}
async function ue(e, t) {
	return Z(await q(e).get(H, void 0, t), H);
}
async function de(e, t) {
	return Z(await q(e).get(U, void 0, t), U);
}
async function fe(e, t) {
	return Y(await q(e).get(W, void 0, t), "devices", W).filter((e) => {
		let t = e;
		return !!t && X(t.device_id) && X(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), t;
	});
}
async function pe(e, t) {
	return Y(await q(e).get(G, void 0, t), "renderers", G).filter((e) => {
		let t = e;
		return !!t && X(t.udn) && X(t.friendly_name);
	}).map((e) => {
		let t = {
			id: e.udn,
			name: e.friendly_name,
			has_active_session: e.has_active_session === !0
		};
		return typeof e.session_state == "string" && (t.session_state = e.session_state), typeof e.session_position == "number" && (t.session_position = e.session_position), t;
	});
}
async function me(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${H}${J(t)}/cast`, i, r));
}
async function he(e, t) {
	await q(e).post(`${H}${J(t)}/play`, {}, void 0);
}
async function ge(e, t) {
	await q(e).post(`${H}${J(t)}/pause`, {}, void 0);
}
async function _e(e, t, n) {
	await q(e).post(`${H}${J(t)}/seek`, { position_ms: Math.round(n * 1e3) }, void 0);
}
async function ve(e, t) {
	await q(e).post(`${H}${J(t)}/stop`, {}, void 0);
}
async function ye(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), $(await q(e).post(`${U}${J(t)}/send`, i, r));
}
async function be(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${W}${J(t)}/stream`, i, r));
}
async function xe(e, t) {
	await q(e).post(`${W}${J(t)}/resume`, {}, void 0);
}
async function Q(e, t) {
	await q(e).post(`${W}${J(t)}/pause`, {}, void 0);
}
async function Se(e, t) {
	await q(e).post(`${W}${J(t)}/stop`, {}, void 0);
}
async function Ce(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), $(await q(e).post(`${G}${J(t)}/play`, i, r));
}
async function we(e, t) {
	await q(e).post(`${G}${J(t)}/pause`, {}, void 0);
}
async function Te(e, t, n) {
	await q(e).post(`${G}${J(t)}/seek`, { position_ticks: Math.round(n * le) }, void 0);
}
async function Ee(e, t) {
	await q(e).post(`${G}${J(t)}/stop`, {}, void 0);
}
function $(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
export { F as S, ve as _, de as a, V as b, we as c, _e as d, Te as f, Se as g, Ce as h, pe as i, xe as l, be as m, fe as n, Q as o, ye as p, ue as r, ge as s, K as t, he as u, Ee as v, I as x, me as y };

//# sourceMappingURL=cast-BVd5Gv69.js.map