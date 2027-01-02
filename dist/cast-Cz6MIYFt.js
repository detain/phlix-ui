import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t } from "./Icon-CW9FfPUX.js";
import { n } from "./useMessages-DsjD9pAf.js";
import { A as r, E as i, P as a, T as o, V as s, a as c, i as l, r as u } from "./usePreferencesStore-C7JiIWty.js";
import { d as ee, t as te } from "./useSyncPlayStore-DDeryaDJ.js";
import { S as ne, t as d } from "./client-56H697Xo.js";
import { t as f } from "./useApiBase-BXD5Hbq6.js";
import { r as p } from "./useAuthStore-Cw0KUdBF.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { t as m } from "./useThemesStore-rOB0RQsu.js";
import { t as h } from "./useThemeSyncStore-CGuVnlI7.js";
import { computed as ie, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createVNode as y, defineComponent as b, inject as ae, normalizeClass as oe, onScopeDispose as se, openBlock as x, ref as S, toDisplayString as C, unref as w, watch as T, watchEffect as E } from "vue";
// node_modules/@phlix/tokens/dist/phlix-tokens.js
function D(e) {
	let t = e.trim().replace(/^#/, "");
	return t.length === 3 && (t = t.split("").map((e) => e + e).join("")), /^[0-9a-fA-F]{6}$/.test(t) ? {
		r: parseInt(t.slice(0, 2), 16),
		g: parseInt(t.slice(2, 4), 16),
		b: parseInt(t.slice(4, 6), 16)
	} : null;
}
var O = (e) => Math.max(0, Math.min(255, Math.round(e))), k = ({ r: e, g: t, b: n }) => "#" + [
	e,
	t,
	n
].map((e) => O(e).toString(16).padStart(2, "0")).join("");
function A(e, t) {
	return {
		r: e.r * (1 - t),
		g: e.g * (1 - t),
		b: e.b * (1 - t)
	};
}
var j = ({ r: e, g: t, b: n }, r) => `rgba(${O(e)}, ${O(t)}, ${O(n)}, ${r})`;
function M({ r: e, g: t, b: n }) {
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
var N = "#2a1804", P = "#fff8ec", ce = [
	"--accent",
	"--accent-hover",
	"--accent-active",
	"--accent-soft",
	"--accent-ring",
	"--accent-text",
	"--accent-contrast"
], le = "#e8dcc6", F = 4.5, I = 25;
function L(e, t) {
	let n = M(e), r = M(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
var ue = "#ffffff", de = "#000000";
function et(e) {
	let t = D(N), n = D(P);
	if (!t || !n) throw Error("ACCENT_INK_DARK/ACCENT_INK_LIGHT must be parseable hex — this is a source bug");
	let r = L(e, t), i = L(e, n);
	return r >= F || i >= F ? r >= i ? N : P : L(e, {
		r: 255,
		g: 255,
		b: 255
	}) >= L(e, {
		r: 0,
		g: 0,
		b: 0
	}) ? ue : de;
}
function tt(e) {
	let t = D(le);
	if (!t) throw Error("LIGHT_TEXT_REFERENCE must be a parseable hex — this is a source bug");
	let n = { ...e }, r = 0;
	for (; L(n, t) < F;) {
		if (r >= I) throw Error(`accent-text could not clear AA within ${I} passes`);
		n = A(n, .1), r++;
	}
	return n;
}
function R(e, t = "dark") {
	let n = D(e);
	if (!n) return null;
	let r = et(n);
	return {
		"--accent": k(n),
		"--accent-hover": k(function(e, t) {
			return {
				r: e.r + (255 - e.r) * t,
				g: e.g + (255 - e.g) * t,
				b: e.b + (255 - e.b) * t
			};
		}(n, .12)),
		"--accent-active": k(A(n, .12)),
		"--accent-soft": j(n, .14),
		"--accent-ring": j(n, .55),
		"--accent-text": k(t === "light" ? tt(n) : n),
		"--accent-contrast": r
	};
}
// src/composables/useTheme.ts
var z = "data-tv";
function B(e, t, n) {
	if (typeof document > "u") return;
	let r = document.documentElement;
	i(r);
	for (let e of ce) r.style.removeProperty(e);
	r.setAttribute("data-theme", n === null ? e.theme : n.base), r.setAttribute("data-density", e.density), t ? r.setAttribute("data-reduced-motion", "true") : r.removeAttribute("data-reduced-motion"), e.tv ? r.setAttribute(z, "true") : r.removeAttribute(z), n !== null && o(r, n.tokens);
	let a = e.accent ? R(e.accent) : null;
	if (a) for (let [e, t] of Object.entries(a)) r.style.setProperty(e, t);
}
function nt(e, t) {
	let n = l(), r = !u();
	e && r && (n.theme = e), t !== void 0 && r && (n.tv = t);
	let i = n.reducedMotion === "on" || n.reducedMotion !== "off" && typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, o = a();
	B(n, i, o !== null && o.id === n.theme ? o : null);
}
function rt() {
	let e = c(), t = m(), n = p(), i = f(), a = h();
	return E(() => {
		n.isLoggedIn && t.load(i.value);
	}), E(() => {
		let n = t.styleFor(e.theme);
		B({
			theme: e.theme,
			density: e.density,
			accent: e.accent,
			tv: e.tv
		}, e.effectiveReducedMotion, n), r(e.theme) ? s(null) : n !== null && s(n);
	}), E(() => {
		n.isLoggedIn ? a.syncFromServer(i.value) : a.endSession();
	}), T(() => e.theme, (e) => a.queuePut(i.value, e)), e;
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
}, ut = { class: "syncplay-controls__reconnect-label" }, dt = { class: "syncplay-controls__transport" }, en = ["aria-label"], tn = ["aria-label"], nn = ["aria-label"], rn = { class: "syncplay-controls__status-label" }, V = 10, an = /*#__PURE__*/ e(/* @__PURE__ */ b({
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
		let i = e, a = r, { t: o } = n(), s = te(), c = re(), l = ae("phlixConfig", null), u = ee((e) => {
			c.error(ne(e, l?.locale, o("syncplay.commandRejected")));
		});
		se(u);
		let d = S(!1), f = ie(() => d.value || s.syncStatus === "re-syncing");
		function p() {
			s.retryRealtimeConnection();
		}
		function m() {
			if (s.isInRoom) try {
				s.sendCommand("play"), a("play");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		function h() {
			if (s.isInRoom) try {
				s.sendCommand("pause"), a("pause");
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		function b() {
			i.isPlaying ? h() : m();
		}
		function E(e) {
			if (s.isInRoom) try {
				s.sendCommand("seek", { position: e }), a("seek", e);
			} catch {
				c.error(o("syncplay.commandFailed"));
			}
		}
		function D() {
			E(Math.max(0, i.position - V));
		}
		function O() {
			E(Math.min(i.duration, i.position + V));
		}
		return T(() => s.syncStatus, (e) => {
			e === "re-syncing" ? d.value = !0 : d.value = !1;
		}), (n, r) => w(s).isInRoom ? (x(), _("div", it, [
			f.value ? (x(), _("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": w(o)("syncplay.waitingForMembers")
			}, [y(t, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), v("span", ot, C(w(o)("syncplay.waitingForMembers")), 1)], 8, at)) : g("", !0),
			w(s).reconnectExhausted ? (x(), _("div", st, [
				y(t, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				v("span", ct, C(w(o)("syncplay.reconnectExhausted")), 1),
				v("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: p
				}, C(w(o)("common.retry")), 1)
			])) : g("", !0),
			w(s).syncPlayCustodyStarved || w(s).hubRelayCustodyStarved ? (x(), _("div", lt, [y(t, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), v("span", ut, C(w(o)("syncplay.cookieCustodyUnavailable")), 1)])) : g("", !0),
			v("div", dt, [
				v("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": w(o)("syncplay.rewind"),
					onClick: D
				}, [y(t, { name: "rewind" })], 8, en),
				v("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? w(o)("syncplay.pauseAll") : w(o)("syncplay.playAll"),
					onClick: b
				}, [y(t, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, tn),
				v("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": w(o)("syncplay.fastForward"),
					onClick: O
				}, [y(t, { name: "forward" })], 8, nn)
			]),
			v("div", { class: oe(["syncplay-controls__status", `syncplay-controls__status--${w(s).syncStatus}`]) }, [y(t, {
				name: w(s).syncStatus === "synced" ? "check" : w(s).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), v("span", rn, C(w(s).syncStatus === "synced" ? w(o)("syncplay.synced") : w(s).syncStatus === "outOfSync" ? w(o)("syncplay.outOfSync") : w(o)("syncplay.reSyncing")), 1)], 2)
		])) : g("", !0);
	}
}), [["__scopeId", "data-v-eed82f71"]]), H = "/api/v1/cast/devices", U = "/api/v1/roku/devices", W = "/api/v1/airplay/devices", G = "/api/v1/dlna/renderers", on = 1e7, K = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function q(e) {
	return new d({ baseUrl: e });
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
async function sn(e, t) {
	return Z(await q(e).get(H, void 0, t), H);
}
async function cn(e, t) {
	return Z(await q(e).get(U, void 0, t), U);
}
async function ln(e, t) {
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
async function un(e, t) {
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
async function dn(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${H}${J(t)}/cast`, i, r));
}
async function er(e, t) {
	await q(e).post(`${H}${J(t)}/play`, {}, void 0);
}
async function Q(e, t) {
	await q(e).post(`${H}${J(t)}/pause`, {}, void 0);
}
async function tr(e, t, n) {
	await q(e).post(`${H}${J(t)}/seek`, { position_ms: Math.round(n * 1e3) }, void 0);
}
async function nr(e, t) {
	await q(e).post(`${H}${J(t)}/stop`, {}, void 0);
}
async function rr(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), $(await q(e).post(`${U}${J(t)}/send`, i, r));
}
async function ir(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), $(await q(e).post(`${W}${J(t)}/stream`, i, r));
}
async function ar(e, t) {
	await q(e).post(`${W}${J(t)}/resume`, {}, void 0);
}
async function or(e, t) {
	await q(e).post(`${W}${J(t)}/pause`, {}, void 0);
}
async function sr(e, t) {
	await q(e).post(`${W}${J(t)}/stop`, {}, void 0);
}
async function cr(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), $(await q(e).post(`${G}${J(t)}/play`, i, r));
}
async function lr(e, t) {
	await q(e).post(`${G}${J(t)}/pause`, {}, void 0);
}
async function ur(e, t, n) {
	await q(e).post(`${G}${J(t)}/seek`, { position_ticks: Math.round(n * on) }, void 0);
}
async function dr(e, t) {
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
export { rt as C, nt as S, nr as _, cn as a, an as b, lr as c, tr as d, ur as f, sr as g, cr as h, un as i, ar as l, ir as m, ln as n, or as o, rr as p, sn as r, Q as s, K as t, er as u, dr as v, R as w, z as x, dn as y };

//# sourceMappingURL=cast-Cz6MIYFt.js.map