import { d as e, f as t } from "./messages-DNOvS52D.js";
import { n } from "./useMessages-CyjUQgsH.js";
import { a as r, u as i } from "./usePreferencesStore-DCF7U7J6.js";
import { S as a, t as o } from "./client-BcECtrP-.js";
import { n as s } from "./useApiBase-BXD5Hbq6.js";
import { i as c, t as l } from "./useSyncPlayStore-tP_faAvs.js";
import { t as u } from "./useToastStore-C-q9iRWV.js";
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
function k(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(E, String(e));
	} catch {}
}
function A(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var j = /* @__PURE__ */ new Set();
async function M(e, t, n = {}) {
	if (typeof MediaSource > "u" && function(e) {
		let t = e.canPlayType("application/vnd.apple.mpegurl");
		return t === "probably" || t === "maybe";
	}(e)) {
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
	let { default: a } = await import("./hls-Df8fQsM9.js");
	if (a.isSupported()) {
		let o = O(), s = new a({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: o,
			minAutoBitrate: function() {
				try {
					return r().audioQualityMinAutoBitrate();
				} catch {
					return i(void 0);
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
			...n.hlsConfig,
			xhrSetup: (e) => {
				let t = n.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), c = {
			hls: s,
			interval: null
		};
		j.add(c), c.interval = setInterval(() => function(e) {
			j.has(e) && k(e.hls.bandwidthEstimate);
		}(c), 3e4);
		function l() {
			j.has(c) && (f(), k(s.bandwidthEstimate), j.delete(c), c.interval !== null && clearInterval(c.interval));
		}
		let u = null, d = null;
		function f() {
			u = null, d = null;
		}
		s.on(a.Events.MANIFEST_PARSED, () => {
			f(), n.onReady?.();
		}), s.on(a.Events.ERROR, (e, t) => {
			t?.fatal && (n.onError?.(t.details ?? "fatal hls error"), l(), s.destroy());
		});
		let p = [];
		return s.on(a.Events.LEVEL_LOADED, () => {
			f();
			for (let e of [...p]) e();
		}), s.loadSource(t), s.attachMedia(e), {
			destroy() {
				l();
				try {
					s.destroy();
				} catch {}
			},
			get levels() {
				return u ||= s.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				}));
			},
			getCurrentLevel() {
				return s.currentLevel;
			},
			setCurrentLevel(e) {
				s.currentLevel = e;
			},
			setNextLevel(e) {
				s.nextLevel = e;
			},
			get autoLevelEnabled() {
				return s.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return s.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return s.on(a.Events.LEVEL_SWITCHED, t), () => s.off(a.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return d ||= (s.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				}));
			},
			getCurrentAudioTrack() {
				return s.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				s.audioTrack = e;
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return s.on(a.Events.AUDIO_TRACK_SWITCHED, t), () => s.off(a.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return p.push(e), () => {
					let t = p.indexOf(e);
					t >= 0 && p.splice(t, 1);
				};
			},
			hasAudio() {
				return (s.audioTracks?.length ?? 0) > 0 || s.levels.some((e) => A(e.audioCodec));
			},
			loadSource(e) {
				s.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var N = T("phlix-player-ui", () => {
	let e = x(!1);
	return {
		theaterActive: e,
		setTheaterActive: function(t) {
			e.value = t;
		},
		reset: function() {
			e.value = !1;
		}
	};
}), P = {
	key: 0,
	class: "syncplay-controls"
}, F = ["aria-label"], I = { class: "syncplay-controls__wait-label" }, L = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, ee = { class: "syncplay-controls__reconnect-label" }, te = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, ne = { class: "syncplay-controls__reconnect-label" }, re = { class: "syncplay-controls__transport" }, ie = ["aria-label"], ae = ["aria-label"], oe = ["aria-label"], R = { class: "syncplay-controls__status-label" }, z = 10, B = /*#__PURE__*/ t(/* @__PURE__ */ g({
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
		async function B() {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "pause"), o("pause");
			} catch {
				E.error(g("syncplay.commandFailed"));
			}
		}
		async function V() {
			i.isPlaying ? await B() : await N();
		}
		async function H(e) {
			if (T.isInRoom) try {
				await T.sendCommand(k.value, "seek", { position: e }), o("seek", e);
			} catch {
				E.error(g("syncplay.commandFailed"));
			}
		}
		async function U() {
			await H(Math.max(0, i.position - z));
		}
		async function W() {
			await H(Math.min(i.duration, i.position + z));
		}
		return w(() => T.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => C(T).isInRoom ? (b(), p("div", P, [
			j.value ? (b(), p("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": C(g)("syncplay.waitingForMembers")
			}, [h(e, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), m("span", I, S(C(g)("syncplay.waitingForMembers")), 1)], 8, F)) : f("", !0),
			C(T).reconnectExhausted ? (b(), p("div", L, [
				h(e, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				m("span", ee, S(C(g)("syncplay.reconnectExhausted")), 1),
				m("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, S(C(g)("common.retry")), 1)
			])) : f("", !0),
			C(T).syncPlayCustodyStarved || C(T).hubRelayCustodyStarved ? (b(), p("div", te, [h(e, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), m("span", ne, S(C(g)("syncplay.cookieCustodyUnavailable")), 1)])) : f("", !0),
			m("div", re, [
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": C(g)("syncplay.rewind"),
					onClick: U
				}, [h(e, { name: "rewind" })], 8, ie),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": t.isPlaying ? C(g)("syncplay.pauseAll") : C(g)("syncplay.playAll"),
					onClick: V
				}, [h(e, { name: t.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, ae),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": C(g)("syncplay.fastForward"),
					onClick: W
				}, [h(e, { name: "forward" })], 8, oe)
			]),
			m("div", { class: v(["syncplay-controls__status", `syncplay-controls__status--${C(T).syncStatus}`]) }, [h(e, {
				name: C(T).syncStatus === "synced" ? "check" : C(T).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), m("span", R, S(C(T).syncStatus === "synced" ? C(g)("syncplay.synced") : C(T).syncStatus === "outOfSync" ? C(g)("syncplay.outOfSync") : C(g)("syncplay.reSyncing")), 1)], 2)
		])) : f("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]), V = "/api/v1/cast/devices", H = "/api/v1/roku/devices", U = "/api/v1/airplay/devices", W = "/api/v1/dlna/renderers", G = 1e7, K = class extends Error {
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
async function se(e, t) {
	return Z(await q(e).get(V, void 0, t), V);
}
async function ce(e, t) {
	return Z(await q(e).get(H, void 0, t), H);
}
async function le(e, t) {
	return Y(await q(e).get(U, void 0, t), "devices", U).filter((e) => {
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
async function ue(e, t) {
	return Y(await q(e).get(W, void 0, t), "renderers", W).filter((e) => {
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
async function de(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${V}${J(t)}/cast`, i, r));
}
async function et(e, t) {
	await q(e).post(`${V}${J(t)}/play`, {}, void 0);
}
async function tt(e, t) {
	await q(e).post(`${V}${J(t)}/pause`, {}, void 0);
}
async function nt(e, t, n) {
	await q(e).post(`${V}${J(t)}/seek`, { position_ms: Math.round(n * 1e3) }, void 0);
}
async function Q(e, t) {
	await q(e).post(`${V}${J(t)}/stop`, {}, void 0);
}
async function rt(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), $(await q(e).post(`${H}${J(t)}/send`, i, r));
}
async function it(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${U}${J(t)}/stream`, i, r));
}
async function at(e, t) {
	await q(e).post(`${U}${J(t)}/resume`, {}, void 0);
}
async function ot(e, t) {
	await q(e).post(`${U}${J(t)}/pause`, {}, void 0);
}
async function st(e, t) {
	await q(e).post(`${U}${J(t)}/stop`, {}, void 0);
}
async function ct(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), $(await q(e).post(`${W}${J(t)}/play`, i, r));
}
async function lt(e, t) {
	await q(e).post(`${W}${J(t)}/pause`, {}, void 0);
}
async function ut(e, t, n) {
	await q(e).post(`${W}${J(t)}/seek`, { position_ticks: Math.round(n * G) }, void 0);
}
async function dt(e, t) {
	await q(e).post(`${W}${J(t)}/stop`, {}, void 0);
}
function $(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
export { M as S, Q as _, ce as a, B as b, lt as c, nt as d, ut as f, st as g, ct as h, ue as i, at as l, it as m, le as n, ot as o, rt as p, se as r, tt as s, K as t, et as u, dt as v, N as x, de as y };

//# sourceMappingURL=cast--C29yUlG.js.map