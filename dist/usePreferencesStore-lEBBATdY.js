import { computed as e, onScopeDispose as t, ref as n, watch as r } from "vue";
import { defineStore as i } from "pinia";
// src/composables/themeTokens.ts
var a = [
	"nocturne",
	"daylight",
	"midnight"
];
function o(e) {
	return a.includes(e);
}
var s = /* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."), c = new Set(s);
function l(e) {
	return c.has(e);
}
var u = 128, d = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, f = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, p = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", m = RegExp(`^(?:rgba?|hsla?)\\((?: *)${p}(?:(?: *)[,/](?: *)${p}){2,3}(?: *)\\)$`, "i"), h = ["transparent", "currentcolor"];
function g(e) {
	let t = e.trim();
	return t === "" || t.length > u ? !1 : h.includes(t.toLowerCase()) ? !0 : d.test(t) || m.test(t) || f.test(t);
}
function _(e) {
	let t = {};
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) l(n) && typeof r == "string" && g(r) && (t[n] = r.trim());
	return t;
}
var v = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/, y = 64, b = /* @__PURE__ */ RegExp("[\\u0000-\\u001f\\u007f]");
function x(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e, n = typeof t.id == "string" ? t.id : "";
	if (!v.test(n)) return null;
	let r = typeof t.name == "string" ? t.name.trim() : "";
	if (r === "" || r.length > y || b.test(r)) return null;
	let i = typeof t.extends == "string" && v.test(t.extends) && t.extends !== n ? t.extends : null;
	return {
		id: n,
		name: r,
		dark: t.dark === !0,
		extends: i,
		tokens: _(t.tokens),
		source: typeof t.source == "string" && t.source !== "" ? t.source : null,
		builtIn: t.builtIn === !0 || o(n)
	};
}
var S = 8;
function C(e, t) {
	let n = new Map(t.map((e) => [e.id, e])), r = [], i = /* @__PURE__ */ new Set(), a = e;
	for (let e = 0; e < 8 && a !== null && !(i.has(a) || o(a)); e++) {
		let e = n.get(a);
		if (e === void 0) break;
		i.add(a), r.push(e), a = e.extends;
	}
	return r;
}
function w(e, t) {
	let n = {};
	for (let r of C(e, t).reverse()) n = {
		...n,
		...r.tokens
	};
	return n;
}
function T(e, t) {
	if (o(e)) return e;
	let n = C(e, t);
	for (let e of n) if (e.extends !== null && o(e.extends)) return e.extends;
	return n[0]?.dark === !1 ? "daylight" : "nocturne";
}
function E(e, t) {
	return o(e) || t.find((t) => t.id === e) === void 0 ? null : {
		id: e,
		base: T(e, t),
		tokens: w(e, t)
	};
}
var D = 3, O = [
	"--bg",
	"--surface",
	"--surface-2"
];
function k(e) {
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
function A(e) {
	let t = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t[0] + .7152 * t[1] + .0722 * t[2];
}
function j(e, t) {
	let n = A(e), r = A(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
function M(e, t) {
	let n = k(e), r = k(t);
	if (n === null || r === null || r.alpha < 1) return null;
	let i = (e) => Math.round(n.alpha * n.rgb[e] + (1 - n.alpha) * r.rgb[e]);
	return j([
		i(0),
		i(1),
		i(2)
	], r.rgb);
}
function N(e) {
	let t = e["--accent-ring"];
	if (t === void 0) return null;
	for (let n of O) {
		let r = e[n];
		if (r === void 0) continue;
		let i = M(t, r);
		if (!(i === null || i >= 3)) return `--accent-ring ${t} composited to ${i.toFixed(2)}:1 on ${n} (${r}) is below the 3:1 WCAG 1.4.11 floor for the focus indicator`;
	}
	return null;
}
function P(e, t) {
	let n = N(t);
	for (let [r, i] of Object.entries(t)) l(r) && g(i) && (r === "--accent-ring" && n !== null ? console.warn(`[phlix:theme] ${n}; falling back to the base theme's ring`) : e.style.setProperty(r, i));
}
function F(e) {
	for (let t of s) e.style.removeProperty(t);
}
var I = "phlix.theme.active";
function L() {
	if (typeof localStorage > "u") return null;
	try {
		let e = localStorage.getItem(I);
		if (e === null) return null;
		let t = JSON.parse(e);
		if (typeof t != "object" || !t || Array.isArray(t)) return null;
		let n = t, r = typeof n.id == "string" ? n.id : "";
		if (!v.test(r) || o(r)) return null;
		let i = typeof n.base == "string" && o(n.base) ? n.base : null;
		return i === null ? null : {
			id: r,
			base: i,
			tokens: _(n.tokens)
		};
	} catch {
		return null;
	}
}
function R(e) {
	if (typeof localStorage < "u") try {
		e === null ? localStorage.removeItem(I) : localStorage.setItem(I, JSON.stringify(e));
	} catch {}
}
// src/components/player/quality.ts
var z = "auto", ee = "original";
function B(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function V(e) {
	return e >= 2160 ? "4K" : B(e);
}
function te(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = B(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: V(r.height)
		}));
	}
	return n;
}
function ne(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) B(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function H(e, t) {
	if (!t || !(t.height > 0)) return -1;
	let n = -1, r = Infinity;
	for (let i of e) {
		if (i.height !== t.height) continue;
		let e = Math.abs(i.bitrate - t.bitrate);
		e < r && (n = i.index, r = e);
	}
	if (n >= 0) return n;
	let i = -1, a = Infinity;
	for (let n of e) if (n.height >= t.height) {
		let e = n.height - t.height;
		e < a && (i = n.index, a = e);
	}
	return i;
}
function re(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function ie(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && H(e, n) >= 0;
}
function ae(e, t) {
	if (t < 0) return z;
	let n = e.find((e) => e.index === t);
	return n ? B(n.height) : z;
}
var U = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function W(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? U[e] : U.high;
}
// src/stores/usePreferencesStore.ts
var G = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, K = [
	"sm",
	"md",
	"lg",
	"xl"
], q = [
	"none",
	"semi",
	"solid"
], oe = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function J(e) {
	let t = { ...G };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && K.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && g(r) && (t.textColor = r), typeof n.background == "string" && q.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && oe.includes(n.edge) && (t.edge = n.edge), t;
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
	captionStyle: { ...G },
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
	loudnessNormalization: !1
};
function se(e) {
	return e.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "preset";
}
var X = "phlix.prefs";
function Z() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function ce() {
	return typeof window > "u" ? !1 : window.__PHLIX__?.defaultTv === !0;
}
function Q() {
	return !(Z() || ce());
}
function le() {
	return {
		...Y,
		atmosphere: Q()
	};
}
function $() {
	let e = le();
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(X);
		if (!t) return e;
		let n = JSON.parse(t);
		return {
			...e,
			...n,
			captionStyle: J(n.captionStyle ?? e.captionStyle)
		};
	} catch {
		return e;
	}
}
function ue() {
	if (typeof localStorage > "u") return !1;
	try {
		return localStorage.getItem(X) !== null;
	} catch {
		return !1;
	}
}
var de = i("phlix-prefs", () => {
	let i = $(), a = n(i.theme), o = n(i.accent), s = n(i.density), c = n(i.cardSize), l = n(i.gridDensity), u = n(i.viewMode), d = n(i.reducedMotion), f = n(i.autoplay), p = n(i.defaultVolume), m = n(i.defaultQuality), h = n(i.defaultSubtitleLang), g = n(i.defaultAudioLang), _ = n(i.subtitlePreferenceSet), v = n({
		...G,
		...i.captionStyle
	}), y = n(i.atmosphere), b = n(i.tv), x = n(i.filterPresets ? [...i.filterPresets] : []), S = n(i.showMarkerTimeline), C = n(i.crossfadeDuration), w = n(i.crossfadeFadeIn), T = n(i.crossfadeFadeOut), E = n(i.gaplessEnabled), D = n(i.preferredAudioQuality), O = n(i.subtitleOffsetSeconds), k = n(i.audioOffsetSeconds), A = n(i.loudnessNormalization), j = n(Z());
	typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", (e) => j.value = e.matches);
	let M = e(() => d.value === "on" || d.value !== "off" && j.value);
	function N() {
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
			loudnessNormalization: A.value
		};
	}
	function P(e, t) {
		let n = {
			id: se(e),
			name: e.trim(),
			query: t
		}, r = x.value.findIndex((e) => e.id === n.id);
		return r >= 0 ? x.value.splice(r, 1, n) : x.value.push(n), n;
	}
	function F(e) {
		x.value = x.value.filter((t) => t.id !== e);
	}
	let I = null;
	function L() {
		I !== null && (clearTimeout(I), I = null);
		let e = N();
		if (typeof localStorage < "u") try {
			localStorage.setItem(X, JSON.stringify(e));
		} catch {}
	}
	r(N, (e) => {
		I !== null && clearTimeout(I), I = setTimeout(() => {
			I = null;
			try {
				localStorage.setItem(X, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", L), t(() => {
		I !== null && (clearTimeout(I), I = null), typeof window < "u" && window.removeEventListener("pagehide", L);
	});
	function R() {
		let e = Y;
		a.value = e.theme, o.value = e.accent, s.value = e.density, c.value = e.cardSize, l.value = e.gridDensity, u.value = e.viewMode, d.value = e.reducedMotion, f.value = e.autoplay, p.value = e.defaultVolume, m.value = e.defaultQuality, h.value = e.defaultSubtitleLang, g.value = e.defaultAudioLang, _.value = e.subtitlePreferenceSet, v.value = { ...G }, y.value = Q(), b.value = e.tv, x.value = [...e.filterPresets], S.value = e.showMarkerTimeline, C.value = e.crossfadeDuration, w.value = e.crossfadeFadeIn, T.value = e.crossfadeFadeOut, E.value = e.gaplessEnabled, D.value = e.preferredAudioQuality, O.value = e.subtitleOffsetSeconds, k.value = e.audioOffsetSeconds, A.value = e.loudnessNormalization;
	}
	function z() {
		return W(D.value);
	}
	return {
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
		systemReduced: j,
		effectiveReducedMotion: M,
		snapshot: N,
		audioQualityMinAutoBitrate: z,
		saveFilterPreset: P,
		removeFilterPreset: F,
		reset: R
	};
});
export { g as A, E as C, N as D, M as E, w as F, _ as I, R as L, k as M, L as N, l as O, T as P, s as S, F as T, a as _, de as a, O as b, ne as c, ie as d, ae as f, re as g, te as h, $ as i, x as j, o as k, H as l, V as m, Y as n, z as o, B as p, ue as r, ee as s, G as t, W as u, D as v, P as w, I as x, S as y };

//# sourceMappingURL=usePreferencesStore-lEBBATdY.js.map