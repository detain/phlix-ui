import { d as e, f as t } from "./messages-CGC3Uf5_.js";
import { n } from "./useMessages-BHClAd26.js";
import { L as r, N as i, T as a, a as o, i as s, k as c, r as l, u, w as d } from "./usePreferencesStore-2FthqVWQ.js";
import { i as f, t as p } from "./useSyncPlayStore-T52Emq7J.js";
import { S as ee, t as m } from "./client-rwzPLkyt.js";
import { n as te, t as h } from "./useApiBase-BXD5Hbq6.js";
import { t as g } from "./useAuthStore-Bhbo4udH.js";
import { t as ne } from "./useToastStore-C-q9iRWV.js";
import { t as re } from "./useThemesStore-CAV2J3b7.js";
import { t as ie } from "./useThemeSyncStore-DRHY8cms.js";
import { computed as ae, createCommentVNode as _, createElementBlock as v, createElementVNode as y, createVNode as b, defineComponent as x, inject as oe, normalizeClass as se, onScopeDispose as ce, openBlock as S, ref as C, toDisplayString as w, unref as T, watch as le, watchEffect as E } from "vue";
import { defineStore as ue } from "pinia";
// src/components/player/hls-playback.ts
var D = "phlix-bandwidth-estimate";
function de(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function et() {
	try {
		let e = localStorage.getItem(D);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? de(t) : 0;
	} catch {
		return 0;
	}
}
function O(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(D, String(e));
	} catch {}
}
function tt(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var k = /* @__PURE__ */ new Set();
async function nt(e, t, n = {}) {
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
	let { default: r } = await import("./hls-Df8fQsM9.js");
	if (r.isSupported()) {
		let i = et(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: function() {
				try {
					return o().audioQualityMinAutoBitrate();
				} catch {
					return u(void 0);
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
		}), s = {
			hls: a,
			interval: null
		};
		k.add(s), s.interval = setInterval(() => function(e) {
			k.has(e) && O(e.hls.bandwidthEstimate);
		}(s), 3e4);
		function c() {
			k.has(s) && (f(), O(a.bandwidthEstimate), k.delete(s), s.interval !== null && clearInterval(s.interval));
		}
		let l = null, d = null;
		function f() {
			l = null, d = null;
		}
		a.on(r.Events.MANIFEST_PARSED, () => {
			f(), n.onReady?.();
		}), a.on(r.Events.ERROR, (e, t) => {
			t?.fatal && (n.onError?.(t.details ?? "fatal hls error"), c(), a.destroy());
		});
		let p = [];
		return a.on(r.Events.LEVEL_LOADED, () => {
			f();
			for (let e of [...p]) e();
		}), a.loadSource(t), a.attachMedia(e), {
			destroy() {
				c();
				try {
					a.destroy();
				} catch {}
			},
			get levels() {
				return l ||= a.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				}));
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
				return d ||= (a.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				}));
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
				return p.push(e), () => {
					let t = p.indexOf(e);
					t >= 0 && p.splice(t, 1);
				};
			},
			hasAudio() {
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => tt(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// node_modules/@phlix/tokens/dist/phlix-tokens.js
function A(e) {
	let t = e.trim().replace(/^#/, "");
	return t.length === 3 && (t = t.split("").map((e) => e + e).join("")), /^[0-9a-fA-F]{6}$/.test(t) ? {
		r: parseInt(t.slice(0, 2), 16),
		g: parseInt(t.slice(2, 4), 16),
		b: parseInt(t.slice(4, 6), 16)
	} : null;
}
var j = (e) => Math.max(0, Math.min(255, Math.round(e))), M = ({ r: e, g: t, b: n }) => "#" + [
	e,
	t,
	n
].map((e) => j(e).toString(16).padStart(2, "0")).join("");
function N(e, t) {
	return {
		r: e.r * (1 - t),
		g: e.g * (1 - t),
		b: e.b * (1 - t)
	};
}
var P = ({ r: e, g: t, b: n }, r) => `rgba(${j(e)}, ${j(t)}, ${j(n)}, ${r})`;
function F({ r: e, g: t, b: n }) {
	let r = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r[0] + .7152 * r[1] + .0722 * r[2];
}
var I = "#2a1804", L = "#fff8ec", rt = [
	"--accent",
	"--accent-hover",
	"--accent-active",
	"--accent-soft",
	"--accent-ring",
	"--accent-text",
	"--accent-contrast"
], it = "#e8dcc6", R = 4.5, z = 25;
function B(e, t) {
	let n = F(e), r = F(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
var at = "#ffffff", ot = "#000000";
function st(e) {
	let t = A(I), n = A(L);
	if (!t || !n) throw Error("ACCENT_INK_DARK/ACCENT_INK_LIGHT must be parseable hex — this is a source bug");
	let r = B(e, t), i = B(e, n);
	return r >= R || i >= R ? r >= i ? I : L : B(e, {
		r: 255,
		g: 255,
		b: 255
	}) >= B(e, {
		r: 0,
		g: 0,
		b: 0
	}) ? at : ot;
}
function ct(e) {
	let t = A(it);
	if (!t) throw Error("LIGHT_TEXT_REFERENCE must be a parseable hex — this is a source bug");
	let n = { ...e }, r = 0;
	for (; B(n, t) < R;) {
		if (r >= z) throw Error(`accent-text could not clear AA within ${z} passes`);
		n = N(n, .1), r++;
	}
	return n;
}
function V(e, t = "dark") {
	let n = A(e);
	if (!n) return null;
	let r = st(n);
	return {
		"--accent": M(n),
		"--accent-hover": M(function(e, t) {
			return {
				r: e.r + (255 - e.r) * t,
				g: e.g + (255 - e.g) * t,
				b: e.b + (255 - e.b) * t
			};
		}(n, .12)),
		"--accent-active": M(N(n, .12)),
		"--accent-soft": P(n, .14),
		"--accent-ring": P(n, .55),
		"--accent-text": M(t === "light" ? ct(n) : n),
		"--accent-contrast": r
	};
}
// src/composables/useTheme.ts
var H = "data-tv";
function U(e, t, n) {
	if (typeof document > "u") return;
	let r = document.documentElement;
	a(r);
	for (let e of rt) r.style.removeProperty(e);
	r.setAttribute("data-theme", n === null ? e.theme : n.base), r.setAttribute("data-density", e.density), t ? r.setAttribute("data-reduced-motion", "true") : r.removeAttribute("data-reduced-motion"), e.tv ? r.setAttribute(H, "true") : r.removeAttribute(H), n !== null && d(r, n.tokens);
	let i = e.accent ? V(e.accent) : null;
	if (i) for (let [e, t] of Object.entries(i)) r.style.setProperty(e, t);
}
function lt(e, t) {
	let n = s(), r = !l();
	e && r && (n.theme = e), t !== void 0 && r && (n.tv = t);
	let a = n.reducedMotion === "on" || n.reducedMotion !== "off" && typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, o = i();
	U(n, a, o !== null && o.id === n.theme ? o : null);
}
function ut() {
	let e = o(), t = re(), n = g(), i = h(), a = ie();
	return E(() => {
		n.isLoggedIn && t.load(i.value);
	}), E(() => {
		let n = t.styleFor(e.theme);
		U({
			theme: e.theme,
			density: e.density,
			accent: e.accent,
			tv: e.tv
		}, e.effectiveReducedMotion, n), c(e.theme) ? r(null) : n !== null && r(n);
	}), E(() => {
		n.isLoggedIn ? a.syncFromServer(i.value) : a.endSession();
	}), le(() => e.theme, (e) => a.queuePut(i.value, e)), e;
}
// src/stores/usePlayerUiStore.ts
var dt = ue("phlix-player-ui", () => {
	let e = C(!1);
	return {
		theaterActive: e,
		setTheaterActive: function(t) {
			e.value = t;
		},
		reset: function() {
			e.value = !1;
		}
	};
}), en = {
	key: 0,
	class: "syncplay-controls"
}, tn = ["aria-label"], nn = { class: "syncplay-controls__wait-label" }, rn = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, an = { class: "syncplay-controls__reconnect-label" }, on = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, sn = { class: "syncplay-controls__reconnect-label" }, cn = { class: "syncplay-controls__transport" }, ln = ["aria-label"], un = ["aria-label"], dn = ["aria-label"], er = { class: "syncplay-controls__status-label" }, W = 10, tr = /*#__PURE__*/ t(/* @__PURE__ */ x({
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
		let i = t, a = r, { t: o } = n(), s = p(), c = ne(), l = oe("phlixConfig", null), u = te(), d = ae(() => i.apiBase ?? u.value);
		f((e) => {
			c.error(ee(e, l?.locale, o("syncplay.commandRejected")));
		}), ce(() => f(null));
		let m = C(!1), h = ae(() => m.value || s.syncStatus === "re-syncing");
		function g() {
			s.retryRealtimeConnection();
		}
		async function re() {
			if (s.isInRoom) try {
				await s.sendCommand(d.value, "play"), a("play");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function ie() {
			if (s.isInRoom) try {
				await s.sendCommand(d.value, "pause"), a("pause");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function x() {
			i.isPlaying ? await ie() : await re();
		}
		async function E(e) {
			if (s.isInRoom) try {
				await s.sendCommand(d.value, "seek", { position: e }), a("seek", e);
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function ue() {
			await E(Math.max(0, i.position - W));
		}
		async function D() {
			await E(Math.min(i.duration, i.position + W));
		}
		return le(() => s.syncStatus, (e) => {
			e === "re-syncing" ? m.value = !0 : m.value = !1;
		}), (n, r) => T(s).isInRoom ? (S(), v("div", en, [
			h.value ? (S(), v("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": T(o)("syncplay.waitingForMembers")
			}, [b(e, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), y("span", nn, w(T(o)("syncplay.waitingForMembers")), 1)], 8, tn)) : _("", !0),
			T(s).reconnectExhausted ? (S(), v("div", rn, [
				b(e, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				y("span", an, w(T(o)("syncplay.reconnectExhausted")), 1),
				y("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: g
				}, w(T(o)("common.retry")), 1)
			])) : _("", !0),
			T(s).syncPlayCustodyStarved || T(s).hubRelayCustodyStarved ? (S(), v("div", on, [b(e, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), y("span", sn, w(T(o)("syncplay.cookieCustodyUnavailable")), 1)])) : _("", !0),
			y("div", cn, [
				y("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": T(o)("syncplay.rewind"),
					onClick: ue
				}, [b(e, { name: "rewind" })], 8, ln),
				y("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": t.isPlaying ? T(o)("syncplay.pauseAll") : T(o)("syncplay.playAll"),
					onClick: x
				}, [b(e, { name: t.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, un),
				y("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": T(o)("syncplay.fastForward"),
					onClick: D
				}, [b(e, { name: "forward" })], 8, dn)
			]),
			y("div", { class: se(["syncplay-controls__status", `syncplay-controls__status--${T(s).syncStatus}`]) }, [b(e, {
				name: T(s).syncStatus === "synced" ? "check" : T(s).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), y("span", er, w(T(s).syncStatus === "synced" ? T(o)("syncplay.synced") : T(s).syncStatus === "outOfSync" ? T(o)("syncplay.outOfSync") : T(o)("syncplay.reSyncing")), 1)], 2)
		])) : _("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]), G = "/api/v1/cast/devices", K = "/api/v1/roku/devices", q = "/api/v1/airplay/devices", J = "/api/v1/dlna/renderers", nr = 1e7, rr = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function Y(e) {
	return new m({ baseUrl: e });
}
function X(e) {
	return "/" + encodeURIComponent(e);
}
function Z(e, t, n) {
	if (Array.isArray(e)) return e;
	let r = e?.[t];
	if (!Array.isArray(r)) throw new rr(n);
	return r;
}
function Q(e) {
	return typeof e == "string" && e !== "";
}
function ir(e, t) {
	return Z(e, "devices", t).filter((e) => {
		let t = e;
		return !!t && Q(t.device_id) && Q(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), typeof e.address == "string" && (t.address = e.address), t;
	});
}
async function ar(e, t) {
	return ir(await Y(e).get(G, void 0, t), G);
}
async function or(e, t) {
	return ir(await Y(e).get(K, void 0, t), K);
}
async function sr(e, t) {
	return Z(await Y(e).get(q, void 0, t), "devices", q).filter((e) => {
		let t = e;
		return !!t && Q(t.device_id) && Q(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), t;
	});
}
async function cr(e, t) {
	return Z(await Y(e).get(J, void 0, t), "renderers", J).filter((e) => {
		let t = e;
		return !!t && Q(t.udn) && Q(t.friendly_name);
	}).map((e) => {
		let t = {
			id: e.udn,
			name: e.friendly_name,
			has_active_session: e.has_active_session === !0
		};
		return typeof e.session_state == "string" && (t.session_state = e.session_state), typeof e.session_position == "number" && (t.session_position = e.session_position), t;
	});
}
async function lr(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await Y(e).post(`${G}${X(t)}/cast`, i, r));
}
async function ur(e, t) {
	await Y(e).post(`${G}${X(t)}/play`, {}, void 0);
}
async function dr(e, t) {
	await Y(e).post(`${G}${X(t)}/pause`, {}, void 0);
}
async function ei(e, t, n) {
	await Y(e).post(`${G}${X(t)}/seek`, { position_ms: Math.round(n * 1e3) }, void 0);
}
async function ti(e, t) {
	await Y(e).post(`${G}${X(t)}/stop`, {}, void 0);
}
async function ni(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), $(await Y(e).post(`${K}${X(t)}/send`, i, r));
}
async function ri(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await Y(e).post(`${q}${X(t)}/stream`, i, r));
}
async function ii(e, t) {
	await Y(e).post(`${q}${X(t)}/resume`, {}, void 0);
}
async function ai(e, t) {
	await Y(e).post(`${q}${X(t)}/pause`, {}, void 0);
}
async function oi(e, t) {
	await Y(e).post(`${q}${X(t)}/stop`, {}, void 0);
}
async function si(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), $(await Y(e).post(`${J}${X(t)}/play`, i, r));
}
async function ci(e, t) {
	await Y(e).post(`${J}${X(t)}/pause`, {}, void 0);
}
async function li(e, t, n) {
	await Y(e).post(`${J}${X(t)}/seek`, { position_ticks: Math.round(n * nr) }, void 0);
}
async function ui(e, t) {
	await Y(e).post(`${J}${X(t)}/stop`, {}, void 0);
}
function $(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
export { lt as C, nt as E, H as S, V as T, ti as _, or as a, tr as b, ci as c, ei as d, li as f, oi as g, si as h, cr as i, ii as l, ri as m, sr as n, ai as o, ni as p, ar as r, dr as s, rr as t, ur as u, ui as v, ut as w, dt as x, lr as y };

//# sourceMappingURL=cast-B2oTx-rI.js.map