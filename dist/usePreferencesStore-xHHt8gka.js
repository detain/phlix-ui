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
var s = /* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--scrim.--scrim-blur.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-muted.--surface-1.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."), c = new Set(s);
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
var z = "auto", B = "original";
function V(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function H(e) {
	return e >= 2160 ? "4K" : V(e);
}
function ee(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = V(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: H(r.height)
		}));
	}
	return n;
}
function te(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) V(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function U(e, t) {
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
function ne(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function re(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && U(e, n) >= 0;
}
function ie(e, t) {
	if (t < 0) return z;
	let n = e.find((e) => e.index === t);
	return n ? V(n.height) : z;
}
var W = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function G(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? W[e] : W.high;
}
// src/stores/usePreferencesStore.ts
var K = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, ae = [
	"sm",
	"md",
	"lg",
	"xl"
], oe = [
	"none",
	"semi",
	"solid"
], se = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function ce(e) {
	let t = { ...K };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && ae.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && g(r) && (t.textColor = r), typeof n.background == "string" && oe.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && se.includes(n.edge) && (t.edge = n.edge), t;
}
var q = {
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
	captionStyle: { ...K },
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
function J(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function le() {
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
function Y() {
	return `preset-${le()}`;
}
function ue(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!J(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : Y();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (J(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var X = "phlix.prefs";
function Z() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function de() {
	return typeof window > "u" ? !1 : window.__PHLIX__?.defaultTv === !0;
}
function Q() {
	return !(Z() || de());
}
function fe() {
	return {
		...q,
		atmosphere: Q()
	};
}
function pe(e, t) {
	if (!J(e)) return {};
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
			r === "captionStyle" ? n[r] = ce(i) : r === "filterPresets" && (n[r] = ue(i));
		}
	}
	return n;
}
function $() {
	let e = fe();
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(X);
		return t ? {
			...e,
			...pe(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
function me() {
	if (typeof localStorage > "u") return !1;
	try {
		return localStorage.getItem(X) !== null;
	} catch {
		return !1;
	}
}
var he = i("phlix-prefs", () => {
	let i = $(), a = n(i.theme), o = n(i.accent), s = n(i.density), c = n(i.cardSize), l = n(i.gridDensity), u = n(i.viewMode), d = n(i.reducedMotion), f = n(i.autoplay), p = n(i.defaultVolume), m = n(i.defaultQuality), h = n(i.defaultSubtitleLang), g = n(i.defaultAudioLang), _ = n(i.subtitlePreferenceSet), v = n({
		...K,
		...i.captionStyle
	}), y = n(i.atmosphere), b = n(i.tv), x = n(i.filterPresets ? [...i.filterPresets] : []), S = n(i.showMarkerTimeline), C = n(i.crossfadeDuration), w = n(i.crossfadeFadeIn), T = n(i.crossfadeFadeOut), E = n(i.gaplessEnabled), D = n(i.preferredAudioQuality), O = n(i.subtitleOffsetSeconds), k = n(i.audioOffsetSeconds), A = n(i.loudnessNormalization), j = n(Z()), M = null, N = (e) => {
		j.value = e.matches;
	};
	typeof window < "u" && typeof window.matchMedia == "function" && (M = window.matchMedia("(prefers-reduced-motion: reduce)"), M.addEventListener?.("change", N));
	let P = e(() => d.value === "on" || d.value !== "off" && j.value);
	function F() {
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
	function I(e, t) {
		let n = e.trim(), r = x.value.findIndex((e) => e.name === n), i = {
			id: r >= 0 ? x.value[r].id : Y(),
			name: n,
			query: t
		};
		return r >= 0 ? x.value.splice(r, 1, i) : x.value.push(i), i;
	}
	function L(e) {
		x.value = x.value.filter((t) => t.id !== e);
	}
	let R = null;
	function z() {
		R !== null && (clearTimeout(R), R = null);
		let e = F();
		if (typeof localStorage < "u") try {
			localStorage.setItem(X, JSON.stringify(e));
		} catch {}
	}
	r(F, (e) => {
		R !== null && clearTimeout(R), R = setTimeout(() => {
			R = null;
			try {
				localStorage.setItem(X, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", z), t(() => {
		R !== null && (clearTimeout(R), R = null), typeof window < "u" && window.removeEventListener("pagehide", z), M &&= (M.removeEventListener?.("change", N), null);
	});
	function B() {
		let e = q;
		a.value = e.theme, o.value = e.accent, s.value = e.density, c.value = e.cardSize, l.value = e.gridDensity, u.value = e.viewMode, d.value = e.reducedMotion, f.value = e.autoplay, p.value = e.defaultVolume, m.value = e.defaultQuality, h.value = e.defaultSubtitleLang, g.value = e.defaultAudioLang, _.value = e.subtitlePreferenceSet, v.value = { ...K }, y.value = Q(), b.value = e.tv, x.value = [...e.filterPresets], S.value = e.showMarkerTimeline, C.value = e.crossfadeDuration, w.value = e.crossfadeFadeIn, T.value = e.crossfadeFadeOut, E.value = e.gaplessEnabled, D.value = e.preferredAudioQuality, O.value = e.subtitleOffsetSeconds, k.value = e.audioOffsetSeconds, A.value = e.loudnessNormalization;
	}
	function V() {
		return G(D.value);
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
		effectiveReducedMotion: P,
		snapshot: F,
		audioQualityMinAutoBitrate: V,
		saveFilterPreset: I,
		removeFilterPreset: L,
		reset: B
	};
});
export { g as A, E as C, N as D, M as E, w as F, _ as I, R as L, k as M, L as N, l as O, T as P, s as S, F as T, a as _, he as a, O as b, te as c, re as d, ie as f, ne as g, ee as h, $ as i, x as j, o as k, U as l, H as m, q as n, z as o, V as p, me as r, B as s, K as t, G as u, D as v, P as w, I as x, S as y };

//# sourceMappingURL=usePreferencesStore-xHHt8gka.js.map