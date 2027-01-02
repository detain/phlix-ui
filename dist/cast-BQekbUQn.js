import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t } from "./Icon-CW9FfPUX.js";
import { n } from "./useMessages-du0UkR0w.js";
import { A as r, E as i, P as a, T as o, V as s, a as c, i as l, r as u } from "./usePreferencesStore-C7JiIWty.js";
import { f as d, t as ee } from "./useSyncPlayStore-CAHWg6DB.js";
import { S as te, t as f } from "./client-xVUBlPak.js";
import { n as ne, t as p } from "./useApiBase-BXD5Hbq6.js";
import { r as m } from "./useAuthStore-BJfMhGFt.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { t as h } from "./useThemesStore-DJ5HOsvT.js";
import { t as g } from "./useThemeSyncStore-CQW95EPf.js";
import { computed as _, createCommentVNode as v, createElementBlock as y, createElementVNode as b, createVNode as x, defineComponent as S, inject as ie, normalizeClass as ae, onScopeDispose as oe, openBlock as C, ref as se, toDisplayString as w, unref as T, watch as E, watchEffect as D } from "vue";
// node_modules/@phlix/tokens/dist/phlix-tokens.js
function O(e) {
	let t = e.trim().replace(/^#/, "");
	return t.length === 3 && (t = t.split("").map((e) => e + e).join("")), /^[0-9a-fA-F]{6}$/.test(t) ? {
		r: parseInt(t.slice(0, 2), 16),
		g: parseInt(t.slice(2, 4), 16),
		b: parseInt(t.slice(4, 6), 16)
	} : null;
}
var k = (e) => Math.max(0, Math.min(255, Math.round(e))), A = ({ r: e, g: t, b: n }) => "#" + [
	e,
	t,
	n
].map((e) => k(e).toString(16).padStart(2, "0")).join("");
function j(e, t) {
	return {
		r: e.r * (1 - t),
		g: e.g * (1 - t),
		b: e.b * (1 - t)
	};
}
var M = ({ r: e, g: t, b: n }, r) => `rgba(${k(e)}, ${k(t)}, ${k(n)}, ${r})`;
function N({ r: e, g: t, b: n }) {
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
var P = "#2a1804", F = "#fff8ec", ce = [
	"--accent",
	"--accent-hover",
	"--accent-active",
	"--accent-soft",
	"--accent-ring",
	"--accent-text",
	"--accent-contrast"
], le = "#e8dcc6", I = 4.5, L = 25;
function R(e, t) {
	let n = N(e), r = N(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
var ue = "#ffffff", de = "#000000";
function et(e) {
	let t = O(P), n = O(F);
	if (!t || !n) throw Error("ACCENT_INK_DARK/ACCENT_INK_LIGHT must be parseable hex — this is a source bug");
	let r = R(e, t), i = R(e, n);
	return r >= I || i >= I ? r >= i ? P : F : R(e, {
		r: 255,
		g: 255,
		b: 255
	}) >= R(e, {
		r: 0,
		g: 0,
		b: 0
	}) ? ue : de;
}
function tt(e) {
	let t = O(le);
	if (!t) throw Error("LIGHT_TEXT_REFERENCE must be a parseable hex — this is a source bug");
	let n = { ...e }, r = 0;
	for (; R(n, t) < I;) {
		if (r >= L) throw Error(`accent-text could not clear AA within ${L} passes`);
		n = j(n, .1), r++;
	}
	return n;
}
function z(e, t = "dark") {
	let n = O(e);
	if (!n) return null;
	let r = et(n);
	return {
		"--accent": A(n),
		"--accent-hover": A(function(e, t) {
			return {
				r: e.r + (255 - e.r) * t,
				g: e.g + (255 - e.g) * t,
				b: e.b + (255 - e.b) * t
			};
		}(n, .12)),
		"--accent-active": A(j(n, .12)),
		"--accent-soft": M(n, .14),
		"--accent-ring": M(n, .55),
		"--accent-text": A(t === "light" ? tt(n) : n),
		"--accent-contrast": r
	};
}
// src/composables/useTheme.ts
var B = "data-tv";
function V(e, t, n) {
	if (typeof document > "u") return;
	let r = document.documentElement;
	i(r);
	for (let e of ce) r.style.removeProperty(e);
	r.setAttribute("data-theme", n === null ? e.theme : n.base), r.setAttribute("data-density", e.density), t ? r.setAttribute("data-reduced-motion", "true") : r.removeAttribute("data-reduced-motion"), e.tv ? r.setAttribute(B, "true") : r.removeAttribute(B), n !== null && o(r, n.tokens);
	let a = e.accent ? z(e.accent) : null;
	if (a) for (let [e, t] of Object.entries(a)) r.style.setProperty(e, t);
}
function nt(e, t) {
	let n = l(), r = !u();
	e && r && (n.theme = e), t !== void 0 && r && (n.tv = t);
	let i = n.reducedMotion === "on" || n.reducedMotion !== "off" && typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, o = a();
	V(n, i, o !== null && o.id === n.theme ? o : null);
}
function rt() {
	let e = c(), t = h(), n = m(), i = p(), a = g();
	return D(() => {
		n.isLoggedIn && t.load(i.value);
	}), D(() => {
		let n = t.styleFor(e.theme);
		V({
			theme: e.theme,
			density: e.density,
			accent: e.accent,
			tv: e.tv
		}, e.effectiveReducedMotion, n), r(e.theme) ? s(null) : n !== null && s(n);
	}), D(() => {
		n.isLoggedIn ? a.syncFromServer(i.value) : a.endSession();
	}), E(() => e.theme, (e) => a.queuePut(i.value, e)), e;
}
// src/components/syncplay/SyncPlayControls.vue?vue&type=script&setup=true&lang.ts
var it = {
	key: 0,
	class: "syncplay-controls"
}, at = ["aria-label"], ot = { class: "syncplay-controls__wait-label" }, st = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, ct = { class: "syncplay-controls__reconnect-label" }, lt = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, ut = { class: "syncplay-controls__reconnect-label" }, dt = { class: "syncplay-controls__transport" }, en = ["aria-label"], tn = ["aria-label"], nn = ["aria-label"], rn = { class: "syncplay-controls__status-label" }, H = 10, an = /*#__PURE__*/ e(/* @__PURE__ */ S({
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
	setup(e, { emit: r }) {
		let i = e, a = r, { t: o } = n(), s = ee(), c = re(), l = ie("phlixConfig", null), u = ne(), f = _(() => i.apiBase ?? u.value);
		d((e) => {
			c.error(te(e, l?.locale, o("syncplay.commandRejected")));
		}), oe(() => d(null));
		let p = se(!1), m = _(() => p.value || s.syncStatus === "re-syncing");
		function h() {
			s.retryRealtimeConnection();
		}
		async function g() {
			if (s.isInRoom) try {
				await s.sendCommand(f.value, "play"), a("play");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function S() {
			if (s.isInRoom) try {
				await s.sendCommand(f.value, "pause"), a("pause");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function D() {
			i.isPlaying ? await S() : await g();
		}
		async function O(e) {
			if (s.isInRoom) try {
				await s.sendCommand(f.value, "seek", { position: e }), a("seek", e);
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		async function k() {
			await O(Math.max(0, i.position - H));
		}
		async function A() {
			await O(Math.min(i.duration, i.position + H));
		}
		return E(() => s.syncStatus, (e) => {
			e === "re-syncing" ? p.value = !0 : p.value = !1;
		}), (n, r) => T(s).isInRoom ? (C(), y("div", it, [
			m.value ? (C(), y("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": T(o)("syncplay.waitingForMembers")
			}, [x(t, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), b("span", ot, w(T(o)("syncplay.waitingForMembers")), 1)], 8, at)) : v("", !0),
			T(s).reconnectExhausted ? (C(), y("div", st, [
				x(t, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				b("span", ct, w(T(o)("syncplay.reconnectExhausted")), 1),
				b("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: h
				}, w(T(o)("common.retry")), 1)
			])) : v("", !0),
			T(s).syncPlayCustodyStarved || T(s).hubRelayCustodyStarved ? (C(), y("div", lt, [x(t, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), b("span", ut, w(T(o)("syncplay.cookieCustodyUnavailable")), 1)])) : v("", !0),
			b("div", dt, [
				b("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": T(o)("syncplay.rewind"),
					onClick: k
				}, [x(t, { name: "rewind" })], 8, en),
				b("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? T(o)("syncplay.pauseAll") : T(o)("syncplay.playAll"),
					onClick: D
				}, [x(t, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, tn),
				b("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": T(o)("syncplay.fastForward"),
					onClick: A
				}, [x(t, { name: "forward" })], 8, nn)
			]),
			b("div", { class: ae(["syncplay-controls__status", `syncplay-controls__status--${T(s).syncStatus}`]) }, [x(t, {
				name: T(s).syncStatus === "synced" ? "check" : T(s).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), b("span", rn, w(T(s).syncStatus === "synced" ? T(o)("syncplay.synced") : T(s).syncStatus === "outOfSync" ? T(o)("syncplay.outOfSync") : T(o)("syncplay.reSyncing")), 1)], 2)
		])) : v("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]), U = "/api/v1/cast/devices", W = "/api/v1/roku/devices", G = "/api/v1/airplay/devices", K = "/api/v1/dlna/renderers", on = 1e7, q = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function J(e) {
	return new f({ baseUrl: e });
}
function Y(e) {
	return "/" + encodeURIComponent(e);
}
function X(e, t, n) {
	if (Array.isArray(e)) return e;
	let r = e?.[t];
	if (!Array.isArray(r)) throw new q(n);
	return r;
}
function Z(e) {
	return typeof e == "string" && e !== "";
}
function Q(e, t) {
	return X(e, "devices", t).filter((e) => {
		let t = e;
		return !!t && Z(t.device_id) && Z(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), typeof e.address == "string" && (t.address = e.address), t;
	});
}
async function sn(e, t) {
	return Q(await J(e).get(U, void 0, t), U);
}
async function cn(e, t) {
	return Q(await J(e).get(W, void 0, t), W);
}
async function ln(e, t) {
	return X(await J(e).get(G, void 0, t), "devices", G).filter((e) => {
		let t = e;
		return !!t && Z(t.device_id) && Z(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), t;
	});
}
async function un(e, t) {
	return X(await J(e).get(K, void 0, t), "renderers", K).filter((e) => {
		let t = e;
		return !!t && Z(t.udn) && Z(t.friendly_name);
	}).map((e) => {
		let t = {
			id: e.udn,
			name: e.friendly_name,
			has_active_session: e.has_active_session === !0
		};
		return typeof e.session_state == "string" && (t.session_state = e.session_state), typeof e.session_position == "number" && (t.session_position = e.session_position), t;
	});
}
async function dn(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await J(e).post(`${U}${Y(t)}/cast`, i, r));
}
async function er(e, t) {
	await J(e).post(`${U}${Y(t)}/play`, {}, void 0);
}
async function tr(e, t) {
	await J(e).post(`${U}${Y(t)}/pause`, {}, void 0);
}
async function nr(e, t, n) {
	await J(e).post(`${U}${Y(t)}/seek`, { position_ms: Math.round(n * 1e3) }, void 0);
}
async function rr(e, t) {
	await J(e).post(`${U}${Y(t)}/stop`, {}, void 0);
}
async function ir(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), $(await J(e).post(`${W}${Y(t)}/send`, i, r));
}
async function ar(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await J(e).post(`${G}${Y(t)}/stream`, i, r));
}
async function or(e, t) {
	await J(e).post(`${G}${Y(t)}/resume`, {}, void 0);
}
async function sr(e, t) {
	await J(e).post(`${G}${Y(t)}/pause`, {}, void 0);
}
async function cr(e, t) {
	await J(e).post(`${G}${Y(t)}/stop`, {}, void 0);
}
async function lr(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), $(await J(e).post(`${K}${Y(t)}/play`, i, r));
}
async function ur(e, t) {
	await J(e).post(`${K}${Y(t)}/pause`, {}, void 0);
}
async function dr(e, t, n) {
	await J(e).post(`${K}${Y(t)}/seek`, { position_ticks: Math.round(n * on) }, void 0);
}
async function ei(e, t) {
	await J(e).post(`${K}${Y(t)}/stop`, {}, void 0);
}
function $(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
export { rt as C, nt as S, rr as _, cn as a, an as b, ur as c, nr as d, dr as f, cr as g, lr as h, un as i, or as l, ar as m, ln as n, sr as o, ir as p, sn as r, tr as s, q as t, er as u, ei as v, z as w, B as x, dn as y };

//# sourceMappingURL=cast-BQekbUQn.js.map