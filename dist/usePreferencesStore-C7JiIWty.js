import { defineStore as e } from "pinia";
import { computed as t, onScopeDispose as n, ref as r, watch as i } from "vue";
// src/composables/themeTokens.ts
var a = [
	"nocturne",
	"daylight",
	"midnight"
];
function o(e) {
	return a.includes(e);
}
var s = /* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--scrim.--scrim-blur.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-muted.--surface-1.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."), c = new Set(s);
function l(e) {
	return c.has(e);
}
var u = 128, d = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, f = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, p = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)[Pp][Xx]$/, m = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", h = RegExp(`^(?:rgba?|hsla?)\\((?: *)${m}(?:(?: *)[,/](?: *)${m}){2,3}(?: *)\\)$`, "i"), g = ["transparent", "currentcolor"];
function _(e) {
	let t = e.trim();
	return t === "" || t.length > u ? !1 : g.includes(t.toLowerCase()) ? !0 : d.test(t) || h.test(t) || f.test(t) || p.test(t);
}
function v(e) {
	let t = {};
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) l(n) && typeof r == "string" && _(r) && (t[n] = r.trim());
	return t;
}
var y = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/, b = 64, x = /* @__PURE__ */ RegExp("[\\u0000-\\u001f\\u007f]");
function S(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e, n = typeof t.id == "string" ? t.id : "";
	if (!y.test(n)) return null;
	let r = typeof t.name == "string" ? t.name.trim() : "";
	if (r === "" || r.length > b || x.test(r)) return null;
	let i = typeof t.extends == "string" && y.test(t.extends) && t.extends !== n ? t.extends : null;
	return {
		id: n,
		name: r,
		dark: t.dark === !0,
		extends: i,
		tokens: v(t.tokens),
		source: typeof t.source == "string" && t.source !== "" ? t.source : null,
		builtIn: t.builtIn === !0 || o(n)
	};
}
var C = 8;
function w(e, t) {
	let n = new Map(t.map((e) => [e.id, e])), r = [], i = /* @__PURE__ */ new Set(), a = e;
	for (let e = 0; e < 8 && a !== null && !(i.has(a) || o(a)); e++) {
		let e = n.get(a);
		if (e === void 0) break;
		i.add(a), r.push(e), a = e.extends;
	}
	return r;
}
function T(e, t) {
	let n = {};
	for (let r of w(e, t).reverse()) n = {
		...n,
		...r.tokens
	};
	return n;
}
function E(e, t) {
	if (o(e)) return e;
	let n = w(e, t);
	for (let e of n) if (e.extends !== null && o(e.extends)) return e.extends;
	return n[0]?.dark === !1 ? "daylight" : "nocturne";
}
function D(e, t) {
	return o(e) || t.find((t) => t.id === e) === void 0 ? null : {
		id: e,
		base: E(e, t),
		tokens: T(e, t)
	};
}
var O = 3, k = [
	"--bg",
	"--surface",
	"--surface-2"
];
function A(e) {
	let t = e.trim(), n = t.match(/^#([0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/);
	if (n) {
		let e = n[1];
		return (e.length === 3 || e.length === 4) && (e = e.split("").map((e) => e + e).join("")), {
			rgb: [
				parseInt(e.slice(0, 2), 16),
				parseInt(e.slice(2, 4), 16),
				parseInt(e.slice(4, 6), 16)
			],
			alpha: e.length === 8 ? parseInt(e.slice(6, 8), 16) / 255 : 1
		};
	}
	let r = t.match(/^rgba?\(([^)]+)\)$/i);
	if (!r) return null;
	let i = r[1].split(/[,/]/).map((e) => e.trim());
	if (i.length < 3 || i.length > 4) return null;
	let a = i.slice(0, 3);
	if (a.some((e) => e.includes("%"))) return null;
	let o = a.map(Number);
	if (o.some((e) => !Number.isFinite(e) || e < 0 || e > 255)) return null;
	let s = i.length === 4 ? Number(i[3]) : 1;
	return !Number.isFinite(s) || s < 0 || s > 1 || i[3]?.includes("%") ? null : {
		rgb: [
			Math.round(o[0]),
			Math.round(o[1]),
			Math.round(o[2])
		],
		alpha: s
	};
}
function j(e) {
	let t = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t[0] + .7152 * t[1] + .0722 * t[2];
}
function M(e, t) {
	let n = A(e), r = A(t);
	if (n === null || r === null || r.alpha < 1) return null;
	let i = (e) => Math.round(n.alpha * n.rgb[e] + (1 - n.alpha) * r.rgb[e]);
	return function(e, t) {
		let n = j(e), r = j(t);
		return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
	}([
		i(0),
		i(1),
		i(2)
	], r.rgb);
}
function N(e) {
	let t = e["--accent-ring"];
	if (t === void 0) return null;
	for (let n of k) {
		let r = e[n];
		if (r === void 0) continue;
		let i = M(t, r);
		if (!(i === null || i >= 3)) return `--accent-ring ${t} composited to ${i.toFixed(2)}:1 on ${n} (${r}) is below the 3:1 WCAG 1.4.11 floor for the focus indicator`;
	}
	return null;
}
function P(e, t) {
	let n = N(t);
	for (let [r, i] of Object.entries(t)) l(r) && _(i) && (r === "--accent-ring" && n !== null ? console.warn(`[phlix:theme] ${n}; falling back to the base theme's ring`) : e.style.setProperty(r, i));
}
function F(e) {
	for (let t of s) e.style.removeProperty(t);
}
var I = "phlix.theme.active", L = ".", R = "";
function z(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n += 1) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
	return t.toString(16).padStart(8, "0");
}
function ee() {
	if (typeof window > "u") return "";
	try {
		return window.location.origin ?? "";
	} catch {
		return "";
	}
}
function B(e) {
	let t = (e ?? "").trim(), n;
	if (t === "") return "";
	try {
		n = new URL(t);
	} catch {
		return "";
	}
	return n.protocol !== "http:" && n.protocol !== "https:" || n.origin === ee() ? "" : n.origin;
}
function te(e) {
	R = B(e);
}
function V() {
	return R === "" ? I : `${I}${L}${z(R)}`;
}
function ne() {
	if (typeof localStorage > "u") return null;
	try {
		let e = localStorage.getItem(V());
		if (e === null) return null;
		let t = JSON.parse(e);
		if (typeof t != "object" || !t || Array.isArray(t)) return null;
		let n = t, r = typeof n.id == "string" ? n.id : "";
		if (!y.test(r) || o(r)) return null;
		let i = typeof n.base == "string" && o(n.base) ? n.base : null;
		return i === null ? null : {
			id: r,
			base: i,
			tokens: v(n.tokens)
		};
	} catch {
		return null;
	}
}
function re(e) {
	if (typeof localStorage < "u") try {
		e === null ? localStorage.removeItem(V()) : localStorage.setItem(V(), JSON.stringify(e));
	} catch {}
}
// src/components/player/quality.ts
var H = "auto", ie = "original";
function ae(e) {
	return typeof e == "number" || e === "auto";
}
function U(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function W(e) {
	return e >= 2160 ? "4K" : U(e);
}
function oe(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = U(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: W(r.height)
		}));
	}
	return n;
}
function se(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) U(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function G(e, t) {
	if (!t || !(t.height > 0)) return -1;
	let n = -1, r = 1e400;
	for (let i of e) {
		if (i.height !== t.height) continue;
		let e = Math.abs(i.bitrate - t.bitrate);
		e < r && (n = i.index, r = e);
	}
	if (n >= 0) return n;
	let i = -1, a = 1e400;
	for (let n of e) if (n.height >= t.height) {
		let e = n.height - t.height;
		e < a && (i = n.index, a = e);
	}
	return i;
}
function ce(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function le(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && G(e, n) >= 0;
}
function ue(e, t) {
	if (t < 0) return H;
	let n = e.find((e) => e.index === t);
	return n ? U(n.height) : H;
}
var K = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function q(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? K[e] : K.high;
}
// src/stores/usePreferencesStore.ts
var J = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, de = [
	"sm",
	"md",
	"lg",
	"xl"
], et = [
	"none",
	"semi",
	"solid"
], tt = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function nt(e) {
	let t = { ...J };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && de.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && _(r) && (t.textColor = r), typeof n.background == "string" && et.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && tt.includes(n.edge) && (t.edge = n.edge), t;
}
var Y = {
	theme: "nocturne",
	accent: null,
	density: "comfortable",
	cardSize: 200,
	gridDensity: "comfy",
	viewMode: "grid",
	reducedMotion: "auto",
	autoplay: !0,
	defaultVolume: 1,
	defaultQuality: "auto",
	defaultSubtitleLang: null,
	defaultAudioLang: null,
	subtitlePreferenceSet: !1,
	captionStyle: { ...J },
	atmosphere: !0,
	tv: !1,
	filterPresets: [],
	showMarkerTimeline: !0,
	crossfadeDuration: 0,
	crossfadeFadeIn: .5,
	crossfadeFadeOut: .5,
	gaplessEnabled: !0,
	preferredAudioQuality: "high",
	subtitleOffsetSeconds: 0,
	audioOffsetSeconds: 0,
	loudnessNormalization: !1,
	screensaver: !1,
	screensaverDelaySeconds: 300
};
function X(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function rt() {
	let e = globalThis.crypto;
	if (typeof e?.randomUUID == "function") return e.randomUUID();
	if (typeof e?.getRandomValues == "function") {
		let t = e.getRandomValues(/* @__PURE__ */ new Uint8Array(16));
		t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
		let n = [...t].map((e) => e.toString(16).padStart(2, "0")).join("");
		return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
	}
	let t = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, "0");
	return `${t()}${t()}-${t()}-${t()}-${t()}-${t()}${t()}${t()}`;
}
function Z() {
	return `preset-${rt()}`;
}
function it(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!X(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : Z();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (X(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var Q = "phlix.prefs";
function $() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function at() {
	if (typeof localStorage > "u") return !1;
	try {
		let e = localStorage.getItem(Q);
		if (e === null) return !1;
		let t = JSON.parse(e);
		return X(t) && t.tv === !0;
	} catch {
		return !1;
	}
}
function ot() {
	return !($() || at() || typeof window < "u" && window.__PHLIX__?.defaultTv === !0);
}
function st() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-color-scheme: light)").matches ? "daylight" : Y.theme;
}
function ct(e, t) {
	if (!X(e)) return {};
	let n = {};
	for (let r of Object.keys(t)) {
		let i = e[r];
		if (i === void 0) continue;
		let a = t[r];
		if (a === null) (typeof i == "string" || i === null) && (n[r] = i);
		else {
			switch (typeof a) {
				case "string":
					typeof i == "string" && (n[r] = i);
					continue;
				case "number":
					typeof i == "number" && Number.isFinite(i) && (n[r] = i);
					continue;
				case "boolean":
					typeof i == "boolean" && (n[r] = i);
					continue;
			}
			r === "captionStyle" ? n[r] = nt(i) : r === "filterPresets" && (n[r] = it(i));
		}
	}
	return n;
}
function lt() {
	let e = {
		...Y,
		atmosphere: ot(),
		theme: st()
	};
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(Q);
		return t ? {
			...e,
			...ct(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
function ut() {
	if (typeof localStorage > "u") return !1;
	try {
		return localStorage.getItem(Q) !== null;
	} catch {
		return !1;
	}
}
var dt = e("phlix-prefs", () => {
	let e = lt(), a = r(e.theme), o = r(e.accent), s = r(e.density), c = r(e.cardSize), l = r(e.gridDensity), u = r(e.viewMode), d = r(e.reducedMotion), f = r(e.autoplay), p = r(e.defaultVolume), m = r(e.defaultQuality), h = r(e.defaultSubtitleLang), g = r(e.defaultAudioLang), _ = r(e.subtitlePreferenceSet), v = r({
		...J,
		...e.captionStyle
	}), y = r(e.atmosphere), b = r(e.tv), x = r(e.filterPresets ? [...e.filterPresets] : []), S = r(e.showMarkerTimeline), C = r(e.crossfadeDuration), w = r(e.crossfadeFadeIn), T = r(e.crossfadeFadeOut), E = r(e.gaplessEnabled), D = r(e.preferredAudioQuality), O = r(e.subtitleOffsetSeconds), k = r(e.audioOffsetSeconds), A = r(e.loudnessNormalization), j = r(e.screensaver), M = r(e.screensaverDelaySeconds), N = r($()), P = null, F = (e) => {
		N.value = e.matches;
	};
	typeof window < "u" && typeof window.matchMedia == "function" && (P = window.matchMedia("(prefers-reduced-motion: reduce)")).addEventListener?.("change", F);
	let I = t(() => d.value === "on" || d.value !== "off" && N.value);
	function L() {
		return {
			theme: a.value,
			accent: o.value,
			density: s.value,
			cardSize: c.value,
			gridDensity: l.value,
			viewMode: u.value,
			reducedMotion: d.value,
			autoplay: f.value,
			defaultVolume: p.value,
			defaultQuality: m.value,
			defaultSubtitleLang: h.value,
			defaultAudioLang: g.value,
			subtitlePreferenceSet: _.value,
			captionStyle: v.value,
			atmosphere: y.value,
			tv: b.value,
			filterPresets: x.value,
			showMarkerTimeline: S.value,
			crossfadeDuration: C.value,
			crossfadeFadeIn: w.value,
			crossfadeFadeOut: T.value,
			gaplessEnabled: E.value,
			preferredAudioQuality: D.value,
			subtitleOffsetSeconds: O.value,
			audioOffsetSeconds: k.value,
			loudnessNormalization: A.value,
			screensaver: j.value,
			screensaverDelaySeconds: M.value
		};
	}
	let R = null;
	function z() {
		R !== null && (clearTimeout(R), R = null);
		let e = L();
		if (typeof localStorage < "u") try {
			localStorage.setItem(Q, JSON.stringify(e));
		} catch {}
	}
	return i(L, (e) => {
		R !== null && clearTimeout(R), R = setTimeout(() => {
			R = null;
			try {
				localStorage.setItem(Q, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", z), n(() => {
		R !== null && (clearTimeout(R), R = null), typeof window < "u" && window.removeEventListener("pagehide", z), P &&= (P.removeEventListener?.("change", F), null);
	}), {
		theme: a,
		accent: o,
		density: s,
		cardSize: c,
		gridDensity: l,
		viewMode: u,
		reducedMotion: d,
		autoplay: f,
		defaultVolume: p,
		defaultQuality: m,
		defaultSubtitleLang: h,
		defaultAudioLang: g,
		subtitlePreferenceSet: _,
		captionStyle: v,
		atmosphere: y,
		tv: b,
		filterPresets: x,
		showMarkerTimeline: S,
		crossfadeDuration: C,
		crossfadeFadeIn: w,
		crossfadeFadeOut: T,
		gaplessEnabled: E,
		preferredAudioQuality: D,
		subtitleOffsetSeconds: O,
		audioOffsetSeconds: k,
		loudnessNormalization: A,
		screensaver: j,
		screensaverDelaySeconds: M,
		systemReduced: N,
		effectiveReducedMotion: I,
		snapshot: L,
		audioQualityMinAutoBitrate: function() {
			return q(D.value);
		},
		saveFilterPreset: function(e, t) {
			let n = e.trim(), r = x.value.findIndex((e) => e.name === n), i = {
				id: r >= 0 ? x.value[r].id : Z(),
				name: n,
				query: t
			};
			return r >= 0 ? x.value.splice(r, 1, i) : x.value.push(i), i;
		},
		removeFilterPreset: function(e) {
			x.value = x.value.filter((t) => t.id !== e);
		},
		reset: function() {
			let e = Y;
			a.value = st(), o.value = e.accent, s.value = e.density, c.value = e.cardSize, l.value = e.gridDensity, u.value = e.viewMode, d.value = e.reducedMotion, f.value = e.autoplay, p.value = e.defaultVolume, m.value = e.defaultQuality, h.value = e.defaultSubtitleLang, g.value = e.defaultAudioLang, _.value = e.subtitlePreferenceSet, v.value = { ...J }, y.value = ot(), b.value = e.tv, x.value = [...e.filterPresets], S.value = e.showMarkerTimeline, C.value = e.crossfadeDuration, w.value = e.crossfadeFadeIn, T.value = e.crossfadeFadeOut, E.value = e.gaplessEnabled, D.value = e.preferredAudioQuality, O.value = e.subtitleOffsetSeconds, k.value = e.audioOffsetSeconds, A.value = e.loudnessNormalization, j.value = e.screensaver, M.value = e.screensaverDelaySeconds;
		}
	};
});
export { o as A, B, s as C, M as D, F as E, E as F, T as I, v as L, S as M, A as N, N as O, ne as P, te as R, I as S, P as T, re as V, ce as _, dt as a, C as b, ae as c, q as d, le as f, oe as g, W as h, lt as i, _ as j, l as k, se as l, U as m, Y as n, H as o, ue as p, ut as r, ie as s, J as t, G as u, a as v, D as w, k as x, O as y, V as z };

//# sourceMappingURL=usePreferencesStore-C7JiIWty.js.map