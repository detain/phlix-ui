import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createStaticVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, markRaw as p, mergeModels as m, nextTick as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, onMounted as y, onScopeDispose as b, openBlock as x, ref as S, renderList as C, renderSlot as w, resolveDynamicComponent as T, shallowRef as E, toDisplayString as D, toRef as O, unref as k, useId as A, useModel as j, vModelDynamic as M, vModelText as N, vShow as P, watch as F, withCtx as I, withDirectives as L, withKeys as R, withModifiers as z } from "vue";
import { routerKey as B } from "vue-router";
import { defineStore as V } from "pinia";
new Set(/* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."));
var H = 128, ee = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, U = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, te = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", ne = RegExp(`^(?:rgba?|hsla?)\\((?: *)${te}(?:(?: *)[,/](?: *)${te}){2,3}(?: *)\\)$`, "i"), re = ["transparent", "currentcolor"];
function ie(e) {
	let t = e.trim();
	return t === "" || t.length > H ? !1 : re.includes(t.toLowerCase()) ? !0 : ee.test(t) || ne.test(t) || U.test(t);
}
// src/components/player/quality.ts
var ae = "auto", oe = "original";
function se(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function ce(e) {
	return e >= 2160 ? "4K" : se(e);
}
function le(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = se(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: ce(r.height)
		}));
	}
	return n;
}
function ue(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) se(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function de(e, t) {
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
function fe(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function pe(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && de(e, n) >= 0;
}
function me(e, t) {
	if (t < 0) return ae;
	let n = e.find((e) => e.index === t);
	return n ? se(n.height) : ae;
}
var he = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function ge(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? he[e] : he.high;
}
// src/stores/usePreferencesStore.ts
var _e = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, ve = [
	"sm",
	"md",
	"lg",
	"xl"
], W = [
	"none",
	"semi",
	"solid"
], ye = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function be(e) {
	let t = { ..._e };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && ve.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && ie(r) && (t.textColor = r), typeof n.background == "string" && W.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && ye.includes(n.edge) && (t.edge = n.edge), t;
}
var xe = {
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
	captionStyle: { ..._e },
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
function Se(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Ce() {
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
function we() {
	return `preset-${Ce()}`;
}
function Te(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!Se(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : we();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (Se(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var Ee = "phlix.prefs";
function G() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function De() {
	return typeof window > "u" ? !1 : window.__PHLIX__?.defaultTv === !0;
}
function Oe() {
	return !(G() || De());
}
function ke() {
	return {
		...xe,
		atmosphere: Oe()
	};
}
function Ae(e, t) {
	if (!Se(e)) return {};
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
			r === "captionStyle" ? n[r] = be(i) : r === "filterPresets" && (n[r] = Te(i));
		}
	}
	return n;
}
function je() {
	let e = ke();
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(Ee);
		return t ? {
			...e,
			...Ae(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
var Me = V("phlix-prefs", () => {
	let e = je(), t = S(e.theme), n = S(e.accent), i = S(e.density), a = S(e.cardSize), o = S(e.gridDensity), s = S(e.viewMode), c = S(e.reducedMotion), l = S(e.autoplay), u = S(e.defaultVolume), d = S(e.defaultQuality), f = S(e.defaultSubtitleLang), p = S(e.defaultAudioLang), m = S(e.subtitlePreferenceSet), h = S({
		..._e,
		...e.captionStyle
	}), g = S(e.atmosphere), _ = S(e.tv), v = S(e.filterPresets ? [...e.filterPresets] : []), y = S(e.showMarkerTimeline), x = S(e.crossfadeDuration), C = S(e.crossfadeFadeIn), w = S(e.crossfadeFadeOut), T = S(e.gaplessEnabled), E = S(e.preferredAudioQuality), D = S(e.subtitleOffsetSeconds), O = S(e.audioOffsetSeconds), k = S(e.loudnessNormalization), A = S(G()), j = null, M = (e) => {
		A.value = e.matches;
	};
	typeof window < "u" && typeof window.matchMedia == "function" && (j = window.matchMedia("(prefers-reduced-motion: reduce)"), j.addEventListener?.("change", M));
	let N = r(() => c.value === "on" || c.value !== "off" && A.value);
	function P() {
		return {
			theme: t.value,
			accent: n.value,
			density: i.value,
			cardSize: a.value,
			gridDensity: o.value,
			viewMode: s.value,
			reducedMotion: c.value,
			autoplay: l.value,
			defaultVolume: u.value,
			defaultQuality: d.value,
			defaultSubtitleLang: f.value,
			defaultAudioLang: p.value,
			subtitlePreferenceSet: m.value,
			captionStyle: h.value,
			atmosphere: g.value,
			tv: _.value,
			filterPresets: v.value,
			showMarkerTimeline: y.value,
			crossfadeDuration: x.value,
			crossfadeFadeIn: C.value,
			crossfadeFadeOut: w.value,
			gaplessEnabled: T.value,
			preferredAudioQuality: E.value,
			subtitleOffsetSeconds: D.value,
			audioOffsetSeconds: O.value,
			loudnessNormalization: k.value
		};
	}
	function I(e, t) {
		let n = e.trim(), r = v.value.findIndex((e) => e.name === n), i = {
			id: r >= 0 ? v.value[r].id : we(),
			name: n,
			query: t
		};
		return r >= 0 ? v.value.splice(r, 1, i) : v.value.push(i), i;
	}
	function L(e) {
		v.value = v.value.filter((t) => t.id !== e);
	}
	let R = null;
	function z() {
		R !== null && (clearTimeout(R), R = null);
		let e = P();
		if (typeof localStorage < "u") try {
			localStorage.setItem(Ee, JSON.stringify(e));
		} catch {}
	}
	F(P, (e) => {
		R !== null && clearTimeout(R), R = setTimeout(() => {
			R = null;
			try {
				localStorage.setItem(Ee, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", z), b(() => {
		R !== null && (clearTimeout(R), R = null), typeof window < "u" && window.removeEventListener("pagehide", z), j &&= (j.removeEventListener?.("change", M), null);
	});
	function B() {
		let e = xe;
		t.value = e.theme, n.value = e.accent, i.value = e.density, a.value = e.cardSize, o.value = e.gridDensity, s.value = e.viewMode, c.value = e.reducedMotion, l.value = e.autoplay, u.value = e.defaultVolume, d.value = e.defaultQuality, f.value = e.defaultSubtitleLang, p.value = e.defaultAudioLang, m.value = e.subtitlePreferenceSet, h.value = { ..._e }, g.value = Oe(), _.value = e.tv, v.value = [...e.filterPresets], y.value = e.showMarkerTimeline, x.value = e.crossfadeDuration, C.value = e.crossfadeFadeIn, w.value = e.crossfadeFadeOut, T.value = e.gaplessEnabled, E.value = e.preferredAudioQuality, D.value = e.subtitleOffsetSeconds, O.value = e.audioOffsetSeconds, k.value = e.loudnessNormalization;
	}
	function V() {
		return ge(E.value);
	}
	return {
		theme: t,
		accent: n,
		density: i,
		cardSize: a,
		gridDensity: o,
		viewMode: s,
		reducedMotion: c,
		autoplay: l,
		defaultVolume: u,
		defaultQuality: d,
		defaultSubtitleLang: f,
		defaultAudioLang: p,
		subtitlePreferenceSet: m,
		captionStyle: h,
		atmosphere: g,
		tv: _,
		filterPresets: v,
		showMarkerTimeline: y,
		crossfadeDuration: x,
		crossfadeFadeIn: C,
		crossfadeFadeOut: w,
		gaplessEnabled: T,
		preferredAudioQuality: E,
		subtitleOffsetSeconds: D,
		audioOffsetSeconds: O,
		loudnessNormalization: k,
		systemReduced: A,
		effectiveReducedMotion: N,
		snapshot: P,
		audioQualityMinAutoBitrate: V,
		saveFilterPreset: I,
		removeFilterPreset: L,
		reset: B
	};
}), Ne = 30, Pe = .95, Fe = 5e3, Ie = "phlix.resume", Le = "phlix.resume.touched";
function Re() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(Ie), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function ze() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(Le), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function Be(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function Ve(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function He(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${Be(n).toString(36)}-${Ve(n).toString(36)}`;
}
function Ue(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
function We(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
}
var Ge = .1;
function Ke(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var qe = V("phlix-player", () => {
	let e = Me(), t = S(null), n = S(""), i = S([]), a = S(!1), o = S(0), s = S(0), c = S(0), l = S(e.defaultVolume), u = S(!1), d = S(!1), f = S(1), p = S(e.defaultQuality), m = S(e.defaultSubtitleLang), h = S(Ke(e.subtitleOffsetSeconds) ?? 0), g = S(Ke(e.audioOffsetSeconds) ?? 0), _ = S(""), v = S(!1), y = S(Re()), b = S(ze()), x = S(null), C = 0, w = r(() => s.value > 0 ? o.value / s.value : 0), T = r(() => i.value[0] ?? null);
	function E(e) {
		b.value[e] = Date.now();
	}
	function D(e) {
		let t = Object.keys(y.value), n = !1;
		for (let e of Object.keys(b.value)) e in y.value || (delete b.value[e], n = !0);
		if (t.length <= e) return n;
		t.sort((e, t) => (b.value[e] ?? 0) - (b.value[t] ?? 0));
		let r = t.length - e;
		for (let e = 0; e < r; e++) {
			let n = t[e];
			delete y.value[n], delete b.value[n];
		}
		return !0;
	}
	let O, k = 0;
	function A(e = !1) {
		if (typeof localStorage > "u") return;
		let t = () => {
			k = Date.now();
			let e = () => {
				localStorage.setItem(Ie, JSON.stringify(y.value)), localStorage.setItem(Le, JSON.stringify(b.value));
			};
			try {
				e();
			} catch {
				try {
					D(Math.floor(Object.keys(y.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - k;
		e || n >= Fe ? (clearTimeout(O), O = void 0, t()) : O === void 0 && (O = setTimeout(() => {
			O = void 0, t();
		}, Fe - n));
	}
	function j(e, t) {
		return t > 0 && e > 30 && e < t * .95;
	}
	function M(e, t, n) {
		if (j(t, n)) {
			let n = !(e in y.value);
			y.value[e] = Math.floor(t), E(e), n && D(200);
		} else delete y.value[e], delete b.value[e];
		A();
	}
	function N(e) {
		return e ? y.value[e] ?? null : null;
	}
	function P(e) {
		delete y.value[e], delete b.value[e], A(!0);
	}
	function F(e) {
		let t = !1;
		for (let [n, r] of Object.entries(e)) n && !(n in y.value) && r > 0 && (y.value[n] = Math.floor(r), E(n), t = !0);
		t && (D(200), A(!0));
	}
	function I(e, r = {}) {
		U(), t.value && t.value.id !== e.id && (n.value = "", _.value = ""), t.value = e, r.streamUrl !== void 0 && (n.value = r.streamUrl), r.resetPosition !== !1 && (o.value = 0, s.value = typeof e.duration == "number" && isFinite(e.duration) && e.duration > 0 ? e.duration : 0, c.value = 0), me(e);
	}
	function L(e, n, r) {
		o.value = e, n !== void 0 && (s.value > 0 ? isFinite(n) && n > s.value && (s.value = n) : s.value = n), r !== void 0 && (c.value = r);
		let i = t.value;
		if (!i) return;
		let a = Math.floor(e), l = i.id in y.value;
		(j(e, s.value) ? l && y.value[i.id] === a : !l) || M(i.id, e, s.value);
	}
	function R(e) {
		x.value = {
			type: "seekTo",
			value: e,
			seq: ++C
		};
	}
	function z(e) {
		x.value = {
			type: "seekBy",
			value: e,
			seq: ++C
		};
	}
	function B(e, t = {}) {
		let n = decodeURIComponent(e.split(/[?#]/)[0].split("/").pop() ?? "") || e;
		I({
			id: He(e),
			name: n,
			type: "movie",
			poster_url: null,
			genres: [],
			year: null,
			rating: null,
			runtime: null,
			overview: null,
			actors: [],
			director: null,
			created_at: null,
			updated_at: null,
			...t
		}, {
			streamUrl: e,
			resetPosition: !0
		}), i.value = [];
	}
	function V() {
		a.value = !0, typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "playing");
	}
	function H() {
		a.value = !1, t.value && M(t.value.id, o.value, s.value), A(!0), typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "paused");
	}
	function ee() {
		u.value || (u.value = !0, d.value = !0);
	}
	function U() {
		d.value && (d.value = !1, u.value = !1);
	}
	function te(e) {
		let t = Ue(e);
		t !== null && (l.value = t, t > 0 && (u.value = !1, d.value = !1));
	}
	function ne() {
		u.value = !u.value, d.value = !1;
	}
	function re(e) {
		let t = We(e);
		t !== null && (f.value = t);
	}
	function ie(e) {
		p.value = e;
	}
	function ae(e) {
		m.value = e;
	}
	function oe(t) {
		let n = Ke(t);
		n !== null && (h.value = n, e.subtitleOffsetSeconds = n);
	}
	function se(t) {
		let n = Ke(t);
		n !== null && (g.value = n, e.audioOffsetSeconds = n);
	}
	function ce(e) {
		i.value = [...e];
	}
	function le(e) {
		i.value.push(e);
	}
	function ue(e) {
		let t = i.value.shift() ?? null;
		return t && I(t, { streamUrl: e?.(t) ?? "" }), t;
	}
	function de() {
		v.value = !0;
	}
	function fe() {
		v.value = !1;
	}
	function pe() {
		t.value && M(t.value.id, o.value, s.value), A(!0), a.value = !1, v.value = !1, t.value = null, n.value = "", _.value = "", typeof navigator < "u" && "mediaSession" in navigator && (navigator.mediaSession.metadata = null);
	}
	function me(e) {
		if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
		let t = globalThis.MediaMetadata;
		t && (navigator.mediaSession.metadata = new t({
			title: e.name,
			artist: e.director ?? e.genres?.join(", ") ?? "",
			album: e.year ? String(e.year) : "",
			artwork: e.poster_url ? [{ src: e.poster_url }] : []
		}));
	}
	function he() {
		if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
		let e = navigator.mediaSession;
		if (typeof e.setPositionState == "function" && s.value > 0 && Number.isFinite(s.value)) try {
			e.setPositionState({
				duration: s.value,
				position: Math.min(Math.max(0, o.value), s.value),
				playbackRate: f.value || 1
			});
		} catch {}
	}
	function ge(e) {
		if (typeof navigator > "u" || !("mediaSession" in navigator)) return () => {};
		let t = navigator.mediaSession, n = (e, n) => {
			try {
				t.setActionHandler(e, n);
			} catch {}
		};
		return e.onPlay && n("play", e.onPlay), e.onPause && n("pause", e.onPause), e.onNext && n("nexttrack", e.onNext), e.onPrevious && n("previoustrack", e.onPrevious), e.onSeek && n("seekto", (t) => e.onSeek?.(t.seekTime ?? 0)), () => {
			for (let e of [
				"play",
				"pause",
				"nexttrack",
				"previoustrack",
				"seekto"
			]) n(e, null);
		};
	}
	function _e() {
		let t = Ue(e.defaultVolume);
		t !== null && (l.value = t), p.value = e.defaultQuality, m.value = e.defaultSubtitleLang;
		let n = Ke(e.subtitleOffsetSeconds);
		n !== null && (h.value = n);
		let r = Ke(e.audioOffsetSeconds);
		r !== null && (g.value = r);
	}
	return {
		current: t,
		streamUrl: n,
		queue: i,
		playing: a,
		position: o,
		duration: s,
		buffered: c,
		volume: l,
		muted: u,
		autoplayMuted: d,
		rate: f,
		quality: p,
		subtitleLang: m,
		subtitleOffset: h,
		audioOffset: g,
		hlsMasterUrl: _,
		miniPlayer: v,
		resumeMap: y,
		lastCommand: x,
		progress: w,
		upNext: T,
		inResumeBand: j,
		saveResume: M,
		resumePositionFor: N,
		clearResume: P,
		mergeServerResume: F,
		setCurrent: I,
		updateProgress: L,
		seekTo: R,
		seekBy: z,
		playLocalFile: B,
		play: V,
		pause: H,
		setVolume: te,
		toggleMute: ne,
		muteForAutoplay: ee,
		setRate: re,
		setQuality: ie,
		setSubtitle: ae,
		setSubtitleOffset: oe,
		setAudioOffset: se,
		setQueue: ce,
		enqueue: le,
		next: ue,
		showMiniPlayer: de,
		hideMiniPlayer: fe,
		closePlayer: pe,
		setMediaSessionMetadata: me,
		setMediaPositionState: he,
		bindMediaSession: ge,
		seedFromPreferences: _e
	};
}), Je = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function Ye(e) {
	return e ? {
		mode: "client-compressor",
		source: "preferences",
		...Je
	} : null;
}
function Xe(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function Ze() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function Qe(e, t, n) {
	let r = n ?? Ze();
	if (r === null) return null;
	let i, a, o;
	try {
		i = r.createMediaElementSource(e), a = r.createDynamicsCompressor(), a.threshold.value = t.thresholdDb, a.knee.value = t.kneeDb, a.ratio.value = t.ratio, a.attack.value = t.attackSeconds, a.release.value = t.releaseSeconds, o = r.createGain(), o.gain.value = t.makeupGain;
	} catch {
		try {
			r.close();
		} catch {}
		return null;
	}
	let s = (e) => {
		try {
			i.disconnect(), a.disconnect(), o.disconnect();
		} catch {}
		e ? (i.connect(a), a.connect(o), o.connect(r.destination)) : i.connect(r.destination), Promise.resolve(r.resume()).catch(() => {});
	}, c = () => {
		Promise.resolve(r.resume()).catch(() => {});
	};
	e.addEventListener("play", c), s(!0);
	let l = !1;
	return {
		setEnabled(e) {
			l || s(e);
		},
		dispose() {
			if (!l) {
				l = !0, e.removeEventListener("play", c);
				try {
					i.disconnect(), a.disconnect(), o.disconnect(), r.close();
				} catch {}
			}
		}
	};
}
function $e(e) {
	let t = Me(), n = E("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!Xe(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = Ye(!0);
				if (t === null) return;
				if (r = Qe(e, t), r === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return F([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), b(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/typeof.js
function et(e) {
	"@babel/helpers - typeof";
	return et = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, et(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPrimitive.js
function tt(e, t) {
	if (et(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (et(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPropertyKey.js
function nt(e) {
	var t = tt(e, "string");
	return et(t) == "symbol" ? t : t + "";
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/defineProperty.js
function rt(e, t, n) {
	return (t = nt(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// src/api/errors.ts
var it = class extends Error {
	constructor(e, t, n = null) {
		super(e), rt(this, "status", void 0), rt(this, "body", void 0), this.status = t, this.body = n, this.name = "ApiError";
	}
}, at = class extends Error {
	constructor(e = "You appear to be offline. Check your connection and try again.") {
		super(e), this.name = "NetworkError";
	}
}, ot = class extends Error {
	constructor(e = "The request timed out. Please try again.") {
		super(e), this.name = "TimeoutError";
	}
};
function st(e, t = "Something went wrong.") {
	return e instanceof Error && e.message ? e.message : t;
}
function ct() {
	return typeof navigator < "u" && navigator.onLine === !1;
}
// ../../../../../../home/sites/phlix/phlix-ui/node_modules/@phlix/contracts/dist/phlix-contracts.js
var lt = {
	SERVERS_READ: "mcp:servers:read",
	LIBRARY_READ: "mcp:library:read",
	PLAYBACK_READ: "mcp:playback:read",
	PLAYBACK_CONTROL: "mcp:playback:control"
};
lt.SERVERS_READ, lt.LIBRARY_READ, lt.PLAYBACK_READ, lt.PLAYBACK_CONTROL;
var K = {
	auth: {
		REQUIRED: "auth.required",
		NOT_ADMIN: "auth.not_admin",
		INVALID_TOKEN: "auth.invalid_token",
		USER_NOT_FOUND: "auth.user_not_found",
		SIGNUPS_DISABLED: "auth.signups_disabled",
		ACCOUNT_PENDING: "auth.account_pending",
		ACCOUNT_DISABLED: "auth.account_disabled",
		PASSWORD_CHANGE_REQUIRED: "auth.password_change_required",
		UNAUTHENTICATED: "auth.unauthenticated",
		ENROLLMENT_EXPIRED: "auth.enrollment_expired",
		SERVER_MISMATCH: "auth.server_mismatch",
		MISSING_CREDENTIALS: "auth.missing_credentials",
		INVALID_CREDENTIALS: "auth.invalid_credentials"
	},
	hub: {
		NOT_ENROLLED: "hub.not_enrolled",
		TOKEN_REQUIRED: "hub.token_required",
		JWT_INVALID: "hub.jwt_invalid",
		PROTOCOL_UNSUPPORTED: "hub.protocol_unsupported",
		INTERNAL_ERROR: "hub.internal_error"
	},
	claim: {
		CODE_NOT_FOUND: "claim.code_not_found",
		CODE_EXPIRED: "claim.code_expired",
		CODE_ALREADY_CLAIMED: "claim.code_already_claimed"
	},
	server: {
		NOT_FOUND: "server.not_found",
		NOT_OWNED: "server.not_owned",
		RELAY_UNAVAILABLE: "server.relay_unavailable",
		OFFLINE: "server.offline",
		NO_TUNNEL: "server.no_tunnel",
		KEY_INVALID: "server.key_invalid"
	},
	proxy: { SCOPE_DENIED: "proxy.scope_denied" },
	quota: { EXCEEDED: "quota.exceeded" },
	stream: {
		LIMIT: "stream.limit",
		LIMIT_EXCEEDED: "stream.limit_exceeded"
	},
	access: { SCHEDULED: "access.scheduled" },
	gateway: { TIMEOUT: "gateway.timeout" },
	relay: {
		CLIENT_WS_ENDPOINT: "relay.client_ws_endpoint",
		WS_HTTP_ENDPOINT: "relay.ws_http_endpoint",
		ENCODE_ERROR: "relay.encode_error"
	},
	mcp: {
		UNKNOWN_TOOL: "mcp.unknown_tool",
		SCOPE_DENIED: "mcp.scope_denied",
		STREAMING_UNSUPPORTED: "mcp.streaming_unsupported",
		SSE_NOT_ACCEPTABLE: "mcp.sse_not_acceptable",
		UNSUPPORTED_PROTOCOL_VERSION: "mcp.unsupported_protocol_version"
	},
	mcp_token: {
		NO_VALID_SCOPES: "mcp_token.no_valid_scopes",
		NOT_FOUND: "mcp_token.not_found"
	},
	alexa: {
		STREAMING_UNSUPPORTED: "alexa.streaming_unsupported",
		MALFORMED_ENVELOPE: "alexa.malformed_envelope",
		VERIFICATION_ERROR: "alexa.verification_error",
		MISSING_CERT_CHAIN_URL: "alexa.missing_cert_chain_url",
		MISSING_SIGNATURE_HEADER: "alexa.missing_signature_header",
		EMPTY_BODY: "alexa.empty_body",
		CERT_URL_REJECTED: "alexa.cert_url_rejected",
		CERT_FETCH_FAILED: "alexa.cert_fetch_failed",
		CERT_CHAIN_MALFORMED: "alexa.cert_chain_malformed",
		SIGNATURE_INVALID: "alexa.signature_invalid",
		CERT_EXPIRED: "alexa.cert_expired",
		CERT_SAN_MISMATCH: "alexa.cert_san_mismatch",
		CERT_CHAIN_UNTRUSTED: "alexa.cert_chain_untrusted",
		TIMESTAMP_MALFORMED: "alexa.timestamp_malformed",
		TIMESTAMP_MISSING: "alexa.timestamp_missing",
		TIMESTAMP_STALE: "alexa.timestamp_stale"
	},
	tls: { ACME_NOT_IMPLEMENTED: "tls.acme_not_implemented" },
	csrf: { INVALID_ORIGIN: "csrf.invalid_origin" },
	user: { NOT_FOUND: "user.not_found" },
	plugin: {
		NAME_REQUIRED: "plugin.name.required",
		NOT_FOUND: "plugin.not_found",
		URL_REQUIRED: "plugin.url.required",
		URL_INVALID_SCHEME: "plugin.url.invalid_scheme",
		URL_BLOCKED: "plugin.url.blocked",
		INSTALL_FAILED: "plugin.install.failed",
		ENABLE_FAILED: "plugin.enable.failed",
		SETTINGS_INVALID: "plugin.settings.invalid",
		SETTINGS_VALIDATION_FAILED: "plugin.settings.validation_failed",
		TEST_NOT_SUPPORTED: "plugin.test_not_supported",
		UPDATE_FAILED: "plugin.update.failed",
		UPDATE_NO_SOURCE: "plugin.update.no_source",
		CATALOG_URL_REQUIRED: "plugin.catalog.url.required",
		CATALOG_URL_DUPLICATE: "plugin.catalog.url.duplicate",
		CATALOG_URL_INVALID: "plugin.catalog.url.invalid",
		AUTO_UPDATE_INVALID: "plugin.auto_update.invalid",
		CATALOG_CHANNEL_INVALID: "plugin.catalog.channel.invalid"
	},
	library: { DELETE_ALL_CONFIRM_REQUIRED: "library.delete_all.confirm_required" },
	metadata: {
		TMDB_UNCONFIGURED: "metadata.tmdb_unconfigured",
		TMDB_UNREACHABLE: "metadata.tmdb_unreachable",
		NO_QUERY: "metadata.no_query",
		BAD_TMDB_ID: "metadata.bad_tmdb_id",
		NO_MATCH: "metadata.no_match"
	},
	poster: {
		MISSING_URL: "poster.missing_url",
		POSTER_NOT_CANDIDATE: "poster.poster_not_candidate"
	},
	profile: {
		USE_SWITCH: "profile.use_switch",
		LAST_PROFILE: "profile.last_profile",
		NO_PIN: "profile.no_pin",
		PIN_MISMATCH: "profile.pin_mismatch",
		NOT_FOUND: "profile.not_found"
	},
	dlna: { FORBIDDEN: "dlna.forbidden" },
	casting: { DISABLED: "casting.disabled" },
	quickconnect: {
		UNAUTHORIZED: "unauthorized",
		INVALID_SECRET: "invalid_secret",
		PAIRING_NOT_PENDING: "pairing_not_pending",
		CONSENT_REQUIRED: "consent_required",
		PAIRING_NOT_FOUND: "pairing_not_found",
		STORAGE_UNAVAILABLE: "storage_unavailable"
	},
	common: {
		RATE_LIMITED: "rate_limited",
		PROVIDER_UNAVAILABLE: "provider_unavailable",
		INVALID_REQUEST: "invalid_request",
		INVALID_BODY: "invalid_body",
		INVALID_PAYLOAD: "invalid_payload",
		UNKNOWN_ERROR: "unknown_error",
		VALIDATION_FAILED: "validation_failed",
		ADMIN_REQUIRED: "admin_required",
		MASTER_ONLY: "master_only",
		INVALID_URL: "invalid_url",
		INVALID_ROLE: "invalid_role",
		INVALID_PERMISSION: "invalid_permission",
		MISSING_URL: "missing_url",
		MISSING_NAME: "missing_name",
		MISSING_PUBLIC_KEY: "missing_public_key",
		MISSING_USER_ID: "missing_user_id",
		MISSING_SERVER_ID: "missing_server_id",
		NOT_SERVER_OWNER: "not_server_owner",
		NOT_FOUND: "not_found"
	},
	federation: {
		PEER_URL_EXISTS: "peer_url_exists",
		PEER_KEY_EXISTS: "peer_key_exists",
		PEER_NOT_FOUND: "peer_not_found",
		OFFER_NOT_FOUND: "offer_not_found",
		OFFER_ALREADY_RESPONDED: "offer_already_responded",
		DELEGATION_NOT_FOUND: "delegation_not_found",
		MISSING_PEER_ID: "missing_peer_id",
		MISSING_OFFER_ID: "missing_offer_id",
		MISSING_DELEGATION_ID: "missing_delegation_id",
		MISSING_LIBRARY_ID: "missing_library_id",
		MISSING_LIBRARY_NAME: "missing_library_name",
		LEAF_HUB_ID_ALREADY_BOUND: "leaf_hub_id_already_bound"
	},
	share: {
		NOT_FOUND: "share_not_found",
		MISSING_SHARE_ID: "missing_share_id",
		MISSING_COLLABORATOR_EMAIL: "missing_collaborator_email",
		EXISTS: "share_exists",
		NOT_OWNER: "not_share_owner",
		MISSING_PERMISSION: "missing_permission"
	},
	invite: {
		MISSING_LINK_ID: "missing_link_id",
		LINK_NOT_FOUND: "invite_link_not_found",
		NOT_LINK_OWNER: "not_link_owner",
		MISSING_TOKEN: "missing_token",
		INVALID: "invalid_invite",
		EXPIRED_OR_EXHAUSTED: "invite_expired_or_exhausted"
	},
	request: {
		INVALID_TYPE: "invalid_type",
		INVALID_TMDB_ID: "invalid_tmdb_id",
		MISSING_TITLE: "missing_title",
		MISSING_REQUEST_ID: "missing_request_id",
		NOT_FOUND: "request_not_found",
		NOT_OWNER: "not_request_owner",
		APPROVE_FAILED: "approve_failed",
		DENY_FAILED: "deny_failed"
	},
	admin: {
		USER_NOT_FOUND: "user_not_found",
		CANNOT_DELETE_SELF: "cannot_delete_self",
		LAST_ADMIN: "last_admin",
		CANNOT_DEMOTE_SELF: "cannot_demote_self",
		INVALID_QUOTA: "invalid_quota",
		INVALID_THROTTLE: "invalid_throttle"
	},
	updates: { CHECK_DISPATCH_FAILED: "update_check_dispatch_failed" },
	identity: {
		MISSING_ID: "identity.missing_id",
		NOT_FOUND: "identity.not_found",
		LAST_SIGN_IN_METHOD: "identity.last_sign_in_method",
		ALREADY_LINKED: "identity.already_linked",
		INVALID: "identity.invalid",
		LINK_UNAVAILABLE: "identity.link_unavailable",
		INVALID_LINK_STATE: "identity.invalid_link_state"
	},
	provider: {
		NOT_CONFIGURED: "provider.not_configured",
		UNKNOWN: "provider.unknown",
		NOT_FOUND: "provider.not_found",
		INVALID_TYPE: "provider.invalid_type",
		MISSING_CLIENT_ID: "provider.missing_client_id",
		MISSING_URL: "provider.missing_url",
		INVALID_URL: "provider.invalid_url"
	},
	oauth: {
		MISSING_CODE: "oauth.missing_code",
		MISSING_STATE: "oauth.missing_state",
		INVALID_STATE: "oauth.invalid_state",
		MISSING_REDIRECT_URI: "oauth.missing_redirect_uri",
		INVALID_REDIRECT_URI: "oauth.invalid_redirect_uri",
		CALLBACK_URL_NOT_CONFIGURED: "oauth.callback_url_not_configured"
	},
	ldap: {
		MISSING_HOST: "ldap.missing_host",
		MISSING_BASE_DN: "ldap.missing_base_dn",
		INVALID_PORT: "ldap.invalid_port",
		CONNECTION_FAILED: "ldap.connection_failed",
		BIND_FAILED: "ldap.bind_failed",
		ERROR: "ldap.error",
		RUNTIME_ERROR: "ldap.runtime_error"
	},
	syncplay: {
		CREATE_FAILED: "syncplay.create_failed",
		JOIN_FAILED: "syncplay.join_failed",
		LEAVE_FAILED: "syncplay.leave_failed",
		GROUP_LIMIT_REACHED: "syncplay.group_limit_reached",
		GROUP_NOT_FOUND: "syncplay.group_not_found",
		INVALID_PASSWORD: "syncplay.invalid_password",
		GROUP_FULL: "syncplay.group_full",
		QUEUE_LIMIT_EXCEEDED: "syncplay.queue_limit_exceeded"
	},
	legacy: {
		UNKNOWN_MESSAGE: "UNKNOWN_MESSAGE",
		HANDLER_ERROR: "HANDLER_ERROR",
		NOT_AUTHENTICATED: "NOT_AUTHENTICATED",
		NOT_IN_GROUP: "NOT_IN_GROUP",
		NOT_HOST: "NOT_HOST",
		INVALID_NEW_HOST: "INVALID_NEW_HOST",
		MEMBER_NOT_FOUND: "MEMBER_NOT_FOUND",
		SAME_HOST: "SAME_HOST",
		CREATE_FAILED: "CREATE_FAILED",
		JOIN_FAILED: "JOIN_FAILED",
		LEAVE_FAILED: "LEAVE_FAILED",
		PROTOCOL_VERSION_MISMATCH: "PROTOCOL_VERSION_MISMATCH"
	}
}, ut = /* @__PURE__ */ "auth.hub.claim.server.proxy.quota.stream.access.gateway.relay.mcp.mcp_token.alexa.tls.csrf.user.plugin.library.metadata.poster.profile.dlna.casting.quickconnect.common.federation.share.invite.request.admin.updates.identity.provider.oauth.ldap.syncplay.legacy".split("."), dt = Object.values(K.auth), ft = Object.values(K.hub), pt = Object.values(K.claim), mt = Object.values(K.server), ht = Object.values(K.proxy), gt = Object.values(K.quota), _t = Object.values(K.stream), vt = Object.values(K.access), yt = Object.values(K.gateway), bt = Object.values(K.relay), xt = Object.values(K.mcp), St = Object.values(K.mcp_token), Ct = Object.values(K.alexa), wt = Object.values(K.tls), Tt = Object.values(K.csrf), Et = Object.values(K.user), Dt = Object.values(K.plugin), Ot = Object.values(K.library), kt = Object.values(K.metadata), At = Object.values(K.poster), jt = Object.values(K.profile), Mt = Object.values(K.dlna), Nt = Object.values(K.casting), Pt = Object.values(K.quickconnect), Ft = Object.values(K.common), It = Object.values(K.federation), Lt = Object.values(K.share), Rt = Object.values(K.invite), zt = Object.values(K.request), Bt = Object.values(K.admin), Vt = Object.values(K.updates), Ht = Object.values(K.identity), Ut = Object.values(K.provider), Wt = Object.values(K.oauth), Gt = Object.values(K.ldap), Kt = Object.values(K.syncplay), qt = Object.values(K.legacy), Jt = {
	auth: dt,
	hub: ft,
	claim: pt,
	server: mt,
	proxy: ht,
	quota: gt,
	stream: _t,
	access: vt,
	gateway: yt,
	relay: bt,
	mcp: xt,
	mcp_token: St,
	alexa: Ct,
	tls: wt,
	csrf: Tt,
	user: Et,
	plugin: Dt,
	library: Ot,
	metadata: kt,
	poster: At,
	profile: jt,
	dlna: Mt,
	casting: Nt,
	quickconnect: Pt,
	common: Ft,
	federation: It,
	share: Lt,
	invite: Rt,
	request: zt,
	admin: Bt,
	updates: Vt,
	identity: Ht,
	provider: Ut,
	oauth: Wt,
	ldap: Gt,
	syncplay: Kt,
	legacy: qt
}, Yt = ut.flatMap((e) => Jt[e]);
[...qt, ...Kt];
// src/i18n/locales/error-catalogs/en.ts
var Xt = {
	"auth.required": "Please sign in to continue.",
	"auth.not_admin": "This action requires an administrator account.",
	"auth.invalid_token": "Your sign-in token is invalid or has expired.",
	"auth.user_not_found": "That account no longer exists.",
	"auth.signups_disabled": "New account sign-ups are disabled on this server.",
	"auth.account_pending": "Your account is still awaiting approval.",
	"auth.account_disabled": "This account has been disabled.",
	"auth.password_change_required": "You must change your password before continuing.",
	"auth.unauthenticated": "Sign in before claiming this server.",
	"auth.enrollment_expired": "This server’s enrollment token has expired. Enroll it with the hub again.",
	"auth.server_mismatch": "The enrollment token does not match this server.",
	"auth.missing_credentials": "Enter your password to link this account.",
	"auth.invalid_credentials": "The credentials you entered are not correct.",
	"hub.not_enrolled": "This server is not enrolled with the hub yet.",
	"hub.token_required": "A hub access token is required for this action.",
	"hub.jwt_invalid": "The hub token is invalid or has expired.",
	"hub.protocol_unsupported": "The request did not use the protocol the hub supports.",
	"hub.internal_error": "The hub hit an unexpected error. Try again in a moment.",
	"claim.code_not_found": "That claim code was not found. Check it and try again.",
	"claim.code_expired": "That claim code has expired. Generate a new one and try again.",
	"claim.code_already_claimed": "That claim code has already been used.",
	"server.not_found": "That server could not be found.",
	"server.not_owned": "This server does not belong to your account.",
	"server.relay_unavailable": "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
	"server.offline": "This server is offline, so its libraries can’t be loaded. It will be browsable again once it reconnects to the hub.",
	"server.no_tunnel": "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
	"server.key_invalid": "The server’s signing key failed validation during the claim. Try claiming again.",
	"proxy.scope_denied": "Your access token does not have the scope for this request.",
	"quota.exceeded": "You have reached a quota limit for this account or server.",
	"stream.limit": "You have reached the maximum number of simultaneous streams.",
	"stream.limit_exceeded": "You have reached this server’s limit on simultaneous streams. Stop one and try again.",
	"access.scheduled": "This profile is only available during its scheduled hours. Try again later.",
	"gateway.timeout": "The hub gateway timed out waiting for your server. Try again.",
	"relay.client_ws_endpoint": "This endpoint is a client WebSocket mount — it cannot be opened with a plain request.",
	"relay.ws_http_endpoint": "This endpoint is a relay WebSocket mount — it cannot be opened with a plain request.",
	"relay.encode_error": "The relay failed to encode the message. Try again.",
	"mcp.unknown_tool": "That MCP tool does not exist.",
	"mcp.scope_denied": "Your MCP token does not allow this tool.",
	"mcp.streaming_unsupported": "Streaming responses are not supported on this MCP surface.",
	"mcp.sse_not_acceptable": "This MCP request must accept a Server-Sent Events response.",
	"mcp.unsupported_protocol_version": "This MCP protocol version is not supported.",
	"mcp_token.no_valid_scopes": "None of the requested token scopes are valid.",
	"mcp_token.not_found": "That MCP access token no longer exists.",
	"alexa.streaming_unsupported": "Streaming is not supported through the Alexa adapter.",
	"alexa.malformed_envelope": "The Alexa request envelope was malformed.",
	"alexa.verification_error": "The Alexa request could not be verified. Try again.",
	"alexa.missing_cert_chain_url": "The Alexa request did not include its certificate chain URL.",
	"alexa.missing_signature_header": "The Alexa request did not include a signature header.",
	"alexa.empty_body": "The Alexa request arrived with an empty body.",
	"alexa.cert_url_rejected": "The certificate URL on the Alexa request was outside Amazon’s allowed domains.",
	"alexa.cert_fetch_failed": "The server could not fetch the certificate chain for the Alexa request.",
	"alexa.cert_chain_malformed": "The certificate chain sent with the Alexa request was malformed.",
	"alexa.signature_invalid": "The signature on the Alexa request did not pass verification.",
	"alexa.cert_expired": "The certificate that signed the Alexa request has expired.",
	"alexa.cert_san_mismatch": "The certificate on the Alexa request was not issued for an Alexa domain.",
	"alexa.cert_chain_untrusted": "The Alexa request’s certificate chain does not anchor on Amazon’s root certificate.",
	"alexa.timestamp_malformed": "The timestamp header on the Alexa request was unparseable.",
	"alexa.timestamp_missing": "The Alexa request did not include a timestamp header.",
	"alexa.timestamp_stale": "The timestamp on the Alexa request was too old. Check the server clock.",
	"tls.acme_not_implemented": "Automatic TLS certificate issuance is not available yet.",
	"csrf.invalid_origin": "The request origin failed the CSRF check.",
	"user.not_found": "Your account could not be found.",
	"plugin.name.required": "A plugin name is required.",
	"plugin.not_found": "That plugin could not be found.",
	"plugin.url.required": "A plugin URL is required.",
	"plugin.url.invalid_scheme": "The plugin URL must use http or https.",
	"plugin.url.blocked": "This plugin URL is blocked by server policy.",
	"plugin.install.failed": "Installing the plugin failed.",
	"plugin.enable.failed": "Enabling the plugin failed.",
	"plugin.settings.invalid": "The plugin settings are invalid.",
	"plugin.settings.validation_failed": "The plugin settings failed validation.",
	"plugin.test_not_supported": "This plugin does not support self-tests.",
	"plugin.update.failed": "Updating the plugin failed.",
	"plugin.update.no_source": "This plugin has no update source configured.",
	"plugin.catalog.url.required": "A catalog URL is required.",
	"plugin.catalog.url.duplicate": "That plugin catalog URL is already added.",
	"plugin.catalog.url.invalid": "The plugin catalog URL is invalid.",
	"plugin.auto_update.invalid": "The auto-update setting is invalid.",
	"plugin.catalog.channel.invalid": "The catalog update channel is invalid.",
	"library.delete_all.confirm_required": "Deleting every library at once requires explicit confirmation.",
	"metadata.tmdb_unconfigured": "TMDB lookups are not configured on this server.",
	"metadata.tmdb_unreachable": "The metadata provider could not be reached. Try again later.",
	"metadata.no_query": "Enter a title to search the metadata provider.",
	"metadata.bad_tmdb_id": "That TMDB identifier is not valid.",
	"metadata.no_match": "No metadata match was found for this title.",
	"poster.missing_url": "A poster image URL is required.",
	"poster.poster_not_candidate": "That image is not an available poster candidate for this title.",
	"profile.use_switch": "To change the active profile, switch to it.",
	"profile.last_profile": "This is your last profile, so it cannot be deleted.",
	"profile.no_pin": "This profile has no PIN configured to verify.",
	"profile.pin_mismatch": "That PIN is not correct.",
	"profile.not_found": "That profile no longer exists. Pick another one.",
	"dlna.forbidden": "This device is not allowed to use DLNA on this server.",
	"casting.disabled": "Casting is disabled on this server.",
	unauthorized: "You are not authorized to manage pairing on this server.",
	invalid_secret: "The pairing secret is not valid. Start pairing again.",
	pairing_not_pending: "There is no pairing request waiting for approval.",
	consent_required: "This device must accept the consent prompt before pairing can continue.",
	pairing_not_found: "That pairing request no longer exists.",
	storage_unavailable: "Pairing storage is unavailable right now. Try again later.",
	rate_limited: "Too many requests — wait a moment and try again.",
	provider_unavailable: "The authentication provider is unavailable. Try again later.",
	invalid_request: "The request was not valid.",
	invalid_body: "The request body was missing or malformed.",
	invalid_payload: "The request data was missing or malformed.",
	unknown_error: "An unexpected error occurred.",
	validation_failed: "Some fields did not pass validation.",
	admin_required: "Administrator privileges are required for this action.",
	master_only: "Only the master account can perform this action.",
	invalid_url: "The URL provided is not valid.",
	invalid_role: "The role provided is not valid.",
	invalid_permission: "The permission provided is not valid.",
	missing_url: "A URL is required.",
	missing_name: "A name is required.",
	missing_public_key: "A public key is required.",
	missing_user_id: "A user ID is required.",
	missing_server_id: "A server ID is required.",
	not_server_owner: "Only the owner of this server can manage it.",
	not_found: "The requested resource was not found.",
	peer_url_exists: "A peer with that URL is already added.",
	peer_key_exists: "A peer with that public key is already added.",
	peer_not_found: "That federated peer could not be found.",
	offer_not_found: "That peer offer could not be found.",
	offer_already_responded: "This offer has already been answered.",
	delegation_not_found: "That access delegation could not be found.",
	missing_peer_id: "A peer ID is required.",
	missing_offer_id: "An offer ID is required.",
	missing_delegation_id: "A delegation ID is required.",
	missing_library_id: "A library ID is required.",
	missing_library_name: "A library name is required.",
	leaf_hub_id_already_bound: "That server ID is already linked to a different peer.",
	share_not_found: "That library share could not be found.",
	missing_share_id: "A share ID is required.",
	missing_collaborator_email: "A collaborator email address is required.",
	share_exists: "This library is already shared with that collaborator.",
	not_share_owner: "Only the share owner can manage this share.",
	missing_permission: "A permission level is required.",
	missing_link_id: "An invite link ID is required.",
	invite_link_not_found: "That invite link could not be found.",
	not_link_owner: "Only the owner can manage this invite link.",
	missing_token: "An invite token is required.",
	invalid_invite: "This invite is not valid.",
	invite_expired_or_exhausted: "This invite has expired or has been fully used.",
	invalid_type: "The request type is not valid.",
	invalid_tmdb_id: "The TMDB identifier for this request is not valid.",
	missing_title: "A title is required.",
	missing_request_id: "A request ID is required.",
	request_not_found: "That media request could not be found.",
	not_request_owner: "Only the requester can manage this request.",
	approve_failed: "The request could not be approved.",
	deny_failed: "The request could not be denied.",
	user_not_found: "That user could not be found.",
	cannot_delete_self: "You cannot delete your own account from here.",
	last_admin: "This is the last administrator account, so it cannot be changed this way.",
	cannot_demote_self: "You cannot remove your own administrator role.",
	invalid_quota: "The quota value is not valid.",
	invalid_throttle: "The throttle value is not valid.",
	update_check_dispatch_failed: "The update check could not be started. Try again.",
	"identity.missing_id": "No linked identity was selected for this action.",
	"identity.not_found": "That linked identity could not be found.",
	"identity.last_sign_in_method": "This is the only sign-in method left on your account, so it cannot be unlinked.",
	"identity.already_linked": "That provider account is already linked to a different account here.",
	"identity.invalid": "The provider did not return a usable account identity.",
	"identity.link_unavailable": "Account linking is temporarily unavailable on this server.",
	"identity.invalid_link_state": "The linking request expired before it finished. Start again.",
	"provider.not_configured": "No sign-in provider is configured on this server yet.",
	"provider.unknown": "That sign-in provider is not available on this server.",
	"provider.not_found": "That sign-in provider could not be found.",
	"provider.invalid_type": "That provider cannot be used for this kind of sign-in.",
	"provider.missing_client_id": "The provider client ID is required.",
	"provider.missing_url": "The provider URL is required.",
	"provider.invalid_url": "The provider URL is not valid.",
	"oauth.missing_code": "The sign-in provider returned no authorization code. Try signing in again.",
	"oauth.missing_state": "The sign-in provider returned no state token. Try signing in again.",
	"oauth.invalid_state": "The sign-in attempt no longer matches this browser, or it expired. Try again.",
	"oauth.missing_redirect_uri": "A redirect address is required to continue this sign-in.",
	"oauth.invalid_redirect_uri": "That redirect address is not on the server’s allowed list.",
	"oauth.callback_url_not_configured": "This server has no sign-in callback URL configured yet.",
	"ldap.missing_host": "The LDAP server host is required.",
	"ldap.missing_base_dn": "The LDAP base DN is required.",
	"ldap.invalid_port": "The LDAP port number is not valid.",
	"ldap.connection_failed": "The server could not connect to the LDAP directory.",
	"ldap.bind_failed": "The LDAP credentials could not sign in to the directory.",
	"ldap.error": "The LDAP directory returned an error.",
	"ldap.runtime_error": "The LDAP connection test failed unexpectedly.",
	"syncplay.create_failed": "The watch group could not be created.",
	"syncplay.join_failed": "The watch group could not be joined.",
	"syncplay.leave_failed": "You could not leave the watch group.",
	"syncplay.group_limit_reached": "The maximum number of watch groups has been reached.",
	"syncplay.group_not_found": "That watch group no longer exists.",
	"syncplay.invalid_password": "The group password is not correct.",
	"syncplay.group_full": "That watch group is full.",
	"syncplay.queue_limit_exceeded": "The watch queue has reached its maximum size.",
	UNKNOWN_MESSAGE: "The sync session did not understand that message.",
	HANDLER_ERROR: "The sync session hit an internal error handling your request.",
	NOT_AUTHENTICATED: "Sign in to the sync session before continuing.",
	NOT_IN_GROUP: "You are not in a watch group right now.",
	NOT_HOST: "Only the group host can do that.",
	INVALID_NEW_HOST: "That member cannot take over as host.",
	MEMBER_NOT_FOUND: "That group member could not be found.",
	SAME_HOST: "That member is already the host.",
	CREATE_FAILED: "The watch group could not be created.",
	JOIN_FAILED: "The watch group could not be joined.",
	LEAVE_FAILED: "You could not leave the watch group.",
	PROTOCOL_VERSION_MISMATCH: "This client’s sync protocol does not match the server’s."
};
[...Object.keys({
	es: () => import("./es-BadOz9kv.js").then((e) => e.ES_ERROR_CATALOG),
	fr: () => import("./fr-CW4PKEi-.js").then((e) => e.FR_ERROR_CATALOG),
	de: () => import("./de-CX8oAO_e.js").then((e) => e.DE_ERROR_CATALOG),
	it: () => import("./it-CxQ7Eknc.js").then((e) => e.IT_ERROR_CATALOG),
	pt_BR: () => import("./pt_BR-CqAkCB1S.js").then((e) => e.PT_BR_ERROR_CATALOG),
	ja: () => import("./ja-BvILTnPx.js").then((e) => e.JA_ERROR_CATALOG)
})];
var Zt = /* @__PURE__ */ new Map(), Qt = {
	en: "Something went wrong.",
	es: "Algo salió mal.",
	fr: "Une erreur est survenue.",
	de: "Etwas ist schiefgelaufen.",
	it: "Qualcosa è andato storto.",
	pt_BR: "Algo deu errado.",
	ja: "問題が発生しました。"
}, $t = new Set(Yt);
function en(e) {
	return typeof e == "string" && $t.has(e);
}
var tn = {
	en: Xt,
	get es() {
		return Zt.get("es") ?? Xt;
	},
	get fr() {
		return Zt.get("fr") ?? Xt;
	},
	get de() {
		return Zt.get("de") ?? Xt;
	},
	get it() {
		return Zt.get("it") ?? Xt;
	},
	get pt_BR() {
		return Zt.get("pt_BR") ?? Xt;
	},
	get ja() {
		return Zt.get("ja") ?? Xt;
	}
};
function nn(e) {
	return typeof e == "string" && Object.prototype.hasOwnProperty.call(tn, e) ? e : "en";
}
function rn(e, t, n) {
	if (en(e)) {
		let n = tn[nn(t)][e];
		if (typeof n == "string" && n !== "") return n;
		let r = tn.en[e];
		if (typeof r == "string" && r !== "") return r;
	}
	return typeof n == "string" && n.trim() !== "" ? n : Qt[nn(t)];
}
// src/utils/plural.ts
var an = [
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
], on = /* @__PURE__ */ new Map(), sn = "\0";
function cn(e) {
	let t = e?.locale, n = e?.type ?? "cardinal", r = `${t ?? ""}${sn}${n}`, i = on.get(r);
	return i || (i = new Intl.PluralRules(t, { type: n }), on.set(r, i)), i;
}
function ln(e, t) {
	return Number.isFinite(e) ? cn(t).select(e) : "other";
}
function un(e, t, n) {
	let r = t[ln(e, n)];
	return r === void 0 ? t.other : r;
}
function dn(e, t, n) {
	if (!e.includes("|")) return e;
	let r = e.split("|").map((e) => e.trim());
	if (r.length === 1) return r[0];
	let i = cn(n), a = new Set(i.resolvedOptions().pluralCategories), o = an.filter((e) => a.has(e)), s = {};
	return o.forEach((e, t) => {
		s[e] = r[Math.min(t, r.length - 1)];
	}), un(t, {
		...s,
		other: s.other ?? r[r.length - 1]
	}, n);
}
function fn(e) {
	return e.includes("|");
}
// src/i18n/messages.ts
var pn = {
	common: {
		retry: "Retry",
		close: "Close",
		dismiss: "Dismiss",
		loading: "Loading",
		notifications: "Notifications",
		noMatches: "No matches",
		detailsUnavailable: "Details for “{name}” aren’t available in this app.",
		missingMediaId: "No item was selected. Choose one from your library.",
		missingSeasonId: "No season was selected. Choose one from the series page.",
		searchPlaceholder: "Search…",
		selectPlaceholder: "Select…",
		breadcrumb: "Breadcrumb",
		help: "Help",
		helpFor: "Help for {field}",
		learnMore: "Learn more",
		scrollLeft: "Scroll left",
		scrollRight: "Scroll right",
		toggle: "Toggle",
		seeAll: "See all"
	},
	confirm: {
		title: "Are you sure?",
		cancel: "Cancel",
		confirm: "Confirm"
	},
	notFound: {
		title: "Page not found",
		description: "The page you are looking for does not exist or has moved.",
		goHome: "Go home"
	},
	errors: {
		network: "Couldn’t reach the server. Check your connection and try again.",
		timeout: "The request timed out. Please try again.",
		requestFailed: "Request failed."
	},
	shell: {
		skipToContent: "Skip to content",
		primaryNav: "Primary navigation",
		openMenu: "Open navigation menu",
		menu: "Menu",
		openCommandPalette: "Open command palette ({chord})",
		browse: "Browse",
		explore: "Explore",
		recommendations: "For you",
		watchHistory: "Watch history",
		settings: "Settings",
		themeToggleLabel: "Theme: {current} (switch to {next})",
		account: "Account",
		accountNamed: "Account: {name}",
		signOut: "Sign out",
		signIn: "Sign in",
		switchProfile: "Switch profile",
		manageProfiles: "Manage profiles",
		playlists: "Playlists",
		parentalControls: "Parental controls",
		chunkLoadFailed: "Couldn’t load a page. The app may have been updated.",
		reload: "Reload",
		navAdminGroup: "Admin · {label}"
	},
	nav: {
		admin: "Admin",
		dashboard: "Dashboard",
		users: "Users",
		logs: "Logs",
		webhooks: "Webhooks",
		services: "Services",
		integrations: "Integrations",
		backup: "Backup",
		castDevices: "Cast Devices",
		dlnaServer: "DLNA Server",
		remoteAccess: "Remote Access",
		liveTv: "Live TV / DVR",
		collections: "Collections",
		watchHistory: "Watch history",
		syncPlay: "SyncPlay",
		libraries: "Libraries",
		duplicates: "Duplicates",
		plugins: "Plugins",
		tasks: "Tasks",
		transcoding: "Transcoding",
		settings: "Settings",
		serverTraffic: "Server Traffic",
		auditLogs: "Audit Logs",
		requestQueue: "Request Queue",
		mcpTokens: "MCP tokens"
	},
	profiles: {
		whoIsWatching: "Who’s watching?",
		loading: "Loading profiles…",
		active: "Active",
		manageTitle: "Manage profiles",
		manageHint: "Pick a profile to switch to it, or rename and delete the ones you have.",
		use: "Switch to",
		add: "Add profile",
		rename: "Rename",
		renameTooShort: "Profile names need at least 3 characters.",
		delete: "Delete",
		deleteConfirm: "Delete “{name}”? This profile cannot be recovered.",
		save: "Save",
		cancel: "Cancel",
		deleteBlocked: "The last profile on an account cannot be deleted.",
		empty: "No profiles on this account yet.",
		avatarInvalidType: "Select a PNG, JPEG, or WEBP image.",
		avatarTooLarge: "That file is too large. The maximum size is 5 MB.",
		avatarUpdated: "Avatar updated.",
		avatarUploadFailed: "Couldn’t upload the avatar.",
		avatarRemoved: "Avatar removed.",
		avatarRemoveFailed: "Couldn’t remove the avatar.",
		pinTitle: "Enter PIN",
		pinHint: "Enter the PIN for “{name}” to continue.",
		pinLabel: "PIN",
		pinUnlock: "Unlock",
		loadError: "Could not load your profiles.",
		switchError: "Could not switch profiles.",
		unknownProfileError: "Cannot switch to an unknown profile.",
		createError: "Could not create the profile.",
		renameError: "Could not rename the profile.",
		deleteError: "Could not delete the profile."
	},
	palette: {
		title: "Command palette",
		placeholder: "Type a command or search…",
		commands: "Commands",
		recent: "Recent",
		noResults: "No matching commands",
		searchLibrary: "Search library for “{query}”",
		goToBrowse: "Go to Browse",
		goToSettings: "Go to Settings",
		goToSecuritySettings: "Go to Security settings",
		goToSessionSettings: "Go to Sessions",
		themeNocturne: "Theme: Nocturne",
		themeDaylight: "Theme: Daylight",
		themeMidnight: "Theme: Midnight",
		toggleDensity: "Toggle density",
		toggleReducedMotion: "Toggle reduced motion",
		toggleAtmosphere: "Toggle atmosphere",
		resetPreferences: "Reset preferences",
		groupNavigation: "Navigation",
		groupTheme: "Theme",
		groupPreferences: "Preferences"
	},
	auth: {
		loginEyebrow: "Member access",
		loginTitle: "Welcome back",
		loginSubtitle: "Sign in to continue to your cinema.",
		signupEyebrow: "Now showing",
		signupTitle: "Create your account",
		signupSubtitle: "Your private cinema, anywhere.",
		email: "Email",
		emailPlaceholder: "you@example.com",
		password: "Password",
		passwordPlaceholder: "Your password",
		passwordSignupPlaceholder: "At least 8 characters",
		username: "Username",
		usernamePlaceholder: "Your username",
		usernameOrEmail: "Username or email",
		usernameOrEmailPlaceholder: "you@example.com or your username",
		confirmPassword: "Confirm password",
		confirmPasswordPlaceholder: "Repeat your password",
		showPassword: "Show password",
		hidePassword: "Hide password",
		signIn: "Sign in",
		signingIn: "Signing in…",
		createAccount: "Create account",
		creatingAccount: "Creating account…",
		orContinueWith: "or continue with",
		loginFooterPrompt: "New to Phlix?",
		signupLink: "Create an account",
		passwordRecoveryHint: "Locked out? Ask your server admin to reset your password.",
		signupFooterPrompt: "Already have an account?",
		signInLink: "Sign in",
		emailRequired: "Enter your email.",
		emailInvalid: "Enter a valid email address.",
		passwordRequired: "Enter your password.",
		identifierRequired: "Enter your username or email.",
		usernameRequired: "Choose a username.",
		usernameMinLength: "Username must be at least 3 characters.",
		passwordChoose: "Choose a password.",
		passwordMinLength: "Password must be at least 8 characters.",
		passwordMismatch: "Passwords do not match.",
		confirmPasswordRequired: "Confirm your password.",
		signInFailed: "Couldn’t sign in.",
		serverUnreachable: "Couldn’t reach the server. Check your connection and try again.",
		signupFailed: "Couldn’t create your account. Please try again.",
		sessionExpired: "Session expired. Please sign in again."
	},
	connect: {
		eyebrow: "Get started",
		title: "Connect to your server",
		subtitle: "Enter the address of your Phlix media server or hub.",
		addressLabel: "Server address",
		addressPlaceholder: "https://your-server:8096",
		hint: "For a server on your network this is usually its local address, e.g. http://192.168.1.50:8096.",
		connect: "Connect",
		connecting: "Connecting…",
		addressRequired: "Enter your server address.",
		invalidAddress: "Enter a valid http:// or https:// server address.",
		unreachable: "Couldn’t reach a Phlix server at that address. Check it and try again.",
		connectAnyway: "Connect anyway",
		plaintextWarning: "This server is unencrypted (http). Your login could be intercepted in transit. Use https if you can.",
		plaintextConfirm: "Connect over http anyway",
		originConfirm: "You are connecting to {origin} for the first time. Your sign-in token will be sent there. Continue?",
		confirmContinue: "Yes, connect",
		confirmCancel: "Cancel",
		scan: "Scan your network",
		scanning: "Scanning…",
		scanFailed: "Couldn’t scan your network right now. Enter the address manually.",
		scanEmpty: "No Phlix servers found on your network.",
		scanListLabel: "Servers found on your network"
	},
	player: {
		play: "Play",
		pause: "Pause",
		back: "Back",
		nowPlaying: "Now playing",
		previousEpisode: "Previous episode",
		nextEpisode: "Next episode",
		skipIntro: "Skip intro",
		skipOutro: "Skip end credits",
		skipLabelIntro: "Intro",
		skipLabelCredits: "End credits",
		skipLabelSkipCredits: "Skip credits",
		seekBackward: "Back 10 seconds",
		seekForward: "Forward 10 seconds",
		keyboardShortcuts: "Keyboard shortcuts",
		sleepTimer: "Sleep timer",
		sleepTimerRemaining: "Sleep timer: {time} remaining",
		pip: "Picture-in-picture",
		exitPip: "Exit picture-in-picture",
		theater: "Theater mode",
		exitTheater: "Exit theater mode",
		fullscreen: "Fullscreen",
		exitFullscreen: "Exit fullscreen",
		miniPlayer: "Mini player",
		expand: "Expand to full player",
		closePlayer: "Close player",
		seek: "Seek",
		shuffle: "Shuffle",
		repeat: "Repeat",
		selectTrack: "Select a track to play",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		mute: "Mute",
		unmute: "Unmute",
		volume: "Volume",
		playbackSpeed: "Playback speed",
		quality: "Quality",
		qualityAuto: "Auto",
		qualityAutoActive: "Auto ({label})",
		qualityOriginal: "Original ({height}p)",
		directStream: "Direct",
		qualityDirectStream: "Direct stream — quality is determined by the source file",
		captionsOn: "Captions (on)",
		captionsOff: "Captions (off)",
		captionsAndSubtitles: "Captions and subtitles",
		subtitles: "Subtitles",
		subtitleTrack: "Subtitle track",
		off: "Off",
		audio: "Audio",
		audioTrack: "Audio track",
		audioOriginal: "Original",
		captionStyle: "Caption style",
		size: "Size",
		captionSize: "Caption size",
		color: "Color",
		captionColor: "Caption color",
		background: "Background",
		captionBackground: "Caption background",
		edge: "Edge",
		captionEdge: "Caption edge",
		subtitleDelay: "Subtitle delay",
		audioDelay: "Audio delay",
		delayDecrease: "Decrease delay",
		delayIncrease: "Increase delay",
		delayReset: "Reset delay",
		delayValue: "{offset}s",
		captionSizeSmall: "Small",
		captionSizeMedium: "Medium",
		captionSizeLarge: "Large",
		captionSizeExtraLarge: "Extra large",
		captionColorWhite: "White",
		captionColorYellow: "Yellow",
		captionColorCyan: "Cyan",
		captionColorGreen: "Green",
		captionBackgroundSemi: "Semi-transparent",
		captionBackgroundSolid: "Solid",
		captionEdgeNone: "None",
		captionEdgeDropShadow: "Drop shadow",
		captionEdgeOutline: "Outline",
		captionEdgeRaised: "Raised",
		trackNumbered: "Track {number}",
		audioTrackNumbered: "Audio {number}",
		addSubtitles: "Add subtitles…",
		subtitleSearchTitle: "Add subtitles",
		subtitleSearchLanguages: "Languages",
		subtitleSearchAction: "Search",
		subtitleSearching: "Searching for subtitles…",
		subtitleSearchEmpty: "No subtitles found",
		subtitleSearchEmptyHint: "Try a different language, or check back later.",
		subtitleSearchPrompt: "Pick a language and search to find subtitles.",
		subtitleSearchError: "Couldn’t search for subtitles. Please try again.",
		subtitleAdd: "Add",
		subtitleAdding: "Adding…",
		subtitleAdded: "{language} subtitle added.",
		subtitleAddedGeneric: "Subtitle added.",
		subtitleAddError: "Couldn’t add that subtitle. Please try again.",
		subtitleAddNotFound: "That subtitle is no longer available.",
		subtitleQuota: "Subtitle download limit reached.",
		subtitleQuotaRemaining: "Your subtitle quota has {count} download left this period. | Your subtitle quota has {count} downloads left this period.",
		subtitleQuotaReset: "Subtitle download limit reached. Resets at {time}.",
		subtitleHearingImpaired: "SDH",
		subtitleHearingImpairedFull: "Hearing impaired",
		subtitleRating: "Rating {rating}",
		subtitleDownloads: "{count} download | {count} downloads",
		subtitleFps: "{fps} fps",
		subtitleAddLabel: "Add {release} from {provider}",
		chapters: "Chapters",
		chapterList: "Chapter list",
		noChapters: "No chapters",
		keyboard: "Keyboard",
		arrowLeft: "Left arrow",
		arrowRight: "Right arrow",
		arrowUp: "Up arrow",
		arrowDown: "Down arrow",
		resumePlayback: "Resume playback",
		resumeFrom: "Resume from {time}?",
		resume: "Resume",
		startOver: "Start over",
		upNext: "Up next",
		startsIn: "Starts in {count} second | Starts in {count} seconds",
		startingNow: "Starting…",
		buffering: "Buffering…",
		playNow: "Play now",
		cancel: "Cancel",
		transcodePreparingHeading: "Preparing your stream…",
		transcodePreparingTitled: "“{title}” is being converted to a format your browser can play. This starts in a moment.",
		transcodePreparingUntitled: "This title is being converted to a format your browser can play. This starts in a moment.",
		transcodeHeading: "Can’t start playback right now",
		transcodeBodyTitled: "We couldn’t start playback for “{title}” right now. Please try again later.",
		transcodeBodyUntitled: "We couldn’t start playback for this title right now. Please try again later.",
		goBack: "Go back",
		themeMute: "Mute theme music",
		themeUnmute: "Unmute theme music",
		themeStop: "Stop theme music",
		skipControls: "Skip controls",
		backToAudiobook: "Back to audiobook",
		byAuthor: "by {author}",
		chapterNumber: "Chapter {number}",
		skipBack30: "Skip back 30 seconds",
		skipForward30: "Skip forward 30 seconds",
		playbackSpeedValue: "Playback speed: {speed}x",
		audiobookInvalidId: "Invalid audiobook ID",
		audiobookNotFound: "Audiobook not found",
		audiobookLoadFailed: "Couldn’t load the audiobook. Please try again.",
		findSimilar: "Find similar",
		similarMedia: "Similar media",
		similarIntro: "Similar intros",
		similarOutro: "Similar outros",
		similarCredits: "Similar end credits",
		similarAd: "Similar ads",
		similarSearching: "Finding similar media",
		similarEmpty: "No similar media found",
		similarEmptyHint: "Try a different marker or position.",
		similarFailed: "Couldn’t load similar titles. Please try again."
	},
	invite: {
		title: "Accept invite",
		accepting: "Accepting…",
		granted: "You’ve been granted access to the library.",
		viewShared: "View shared libraries",
		lead: "You’ve been invited to access a library.",
		needAuth: "You’ve been invited to access a library. Sign in or create an account to accept.",
		notFound: "This invite link was not found.",
		expired: "This invite link has expired or been exhausted.",
		sessionExpired: "Session expired. Please sign in again.",
		invalidToken: "Invalid invite token.",
		failed: "Couldn’t accept the invite.",
		revokeConfirm: "This invite link stops working immediately. It cannot be restored.",
		revokeLabel: "Revoke link",
		revoked: "Invite link revoked.",
		revokeFailed: "Couldn’t revoke the invite link.",
		linkCopied: "Link copied to clipboard.",
		linkCopyFailed: "Couldn’t copy the link.",
		urlCopied: "Invite URL copied to clipboard.",
		urlCopyFailed: "Couldn’t copy the URL.",
		tokenCopied: "Invite token copied to clipboard.",
		tokenCopyFailed: "Couldn’t copy the token."
	},
	shares: {
		revokeConfirm: "This person loses access immediately. A new share is needed to give it back.",
		revokeLabel: "Revoke share",
		revoked: "Share revoked.",
		revokeFailed: "Couldn’t revoke the share."
	},
	itemActions: {
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		inFavorites: "In my list",
		watchlist: "My list",
		addedToList: "Added “{name}” to my list.",
		removedFromList: "Removed “{name}” from my list.",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		resumeProgress: "Resume {name}",
		moreInfo: "More info",
		moreActions: "More actions",
		matchMetadata: "Match metadata",
		addToPlaylist: "Add to playlist",
		markUnwatched: "Mark unwatched",
		download: "Download",
		missingEpisodes: "View missing episodes",
		editMetadata: "Edit metadata",
		editImages: "Edit images",
		exploreData: "Explore item data",
		remove: "Remove",
		dangerSuffix: "{label} (danger)",
		favoriteAddError: "Couldn’t add to my list.",
		favoriteRemoveError: "Couldn’t remove from my list.",
		markWatchedError: "Couldn’t mark as watched.",
		markUnwatchedError: "Couldn’t mark as unwatched.",
		ratingSaveError: "Couldn’t save rating.",
		downloadPreparing: "Preparing download…",
		downloadUnsafe: "Couldn’t start the download because the link is unsafe.",
		downloadStarted: "Download started.",
		downloadFailed: "Couldn’t start the download.",
		missingLoading: "Checking for missing episodes…",
		noMissingEpisodes: "No missing episodes.",
		missingEpisodesCount: "{count} episode missing. | {count} episodes missing.",
		missingEpisodesFailed: "Couldn’t load missing episodes.",
		shuffleNothing: "Nothing to shuffle yet.",
		shuffleQueued: "Shuffle queued.",
		shuffleFailed: "Couldn’t start shuffle play.",
		like: "Like",
		dislike: "Dislike"
	},
	media: {
		new: "New",
		loadingMedia: "Loading media",
		loadingMore: "Loading more…",
		backToTop: "Back to top",
		loadFailed: "Couldn’t load media.",
		titlesLoadFailed: "Some titles failed to load. Scroll to try again.",
		choosePoster: "Choose poster",
		posterSubject: "Select a poster for {name}",
		loadingPosters: "Loading posters",
		tmdbNotConfigured: "TMDB is not configured",
		tmdbMetadataHint: "Configure a TMDB API key in admin settings to search for metadata matches.",
		tmdbPosterHint: "Configure a TMDB API key in admin settings to search for poster alternatives.",
		postersAlt: "{provider} posters",
		posterAlt: "{provider} poster",
		posterAltCurrent: "{provider} poster (current)",
		noPosters: "No posters available",
		noPostersHint: "No poster alternatives were found for this item.",
		runtimeMinutes: "{minutes}m"
	},
	reader: {
		decreaseFont: "Decrease font size",
		increaseFont: "Increase font size",
		lightMode: "Light mode",
		sepiaMode: "Sepia mode",
		darkMode: "Dark mode"
	},
	mcpTokens: {
		title: "MCP tokens",
		revokeSuccess: "Revoked “{name}”.",
		revokeFailed: "Couldn’t revoke the token.",
		subtitle: "Personal access tokens an MCP client (Claude Desktop, an agent runner, an editor plugin) presents to this hub.",
		newToken: "New Token",
		loadErrorTitle: "Couldn’t load MCP tokens",
		loadFailedToast: "Couldn’t load MCP tokens.",
		emptyTitle: "No MCP tokens",
		emptyDescription: "Create a token to let an MCP client reach your servers on your behalf.",
		statusRevoked: "Revoked",
		statusExpired: "Expired",
		statusActive: "Active",
		noScopes: "No scopes",
		created: "Created {date}",
		expires: "Expires {date}",
		neverUsed: "Never used",
		revoke: "Revoke",
		newTitle: "New MCP token",
		nameLabel: "Name",
		namePlaceholder: "e.g. Claude Desktop",
		scopesLegend: "Scopes",
		scopesHint: "A token can only ever be narrower than your account. Scopes never grant access to a server you do not own.",
		scopesWarn: "Select at least one scope — a token with none would authenticate but authorize nothing, so the hub refuses it.",
		scopeRequiredToast: "Select at least one scope.",
		createFailedToast: "Couldn’t create the MCP token.",
		createButton: "Create token",
		copied: "Token copied to clipboard.",
		copyFailed: "Could not copy — select the token and copy it manually.",
		revealTitle: "Copy your token now",
		revealWarn: "This is the only time this token will ever be shown. Phlix stores only a SHA-256 hash of it, so it cannot be looked up, re-sent or recovered. If you lose it, you must revoke this token and create a new one.",
		copy: "Copy",
		scopesOf: "Scopes: {list}",
		scopesNone: "none",
		ackSaved: "I have saved this token somewhere safe.",
		done: "Done",
		revokeConfirmTitle: "Revoke this token?",
		revokeConfirmBody: "“{name}” stops working immediately and every MCP client using it loses access. This cannot be undone.",
		revokeToken: "Revoke token",
		unnamed: "Unnamed token"
	},
	syncplay: {
		syncPlay: "SyncPlay",
		inRoom: "In SyncPlay room",
		createRoom: "Create room",
		joinRoom: "Join room",
		leaveRoom: "Leave room",
		leaveConfirm: "Leave “{name}”? Others lose sync if you host.",
		joinedRoom: "Joined {name}.",
		members: "{count} member | {count} members",
		moreMembers: "+{count} more",
		synced: "Synced",
		outOfSync: "Out of sync",
		reSyncing: "Re-syncing…",
		roomName: "Room name",
		roomId: "Room ID",
		create: "Create",
		join: "Join",
		cancel: "Cancel",
		loading: "Loading…",
		noRooms: "No rooms available",
		errorCreate: "Couldn’t create the room.",
		errorJoin: "Couldn’t join the room.",
		errorLeave: "Couldn’t leave the room.",
		errorLoadRooms: "Couldn’t load the rooms.",
		errorRefreshState: "Couldn’t refresh the room state.",
		errorRefreshMembers: "Couldn’t refresh the member list.",
		commandNotDelivered: "Couldn’t deliver the SyncPlay command to the group.",
		yourRole: "You are {role}",
		roleOwner: "Owner",
		roleMember: "Member",
		roleEditor: "Editor",
		roleContributor: "Contributor",
		currentRoom: "Current room",
		notInRoom: "You’re not in a SyncPlay room.",
		notInRoomHint: "Create or join a room to watch together with others.",
		title: "SyncPlay",
		roomNamePlaceholder: "Enter room name",
		roomIdPlaceholder: "Enter room ID",
		waitingForMembers: "Waiting for members…",
		rewind: "Rewind",
		fastForward: "Fast forward",
		playAll: "Play for everyone",
		pauseAll: "Pause for everyone",
		modeSelect: "Create or join a room",
		commandFailed: "That control did not reach the group. Check your connection and try again.",
		commandRejected: "The watch group refused that action.",
		reconnectExhausted: "Couldn’t reconnect to the watch group.",
		roomPassword: "Password",
		passwordOptional: "Leave empty for a password-free room.",
		lockedRoomHint: "This room is password-protected — enter the password to join.",
		lockedRoom: "Password-protected",
		availableRooms: "Rooms"
	},
	library: {
		titlesCount: "{total} title | {total} titles",
		posterUpdated: "Updated poster for “{name}”.",
		nothingToPlay: "Nothing to play yet.",
		markedWatched: "Marked “{name}” as watched.",
		markedUnwatched: "Marked “{name}” as unwatched.",
		itemRemoved: "Removed “{name}”.",
		itemRemoveFailed: "Couldn’t remove “{name}”.",
		unknownError: "Something went wrong.",
		loadTitlesError: "Couldn’t load titles",
		loadTitlesErrorTitle: "Couldn’t load titles",
		noMediaTitle: "No media found",
		noMediaHint: "Try adjusting your filters.",
		metadataUpdated: "Updated metadata for “{name}”."
	},
	browse: {
		continueWatching: "Continue watching",
		nextUp: "Next up",
		recommended: "Recommended",
		mostWatched: "Most watched",
		noLibrariesTitle: "No libraries yet",
		noLibrariesDescription: "Once a library is added it shows up here as its own section.",
		loadNextUpError: "Couldn’t load next up.",
		loadFavoritesError: "Couldn’t load your list.",
		loadRecommendationsError: "Couldn’t load recommendations.",
		loadMostWatchedError: "Couldn’t load most watched.",
		loadingLibraries: "Loading libraries",
		loadLibrariesError: "Couldn’t load libraries.",
		removeConfirm: "Remove “{name}” from the library? This cannot be undone.",
		rowLoadError: "Couldn’t load “{name}”."
	},
	playlist: {
		loadError: "Couldn’t load this playlist.",
		loadErrorTitle: "Couldn’t load this playlist",
		itemsCount: "{count} item | {count} items",
		play: "Play",
		delete: "Delete playlist",
		deleteConfirm: "Delete playlist {name} ({items})? This cannot be undone.",
		readOnly: "Shared playlist. Only its owner (or an admin) can change it.",
		emptyTitle: "This playlist is empty",
		emptyHintManage: "Add titles from any card’s ⋯ menu with “Add to playlist”.",
		emptyHintReadOnly: "Only the playlist’s owner can add titles.",
		removeAria: "Remove {name} from playlist",
		loading: "Loading playlist…",
		removed: "Removed “{name}” from the playlist.",
		removeFailed: "Couldn’t remove from the playlist.",
		undo: "Undo",
		restoreFailed: "Couldn’t restore to the playlist.",
		deleted: "Deleted playlist “{name}”.",
		deleteFailed: "Couldn’t delete the playlist.",
		pickerChoice: "Playlist choice",
		existingTab: "Existing playlist",
		newTab: "New playlist",
		loadingPlaylists: "Loading playlists…",
		noPlaylistsTitle: "No playlists yet",
		noPlaylistsHint: "Switch to “New playlist” to create your first one.",
		selectLabel: "Playlist",
		selectPlaceholder: "Select a playlist…",
		noLibraryId: "A new playlist can’t be created for this item because the media item’s library is unknown to this app.",
		nameLabel: "Playlist name",
		namePlaceholder: "My playlist",
		manage: "Manage playlists →",
		sharedReadOnly: "{name} (shared, read-only)",
		add: "Add",
		loadListFailed: "Couldn’t load playlists.",
		addedTo: "Added to playlist “{name}”.",
		addFailed: "Couldn’t add to the playlist.",
		createFailed: "Couldn’t create the playlist.",
		createdAddFailed: "Created the playlist, but couldn’t add the item.",
		deleteEmpty: "Delete empty playlist",
		emptyDeleted: "Deleted the empty playlist.",
		emptyDeleteFailed: "Couldn’t delete the empty playlist.",
		confirmDelete: "Delete"
	},
	bulk: {
		selected: "{total} selected",
		selectAll: "Select all",
		clear: "Clear selection",
		selectMode: "Select",
		done: "Done",
		selectItem: "Select “{name}”",
		deselectItem: "Deselect “{name}”",
		removeFromPlaylist: "Remove from playlist",
		pickPlaylist: "Choose a playlist",
		addedCount: "Added {total} title to “{name}”. | Added {total} titles to “{name}”.",
		markWatchedCount: "Marked {total} title as watched. | Marked {total} titles as watched.",
		alreadyWatched: "All selected titles are already watched.",
		removedCount: "Removed {total} title from the playlist. | Removed {total} titles from the playlist.",
		failedCount: "{total} title couldn’t be saved. | {total} titles couldn’t be saved."
	},
	music: {
		title: "Music library",
		titleColumn: "Title",
		nav: "Music",
		artists: "Artists",
		albums: "Albums",
		tracks: "Tracks",
		play: "Play",
		pause: "Pause",
		previous: "Previous track",
		next: "Next track",
		seek: "Seek",
		noArtists: "No artists found",
		noAlbums: "No albums found",
		noTracks: "No tracks found",
		albumCount: "{count} album | {count} albums",
		trackCount: "{count} track | {count} tracks",
		year: "Year",
		duration: "Duration",
		nowPlaying: "Now playing",
		loading: "Loading…",
		streamError: "Playback unavailable — the stream link may have expired.",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		crossfadeSeconds: "{seconds}s",
		gapless: "Gapless playback",
		audioQuality: "Audio quality",
		qualityLow: "Low",
		qualityMedium: "Medium",
		qualityHigh: "High",
		qualityLossless: "Lossless",
		allTracks: "All tracks",
		searchTracks: "Search tracks…",
		playAll: "Play all",
		matching: "matching “{query}”",
		noTracksMatch: "No tracks match your search.",
		selectTrack: "Select a track to play",
		artist: "Artist",
		album: "Album",
		of: "of",
		artistsTotal: "{count} artist | {count} artists",
		albumsTotal: "{count} album | {count} albums",
		tracksTotal: "{count} track | {count} tracks",
		tracksOnPage: "{count} track on this page | {count} tracks on this page",
		showingRange: "Showing {from}–{to} of {total}",
		pageOf: "Page {page} of {pages}",
		firstPage: "First page",
		prevPage: "Previous page",
		nextPage: "Next page",
		lastPage: "Last page",
		jumpToPage: "Jump to page",
		pageLoadFailed: "Couldn’t load that page. Your place is unchanged — try again.",
		pagination: "Pagination",
		paginationOf: "{label} pagination",
		shuffle: "Shuffle",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		albumNotFound: "Album not found",
		artistNotFound: "Artist not found",
		artistsNotFound: "No artists found",
		artistsDescription: "Browse all artists in your library",
		trackListing: "Track listing",
		searchTracksAria: "Search tracks",
		musicTracksAria: "Music tracks"
	},
	books: {
		loadFailed: "Couldn’t load your books. Please try again.",
		invalidId: "Invalid book ID",
		notFound: "Book not found"
	},
	search: {
		showingOf: "Showing {shown} of {total} results",
		inputLabel: "Search movies, shows, music, books",
		requestFailed: "Couldn’t complete your search. Check your connection and try again.",
		title: "Search",
		inputPlaceholder: "Search movies, shows, music, books...",
		submit: "Search",
		searching: "Searching…",
		failedTitle: "Search failed",
		emptyTitle: "Search your library",
		emptyDescription: "Enter a query above to find movies, shows, music, books, and more.",
		noResultsTitle: "No results for “{query}”",
		noResultsDescription: "Try a different spelling or fewer words."
	},
	settings: {
		theme: "Theme",
		themeCatalogueUnavailable: "Theme catalog unavailable — showing the built-in themes.",
		themeLoadFailed: "Couldn’t load themes.",
		themeSavedLocally: "Saved on this device only — the server could not store it.",
		accent: "Accent",
		accentColor: "Accent color",
		display: "Display",
		atmosphere: "Atmosphere",
		playback: "Playback",
		subtitles: "Subtitles",
		density: "Density",
		gridDensity: "Grid density",
		cardSize: "Card size",
		motion: "Motion",
		filmGrainGlow: "Film-grain + ambient glow",
		autoplayNext: "Autoplay next episode",
		defaultVolume: "Default volume",
		defaultQuality: "Default quality",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		gaplessEnabled: "Gapless playback",
		preferredAudioQuality: "Audio quality",
		loudnessNormalization: "Loudness normalization",
		loudnessNormalizationHelp: "Smooths volume jumps between items while playing in this browser. Server-side broadcast-standard normalization is a separate operator setting.",
		defaultLanguage: "Default language",
		defaultSubtitleLanguage: "Default subtitle language",
		captionSize: "Caption size",
		captionColor: "Caption color",
		captionBackground: "Caption background",
		captionEdge: "Caption edge",
		resetAll: "Reset all preferences",
		resetConfirm: "Press again to confirm the reset",
		resetDone: "Preferences reset to defaults.",
		preferences: "Preferences",
		title: "Settings",
		sectionsLabel: "Settings sections",
		tabAppearance: "Appearance",
		tabPlayback: "Playback",
		tabSecurity: "Security",
		tabSessions: "Sessions",
		tabServer: "Server",
		unsaved: "Unsaved",
		saveGroup: "Save {name}",
		groupSaved: "{name} settings saved.",
		groupSaveError: "Couldn’t save {name} settings.",
		loadFailed: "Couldn’t load settings.",
		loadErrorTitle: "Couldn’t load settings",
		passkeyNotCreated: "No passkey was created. Try again."
	},
	sessions: {
		eyebrow: "Your account",
		title: "Device sessions",
		desc: "Review the devices signed in to your account and sign out the ones you don’t recognize.",
		cardTitle: "Active sessions",
		count: "{count} active session | {count} active sessions",
		truncated: "{count}+ active sessions (showing the {count} most recently used)",
		thisDevice: "This device",
		unknownDevice: "Unknown device",
		created: "Signed in {date}",
		lastUsed: "Last used {date}",
		lastUsedAt: "Last used {date}, {time} (server time)",
		refresh: "Refresh",
		loading: "Loading sessions…",
		revoke: "Sign out",
		revokeDevice: "Sign out {device}",
		revokeAll: "Sign out others",
		revokeConfirm: "Sign out this session? The device will need to sign in again.",
		revokeConfirmDevice: "Sign out {device}? The device will need to sign in again.",
		revokeAllConfirm: "Sign out {count} other session? That device will need to sign in again. | Sign out all {count} other sessions? Every device except this one will need to sign in again.",
		revokeSuccess: "Signed out of that device.",
		revokeError: "Couldn’t sign out that session.",
		revokeOthersSuccess: "{count} other session signed out. | {count} other sessions signed out.",
		revokeOthersError: "Couldn’t finish signing out the other sessions.",
		loadErrorTitle: "Couldn’t load sessions",
		loadError: "Couldn’t load your sessions. Check your connection and try again.",
		emptyTitle: "No active sessions",
		emptyDescription: "No sessions were returned. Refresh to check again."
	},
	explore: { title: "Explore similar titles" },
	recommendations: { title: "For you" },
	history: { title: "Watch history" },
	season: {
		play: "Play",
		watchlist: "My list",
		inFavorites: "In my list",
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		noEpisodes: "No episodes to play yet",
		loadingAria: "Loading season",
		loadError: "Couldn’t load this season.",
		loadErrorTitle: "Couldn’t load this season",
		backToSeries: "Back to series",
		episodes: "Episodes",
		notFound: "Season not found",
		notFoundDescription: "{series} has no such season."
	},
	parental: {
		title: "Parental controls",
		schedules: "Schedules",
		tags: "Tags",
		streamLimits: "Stream limits",
		createSchedule: "Create schedule",
		editSchedule: "Edit schedule",
		scheduleName: "Name",
		scheduleNamePlaceholder: "e.g. Weekday Evenings",
		startTime: "Start time",
		endTime: "End time",
		days: "Days",
		active: "Active",
		inactive: "Inactive",
		addTag: "Add tag",
		tagName: "Tag name",
		tagNamePlaceholder: "e.g. kids, restricted, work",
		tagType: "Tag type",
		tagBlocked: "Blocked",
		tagAllowed: "Allowed",
		updateLimits: "Update limits",
		maxConcurrentStreams: "Max concurrent streams",
		maxBandwidth: "Max total bandwidth (Kbps)",
		maxBandwidthPlaceholder: "Leave empty for no limit",
		noProfileSelected: "No profile selected",
		noProfileSelectedHint: "Parental controls apply to one profile at a time. Pick a profile to edit its controls.",
		noSchedules: "No access schedules",
		noSchedulesHint: "Create schedules to limit when this profile can access content.",
		noTags: "No tags",
		noTagsHint: "Add tags to block or allow specific content categories.",
		scheduleUpdated: "Schedule updated.",
		scheduleCreated: "Schedule created.",
		scheduleDeleted: "Schedule deleted.",
		tagAdded: "Tag added.",
		tagRemoved: "Tag removed.",
		streamLimitsUpdated: "Stream limits updated.",
		deleteScheduleConfirm: "Delete schedule {name}?",
		removeTagConfirm: "Remove tag {tag}?",
		loadErrorSchedules: "Couldn’t load schedules.",
		loadErrorSchedulesTitle: "Couldn’t load schedules",
		loadErrorTags: "Couldn’t load tags.",
		loadErrorTagsTitle: "Couldn’t load tags",
		loadErrorStreamLimits: "Couldn’t load stream limits.",
		loadErrorStreamLimitsTitle: "Couldn’t load stream limits",
		scheduleSaveError: "Couldn’t save schedule.",
		scheduleDeleteError: "Couldn’t delete schedule.",
		tagAddError: "Couldn’t add tag.",
		tagRemoveError: "Couldn’t remove tag.",
		streamLimitsSaveError: "Couldn’t update stream limits.",
		profileLoadError: "Couldn’t load this profile.",
		retry: "Retry"
	},
	admin: {
		"transcoding.title": "Transcoding",
		"transcoding.preferredAccelerator": "Preferred accelerator",
		"transcoding.hdrOutput": "HDR output",
		"transcoding.toneMapMode": "Tone map mode",
		settingsRejected: "The server rejected these settings — nothing was saved.",
		settingsRejectAllMethods: "At least one sign-in method must stay enabled. Keep at least one turned on and save again.",
		settingsRejectAdminLockout: "This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.",
		settingsForbidden: "You no longer have permission to change server settings. Sign in again as an administrator and try again.",
		settingsConflict: "The server could not apply those settings in its current state. Reload the settings and try again."
	},
	filter: {
		searchHint: "Search titles, people, genres…",
		searchAria: "Search media",
		clearSearchAria: "Clear search",
		sortBy: "Sort by",
		sortAscending: "Sort ascending",
		sortDescending: "Sort descending",
		sortArtist: "Artist",
		sortName: "Name",
		sortDateAdded: "Date added",
		sortRuntime: "Runtime",
		sortGenre: "Genre",
		filters: "Filters",
		viewModeGroup: "View mode",
		viewGrid: "Grid view",
		viewList: "List view",
		viewBackdrop: "Backdrop view",
		viewTable: "Table view",
		genres: "Genres",
		addGenre: "Add a genre…",
		rating: "Rating",
		type: "Type",
		metadata: "Metadata",
		matchStatusGroup: "Metadata match status",
		matched: "Matched",
		unmatched: "Unmatched",
		year: "Year",
		ratingRange: "Rating range",
		yearFrom: "Year from",
		yearTo: "Year to",
		yearFromHint: "From",
		yearToHint: "To",
		min: "Min",
		max: "Max",
		minRating: "Minimum rating",
		maxRating: "Maximum rating",
		presets: "Presets",
		presetName: "Preset name",
		save: "Save",
		saveCurrent: "Save current",
		noPresets: "No saved presets",
		clearAll: "Clear all",
		deletePreset: "Delete preset {name}",
		removePill: "Remove {label}",
		pillFrom: "From {year}",
		pillTo: "To {year}",
		pillMinRating: "Min {rating}★",
		pillMaxRating: "Max {rating}★"
	},
	match: {
		subjectNoYear: "Find the right TMDB entry for {name}.",
		subjectWithYear: "Find the right TMDB entry for {name} ({year}).",
		search: "Search",
		titlePlaceholder: "Title to search for",
		yearPlaceholder: "Any",
		sourceInfo: "Source info",
		fileLabel: "File:",
		pathLabel: "Path:",
		tryAgain: "Try again",
		searching: "Searching TMDB",
		noResults: "No results found",
		noResultsHint: "Try a different title or clear the year.",
		useThis: "Use this",
		noDetails: "No match details were found for that result. Try another."
	},
	network: {
		statusHealthy: "Network Healthy",
		statusDegraded: "Network Degraded",
		statusOffline: "Network Offline",
		statusLoading: "Loading health status…",
		statusUnavailable: "Unable to load health status"
	},
	rail: {
		letterNavLabel: "Jump to a letter",
		jumpToCount: "Jump to {label} ({count})",
		nonAlphaTitles: "non-alphabetic titles",
		startingWith: "titles starting with {letter}"
	},
	detail: {
		director: "Director",
		studios: "Studios",
		showNameTitles: "Show {name} titles",
		showTitlesWith: "Show titles with {name}",
		noOverview: "No overview available.",
		playTrailer: "Play Trailer",
		links: "Links",
		openExternal: "Open on {provider} (opens in a new tab)",
		crew: "Crew",
		cast: "Cast",
		files: "Files",
		moreLikeThis: "More like this",
		trailerModalTitle: "Trailer — {name}",
		trailerFrameTitle: "{name} trailer",
		notYetAvailable: "{action} isn’t available yet."
	},
	series: {
		seasons: "Seasons",
		loadingSeasons: "Loading seasons",
		noSeasons: "This series has no seasons available to watch.",
		episodeCount: "{count} episode | {count} episodes",
		treeAria: "Seasons and episodes",
		playEpisode: "Play {title}",
		viewEpisode: "View {title}",
		filesInfo: "Files info for {title}",
		filesInfoExpanded: "Files info for {title} (expanded)",
		collapseFiles: "Collapse files",
		expandFiles: "Expand files",
		filesLoading: "Loading…",
		noFiles: "No files"
	},
	rating: {
		none: "No rating",
		outOfTen: "{score} out of 10",
		signInToRate: "Sign in to rate",
		rateStar: "Rate {star} out of {max} stars",
		saved: "Rating saved."
	},
	source: {
		unknownMark: "unknown",
		notKnownSource: "Not a known source",
		moveUp: "Move {name} up",
		moveDown: "Move {name} down",
		empty: "No sources — add one below.",
		addPlaceholder: "Add a source…",
		add: "Add a source",
		addLabeled: "Add a source to {label}"
	},
	inspector: {
		title: "Item data",
		titled: "Item data — {name}",
		hint: "Read-only view of this item’s stored data (no changes are saved).",
		noItem: "No item selected.",
		copied: "Copied",
		copyJson: "Copy JSON"
	}
}, mn = /\{(\w+)\}/g;
function hn(e) {
	let t = {};
	for (let n of Object.keys(pn)) {
		let r = pn[n], i = e?.[n];
		t[n] = i && typeof i == "object" ? {
			...r,
			...i
		} : { ...r };
	}
	return t;
}
function gn(e, t) {
	return t ? e.replace(mn, (e, n) => {
		let r = t[n];
		return r == null ? e : String(r);
	}) : e;
}
function _n(e) {
	let t = hn(e);
	return (e, n) => {
		let r = e.indexOf("."), i = r === -1 ? "" : e.slice(0, r), a = r === -1 ? "" : e.slice(r + 1), o = t[i], s = o ? o[a] : void 0;
		return typeof s == "string" ? gn(vn(s, n), n) : e;
	};
}
function vn(e, t) {
	if (!fn(e)) return e;
	let n = t?.count, r = typeof n == "number" ? n : Number(n);
	if (!Number.isFinite(r)) {
		let t = e.split("|");
		return t[t.length - 1].trim();
	}
	return dn(e, r);
}
// src/api/tokenStore.ts
var yn = "access_token", bn = "refresh_token", xn = "user";
function Sn(e) {
	return e.mode === "cookie" ? "cookie" : "bearer";
}
function Cn() {
	if (typeof window > "u") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
var wn = class {
	constructor(e = Cn()) {
		rt(this, "storage", void 0), rt(this, "memory", {}), this.storage = e;
	}
	getAccessToken() {
		return this.read(yn);
	}
	setAccessToken(e) {
		this.write(yn, e);
	}
	getRefreshToken() {
		return this.read(bn);
	}
	setRefreshToken(e) {
		this.write(bn, e);
	}
	getUser() {
		let e = this.read(xn);
		if (e === null) return null;
		try {
			return JSON.parse(e);
		} catch {
			return null;
		}
	}
	setUser(e) {
		this.write(xn, JSON.stringify(e));
	}
	clear() {
		this.erase(yn), this.erase(bn), this.erase(xn);
	}
	read(e) {
		let t = this.storage;
		if (t === null) return this.memory[e] ?? null;
		try {
			return t.getItem(e);
		} catch {
			return this.degradeToMemory(), this.memory[e] ?? null;
		}
	}
	write(e, t) {
		if (this.storage === null) this.memory[e] = t;
		else {
			try {
				this.storage.setItem(e, t);
			} catch {
				this.degradeToMemory();
			}
			this.memory[e] = t;
		}
	}
	erase(e) {
		if (this.storage === null) delete this.memory[e];
		else {
			try {
				this.storage.removeItem(e);
			} catch {
				this.degradeToMemory();
			}
			delete this.memory[e];
		}
	}
	degradeToMemory() {
		let e = this.storage;
		if (e !== null) {
			this.storage = null;
			for (let t of [
				yn,
				bn,
				xn
			]) try {
				let n = e.getItem(t);
				n !== null && this.memory[t] === void 0 && (this.memory[t] = n);
			} catch {}
		}
	}
}, Tn = null, En = null;
function Dn() {
	return Tn === null ? (En === null && (En = typeof window > "u" ? {
		getAccessToken: () => null,
		setAccessToken: () => {},
		getRefreshToken: () => null,
		setRefreshToken: () => {},
		getUser: () => null,
		setUser: () => {},
		clear: () => {}
	} : new wn()), En) : Tn;
}
function On(e) {
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function kn(e, t) {
	return Sn(e) === "cookie" && On(t) ? "include" : "same-origin";
}
var An = 15e3, jn = {};
function Mn(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r && (t[n] = r);
	return t;
}
function Nn(e) {
	return e === !0 || e === 1 || e === "1" || e === "true";
}
function q(e) {
	return typeof e == "string" ? e : typeof e == "number" && !Number.isNaN(e) ? String(e) : null;
}
function Pn(e) {
	return typeof e == "number" && !Number.isNaN(e) ? e : typeof e == "string" && e.trim() !== "" && !Number.isNaN(Number(e)) ? Number(e) : null;
}
function Fn(e) {
	let t = e && typeof e == "object" ? e : {}, n = q(t.name) ?? "Unknown Artist", r = Pn(t.album_count), i = Pn(t.track_count);
	return {
		id: n,
		name: n,
		imageUrl: q(t.image_url),
		albumCount: r ?? void 0,
		trackCount: i ?? void 0
	};
}
function In(e) {
	let t = e && typeof e == "object" ? e : {}, n = t.metadata && typeof t.metadata == "object" ? t.metadata : {}, r = q(n.title) ?? q(t.name) ?? q(t.title) ?? "Unknown Track";
	return {
		id: q(t.id) ?? "",
		title: r,
		durationSecs: Pn(n.duration_secs) ?? Pn(t.duration_secs) ?? 0,
		trackNumber: Pn(n.track_number) ?? Pn(t.track_number),
		streamUrl: q(t.stream_url)
	};
}
function Ln(e) {
	let t = e && typeof e == "object" ? e : {}, n = q(t.name) ?? q(t.title) ?? "Unknown Album", r = Array.isArray(t.tracks) ? t.tracks : [], i = Pn(t.track_count) ?? r.length;
	return {
		id: n,
		title: n,
		artist: q(t.artist),
		albumArtUrl: q(t.album_art_url),
		year: Pn(t.year),
		totalTracks: i,
		tracks: r.map(In),
		tracksTruncated: Nn(t.tracks_truncated)
	};
}
function Rn(e, t, n) {
	return {
		total: Pn(e.total) ?? t,
		limit: Pn(e.limit) ?? n.limit ?? 100,
		offset: Pn(e.offset) ?? n.offset ?? 0
	};
}
function zn(e) {
	let t = {};
	return e.limit !== void 0 && (t.limit = String(e.limit)), e.offset !== void 0 && (t.offset = String(e.offset)), t;
}
function Bn(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		library_id: typeof t.library_id == "string" && t.library_id !== "" ? t.library_id : null,
		smart_playlist_id: typeof t.smart_playlist_id == "string" ? t.smart_playlist_id : null,
		created_at: typeof t.created_at == "string" ? t.created_at : null,
		updated_at: typeof t.updated_at == "string" ? t.updated_at : null,
		created_by: typeof t.created_by == "string" ? t.created_by : null
	}];
}
function Vn(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		type: typeof t.type == "string" ? t.type : "movie"
	}];
}
function Hn(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => typeof e == "string" ? e : "", r = (e) => typeof e == "number" && Number.isFinite(e) ? Math.trunc(e) : 0;
	return {
		id: n(t.id),
		media_item_id: n(t.media_item_id),
		title: n(t.title),
		source: n(t.source),
		url: n(t.url),
		duration: r(t.duration),
		quality: r(t.quality),
		is_local: t.is_local === !0,
		file_path: n(t.file_path)
	};
}
function Un(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => typeof e == "string" ? e : "", r = (e) => typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0, i = t.fps, a = typeof i == "number" && Number.isFinite(i) ? i : typeof i == "string" && i.trim() !== "" && Number.isFinite(Number(i)) ? Number(i) : null;
	return {
		provider: n(t.provider),
		language: n(t.language ?? t.lang),
		downloadId: n(t.downloadId ?? t.download_id),
		releaseName: n(t.releaseName ?? t.release_name),
		format: n(t.format),
		matchedBy: n(t.matchedBy ?? t.matched_by),
		rating: r(t.rating),
		downloadCount: r(t.downloadCount ?? t.download_count),
		hearingImpaired: Nn(t.hearingImpaired ?? t.hearing_impaired),
		fps: a
	};
}
var Wn = /^(?:[a-z][a-z0-9_]*_[a-z0-9_]*|[A-Z][A-Z0-9_]*_[A-Z0-9_]*|[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)$/;
function Gn(e) {
	return Wn.test(e);
}
function Kn(e) {
	if (e !== null && en(e)) {
		let t = tn.en[e];
		if (typeof t == "string" && t !== "") return t;
	}
	return null;
}
var qn = /* @__PURE__ */ new WeakMap(), Jn = /* @__PURE__ */ new Map(), Yn = 16;
function Xn(e, t) {
	if (Jn.size >= Yn) {
		let t = Jn.keys().next();
		!t.done && t.value !== e && Jn.delete(t.value);
	}
	Jn.set(e, t);
}
var Zn = /* @__PURE__ */ new Set();
function Qn(e) {
	if (Zn.size >= Yn && !Zn.has(e)) {
		let e = Zn.values().next();
		e.done || Zn.delete(e.value);
	}
	Zn.add(e);
}
function $n() {
	Jn.clear(), Zn.clear();
}
function er(e) {
	return e === 429 || e >= 500;
}
var tr = class {
	constructor(e = {}) {
		rt(this, "baseUrl", void 0), rt(this, "explicitTokenStore", void 0), rt(this, "doFetch", void 0), rt(this, "timeoutMs", void 0), rt(this, "instanceHeaders", void 0), rt(this, "loginPath", void 0), this.baseUrl = e.baseUrl ?? (typeof window < "u" ? window.location.origin : ""), this.explicitTokenStore = e.tokenStore ?? null, this.doFetch = e.fetchImpl ?? globalThis.fetch.bind(globalThis), this.timeoutMs = e.timeoutMs ?? An, this.instanceHeaders = Mn(e.headers ?? {}), this.loginPath = e.loginPath ?? "/login";
	}
	get tokens() {
		return this.explicitTokenStore ?? Dn();
	}
	setBaseUrl(e) {
		this.baseUrl = e;
	}
	async request(e, t, n = null, r) {
		let i = (t) => {
			let r = {
				...jn,
				...this.instanceHeaders,
				"Content-Type": "application/json"
			}, i = this.tokens.getAccessToken();
			i && (r.Authorization = `Bearer ${i}`);
			let o = {
				method: e,
				headers: r,
				credentials: kn(this.tokens, a),
				signal: t
			};
			return n !== null && (e === "POST" || e === "PUT" || e === "PATCH") && (o.body = JSON.stringify(n)), o;
		}, a = this.baseUrl !== "" && t.startsWith(this.baseUrl) ? t : `${this.baseUrl}${t}`, o = !1, s = null, c = () => {
			o = !0, s?.abort();
		};
		r && (r.aborted ? o = !0 : r.addEventListener("abort", c, { once: !0 }));
		let l = async () => {
			let e = new AbortController(), t = !1, n = setTimeout(() => {
				t = !0, e.abort();
			}, this.timeoutMs);
			s = e, o && e.abort();
			try {
				return await this.doFetch(a, i(e.signal));
			} catch (e) {
				throw t ? new ot() : e;
			} finally {
				clearTimeout(n), s === e && (s = null);
			}
		};
		try {
			let e = await l();
			return e.ok && Sn(this.tokens) === "cookie" && a === this.probeTarget() && Zn.delete(a), e.status === 401 && this.hasSessionArtifact() && await this.refreshToken() && (e = await l()), await this.handleResponse(e);
		} catch (e) {
			throw e instanceof ot || r?.aborted || e instanceof it ? e : e instanceof TypeError || ct() ? new at() : e;
		} finally {
			r && r.removeEventListener("abort", c);
		}
	}
	probeTarget() {
		return `${this.baseUrl}/api/v1/auth/me`;
	}
	hasSessionArtifact() {
		return Sn(this.tokens) === "cookie" ? !Zn.has(this.probeTarget()) : this.tokens.getAccessToken() !== null || this.tokens.getRefreshToken() !== null;
	}
	async handleResponse(e) {
		if (e.status === 204 || e.status === 205) return;
		let t = (e.headers.get("content-type") ?? "").includes("application/json"), n;
		if (t) try {
			n = await e.json();
		} catch {
			throw new it("Invalid JSON in response body", e.status, null);
		}
		else n = await e.text();
		if (!e.ok) throw new it(this.extractError(n), e.status, n);
		return n;
	}
	extractError(e) {
		if (e && typeof e == "object") {
			let t = e, n = typeof t.error == "string" && t.error !== "" ? t.error : null, r = typeof t.message == "string" && t.message !== "" ? t.message : null, i = typeof t.code == "string" ? t.code : null;
			if (n !== null && Gn(n)) {
				let e = Kn(i) ?? Kn(n);
				return e === null ? r ?? n : e;
			}
			if (r !== null) return r;
			if (n !== null) return n;
			let a = Kn(i);
			if (a !== null) return a;
		}
		return pn.errors.requestFailed;
	}
	expireSession() {
		this.tokens.clear(), typeof window < "u" && typeof CustomEvent < "u" && window.dispatchEvent(new CustomEvent("phlix:auth-expired"));
	}
	expireSessionUnlessRotated(e) {
		let t = this.tokens.getRefreshToken();
		(t === null || t === e) && this.expireSession();
	}
	async refreshToken() {
		let e = this.tokens, t = qn.get(e);
		if (t !== void 0) return t;
		let n = this.performRefresh(e).finally(() => {
			qn.delete(e);
		});
		return qn.set(e, n), n;
	}
	async performRefresh(e) {
		return Sn(e) === "cookie" ? this.performCookieRefresh(e) : this.performBearerRefresh(e);
	}
	async performCookieRefresh(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs), r = `${this.baseUrl}/api/v1/auth/refresh`;
		try {
			let n = await this.doFetch(r, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: kn(e, r),
				body: "{}",
				signal: t.signal
			});
			return n.ok ? (Zn.delete(this.probeTarget()), !0) : (er(n.status) || this.expireSession(), !1);
		} catch {
			return !1;
		} finally {
			clearTimeout(n);
		}
	}
	async performBearerRefresh(e) {
		let t = e.getRefreshToken();
		if (!t) return this.expireSession(), !1;
		let n = new AbortController(), r = setTimeout(() => n.abort(), this.timeoutMs), i = `${this.baseUrl}/api/v1/auth/refresh`;
		try {
			let r = await this.doFetch(i, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: kn(e, i),
				body: JSON.stringify({ refresh_token: t }),
				signal: n.signal
			});
			if (!r.ok) return er(r.status) || this.expireSessionUnlessRotated(t), !1;
			let a = await r.json();
			return typeof a.access_token == "string" ? (e.setAccessToken(a.access_token), typeof a.refresh_token == "string" && e.setRefreshToken(a.refresh_token), !0) : (this.expireSessionUnlessRotated(t), !1);
		} catch {
			return !1;
		} finally {
			clearTimeout(r);
		}
	}
	async get(e, t, n) {
		let r = t ? "?" + new URLSearchParams(t).toString() : "";
		return this.request("GET", e + r, null, n);
	}
	async post(e, t, n) {
		return this.request("POST", e, t ?? null, n);
	}
	async put(e, t, n) {
		return this.request("PUT", e, t ?? null, n);
	}
	async patch(e, t, n) {
		return this.request("PATCH", e, t ?? null, n);
	}
	async delete(e, t) {
		return this.request("DELETE", e, null, t);
	}
	async matchSearch(e, t = {}, n) {
		let r = {};
		t.query !== void 0 && t.query !== "" && (r.query = t.query), t.year !== void 0 && t.year !== "" && (r.year = String(t.year)), t.type !== void 0 && (r.type = t.type);
		let i = await this.get(`/api/v1/media/${encodeURIComponent(e)}/match/search`, Object.keys(r).length ? r : void 0, n);
		return {
			results: Array.isArray(i.results) ? i.results : [],
			query: typeof i.query == "string" ? i.query : t.query ?? "",
			type: i.type === "tv" || i.type === "movie" ? i.type : t.type ?? "movie",
			context: i.context
		};
	}
	matchApply(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/match/apply`, t);
	}
	addFavorite(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/favorite`);
	}
	removeFavorite(e) {
		return this.delete(`/api/v1/media/${encodeURIComponent(e)}/favorite`);
	}
	markWatched(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/watched`);
	}
	markUnwatched(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/unwatched`);
	}
	deleteMediaItem(e) {
		return this.delete(`/api/v1/media/${encodeURIComponent(e)}`);
	}
	setRating(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/rating`, { rating: t });
	}
	setLikeLevel(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/like`, { level: t });
	}
	async listFavorites(e = {}, t) {
		let n = {};
		e.limit !== void 0 && (n.limit = String(e.limit)), e.offset !== void 0 && (n.offset = String(e.offset));
		let r = await this.get("/api/v1/users/me/favorites", Object.keys(n).length ? n : void 0, t);
		return {
			items: Array.isArray(r.items) ? r.items : [],
			limit: typeof r.limit == "number" ? r.limit : e.limit ?? 50,
			offset: typeof r.offset == "number" ? r.offset : e.offset ?? 0
		};
	}
	async listPosters(e, t) {
		let n = await this.get(`/api/v1/media/${encodeURIComponent(e)}/posters`, void 0, t);
		return {
			candidates: Array.isArray(n.candidates) ? n.candidates : [],
			current_poster_url: typeof n.current_poster_url == "string" ? n.current_poster_url : null
		};
	}
	setPoster(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/poster`, { poster_url: t });
	}
	async fetchWithRefreshRetry(e, t) {
		let n = new AbortController(), r = !1, i = setTimeout(() => {
			r = !0, n.abort();
		}, this.timeoutMs);
		try {
			let r = await this.doFetch(e, t(n.signal));
			return r.status === 401 && await this.refreshToken() && (r = await this.doFetch(e, t(n.signal))), r;
		} catch (e) {
			throw r ? new ot() : e instanceof TypeError || ct() ? new at() : e;
		} finally {
			clearTimeout(i);
		}
	}
	async postFormData(e, t) {
		let n = `${this.baseUrl}${e}`, r = await this.fetchWithRefreshRetry(n, (e) => {
			let r = {
				...jn,
				...this.instanceHeaders
			}, i = this.tokens.getAccessToken();
			return i && (r.Authorization = `Bearer ${i}`), {
				method: "POST",
				headers: r,
				credentials: kn(this.tokens, n),
				body: t,
				signal: e
			};
		});
		return this.handleResponse(r);
	}
	async uploadAvatar(e) {
		let t = new FormData();
		return t.append("avatar", e), this.postFormData("/api/v1/users/me/avatar", t);
	}
	async deleteAvatar() {
		let e = `${this.baseUrl}/api/v1/users/me/avatar`, t = await this.fetchWithRefreshRetry(e, (t) => {
			let n = {
				...jn,
				...this.instanceHeaders
			}, r = this.tokens.getAccessToken();
			return r && (n.Authorization = `Bearer ${r}`), {
				method: "DELETE",
				headers: n,
				credentials: kn(this.tokens, e),
				signal: t
			};
		});
		await this.handleResponse(t);
	}
	async probeCookieSession() {
		if (Sn(this.tokens) !== "cookie") return "none";
		let e = `${this.baseUrl}/api/v1/auth/me`, t = Jn.get(e);
		if (t !== void 0) return t;
		let n = this.performCookieProbe(e).then((t) => (t === "unreachable" ? Jn.delete(e) : t === "none" ? Qn(e) : Zn.delete(e), t));
		return Xn(e, n), n;
	}
	async performCookieProbe(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs);
		try {
			let n = await this.doFetch(e, {
				method: "GET",
				headers: {
					...jn,
					...this.instanceHeaders
				},
				credentials: kn(this.tokens, e),
				signal: t.signal
			});
			return n.ok ? "session" : n.status === 401 || n.status === 403 ? "none" : "unreachable";
		} catch {
			return "unreachable";
		} finally {
			clearTimeout(n);
		}
	}
	isLoggedIn() {
		return this.tokens.getAccessToken() !== null;
	}
	async getCurrentUser() {
		let e = await this.get("/api/v1/auth/me"), t = e?.user;
		if (!t || typeof t != "object") throw new it("Malformed /auth/me response: missing user object", 200, e);
		let n = t;
		return {
			...t,
			is_admin: Nn(n.is_admin)
		};
	}
	async searchByMarker(e, t, n = 30, r = 20, i) {
		let a = {
			type: e,
			position: String(t),
			around: String(n),
			limit: String(r)
		};
		return this.get("/api/v1/media/search/by-marker", a, i);
	}
	async getTrickplay(e, t) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/trickplay`, void 0, t);
	}
	async getTrailers(e, t) {
		let n = await this.get(`/api/v1/media/${encodeURIComponent(e)}/trailers`, void 0, t), r = Array.isArray(n?.trailers) ? n.trailers : [];
		return {
			trailers: r.map((e) => Hn(e)),
			count: typeof n?.count == "number" ? n.count : r.length
		};
	}
	async createPlaylist(e, t) {
		let n = await this.post("/api/v1/playlists", {
			name: e,
			library_id: t
		}), r = n?.collection;
		if (!r || typeof r != "object") throw new it("Malformed /api/v1/playlists response: missing collection object", 200, n);
		let i = r;
		if (typeof i.id != "string" || i.id === "") throw new it("Malformed /api/v1/playlists response: collection has no usable id", 200, n);
		return {
			id: i.id,
			name: typeof i.name == "string" ? i.name : e
		};
	}
	addToPlaylist(e, t) {
		return this.post(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	getPlaylists(e) {
		return this.get("/api/v1/collections", void 0, e).then((e) => (Array.isArray(e?.collections) ? e.collections : []).flatMap(Bn));
	}
	getPlaylist(e, t) {
		return this.get(`/api/v1/collections/${encodeURIComponent(e)}`, void 0, t).then((e) => {
			let t = Bn(e?.collection)[0];
			if (!t) throw new it("Malformed /api/v1/collections/{id} response: missing collection object", 200, e);
			let n = Array.isArray(e?.items) ? e.items.flatMap(Vn) : [];
			return {
				collection: t,
				items: n,
				total: typeof e?.total == "number" ? e.total : n.length
			};
		});
	}
	removeFromPlaylist(e, t) {
		return this.delete(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	deletePlaylist(e) {
		return this.delete(`/api/v1/collections/${encodeURIComponent(e)}`);
	}
	getDownloadUrl(e) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/download`);
	}
	getMissingEpisodes(e) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/missing-episodes`);
	}
	shufflePlay(e) {
		return this.post("/api/v1/shuffle", { media_id: e });
	}
	updateMetadata(e, t) {
		return this.patch(`/api/v1/media/${encodeURIComponent(e)}/metadata`, t);
	}
	async searchSubtitles(e, t, n) {
		let r = t.filter((e) => e && e.trim() !== "").join(","), i = r === "" ? void 0 : { lang: r }, a = await this.get(`/api/v1/media/${encodeURIComponent(e)}/subtitles/search`, i, n);
		return Array.isArray(a.candidates) ? a.candidates.map(Un) : [];
	}
	downloadSubtitle(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/subtitles/download`, t);
	}
	async listArtists(e = {}, t) {
		let n = zn(e), r = await this.get("/api/v1/music/artists", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.artists) ? r.artists : [];
		return {
			artists: i.map(Fn),
			...Rn(r, i.length, e)
		};
	}
	async getArtist(e, t) {
		return Fn((await this.get(`/api/v1/music/artist?name=${encodeURIComponent(e)}`, void 0, t)).artist);
	}
	async listAlbums(e = {}, t) {
		let n = zn(e);
		e.artist !== void 0 && e.artist !== "" && (n.artist = e.artist);
		let r = await this.get("/api/v1/music/albums", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.albums) ? r.albums : [];
		return {
			albums: i.map(Ln),
			...Rn(r, i.length, e),
			artist: q(r.artist)
		};
	}
	async getAlbum(e, t, n) {
		let r = t !== void 0 && t !== "" ? `&artist=${encodeURIComponent(t)}` : "";
		return Ln((await this.get(`/api/v1/music/album?name=${encodeURIComponent(e)}${r}`, void 0, n)).album);
	}
	async listTracks(e = {}, t) {
		let n = zn(e), r = await this.get("/api/v1/music/tracks", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.tracks) ? r.tracks : [];
		return {
			tracks: i.map(In),
			...Rn(r, i.length, e)
		};
	}
	async getTrack(e, t) {
		return In((await this.get(`/api/v1/music/tracks/${encodeURIComponent(e)}`, void 0, t)).track);
	}
	logout(e = !0) {
		return $n(), this.tokens.clear(), Sn(this.tokens) === "cookie" ? this.postLogoutClear().then(() => {
			e && typeof window < "u" && (window.location.href = this.loginPath);
		}) : (e && typeof window < "u" && (window.location.href = this.loginPath), Promise.resolve());
	}
	async postLogoutClear() {
		let e = new AbortController(), t = setTimeout(() => e.abort(), this.timeoutMs), n = `${this.baseUrl}/api/v1/auth/logout`;
		try {
			await this.doFetch(n, {
				method: "POST",
				headers: {
					...jn,
					...this.instanceHeaders
				},
				credentials: kn(this.tokens, n),
				redirect: "manual",
				signal: e.signal
			});
		} catch {} finally {
			clearTimeout(t);
		}
	}
};
new tr();
var nr = V("phlix-toast", () => {
	let e = S([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = 0;
	function i(r) {
		let i = t.get(r);
		i && i.handle !== null && clearTimeout(i.handle), t.delete(r), n.delete(r), e.value = e.value.filter((e) => e.id !== r);
	}
	function a(e, n) {
		t.set(e, {
			remaining: n,
			startedAt: Date.now(),
			handle: setTimeout(() => i(e), n)
		});
	}
	function o(e, r) {
		let i = n.get(e) ?? /* @__PURE__ */ new Set();
		if (n.set(e, i), i.has(r) || (i.add(r), i.size > 1)) return;
		let a = t.get(e);
		if (!a || a.handle === null) return;
		clearTimeout(a.handle);
		let o = Math.max(0, Date.now() - (a.startedAt ?? Date.now()));
		a.handle = null, a.startedAt = null, a.remaining = Math.max(0, a.remaining - o);
	}
	function s(e, r) {
		let i = n.get(e);
		if (!i || !i.has(r) || (i.delete(r), i.size > 0)) return;
		let o = t.get(e);
		o && o.handle === null && a(e, o.remaining);
	}
	function c(t) {
		let n = ++r, o = {
			tone: "neutral",
			duration: 5e3,
			...t,
			id: n
		};
		for (o.duration = t.duration ?? 5e3, e.value.push(o), o.duration > 0 && o.action === void 0 && a(n, o.duration); e.value.length > 5;) i(e.value[0].id);
		return n;
	}
	function l() {
		t.forEach((e) => {
			e.handle !== null && clearTimeout(e.handle);
		}), t.clear(), n.clear(), e.value = [];
	}
	function u(e, t, n) {
		if (t === void 0) return {
			...n,
			message: e
		};
		let { message: r, ...i } = t;
		return r === void 0 ? {
			...n,
			...i,
			message: e
		} : {
			...n,
			title: i.title ?? e,
			...i,
			message: r
		};
	}
	return {
		toasts: e,
		show: c,
		dismiss: i,
		clear: l,
		hold: o,
		release: s,
		success: (e, t) => c(u(e, t, { tone: "success" })),
		error: (e, t) => c(u(e, t, {
			tone: "error",
			duration: 8e3
		})),
		warning: (e, t) => c(u(e, t, { tone: "warning" })),
		info: (e, t) => c(u(e, t, { tone: "info" }))
	};
});
// src/api/admin/users.ts
function rr(e) {
	return {
		...e,
		is_admin: Nn(e.is_admin)
	};
}
[
	{
		value: 0,
		label: "Unlimited"
	},
	{
		value: 1e6,
		label: "1 Mbps"
	},
	{
		value: 3e6,
		label: "3 Mbps"
	},
	{
		value: 5e6,
		label: "5 Mbps"
	},
	{
		value: 1e7,
		label: "10 Mbps"
	},
	{
		value: 2e7,
		label: "20 Mbps"
	},
	{
		value: 5e7,
		label: "50 Mbps"
	}
].map((e) => e.value);
function ir(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function ar(e) {
	return {
		user_id: typeof e.user_id == "string" ? e.user_id : String(e.user_id ?? ""),
		bytes_in: ir(e.bytes_in),
		bytes_out: ir(e.bytes_out),
		quota_bytes_in: ir(e.quota_bytes_in),
		quota_bytes_out: ir(e.quota_bytes_out),
		max_concurrent_streams: ir(e.max_concurrent_streams),
		throttle_bps: ir(e.throttle_bps)
	};
}
var or = [
	"G",
	"PG",
	"PG-13",
	"R",
	"NC-17",
	"X",
	"UNRATED",
	"TV-Y",
	"TV-G",
	"TV-Y7",
	"TV-PG",
	"TV-14",
	"TV-MA"
], sr = {
	G: "G — General Audiences (Movies)",
	PG: "PG — Parental Guidance (Movies)",
	"PG-13": "PG-13 — Parents Strongly Cautioned (Movies)",
	R: "R — Restricted (Movies)",
	"NC-17": "NC-17 — No One 17 & Under (Movies)",
	X: "X — Adult (Movies)",
	UNRATED: "UNRATED — Unrated Content",
	"TV-Y": "TV-Y — All Children (TV)",
	"TV-G": "TV-G — General Audience (TV)",
	"TV-Y7": "TV-Y7 — Older Children (TV)",
	"TV-PG": "TV-PG — Parental Guidance (TV)",
	"TV-14": "TV-14 — Parents Strongly Cautioned (TV)",
	"TV-MA": "TV-MA — Mature Audience (TV)"
};
or.length - 1, or.map((e) => ({
	value: e,
	label: sr[e]
}));
function cr(e) {
	let t = or.indexOf(e);
	if (t === -1) throw Error(`Unknown content rating "${String(e)}" — expected one of: ${or.join(", ")}`);
	return t;
}
function lr(e) {
	return {
		...e,
		is_active: Nn(e.is_active),
		is_admin: Nn(e.is_admin)
	};
}
var ur = class {
	constructor(e) {
		rt(this, "client", void 0), this.client = e;
	}
	async list(e) {
		let t = e?.status ? `?status=${encodeURIComponent(e.status)}` : "", { users: n } = await this.client.get(`/api/v1/admin/users${t}`);
		return Array.isArray(n) ? n.map(rr) : [];
	}
	approve(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/approve`);
	}
	disable(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/disable`);
	}
	reject(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reject`);
	}
	async get(e) {
		let { user: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}`);
		return rr(t);
	}
	create(e) {
		return this.client.post("/api/v1/admin/users", e);
	}
	update(e, t) {
		return this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}`, t);
	}
	remove(e) {
		return this.client.delete(`/api/v1/admin/users/${encodeURIComponent(e)}`);
	}
	setAdmin(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/set-admin`, { is_admin: t });
	}
	resetPassword(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reset-password`);
	}
	async getBandwidth(e) {
		return ar(await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/bandwidth`) ?? {});
	}
	async setThrottle(e, t) {
		return ar(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/throttle`, { throttle_bps: t }) ?? {});
	}
	async setQuota(e, t) {
		return ar(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/quota`, t) ?? {});
	}
	async listProfiles(e) {
		let { profiles: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`);
		return Array.isArray(t) ? t : [];
	}
	createProfile(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`, {
			name: t.name,
			rating: cr(t.rating)
		});
	}
	async getProfile(e) {
		let { profile: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
		return t;
	}
	updateProfile(e, t) {
		let n = {};
		return t.name !== void 0 && (n.name = t.name), t.rating !== void 0 && (n.rating = cr(t.rating)), this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}`, n);
	}
	removeProfile(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
	}
	setPin(e, t) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`, { pin: t });
	}
	clearPin(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`);
	}
	async listOwnProfiles() {
		let { profiles: e } = await this.client.get("/api/v1/profiles");
		return Array.isArray(e) ? e.map(lr) : [];
	}
	switchProfile(e) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/switch`);
	}
	createOwnProfile(e) {
		return this.client.post("/api/v1/profiles", e);
	}
	updateOwnProfile(e, t) {
		return this.client.put(`/api/v1/profiles/${encodeURIComponent(e)}`, t);
	}
	removeOwnProfile(e) {
		return this.client.delete(`/api/v1/profiles/${encodeURIComponent(e)}`);
	}
	async profileSchedules(e) {
		let { schedules: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`);
		return Array.isArray(t) ? t : [];
	}
	createProfileSchedule(e, t, n, r, i, a) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`, {
			name: t,
			start_time: n,
			end_time: r,
			days_of_week: i,
			is_active: a
		});
	}
	updateProfileSchedule(e, t, n, r, i, a, o) {
		return this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`, {
			name: n,
			start_time: r,
			end_time: i,
			days_of_week: a,
			is_active: o
		});
	}
	deleteProfileSchedule(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`);
	}
	async profileTags(e) {
		let { tags: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`);
		return Array.isArray(t) ? t : [];
	}
	addProfileTag(e, t, n) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`, {
			tag: t,
			tag_type: n
		});
	}
	deleteProfileTag(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags/${encodeURIComponent(t)}`);
	}
	async profileStreamLimits(e) {
		return this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`);
	}
	updateProfileStreamLimits(e, t, n) {
		return this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`, {
			max_concurrent_streams: t,
			max_total_bandwidth_kbps: n
		});
	}
}, dr = class {
	constructor(e) {
		rt(this, "client", void 0), this.client = e;
	}
	verifyPin(e, t) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/pin/verify`, { pin: t });
	}
};
// src/composables/useApiBase.ts
function fr(e) {
	return typeof e == "string" ? e : e?.value ?? "";
}
function pr() {
	let e = f("apiBase", "");
	return r(() => fr(e));
}
function mr() {
	let e = f("mediaApiBase", void 0), t = f("apiBase", "");
	return r(() => fr(e) || fr(t));
}
// src/composables/useMessages.ts
var hr = [
	"en",
	"es",
	"fr",
	"de",
	"it",
	"pt_BR",
	"ja"
], gr = [
	"ar",
	"he",
	"fa",
	"ur"
];
function _r(e) {
	let t = e.split(/[-_]/)[0].toLowerCase();
	return gr.includes(t) ? "rtl" : "ltr";
}
function vr(e) {
	let t = (typeof e == "string" && hr.includes(e) ? e : "en").replace(/_/g, "-");
	return {
		lang: t,
		dir: _r(t)
	};
}
function yr(e) {
	if (typeof document > "u" || typeof document.documentElement?.setAttribute != "function") return;
	let t = document.documentElement, { lang: n, dir: r } = vr(e);
	t.getAttribute("lang") !== n && t.setAttribute("lang", n), t.getAttribute("dir") !== r && t.setAttribute("dir", r);
}
function J() {
	let e = f("phlixConfig", null);
	return yr(e?.locale), { t: _n(e?.messages) };
}
// src/utils/wireErrors.ts
function br(e) {
	if (e instanceof it) {
		let t = e.body;
		if (typeof t == "object" && t && typeof t.code == "string") return t.code;
	}
	return null;
}
// src/stores/useAuthStore.ts
function xr(e) {
	return typeof e == "string" ? e : e?.value ?? "/login";
}
function Sr(e) {
	return !(e instanceof it) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
var Cr = null, wr = V("auth", () => {
	let e = Dn(), t = pr(), { t: n } = J(), i = f("loginPath", "/login"), a = r(() => xr(i)), o = new tr({
		tokenStore: e,
		baseUrl: t.value,
		loginPath: a.value
	});
	F(t, (e) => o.setBaseUrl(e));
	let s = S(null), c = S(!1), l = S(null), u = S(null), d = S(e.getAccessToken()), p = S(!1), m = null, h = r(() => d.value !== null), g = r(() => s.value?.is_admin === !0);
	if (typeof window < "u") {
		Cr && window.removeEventListener("phlix:auth-expired", Cr);
		let e = () => {
			d.value = null, s.value = null;
		};
		window.addEventListener("phlix:auth-expired", e), Cr = e, b(() => {
			window.removeEventListener("phlix:auth-expired", e), Cr === e && (Cr = null);
		});
	}
	function _(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), d.value = Sn(e) === "cookie" || t, $n();
	}
	async function v(e, t) {
		if (c.value) return !1;
		c.value = !0, l.value = null, u.value = null;
		try {
			let n = {
				username: e,
				password: t
			};
			e.includes("@") && (n.email = e);
			let r = await o.post("/api/v1/auth/login", n);
			return _(r.access_token, r.refresh_token), await x(), h.value;
		} catch (e) {
			return l.value = e instanceof Error ? e.message : n("auth.signInFailed"), u.value = Sr(e), !1;
		} finally {
			c.value = !1;
		}
	}
	async function y(e, t, r) {
		if (c.value) return !1;
		c.value = !0, l.value = null, u.value = null;
		try {
			let n = await o.post("/api/v1/auth/register", {
				email: e,
				username: t,
				password: r
			});
			return _(n.access_token, n.refresh_token), await x(), h.value;
		} catch (e) {
			return l.value = e instanceof Error ? e.message : n("auth.signupFailed"), u.value = Sr(e), !1;
		} finally {
			c.value = !1;
		}
	}
	async function x() {
		if (!h.value) return "valid";
		u.value = null;
		try {
			return s.value = await o.getCurrentUser(), "valid";
		} catch (t) {
			return u.value = Sr(t), s.value = null, t instanceof it ? (e.clear(), d.value = null, "invalid") : (l.value = t instanceof Error ? t.message : n("auth.serverUnreachable"), "unreachable");
		}
	}
	async function C() {
		if (d.value === null && Sn(e) === "cookie") {
			let e = await o.probeCookieSession();
			if (e === "session") d.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return x();
	}
	async function w() {
		if (!p.value) return m === null && (m = C().then((e) => {
			e === "unreachable" ? m = null : p.value = !0;
		})), m;
	}
	async function T() {
		d.value = null, s.value = null, await o.logout(!1), typeof window < "u" && (window.location.href = a.value);
	}
	async function E(e) {
		c.value = !0, l.value = null, u.value = null;
		try {
			let t = await o.uploadAvatar(e);
			s.value && (s.value.avatar_url = t.avatar_url);
		} catch (e) {
			throw l.value = e instanceof Error ? e.message : "Avatar upload failed", u.value = Sr(e), e;
		} finally {
			c.value = !1;
		}
	}
	async function D() {
		c.value = !0, l.value = null, u.value = null;
		try {
			await o.deleteAvatar(), s.value && (s.value.avatar_url = null);
		} catch (e) {
			throw l.value = e instanceof Error ? e.message : "Avatar deletion failed", u.value = Sr(e), e;
		} finally {
			c.value = !1;
		}
	}
	return {
		user: s,
		loading: c,
		error: l,
		errorCode: u,
		accessToken: d,
		isLoggedIn: h,
		isAdmin: g,
		client: o,
		login: v,
		signup: y,
		setTokens: _,
		fetchUser: x,
		init: w,
		logout: T,
		uploadAvatar: E,
		deleteAvatar: D
	};
}), Tr = "phlix.active_profile", Er = Tr;
function Dr(e) {
	return `${Tr}.${e}`;
}
function Or(e) {
	if (typeof localStorage > "u" || e === null) return null;
	let t = localStorage.getItem(Dr(e));
	return typeof t == "string" && t !== "" ? t : null;
}
function kr(e, t) {
	if (typeof localStorage > "u" || e === null) return;
	let n = Dr(e);
	t === null ? localStorage.removeItem(n) : localStorage.setItem(n, t);
}
function Ar() {
	typeof localStorage < "u" && localStorage.removeItem(Er);
}
var jr = V("profile", () => {
	let e = wr(), t = pr();
	function n() {
		let t = e.user?.id;
		return typeof t == "string" && t !== "" ? t : null;
	}
	let i = n();
	Ar();
	let a = S([]), o = S(!1), s = S(!1), c = S(null), l = S(null), u = S(Or(i)), d = S(null), f = S(!1), p = S(!1), m = S(0), h = null;
	function g(e) {
		return h ? h.setBaseUrl(e) : h = new tr({ baseUrl: e }), h;
	}
	function _(e) {
		return new ur(g(e));
	}
	let { t: v } = J();
	function y(e, t) {
		let n = br(e);
		if (n !== null && en(n)) return n;
		let r = e instanceof it ? e.body : null, i = r && typeof r == "object" ? r.error : void 0;
		return typeof i == "string" && en(i) ? i : t;
	}
	function b(e, t) {
		c.value = st(t, v(e)), l.value = y(t, e);
	}
	let x = r(() => a.value.length > 1), C = r(() => a.value.find((e) => e.id === u.value) ?? null), w = r(() => s.value && a.value.length > 1 && !f.value), T = r(() => u.value ?? "account"), E = null;
	async function D(e = !1) {
		if (E) return E;
		if (!s.value || e) return o.value = !0, c.value = null, l.value = null, E = (async () => {
			try {
				let e = await _(t.value).listOwnProfiles();
				a.value = e, s.value = !0;
				let n = e.find((e) => e.is_active)?.id ?? null;
				n !== null && n !== u.value && (u.value = n, kr(i, n));
			} catch (e) {
				b("profiles.loadError", e);
			} finally {
				o.value = !1, E = null;
			}
		})(), E;
	}
	function O() {
		return s.value = !1, D();
	}
	async function k(n) {
		if (n === "") return b("profiles.unknownProfileError"), !1;
		if (n === u.value) return f.value = !0, p.value = !1, !0;
		d.value = n, c.value = null, l.value = null;
		try {
			let r = await _(t.value).switchProfile(n);
			return e.setTokens(r.access_token, r.refresh_token), r.user && typeof r.user == "object" && (e.user = r.user), u.value = r.profile_id ?? n, kr(i, u.value), f.value = !0, p.value = !1, a.value = a.value.map((e) => ({
				...e,
				is_active: e.id === u.value
			})), !0;
		} catch (e) {
			return b("profiles.switchError", e), !1;
		} finally {
			d.value = null;
		}
	}
	async function A(e, n) {
		try {
			return await new dr(g(t.value)).verifyPin(e, n), { kind: "ok" };
		} catch (e) {
			if (e instanceof it) {
				if (e.status === 403) return {
					kind: "mismatch",
					message: st(e, "That PIN is not correct.")
				};
				if (e.status === 409) return { kind: "no-pin" };
				if (e.status === 429) return {
					kind: "throttled",
					message: st(e, "Too many PIN attempts.")
				};
			}
			return {
				kind: "error",
				message: st(e, "Could not verify the PIN.")
			};
		}
	}
	function j() {
		f.value = !0, p.value = !1;
	}
	function M() {
		f.value = !1, p.value = !0, !s.value && !o.value && O();
	}
	async function N(e) {
		c.value = null, l.value = null;
		try {
			return await _(t.value).createOwnProfile({ name: e }), await D(!0), !0;
		} catch (e) {
			return b("profiles.createError", e), !1;
		}
	}
	async function P(e, n) {
		c.value = null, l.value = null;
		try {
			return await _(t.value).updateOwnProfile(e, { name: n }), await D(!0), !0;
		} catch (e) {
			return b("profiles.renameError", e), !1;
		}
	}
	async function I(e) {
		c.value = null, l.value = null;
		try {
			await _(t.value).removeOwnProfile(e);
			let n = e === u.value;
			return n && (u.value = null, kr(i, null)), await D(!0), n && u.value !== null && (m.value += 1), !0;
		} catch (e) {
			return b("profiles.deleteError", e), !1;
		}
	}
	function L() {
		a.value = [], o.value = !1, E = null, s.value = !1, c.value = null, l.value = null, d.value = null, f.value = !1, p.value = !1, u.value = null, kr(i, null);
	}
	return F(u, (e, t) => {
		t !== null && e !== t && (m.value += 1);
	}), F(() => e.isLoggedIn, (e) => {
		e || L();
	}), F(n, (e, t) => {
		e !== null && e !== t && (i = e, u.value === null && (u.value = Or(e)));
	}), {
		profiles: a,
		loading: o,
		loaded: s,
		error: c,
		errorCode: l,
		activeProfileId: u,
		switchingId: d,
		choiceMade: f,
		arming: p,
		epoch: m,
		hasMultipleProfiles: x,
		activeProfile: C,
		gateOpen: w,
		scopeKey: T,
		load: D,
		retry: O,
		switchTo: k,
		verifyPin: A,
		createProfile: N,
		rename: P,
		removeProfile: I,
		acknowledgeChoice: j,
		openGate: M,
		reset: L
	};
}), Mr = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
}), Nr = V("user-item-data", () => {
	let e = S(/* @__PURE__ */ new Map()), t = jr();
	F(() => t.epoch, () => {
		e.value = /* @__PURE__ */ new Map(), u.clear();
	});
	let { t: n } = J();
	function r(e) {
		return e instanceof at ? n("errors.network") : e instanceof ot ? n("errors.timeout") : e instanceof it && e.message === pn.errors.requestFailed ? n("errors.requestFailed") : st(e, n("errors.requestFailed"));
	}
	let i = null;
	function a(e) {
		return i ? i.setBaseUrl(e) : i = new tr({ baseUrl: e }), i;
	}
	function o(t) {
		return e.value.get(t)?.favorite ?? !1;
	}
	function s(t) {
		return e.value.get(t)?.like_level ?? 0;
	}
	function c(t) {
		return e.value.get(t)?.watched ?? !1;
	}
	function l(t) {
		return e.value.get(t) ?? { ...Mr };
	}
	let u = /* @__PURE__ */ new Map();
	function d(e, t) {
		let n = u.get(e) ?? { ...Mr };
		u.set(e, {
			...n,
			...t
		});
	}
	function f(t) {
		if (!t || typeof t.id != "string") return;
		let n = t.user_data, r = {
			favorite: n?.favorite ?? !1,
			rating: n?.rating ?? null,
			like_level: n?.like_level ?? 0,
			watched: n?.watched ?? !1
		};
		e.value.set(t.id, r), u.set(t.id, { ...r });
	}
	function p(t, n) {
		let r = e.value.get(t) ?? { ...Mr };
		e.value.set(t, {
			...r,
			...n
		});
	}
	async function m(e, t) {
		let i = o(e), s = !i;
		p(e, { favorite: s });
		try {
			let n = a(t);
			s ? await n.addFavorite(e) : await n.removeFavorite(e), d(e, { favorite: s });
		} catch (t) {
			let a = u.get(e);
			p(e, { favorite: a ? a.favorite : i });
			let o = n(s ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
			nr().error(`${o}: ${r(t)}`);
		}
	}
	async function h(e, t) {
		let i = c(e), o = !i;
		p(e, { watched: o });
		try {
			let n = a(t);
			o ? await n.markWatched(e) : await n.markUnwatched(e), d(e, { watched: o });
		} catch (t) {
			let a = u.get(e);
			p(e, { watched: a ? a.watched : i });
			let s = n(o ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
			nr().error(`${s}: ${r(t)}`);
		}
	}
	async function g(e, t, i) {
		let o = Math.trunc(Number(t));
		Number.isFinite(o) || (o = 0), o < -2 && (o = -2), o > 2 && (o = 2);
		let c = s(e);
		p(e, { like_level: o });
		try {
			await a(i).setLikeLevel(e, o), d(e, { like_level: o });
		} catch (t) {
			let i = u.get(e);
			p(e, { like_level: i ? i.like_level : c }), nr().error(`${n("itemActions.ratingSaveError")}: ${r(t)}`);
		}
	}
	function _() {
		e.value = /* @__PURE__ */ new Map(), u.clear(), i = null;
	}
	return {
		entries: e,
		isFavorite: o,
		likeLevel: s,
		isWatched: c,
		get: l,
		hydrate: f,
		toggleFavorite: m,
		toggleWatched: h,
		setLike: g,
		reset: _
	};
}), Pr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Fr(e, t) {
	return x(), o("svg", Pr, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
	}, null, -1)]]);
}
var Ir = p({
	name: "lucide-play",
	render: Fr
}), Lr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Rr(e, t) {
	return x(), o("svg", Lr, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("rect", {
		width: "5",
		height: "18",
		x: "14",
		y: "3",
		rx: "1"
	}), s("rect", {
		width: "5",
		height: "18",
		x: "5",
		y: "3",
		rx: "1"
	})], -1)]]);
}
var zr = p({
	name: "lucide-pause",
	render: Rr
}), Br = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Vr(e, t) {
	return x(), o("svg", Br, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
	}, null, -1)]]);
}
var Hr = p({
	name: "lucide-skip-back",
	render: Vr
}), Ur = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wr(e, t) {
	return x(), o("svg", Ur, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
	}, null, -1)]]);
}
var Gr = p({
	name: "lucide-skip-forward",
	render: Wr
}), Kr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function qr(e, t) {
	return x(), o("svg", Kr, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), s("path", { d: "M3 3v5h5" })], -1)]]);
}
var Jr = p({
	name: "lucide-rotate-ccw",
	render: qr
}), Yr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Xr(e, t) {
	return x(), o("svg", Yr, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), s("path", { d: "M21 3v5h-5" })], -1)]]);
}
var Zr = p({
	name: "lucide-rotate-cw",
	render: Xr
}), Qr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function $r(e, t) {
	return x(), o("svg", Qr, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
	}, null, -1)]]);
}
var ei = p({
	name: "lucide-volume-2",
	render: $r
}), ti = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ni(e, t) {
	return x(), o("svg", ti, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
	}, null, -1)]]);
}
var ri = p({
	name: "lucide-volume-1",
	render: ni
}), ii = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ai(e, t) {
	return x(), o("svg", ii, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
	}, null, -1)]]);
}
var oi = p({
	name: "lucide-volume-x",
	render: ai
}), si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ci(e, t) {
	return x(), o("svg", si, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), s("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
}
var li = p({
	name: "lucide-shuffle",
	render: ci
}), ui = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function di(e, t) {
	return x(), o("svg", ui, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "m17 2l4 4l-4 4" }),
		s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
		s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
	], -1)]]);
}
var fi = p({
	name: "lucide-repeat",
	render: di
}), pi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function mi(e, t) {
	return x(), o("svg", pi, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "m17 2l4 4l-4 4" }),
		s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
		s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3m8-8h1v4" })
	], -1)]]);
}
var hi = p({
	name: "lucide-repeat-1",
	render: mi
}), gi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function _i(e, t) {
	return x(), o("svg", gi, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M16 5H3m8 7H3m8 7H3m18-3V5" }), s("circle", {
		cx: "18",
		cy: "16",
		r: "3"
	})], -1)]]);
}
var vi = p({
	name: "lucide-list-music",
	render: _i
}), yi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function bi(e, t) {
	return x(), o("svg", yi, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("rect", {
		width: "18",
		height: "14",
		x: "3",
		y: "5",
		rx: "2",
		ry: "2"
	}), s("path", { d: "M7 15h4m4 0h2M7 11h2m4 0h4" })], -1)]]);
}
var xi = p({
	name: "lucide-captions",
	render: bi
}), Si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ci(e, t) {
	return x(), o("svg", Si, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
	}, null, -1)]]);
}
var wi = p({
	name: "lucide-captions-off",
	render: Ci
}), Ti = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ei(e, t) {
	return x(), o("svg", Ti, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4" }), s("rect", {
		width: "10",
		height: "7",
		x: "12",
		y: "13",
		rx: "2"
	})], -1)]]);
}
var Di = p({
	name: "lucide-picture-in-picture-2",
	render: Ei
}), Oi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ki(e, t) {
	return x(), o("svg", Oi, [...t[0] ||= [s("rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		rx: "2"
	}, null, -1)]]);
}
var Ai = p({
	name: "lucide-rectangle-horizontal",
	render: ki
}), ji = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Mi(e, t) {
	return x(), o("svg", ji, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
	}, null, -1)]]);
}
var Ni = p({
	name: "lucide-maximize",
	render: Mi
}), Pi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Fi(e, t) {
	return x(), o("svg", Pi, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
	}, null, -1)]]);
}
var Ii = p({
	name: "lucide-minimize",
	render: Fi
}), Li = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ri(e, t) {
	return x(), o("svg", Li, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
	}, null, -1)]]);
}
var zi = p({
	name: "lucide-maximize-2",
	render: Ri
}), Bi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Vi(e, t) {
	return x(), o("svg", Bi, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
	}, null, -1)]]);
}
var Hi = p({
	name: "lucide-cast",
	render: Vi
}), Ui = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wi(e, t) {
	return x(), o("svg", Ui, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }), s("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})], -1)]]);
}
var Gi = p({
	name: "lucide-settings",
	render: Wi
}), Ki = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function qi(e, t) {
	return x(), o("svg", Ki, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
	}, null, -1)]]);
}
var Ji = p({
	name: "lucide-gauge",
	render: qi
}), Yi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Xi(e, t) {
	return x(), o("svg", Yi, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}), s("path", { d: "M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18m0-13.5h4m-4 9h4" })], -1)]]);
}
var Zi = p({
	name: "lucide-film",
	render: Xi
}), Qi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function $i(e, t) {
	return x(), o("svg", Qi, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			ry: "2"
		}),
		s("circle", {
			cx: "9",
			cy: "9",
			r: "2"
		}),
		s("path", { d: "m21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" })
	], -1)]]);
}
var ea = p({
	name: "lucide-image",
	render: $i
}), ta = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function na(e, t) {
	return x(), o("svg", ta, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "M9 18V5l12-2v13" }),
		s("circle", {
			cx: "6",
			cy: "18",
			r: "3"
		}),
		s("circle", {
			cx: "18",
			cy: "16",
			r: "3"
		})
	], -1)]]);
}
var ra = p({
	name: "lucide-music",
	render: na
}), ia = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function aa(e, t) {
	return x(), o("svg", ia, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "m17 2l-5 5l-5-5" }), s("rect", {
		width: "20",
		height: "15",
		x: "2",
		y: "7",
		rx: "2"
	})], -1)]]);
}
var oa = p({
	name: "lucide-tv",
	render: aa
}), sa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ca(e, t) {
	return x(), o("svg", sa, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
	}, null, -1)]]);
}
var la = p({
	name: "lucide-book",
	render: ca
}), ua = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function da(e, t) {
	return x(), o("svg", ua, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
	}, null, -1)]]);
}
var fa = p({
	name: "lucide-headphones",
	render: da
}), pa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ma(e, t) {
	return x(), o("svg", pa, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
}
var ha = p({
	name: "lucide-disc-3",
	render: ma
}), ga = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function _a(e, t) {
	return x(), o("svg", ga, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "m11 7.601l-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12" }),
		s("path", { d: "M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5" }),
		s("circle", {
			cx: "16",
			cy: "7",
			r: "5"
		})
	], -1)]]);
}
var va = p({
	name: "lucide-mic-2",
	render: _a
}), ya = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ba(e, t) {
	return x(), o("svg", ya, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "m16 13l5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }), s("rect", {
		width: "14",
		height: "12",
		x: "2",
		y: "6",
		rx: "2"
	})], -1)]]);
}
var xa = p({
	name: "lucide-video",
	render: ba
}), Sa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ca(e, t) {
	return x(), o("svg", Sa, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "m21 21l-4.34-4.34" }), s("circle", {
		cx: "11",
		cy: "11",
		r: "8"
	})], -1)]]);
}
var wa = p({
	name: "lucide-search",
	render: Ca
}), Ta = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ea(e, t) {
	return x(), o("svg", Ta, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
	}, null, -1)]]);
}
var Da = p({
	name: "lucide-sliders-horizontal",
	render: Ea
}), Oa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ka(e, t) {
	return x(), o("svg", Oa, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "M8 2v3m8-3v3" }),
		s("rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2"
		}),
		s("path", { d: "M3 9h18" })
	], -1)]]);
}
var Aa = p({
	name: "lucide-calendar",
	render: ka
}), ja = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ma(e, t) {
	return x(), o("svg", ja, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
	}, null, -1)]]);
}
var Na = p({
	name: "lucide-arrow-up-down",
	render: Ma
}), Pa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Fa(e, t) {
	return x(), o("svg", Pa, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
	}, null, -1)]]);
}
var Ia = p({
	name: "lucide-star",
	render: Fa
}), La = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ra(e, t) {
	return x(), o("svg", La, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
	}, null, -1)]]);
}
var za = p({
	name: "lucide-list",
	render: Ra
}), Ba = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Va(e, t) {
	return x(), o("svg", Ba, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
}
var Ha = p({
	name: "lucide-layout-grid",
	render: Va
}), Ua = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wa(e, t) {
	return x(), o("svg", Ua, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "M2 3v18" }),
		s("rect", {
			width: "12",
			height: "18",
			x: "6",
			y: "3",
			rx: "2"
		}),
		s("path", { d: "M22 3v18" })
	], -1)]]);
}
var Ga = p({
	name: "lucide-gallery-horizontal",
	render: Wa
}), Ka = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function qa(e, t) {
	return x(), o("svg", Ka, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("path", { d: "M12 3v18" }),
		s("rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2"
		}),
		s("path", { d: "M3 9h18M3 15h18" })
	], -1)]]);
}
var Ja = p({
	name: "lucide-table",
	render: qa
}), Ya = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Xa(e, t) {
	return x(), o("svg", Ya, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M5 12h14m-7-7v14"
	}, null, -1)]]);
}
var Za = p({
	name: "lucide-plus",
	render: Xa
}), Qa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function $a(e, t) {
	return x(), o("svg", Qa, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}), s("path", { d: "M12 16v-4m0-4h.01" })], -1)]]);
}
var eo = p({
	name: "lucide-info",
	render: $a
}), to = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function no(e, t) {
	return x(), o("svg", to, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M18 6L6 18M6 6l12 12"
	}, null, -1)]]);
}
var ro = p({
	name: "lucide-x",
	render: no
}), io = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ao(e, t) {
	return x(), o("svg", io, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M20 6L9 17l-5-5"
	}, null, -1)]]);
}
var oo = p({
	name: "lucide-check",
	render: ao
}), so = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function co(e, t) {
	return x(), o("svg", so, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("rect", {
		width: "18",
		height: "11",
		x: "3",
		y: "11",
		rx: "2",
		ry: "2"
	}), s("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })], -1)]]);
}
var lo = p({
	name: "lucide-lock",
	render: co
}), uo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function fo(e, t) {
	return x(), o("svg", uo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
	}, null, -1)]]);
}
var po = p({
	name: "lucide-bookmark",
	render: fo
}), mo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ho(e, t) {
	return x(), o("svg", mo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
	}, null, -1)]]);
}
var go = p({
	name: "lucide-bookmark-plus",
	render: ho
}), _o = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function vo(e, t) {
	return x(), o("svg", _o, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
	}, null, -1)]]);
}
var yo = p({
	name: "lucide-heart",
	render: vo
}), bo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function xo(e, t) {
	return x(), o("svg", bo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
	}, null, -1)]]);
}
var So = p({
	name: "lucide-thumbs-up",
	render: xo
}), Co = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function wo(e, t) {
	return x(), o("svg", Co, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
	}, null, -1)]]);
}
var To = p({
	name: "lucide-thumbs-down",
	render: wo
}), Eo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Do(e, t) {
	return x(), o("svg", Eo, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), s("circle", {
		cx: "12",
		cy: "7",
		r: "4"
	})], -1)]]);
}
var Oo = p({
	name: "lucide-user",
	render: Do
}), ko = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ao(e, t) {
	return x(), o("svg", ko, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87" }), s("circle", {
		cx: "9",
		cy: "7",
		r: "4"
	})], -1)]]);
}
var jo = p({
	name: "lucide-users",
	render: Ao
}), Mo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function No(e, t) {
	return x(), o("svg", Mo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
	}, null, -1)]]);
}
var Po = p({
	name: "lucide-log-out",
	render: No
}), Fo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Io(e, t) {
	return x(), o("svg", Fo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M4 5h16M4 12h16M4 19h16"
	}, null, -1)]]);
}
var Lo = p({
	name: "lucide-menu",
	render: Io
}), Ro = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function zo(e, t) {
	return x(), o("svg", Ro, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [
		s("circle", {
			cx: "12",
			cy: "12",
			r: "1"
		}),
		s("circle", {
			cx: "19",
			cy: "12",
			r: "1"
		}),
		s("circle", {
			cx: "5",
			cy: "12",
			r: "1"
		})
	], -1)]]);
}
var Bo = p({
	name: "lucide-more-horizontal",
	render: zo
}), Vo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ho(e, t) {
	return x(), o("svg", Vo, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 .696a10.75 10.75 0 0 1-19.876 0" }), s("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})], -1)]]);
}
var Uo = p({
	name: "lucide-eye",
	render: Ho
}), Wo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Go(e, t) {
	return x(), o("svg", Wo, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), s("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
}
var Ko = p({
	name: "lucide-eye-off",
	render: Go
}), qo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Jo(e, t) {
	return x(), o("svg", qo, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "m2 21l9.6-9.6m-4.1 4.1l2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" }), s("circle", {
		cx: "15.5",
		cy: "7.5",
		r: "5.5"
	})], -1)]]);
}
var Yo = p({
	name: "lucide-key",
	render: Jo
}), Xo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Zo(e, t) {
	return x(), o("svg", Xo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
	}, null, -1)]]);
}
var Qo = p({
	name: "lucide-trash",
	render: Zo
}), $o = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function es(e, t) {
	return x(), o("svg", $o, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m12 19l-7-7l7-7m7 7H5"
	}, null, -1)]]);
}
var ts = p({
	name: "lucide-arrow-left",
	render: es
}), ns = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function rs(e, t) {
	return x(), o("svg", ns, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M5 12h14m-7-7l7 7l-7 7"
	}, null, -1)]]);
}
var is = p({
	name: "lucide-arrow-right",
	render: rs
}), as = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function os(e, t) {
	return x(), o("svg", as, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m5 12l7-7l7 7m-7 7V5"
	}, null, -1)]]);
}
var ss = p({
	name: "lucide-arrow-up",
	render: os
}), cs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ls(e, t) {
	return x(), o("svg", cs, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M12 5v14m7-7l-7 7l-7-7"
	}, null, -1)]]);
}
var us = p({
	name: "lucide-arrow-down",
	render: ls
}), ds = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function fs(e, t) {
	return x(), o("svg", ds, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m6 9l6 6l6-6"
	}, null, -1)]]);
}
var ps = p({
	name: "lucide-chevron-down",
	render: fs
}), ms = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function hs(e, t) {
	return x(), o("svg", ms, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m18 15l-6-6l-6 6"
	}, null, -1)]]);
}
var gs = p({
	name: "lucide-chevron-up",
	render: hs
}), _s = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function vs(e, t) {
	return x(), o("svg", _s, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m15 18l-6-6l6-6"
	}, null, -1)]]);
}
var ys = p({
	name: "lucide-chevron-left",
	render: vs
}), bs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function xs(e, t) {
	return x(), o("svg", bs, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m9 18l6-6l-6-6"
	}, null, -1)]]);
}
var Ss = p({
	name: "lucide-chevron-right",
	render: xs
}), Cs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ws(e, t) {
	return x(), o("svg", Cs, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
	}, null, -1)]]);
}
var Ts = p({
	name: "lucide-chevrons-left",
	render: ws
}), Es = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ds(e, t) {
	return x(), o("svg", Es, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
	}, null, -1)]]);
}
var Os = p({
	name: "lucide-chevrons-right",
	render: Ds
}), ks = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function As(e, t) {
	return x(), o("svg", ks, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M21 12a9 9 0 1 1-6.219-8.56"
	}, null, -1)]]);
}
var js = p({
	name: "lucide-loader-circle",
	render: As
}), Ms = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ns(e, t) {
	return x(), o("svg", Ms, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}), s("path", { d: "M12 8v4m0 4h.01" })], -1)]]);
}
var Ps = p({
	name: "lucide-circle-alert",
	render: Ns
}), Fs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Is(e, t) {
	return x(), o("svg", Fs, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}), s("path", { d: "m16 9l-5.5 5.5L8 12" })], -1)]]);
}
var Ls = p({
	name: "lucide-circle-check",
	render: Is
}), Rs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function zs(e, t) {
	return x(), o("svg", Rs, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}), s("path", { d: "m15 9l-6 6m0-6l6 6" })], -1)]]);
}
var Bs = p({
	name: "lucide-circle-x",
	render: zs
}), Vs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Hs(e, t) {
	return x(), o("svg", Vs, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}), s("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })], -1)]]);
}
var Us = p({
	name: "lucide-sun",
	render: Hs
}), Ws = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Gs(e, t) {
	return x(), o("svg", Ws, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
	}, null, -1)]]);
}
var Ks = p({
	name: "lucide-moon",
	render: Gs
}), qs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Js(e, t) {
	return x(), o("svg", qs, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}), s("path", { d: "M8 21h8m-4-4v4" })], -1)]]);
}
var Ys = p({
	name: "lucide-monitor",
	render: Js
}), Xs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Zs(e, t) {
	return x(), o("svg", Xs, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
	}, null, -1)]]);
}
// src/components/icon-registry.ts
var Qs = {
	play: Ir,
	pause: zr,
	"skip-back": Hr,
	"skip-forward": Gr,
	rewind: Jr,
	forward: Zr,
	volume: ei,
	"volume-low": ri,
	mute: oi,
	shuffle: li,
	repeat: fi,
	"repeat-1": hi,
	"list-music": vi,
	captions: xi,
	"captions-off": wi,
	pip: Di,
	theater: Ai,
	fullscreen: Ni,
	"fullscreen-exit": Ii,
	expand: zi,
	cast: Hi,
	settings: Gi,
	speed: Ji,
	film: Zi,
	image: ea,
	music: ra,
	tv: oa,
	book: la,
	headphones: fa,
	disc: ha,
	mic: va,
	video: xa,
	search: wa,
	filter: Da,
	calendar: Aa,
	sort: Na,
	star: Ia,
	list: za,
	grid: Ha,
	backdrop: Ga,
	table: Ja,
	plus: Za,
	info: eo,
	x: ro,
	check: oo,
	lock: lo,
	bookmark: po,
	"bookmark-plus": go,
	heart: yo,
	"thumbs-up": So,
	"thumbs-down": To,
	user: Oo,
	users: jo,
	"log-out": Po,
	menu: Lo,
	more: Bo,
	eye: Uo,
	"eye-off": Ko,
	refresh: Zr,
	key: Yo,
	trash: Qo,
	"arrow-left": ts,
	"arrow-right": is,
	"arrow-up": ss,
	"arrow-down": us,
	"chevron-down": ps,
	"chevron-up": gs,
	"chevron-left": ys,
	"chevron-right": Ss,
	"chevrons-left": Ts,
	"chevrons-right": Os,
	spinner: js,
	alert: Ps,
	"alert-circle": Ps,
	success: Ls,
	error: Bs,
	sun: Us,
	moon: Ks,
	monitor: Ys,
	"external-link": p({
		name: "lucide-external-link",
		render: Zs
	})
};
Object.keys(Qs);
// src/components/Icon.vue
var Y = /* @__PURE__ */ d({
	__name: "Icon",
	props: {
		name: {},
		size: { default: void 0 },
		label: { default: void 0 },
		strokeWidth: { default: void 0 }
	},
	setup(e) {
		let t = e, n = r(() => Qs[t.name]), a = r(() => t.size === void 0 ? void 0 : typeof t.size == "number" ? `${t.size}px` : t.size);
		return (t, r) => (x(), i(T(n.value), {
			class: "phlix-icon",
			style: _(a.value ? { fontSize: a.value } : void 0),
			"stroke-width": e.strokeWidth,
			role: e.label ? "img" : void 0,
			"aria-label": e.label,
			"aria-hidden": e.label ? void 0 : "true",
			focusable: "false"
		}, null, 8, [
			"style",
			"stroke-width",
			"role",
			"aria-label",
			"aria-hidden"
		]));
	}
}), $s = ["id"], ec = 8, tc = /*@__PURE__*/ d({
	__name: "Tooltip",
	props: {
		text: {},
		placement: { default: "top" },
		delay: { default: 300 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, r = A(), i = S(!1), s = S(null), c = S(null), d;
		function f() {
			return s.value?.firstElementChild ?? null;
		}
		function p(e) {
			let t = e.parentElement;
			for (; t && t !== document.body && t !== document.documentElement;) {
				let e = getComputedStyle(t);
				if (e.overflowX !== "visible" || e.overflow !== "" && e.overflow !== "visible") return t;
				t = t.parentElement;
			}
			return null;
		}
		function m(e) {
			e && (e.style.maxWidth = "", e.style.whiteSpace = "", e.style.removeProperty("--phlix-tooltip-shift"));
		}
		function _() {
			let e = s.value, n = c.value;
			if (!e || !n || (m(n), t.placement === "left" || t.placement === "right")) return;
			let r = p(e);
			if (!r) return;
			let i = r.getBoundingClientRect();
			if (i.width <= 0) return;
			n.style.maxWidth = `${Math.max(0, i.width - 16)}px`, n.style.whiteSpace = "normal";
			let a = n.getBoundingClientRect(), o = a.right - (i.right - ec), l = i.left + ec - a.left, u = 0;
			o > 0 ? u = -o : l > 0 && (u = l), u !== 0 && n.style.setProperty("--phlix-tooltip-shift", `${u}px`);
		}
		function y() {
			t.disabled || (clearTimeout(d), d = setTimeout(() => {
				i.value = !0, f()?.setAttribute("aria-describedby", r), h(_);
			}, t.delay));
		}
		function b() {
			clearTimeout(d), m(c.value), i.value = !1, f()?.removeAttribute("aria-describedby");
		}
		return v(() => clearTimeout(d)), (t, d) => (x(), o("span", {
			ref_key: "wrapEl",
			ref: s,
			class: "phlix-tooltip-wrap",
			onMouseenter: y,
			onMouseleave: b,
			onFocusin: y,
			onFocusout: b,
			onKeydown: R(b, ["esc"])
		}, [w(t.$slots, "default", {}, void 0, !0), u(n, { name: "phlix-tooltip" }, {
			default: I(() => [i.value && (e.text || t.$slots.content) ? (x(), o("span", {
				key: 0,
				id: k(r),
				ref_key: "tipEl",
				ref: c,
				role: "tooltip",
				class: g(["phlix-tooltip", `phlix-tooltip--${e.placement}`])
			}, [w(t.$slots, "content", {}, () => [l(D(e.text), 1)], !0)], 10, $s)) : a("", !0)]),
			_: 3
		})], 544));
	}
}), X = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, nc = /*#__PURE__*/ X(tc, [["__scopeId", "data-v-5ed1e548"]]), rc = ["data-level"], ic = [
	"disabled",
	"aria-label",
	"aria-pressed"
], ac = [
	"disabled",
	"aria-label",
	"aria-pressed"
], oc = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ThumbRating",
	props: {
		level: { default: 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["cycle", "update:level"],
	setup(e, { emit: t }) {
		let { t: n } = J(), c = e, l = t, d = r(() => {
			let e = Math.trunc(Number(c.level));
			return Number.isFinite(e) ? e < -2 ? -2 : e > 2 ? 2 : e : 0;
		}), f = r(() => d.value >= 0), p = r(() => d.value <= 0), m = r(() => d.value >= 1), h = r(() => d.value === 2), _ = r(() => d.value <= -1), v = r(() => d.value === -2);
		function y() {
			return d.value <= 0 ? 1 : d.value === 1 ? 2 : 0;
		}
		function b() {
			return d.value >= 0 ? -1 : d.value === -1 ? -2 : 0;
		}
		function S() {
			if (c.disabled) return;
			let e = y();
			l("cycle", e), l("update:level", e);
		}
		function C() {
			if (c.disabled) return;
			let e = b();
			l("cycle", e), l("update:level", e);
		}
		return (t, r) => (x(), o("div", {
			class: "thumb-rating",
			"data-level": d.value
		}, [f.value ? (x(), i(nc, {
			key: 0,
			text: k(n)("itemActions.like")
		}, {
			default: I(() => [s("button", {
				type: "button",
				class: g(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": m.value,
					"is-blue": h.value
				}]),
				disabled: e.disabled,
				"aria-label": k(n)("itemActions.like"),
				"aria-pressed": m.value ? "true" : "false",
				onClick: S
			}, [u(Y, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, ic)]),
			_: 1
		}, 8, ["text"])) : a("", !0), p.value ? (x(), i(nc, {
			key: 1,
			text: k(n)("itemActions.dislike")
		}, {
			default: I(() => [s("button", {
				type: "button",
				class: g(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": _.value,
					"is-blue": v.value
				}]),
				disabled: e.disabled,
				"aria-label": k(n)("itemActions.dislike"),
				"aria-pressed": _.value ? "true" : "false",
				onClick: C
			}, [u(Y, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, ac)]),
			_: 1
		}, 8, ["text"])) : a("", !0)], 8, rc));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
// src/components/player/format-time.ts
function sc(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function cc(e) {
	if (typeof e != "object" || !e) return {
		spriteUrl: null,
		timelineUrl: null
	};
	let t = e;
	return {
		spriteUrl: typeof t.sprite_url == "string" && t.sprite_url !== "" ? t.sprite_url : null,
		timelineUrl: typeof t.timeline_url == "string" && t.timeline_url !== "" ? t.timeline_url : null
	};
}
function lc(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { time: e, x: r, y: i } = n;
		typeof e == "number" && Number.isFinite(e) && typeof r == "number" && Number.isFinite(r) && typeof i == "number" && Number.isFinite(i) && t.push({
			time: e,
			x: r,
			y: i
		});
	}
	return t.sort((e, t) => e.time - t.time), t;
}
function uc(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function dc(e, t, n) {
	let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
	return {
		url: e,
		x: r / 5 * 100,
		y: a > 1 ? i / (a - 1) * 100 : 0
	};
}
function fc(e, t) {
	return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
}
function pc(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function mc(e) {
	let t = S(null), n = S(!1), r = S(null), i = /* @__PURE__ */ new Map();
	function a() {
		return new tr({ baseUrl: e.apiBase() });
	}
	function o(e) {
		let n = t.value;
		return !n || n.sprite_url === null || n.timeline.length === 0 ? null : dc(n.sprite_url, uc(n.timeline, e), n.timeline.length);
	}
	async function s(o, s) {
		if (i.has(o)) {
			t.value = i.get(o) ?? null;
			return;
		}
		let c = fc(s, e.signal);
		if (!c?.aborted) {
			n.value = !0, r.value = null;
			try {
				let e = a(), n = cc(await e.getTrickplay(o, c));
				if (n.spriteUrl === null || n.timelineUrl === null) {
					let e = {
						sprite_url: null,
						timeline: []
					};
					i.set(o, e), t.value = e;
					return;
				}
				let r = lc(await e.get(n.timelineUrl, void 0, c)), s = {
					sprite_url: n.spriteUrl,
					timeline: r
				};
				i.set(o, s), t.value = s;
			} catch (e) {
				if (pc(e)) return;
				i.set(o, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
			} finally {
				n.value = !1;
			}
		}
	}
	function c() {
		t.value = null, n.value = !1, r.value = null, i.clear();
	}
	return {
		data: t,
		loading: n,
		error: r,
		thumbnailAt: o,
		fetch: s,
		reset: c
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var hc = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], gc = { class: "scrubber__track" }, _c = ["title"], vc = { class: "scrubber__time numeric" }, yc = 1600, bc = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Scrubber",
	props: {
		position: {},
		duration: {},
		buffered: { default: 0 },
		chapters: { default: () => [] },
		thumbnailAt: {},
		step: { default: 5 }
	},
	emits: [
		"seek",
		"scrub-start",
		"scrub-end"
	],
	setup(t, { expose: n, emit: i }) {
		let { t: c } = J(), l = t, u = i, d = S(null), f = S(!1), p = S(!1), m = S(0), h = S(0), y = S(null), b = null, w = (e) => Math.min(1, Math.max(0, e));
		function T(e) {
			y.value = w(e), b !== null && clearTimeout(b), b = setTimeout(() => {
				b = null, y.value = null;
			}, yc);
		}
		function E() {
			b !== null && (clearTimeout(b), b = null), y.value = null;
		}
		v(E);
		let O = r(() => f.value ? m.value : l.duration > 0 ? w(l.position / l.duration) : 0), A = r(() => l.duration > 0 ? w(l.buffered / l.duration) : 0), j = r(() => (f.value || p.value || y.value !== null) && l.duration > 0), M = r(() => f.value ? m.value : p.value ? h.value : y.value ?? 0), N = r(() => M.value * l.duration), P = r(() => j.value ? l.thumbnailAt?.(N.value) ?? null : null), F = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, I = r(() => {
			let e = P.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: F(e) } : {
				backgroundImage: F(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), L = r(() => `${Math.min(96, Math.max(4, M.value * 100))}%`), R = r(() => l.duration > 0 ? l.chapters.filter((e) => e.start > 0 && e.start < l.duration).map((e) => ({
			...e,
			ratio: e.start / l.duration
		})) : []);
		function z(e) {
			let t = d.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : w((e.clientX - n.left) / n.width);
		}
		function B(e) {
			if (l.duration <= 0) return;
			E(), f.value = !0;
			try {
				d.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = z(e);
			m.value = t, u("scrub-start"), e.preventDefault();
		}
		function V(e) {
			let t = z(e);
			h.value = t, f.value && (m.value = t);
		}
		function H(e) {
			if (f.value) {
				f.value = !1;
				try {
					d.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				u("seek", m.value * l.duration), u("scrub-end");
			}
		}
		function ee() {
			E(), p.value = !0;
		}
		function U() {
			p.value = !1;
		}
		function te(e) {
			let t = l.duration;
			if (t <= 0) return;
			let n;
			switch (e.key) {
				case "ArrowLeft":
					n = Math.max(0, l.position - l.step);
					break;
				case "ArrowRight":
					n = Math.min(t, l.position + l.step);
					break;
				case "Home":
					n = 0;
					break;
				case "End":
					n = t;
					break;
				default: return;
			}
			u("seek", n), T(n / t), e.preventDefault();
		}
		return n({
			playedRatio: O,
			previewActive: j
		}), (n, r) => (x(), o("div", {
			ref_key: "trackEl",
			ref: d,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(t.duration),
			"aria-valuenow": Math.round(t.position),
			"aria-valuetext": k(sc)(t.position),
			"aria-label": k(c)("player.seek"),
			onPointerdown: B,
			onPointermove: V,
			onPointerup: H,
			onPointercancel: H,
			onPointerenter: ee,
			onPointerleave: U,
			onKeydown: te
		}, [s("div", gc, [
			s("div", {
				class: "scrubber__buffered",
				style: _({ transform: `scaleX(${A.value})` })
			}, null, 4),
			s("div", {
				class: "scrubber__played",
				style: _({ transform: `scaleX(${O.value})` })
			}, null, 4),
			(x(!0), o(e, null, C(R.value, (e, t) => (x(), o("span", {
				key: t,
				class: "scrubber__tick",
				style: _({ left: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, _c))), 128)),
			s("div", {
				class: g(["scrubber__head", { "is-dragging": f.value }]),
				style: _({ left: `${O.value * 100}%` })
			}, null, 6)
		]), j.value ? (x(), o("div", {
			key: 0,
			class: "scrubber__preview",
			style: _({ left: L.value }),
			"aria-hidden": "true"
		}, [P.value ? (x(), o("div", {
			key: 0,
			class: "scrubber__thumb",
			style: _(I.value)
		}, null, 4)) : a("", !0), s("span", vc, D(k(sc)(N.value)), 1)], 4)) : a("", !0)], 40, hc));
	}
}), [["__scopeId", "data-v-8a2e1bc6"]]), xc = "phlix-bandwidth-estimate";
function Sc(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function Cc() {
	try {
		let e = localStorage.getItem(xc);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? Sc(t) : 0;
	} catch {
		return 0;
	}
}
function wc() {
	try {
		return Me().audioQualityMinAutoBitrate();
	} catch {
		return ge(void 0);
	}
}
function Tc(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(xc, String(e));
	} catch {}
}
function Ec(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function Dc(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var Oc = /* @__PURE__ */ new Set();
function kc(e) {
	Oc.has(e) && Tc(e.hls.bandwidthEstimate);
}
async function Ac(e, t, n = {}) {
	if (typeof MediaSource > "u" && Ec(e)) {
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
		let i = Cc(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: wc(),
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
		Oc.add(o), o.interval = setInterval(() => kc(o), 3e4);
		function s() {
			Oc.has(o) && (u(), Tc(a.bandwidthEstimate), Oc.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => Dc(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/components/player/transcode.ts
var jc = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Mc(e, t) {
	return typeof e == "string" && jc.has(e) ? e : t;
}
var Nc = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Pc(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Fc(e) {
	return e === !0 || e === "true" || e === 1;
}
function Ic(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function Lc(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Pc(e.url ?? e.src);
		r !== "" && t.push({
			index: Ic(e.index),
			language: Pc(e.language ?? e.lang ?? e.srclang),
			label: Pc(e.label),
			default: Fc(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function Rc(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Ic(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Pc(e.id),
			label: Pc(e.label),
			height: r,
			width: Ic(e.width),
			bitrate: Ic(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function zc(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var Bc = .7, Vc = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], Hc = 1e7, Uc = "mobile-low";
function Wc(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * Bc;
}
function Gc(e) {
	let t = Wc(e);
	if (t === void 0 || t >= Hc) return;
	let n = Uc;
	for (let [e, r] of Vc) r <= t && (n = e);
	return n;
}
function Kc(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function qc(e) {
	let t = e ?? {};
	return {
		jobId: Pc(t.job_id ?? t.jobId),
		masterUrl: Pc(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Mc(t.status, "running"),
		reused: Fc(t.reused),
		subtitles: Lc(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Rc(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function Jc(e) {
	let t = e ?? {};
	return {
		jobId: Pc(t.job_id ?? t.jobId),
		status: Mc(t.status, "running"),
		playlistReady: Fc(t.playlist_ready ?? t.playlistReady),
		progress: Ic(t.progress),
		masterUrl: Pc(t.master_url ?? t.masterUrl),
		subtitles: Lc(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Rc(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function Yc(e) {
	return e.playlistReady || e.status === "completed";
}
function Xc(e) {
	return Nc.has(e);
}
function Zc(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var Qc = "_master.m3u8";
function $c(e) {
	let t = S("idle"), n = S(0), r = S([]), i = S([]), a = S(-1), o = S(!0), s = S(null), c = S(null), l = S([]), u = S(-1), d = S(!1), f = S(null), p = S(null);
	function m(e) {
		if (!j) return;
		i.value = j.levels, a.value = j.getCurrentLevel(), o.value = j.autoLevelEnabled;
		let t = e ?? j.getCurrentLevel(), n = t >= 0 ? i.value.find((e) => e.index === t) : void 0;
		s.value = n ? n.height : null;
	}
	function h() {
		i.value = [], a.value = -1, o.value = !0, s.value = null, c.value = null;
	}
	function g(e) {
		j && (l.value = j.audioTracks, u.value = e ?? j.getCurrentAudioTrack());
	}
	function _() {
		j && (d.value = j.hasAudio());
	}
	function v() {
		l.value = [], u.value = -1, d.value = !1;
	}
	function y(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: Zc(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: Zc(n, e.playlistUrl) } : {}
		}));
		I = r, c.value = r;
	}
	function b(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: Zc(n, e.url)
		}));
	}
	let x = e.attach ?? Ac, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? el, A = e.probeRungPlaylist ?? ((e) => il(e, k)), j = null, M = null, N = null, P = null, F = !1, I = [], L = 0, R = null, z = 0;
	function B() {
		return e.client ?? new tr({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function V(i, a, o, s) {
		ne(), F = !1;
		let c = ++z, l = () => F || c !== z;
		R = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h();
		try {
			let r = B(), c = qc(await r.post(zc(a, o), void 0, R.signal));
			if (l()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			b(c.subtitles), y(c.variants), f.value = c.jobId, p.value = Zc(e.apiBase(), c.masterUrl);
			let u = c.status === "completed", d = 0;
			for (let e = 0; !u && e < E; e++) {
				let e;
				try {
					e = await r.get(Kc(c.jobId), void 0, R.signal);
				} catch {
					if (l()) return;
					if (d += 1, d >= D) throw Error(`transcode status poll failed ${d} times in a row`);
					if (await T(O * 2 ** (d - 1)), l()) return;
					continue;
				}
				if (l()) return;
				let t = Jc(e);
				if (d = 0, n.value = t.progress, b(t.subtitles), y(t.variants), Xc(t.status)) throw Error(`transcode ${t.status}`);
				if (Yc(t)) {
					u = !0;
					break;
				}
				if (await T(C), l()) return;
			}
			if (!u) throw Error("transcode timed out");
			let h = await x(i, p.value, {
				getToken: k,
				hlsConfig: e.hlsConfig,
				startPosition: s,
				onReady: () => {
					m(), g(), _();
				},
				onError: () => {
					l() || (t.value = "error");
				}
			});
			if (l()) {
				try {
					h.destroy();
				} catch {}
				return;
			}
			j = h, M = j.onLevelSwitched((e) => m(e)), N = j.onAudioTrackSwitched((e) => g(e)), P = j.onLevelLoaded(() => {
				g(), _();
			}), m(), g(), _();
			try {
				let e = qe();
				e.hlsMasterUrl = p.value;
			} catch {}
			t.value = "ready";
		} catch {
			l() || (t.value = "error");
		}
	}
	function H(e) {
		j && (j.setCurrentLevel(e === "auto" ? -1 : e), m());
	}
	function ee(e) {
		j && (j.setNextLevel(e === "auto" ? -1 : e), m());
	}
	function U(e) {
		j && (j.setAudioTrack(e), g());
	}
	function te(e) {
		if (!j || !p.value) return;
		let t = I.find((t) => t.id === e), n = t?.playlistUrl ?? nl(p.value, e), r = t?.url ?? rl(p.value, e), i = ++L;
		(async () => {
			let e;
			try {
				e = await A(n);
			} catch {
				e = "unknown";
			}
			!F && i === L && j && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h());
		})();
	}
	function ne() {
		if (F = !0, L++, R &&= (R.abort(), null), M) {
			try {
				M();
			} catch {}
			M = null;
		}
		if (N) {
			try {
				N();
			} catch {}
			N = null;
		}
		if (P) {
			try {
				P();
			} catch {}
			P = null;
		}
		if (j) {
			try {
				j.destroy();
			} catch {}
			j = null;
		}
		I = [], f.value = null, p.value = null;
	}
	function re() {
		ne(), t.value = "idle", n.value = 0, r.value = [], h(), v();
		try {
			qe().hlsMasterUrl = "";
		} catch {}
	}
	return {
		state: t,
		progress: n,
		subtitleTracks: r,
		levels: i,
		currentLevel: a,
		autoEnabled: o,
		activeLevelHeight: s,
		variants: c,
		audioTracks: l,
		currentAudioTrack: u,
		hasAudio: d,
		setLevel: H,
		setNextLevel: ee,
		setAudioTrack: U,
		jobId: f,
		masterUrl: p,
		loadVariantPlaylist: te,
		start: V,
		cleanup: ne,
		reset: re
	};
}
function el() {
	try {
		return Dn().getAccessToken();
	} catch {
		return null;
	}
}
function tl(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function nl(e, t) {
	let [n, r] = tl(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${Qc}${r}`;
}
function rl(e, t) {
	let [n, r] = tl(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function il(e, t) {
	try {
		let n = t(), r = await fetch(e, {
			method: "HEAD",
			headers: n ? { Authorization: `Bearer ${n}` } : void 0
		});
		return r.status === 404 ? "absent" : r.ok ? "available" : "unknown";
	} catch {
		return "unknown";
	}
}
// src/components/ui/IconButton.vue?vue&type=script&setup=true&lang.ts
var al = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], ol = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "IconButton",
	props: {
		name: {},
		label: {},
		variant: { default: "ghost" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		pressed: {
			type: Boolean,
			default: void 0
		}
	},
	setup(e) {
		let t = e, n = S(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function i(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let a = null;
		return y(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", i, !0), a = e);
		}), v(() => {
			a?.removeEventListener("submit", i, !0), a = null;
		}), (t, i) => (x(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: g(["phlix-iconbtn", [
				`phlix-iconbtn--${e.variant}`,
				`phlix-iconbtn--${e.size}`,
				{
					"is-pressed": e.pressed,
					"is-loading": e.loading
				}
			]]),
			disabled: e.disabled || void 0,
			"aria-disabled": e.loading || void 0,
			"aria-label": e.label,
			title: e.label,
			"aria-pressed": e.pressed === void 0 ? void 0 : e.pressed,
			"aria-busy": e.loading || void 0,
			onClick: r
		}, [u(Y, {
			name: e.loading ? "spinner" : e.name,
			class: g({ "phlix-iconbtn__spin": e.loading })
		}, null, 8, ["name", "class"])], 10, al));
	}
}), [["__scopeId", "data-v-e23891ee"]]);
// src/composables/layerFocusStack.ts
function sl() {
	let e = [];
	return {
		push: (t) => {
			e.push(t);
		},
		pop: () => e.length > 0 ? e.pop() : null,
		isTop: (t) => e.length > 0 && e[e.length - 1] === t,
		depth: () => e.length,
		clear: () => {
			e.length = 0;
		}
	};
}
var cl = sl(), ll = /* @__PURE__ */ new Set(), ul = "data-focus-trap", dl = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", fl = 0, pl = "";
function ml() {
	fl === 0 && (pl = document.body.style.overflow, document.body.style.overflow = "hidden"), fl++;
}
function hl() {
	fl !== 0 && (fl--, fl === 0 && (document.body.style.overflow = pl));
}
var gl = cl;
function _l() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = vl();
	return t && document.contains(t) ? t : null;
}
function vl() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return Infinity;
		let n = Number(t);
		return Number.isFinite(n) ? n : Infinity;
	}, t = Array.from(ll).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function yl(e) {
	let t = getComputedStyle(e);
	if (t.visibility === "hidden" || t.visibility === "collapse") return !0;
	for (let t = e; t !== null; t = t.parentElement) if (getComputedStyle(t).display === "none") return !0;
	return !1;
}
function bl(e) {
	return Array.from(e.querySelectorAll(dl)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !yl(e));
}
var xl = /* @__PURE__ */ new Set();
function Sl() {
	let e = null;
	for (let t of xl) e = t;
	return e;
}
function Cl(e) {
	let t = [];
	for (; gl.depth() > 0;) {
		let n = gl.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) gl.push(t[e]);
}
function wl(e, t, n = {}) {
	let r = n.lockScroll ?? !0, i = null, a = null, o = !1, s = !1;
	function c() {
		s && (s = !1, a !== null && xl.delete(a), Cl(a));
	}
	function l() {
		let t = e.value;
		return t ? bl(t) : [];
	}
	function u(r) {
		if (!t.value || !e.value || gl.depth() > 0 && !(a !== null && gl.isTop(a))) return;
		if (r.key === "Escape") {
			n.onEscape?.() && r.preventDefault();
			return;
		}
		if (r.key !== "Tab") return;
		let i = l();
		if (i.length === 0) {
			r.preventDefault(), e.value.focus();
			return;
		}
		let o = i[0], s = i[i.length - 1], c = document.activeElement;
		e.value.contains(c) ? r.shiftKey && c === o ? (r.preventDefault(), s.focus()) : !r.shiftKey && c === s && (r.preventDefault(), o.focus()) : (r.preventDefault(), o.focus());
	}
	function d() {
		s ||= (i = document.activeElement, a = {
			opener: i,
			container: e
		}, gl.push(a), xl.add(a), !0), e.value?.setAttribute(ul, ""), r && (ml(), o = !0), document.addEventListener("keydown", u, !0), h(() => {
			e.value?.setAttribute(ul, ""), (l()[0] ?? e.value)?.focus();
		});
	}
	function f() {
		e.value?.removeAttribute(ul), document.removeEventListener("keydown", u, !0), o &&= (hl(), !1);
		let t = s, n = t && a !== null && gl.isTop(a);
		if (c(), a = null, !t) {
			i = null;
			return;
		}
		let r = document.activeElement;
		if (!n && gl.depth() > 0) {
			let e = Sl()?.container.value ?? null;
			e && !e.contains(r) && (bl(e)[0] ?? e).focus?.();
		} else if (i && i !== document.body && document.contains(i)) i.focus?.();
		else if (gl.depth() === 0) {
			let e = i !== null && !document.contains(i), t = !r || r === document.body || r === document.documentElement;
			(e || t) && _l()?.focus?.();
		}
		i = null;
	}
	F(t, (e) => e ? d() : f(), { immediate: !0 }), v(() => {
		e.value?.removeAttribute(ul), document.removeEventListener("keydown", u, !0), o &&= (hl(), !1), c();
	});
}
function Tl(e, t) {
	let n = null, r = null;
	function i() {
		if (n !== null) return;
		n = {
			opener: document.activeElement,
			container: e
		}, gl.push(n), xl.add(n);
		let t = e.value;
		t && (r = t, t.setAttribute(ul, "")), h(() => {
			if (n === null) return;
			let t = e.value ?? r;
			t && (r = t, t.setAttribute(ul, ""));
		});
	}
	function a() {
		(r ?? e.value)?.removeAttribute(ul), r = null, n !== null && xl.delete(n), Cl(n), n = null;
	}
	F(t, (e) => e ? i() : a(), { immediate: !0 }), v(a);
}
// src/components/player/shortcuts.ts
var El = [
	{
		id: "playpause",
		keys: [
			"Space",
			"K",
			"Enter"
		],
		label: "Play / pause"
	},
	{
		id: "seek5",
		keys: ["ArrowLeft", "ArrowRight"],
		label: "Seek ±5s"
	},
	{
		id: "seek10",
		keys: ["J", "L"],
		label: "Seek ±10s"
	},
	{
		id: "frame",
		keys: [",", "."],
		label: "Frame step (paused)"
	},
	{
		id: "volume",
		keys: ["ArrowUp", "ArrowDown"],
		label: "Volume"
	},
	{
		id: "mute",
		keys: ["M"],
		label: "Mute"
	},
	{
		id: "fullscreen",
		keys: ["F"],
		label: "Fullscreen"
	},
	{
		id: "captions",
		keys: ["C"],
		label: "Captions"
	},
	{
		id: "theater",
		keys: ["T"],
		label: "Theater"
	},
	{
		id: "skipIntro",
		keys: ["I"],
		label: "Skip intro"
	},
	{
		id: "skipOutro",
		keys: ["O"],
		label: "Skip outro"
	},
	{
		id: "pip",
		keys: ["P"],
		label: "Picture-in-picture"
	},
	{
		id: "sleepTimer",
		keys: ["N"],
		label: "Sleep timer"
	},
	{
		id: "seekpct",
		keys: [
			"0",
			"–",
			"9"
		],
		label: "Seek to %"
	},
	{
		id: "speed",
		keys: ["<", ">"],
		label: "Speed"
	},
	{
		id: "quality",
		keys: ["Q"],
		label: "Quality"
	},
	{
		id: "help",
		keys: ["?"],
		label: "This help"
	}
], Dl = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Enter"
];
function Ol() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches;
}
function kl(e = El, t = Ol()) {
	if (t) return e;
	let n = [];
	for (let t of e) {
		let e = t.keys.filter((e) => Dl.includes(e));
		e.length > 0 && n.push({
			...t,
			keys: e
		});
	}
	return n.push({
		id: "tvKeyboardNote",
		keys: [],
		label: "Letter shortcuts need a keyboard"
	}), n;
}
var Al = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, jl = {
	ArrowLeft: "player.arrowLeft",
	ArrowRight: "player.arrowRight",
	ArrowUp: "player.arrowUp",
	ArrowDown: "player.arrowDown"
}, Ml = _n();
function Nl(e, t) {
	let n = jl[e];
	return n ? (t ?? Ml)(n) : e;
}
var Pl = {
	get ArrowLeft() {
		return Nl("ArrowLeft");
	},
	get ArrowRight() {
		return Nl("ArrowRight");
	},
	get ArrowUp() {
		return Nl("ArrowUp");
	},
	get ArrowDown() {
		return Nl("ArrowDown");
	}
};
function Fl(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
}
function Il(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	if (n === "input" || n === "textarea" || n === "select" || t.isContentEditable) return !0;
	let r = t.getAttribute?.("role");
	return r === "textbox" || r === "searchbox";
}
function Ll(e) {
	return e.ctrlKey || e.metaKey || e.altKey || Il(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function Rl(e, t) {
	switch (e.key) {
		case " ": return !Fl(e.target) && (t.playPause(), !0);
		case "Enter": return !Fl(e.target) && (t.playPause(), !0);
		case "k":
		case "K": return t.playPause(), !0;
		case "ArrowLeft": return t.seekBy(-5), !0;
		case "ArrowRight": return t.seekBy(5), !0;
		case "j":
		case "J": return t.seekBy(-10), !0;
		case "l":
		case "L": return t.seekBy(10), !0;
		case ",": return t.frameStep(-1), !0;
		case ".": return t.frameStep(1), !0;
		case "ArrowUp": return t.volumeBy(.05), !0;
		case "ArrowDown": return t.volumeBy(-.05), !0;
		case "m":
		case "M": return t.toggleMute(), !0;
		case "f":
		case "F": return t.toggleFullscreen(), !0;
		case "c":
		case "C": return t.toggleCaptions(), !0;
		case "t":
		case "T": return t.toggleTheater(), !0;
		case "i":
		case "I": return t.skipIntro(), !0;
		case "o":
		case "O": return t.skipOutro(), !0;
		case "p":
		case "P": return t.togglePip(), !0;
		case "n":
		case "N": return t.sleepTimer(), !0;
		case "<": return t.speedStep(-1), !0;
		case ">": return t.speedStep(1), !0;
		case "?": return t.toggleHelp(), !0;
		case "q":
		case "Q": return t.toggleQuality(), !0;
		default: return e.key >= "0" && e.key <= "9" && (t.seekToPercent(Number(e.key) / 10), !0);
	}
}
function zl(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || Il(n.target) || Rl(n, e) && n.preventDefault();
	}
	y(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), v(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var Bl = ["aria-label"], Vl = { class: "shortcuts__head" }, Hl = { class: "shortcuts__title" }, Ul = { class: "shortcuts__grid" }, Wl = { class: "shortcuts__keys" }, Gl = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Kl = {
	key: 1,
	class: "shortcuts__key"
}, ql = { class: "shortcuts__label" }, Jl = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => El }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let r = t, c = n, { t: d } = J(), f = S(null);
		return wl(f, O(r, "open"), {
			lockScroll: !1,
			onEscape: () => (c("close"), !0)
		}), (n, r) => t.open ? (x(), o("div", {
			key: 0,
			class: "shortcuts",
			onClick: r[1] ||= z((e) => c("close"), ["self"])
		}, [s("div", {
			ref_key: "panelEl",
			ref: f,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": k(d)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [s("div", Vl, [s("h3", Hl, D(k(d)("player.keyboard")), 1), u(ol, {
			name: "x",
			label: k(d)("common.close"),
			size: "sm",
			onClick: r[0] ||= (e) => c("close")
		}, null, 8, ["label"])]), s("ul", Ul, [(x(!0), o(e, null, C(t.shortcuts, (t) => (x(), o("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [s("span", Wl, [(x(!0), o(e, null, C(t.keys, (t, n) => (x(), o(e, { key: n }, [t === "–" ? (x(), o("span", Gl, "–")) : (x(), o("kbd", Kl, [k(Al)[t] ? (x(), i(Y, {
			key: 0,
			name: k(Al)[t],
			label: k(Pl)[t] ?? t
		}, null, 8, ["name", "label"])) : (x(), o(e, { key: 1 }, [l(D(t), 1)], 64))]))], 64))), 128))]), s("span", ql, D(t.label), 1)]))), 128))])], 8, Bl)])) : a("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), Yl = [
	"tabindex",
	"aria-label",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], Xl = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Slider",
	props: {
		modelValue: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: !1
		},
		label: {},
		formatValue: {}
	},
	emits: ["update:modelValue", "change"],
	setup(e, { emit: t }) {
		let n = e, i = t, a = S(null), c = S(!1), l = r(() => {
			let e = n.max - n.min || 1;
			return Math.min(100, Math.max(0, (n.modelValue - n.min) / e * 100));
		}), u = r(() => n.formatValue ? n.formatValue(n.modelValue) : String(n.modelValue));
		function d(e) {
			let t = Math.min(n.max, Math.max(n.min, e)), r = Math.round((t - n.min) / n.step), i = n.min + r * n.step;
			return Math.round(i * 1e6) / 1e6;
		}
		function f(e, t = !1) {
			let r = d(e);
			return r !== n.modelValue && (i("update:modelValue", r), t && i("change", r), !0);
		}
		function p(e) {
			let t = a.value;
			if (!t) return n.modelValue;
			let r = t.getBoundingClientRect(), i = r.width ? (e - r.left) / r.width : 0;
			return n.min + i * (n.max - n.min);
		}
		function m(e) {
			if (n.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), c.value = !0, f(p(e.clientX));
		}
		function h(e) {
			c.value && f(p(e.clientX));
		}
		function v(e) {
			if (!c.value) return;
			c.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			i("change", n.modelValue);
		}
		function y(e) {
			if (n.disabled) return;
			let t = (n.max - n.min) / 10, r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					r = f(n.modelValue + n.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					r = f(n.modelValue - n.step, !0);
					break;
				case "PageUp":
					r = f(n.modelValue + t, !0);
					break;
				case "PageDown":
					r = f(n.modelValue - t, !0);
					break;
				case "Home":
					r = f(n.min, !0);
					break;
				case "End":
					r = f(n.max, !0);
					break;
				default: r = !1;
			}
			r && e.preventDefault();
		}
		return (t, n) => (x(), o("div", {
			class: g(["phlix-slider", { "is-disabled": e.disabled }]),
			role: "slider",
			tabindex: e.disabled ? -1 : 0,
			"aria-label": e.label,
			"aria-valuemin": e.min,
			"aria-valuemax": e.max,
			"aria-valuenow": e.modelValue,
			"aria-valuetext": u.value,
			"aria-disabled": e.disabled || void 0,
			"aria-orientation": "horizontal",
			onKeydown: y
		}, [s("div", {
			ref_key: "trackEl",
			ref: a,
			class: "phlix-slider__track",
			onPointerdown: m,
			onPointermove: h,
			onPointerup: v,
			onPointercancel: v
		}, [s("div", {
			class: "phlix-slider__fill",
			style: _({ width: l.value + "%" })
		}, null, 4), s("div", {
			class: "phlix-slider__thumb",
			style: _({ left: l.value + "%" })
		}, null, 4)], 544)], 42, Yl));
	}
}), [["__scopeId", "data-v-5f0282a2"]]), Zl = { class: "volume" }, Ql = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "VolumeControl",
	setup(e) {
		let t = qe(), n = Me(), { t: i } = J(), a = r(() => t.muted ? 0 : t.volume), s = r(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function c(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return F(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (x(), o("div", Zl, [u(ol, {
			name: s.value,
			label: k(t).muted ? k(i)("player.unmute") : k(i)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => k(t).toggleMute()
		}, null, 8, ["name", "label"]), u(Xl, {
			class: "volume__slider",
			"model-value": a.value,
			min: 0,
			max: 1,
			step: .05,
			label: k(i)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": c
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]);
// src/components/ui/listbox.ts
function $l(e) {
	return e.map((e) => typeof e == "object" ? e : {
		value: e,
		label: String(e)
	});
}
function eu(e, t, n) {
	let r = e.length;
	if (r === 0) return -1;
	let i = t;
	for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
	return t;
}
function tu(e, t) {
	return t === "first" ? eu(e, -1, 1) : eu(e, 0, -1);
}
// src/components/ui/useAnchoredPlacement.ts
var nu = 8;
function ru(e, t, n, r, i, a) {
	let o = i - e.bottom, s = o < n + a && e.top > o, c = e.left;
	c + t > r - nu && (c = r - t - nu), c < nu && (c = nu);
	let l = s ? Math.max(nu, e.top - n - a) : e.bottom + a;
	return {
		left: Math.round(c),
		top: Math.round(l),
		flipped: s
	};
}
function iu(e, t, n, r) {
	let i = S(!1), a = S({});
	function o() {
		if (!e.value) return;
		let r = ru(e.value.getBoundingClientRect(), t.value?.offsetWidth ?? n.fallbackWidth, t.value?.offsetHeight ?? n.fallbackHeight, window.innerWidth, window.innerHeight, n.gap);
		i.value = r.flipped, a.value = {
			left: `${r.left}px`,
			top: `${r.top}px`
		};
	}
	let s = !1;
	function c() {
		s || (s = !0, window.addEventListener("scroll", o, !0), window.addEventListener("resize", o));
	}
	function l() {
		s && (s = !1, window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o));
	}
	return F(r, (e) => e ? c() : l(), { immediate: !0 }), v(l), {
		flipped: i,
		style: a,
		updatePosition: o
	};
}
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var au = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], ou = ["id", "aria-label"], su = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], cu = { class: "phlix-select__check" }, lu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Select",
	props: /*@__PURE__*/ m({
		modelValue: {},
		options: {},
		placeholder: {},
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		tone: { default: "default" }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ m(["update:modelValue", "change"], ["update:open"]),
	setup(n, { expose: c, emit: d }) {
		let f = n, { t: p } = J(), m = d, y = r(() => $l(f.options)), b = A(), w = S(!1), T = S(-1), E = S(null), O = S(null), M = S(null);
		function N() {
			w.value ? ae() : ie();
		}
		c({ toggleMenu: N });
		let I = "", R, z = j(n, "open"), B = r(() => y.value.findIndex((e) => e.value === f.modelValue));
		F(z, (e) => {
			e && !w.value ? ie() : !e && w.value && ae();
		}, { immediate: !0 });
		let V = r(() => y.value[B.value]?.label ?? ""), H = r(() => T.value >= 0 ? `${b}-opt-${T.value}` : void 0), { flipped: ee, style: U, updatePosition: te } = iu(O, M, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, w), ne = S(""), re = r(() => ne.value ? {
			...U.value,
			minWidth: ne.value
		} : U.value);
		Tl(M, w);
		function ie() {
			f.disabled || w.value || (w.value = !0, z.value = !0, T.value = B.value >= 0 ? B.value : tu(y.value, "first"), h(() => {
				let e = O.value?.getBoundingClientRect();
				e && (ne.value = `${e.width}px`), te(), ce();
			}));
		}
		function ae() {
			w.value = !1, z.value = !1;
		}
		function oe(e) {
			let t = y.value[e];
			t && !t.disabled && (t.value !== f.modelValue && (m("update:modelValue", t.value), m("change", t.value)), ae(), E.value?.querySelector(".phlix-select__trigger")?.focus());
		}
		function se(e) {
			T.value = eu(y.value, T.value, e), h(ce);
		}
		function ce() {
			(M.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function le(e) {
			if (!f.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!w.value) {
						e.preventDefault(), ie();
						break;
					}
					let t = e.key === "ArrowDown";
					if (y.value.length === 0 || T.value < 0 || T.value === tu(y.value, t ? "last" : "first")) {
						ae();
						break;
					}
					e.preventDefault(), se(t ? 1 : -1);
					break;
				}
				case "Home":
					w.value && (e.preventDefault(), T.value = tu(y.value, "first"), h(ce));
					break;
				case "End":
					w.value && (e.preventDefault(), T.value = tu(y.value, "last"), h(ce));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), w.value && T.value >= 0 ? oe(T.value) : ie();
					break;
				case "Escape":
					w.value ? (e.preventDefault(), ae()) : (e.preventDefault(), E.value?.querySelector(".phlix-select__trigger")?.blur());
					break;
				case "Tab":
					ae();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || ue(e.key);
			}
		}
		function ue(e) {
			w.value || ie(), I += e.toLowerCase(), clearTimeout(R), R = setTimeout(() => I = "", 600);
			let t = y.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(I));
			t < 0 ? I = "" : (T.value = t, h(ce));
		}
		function de(e) {
			if (!w.value) return;
			let t = e.target;
			E.value?.contains(t) || M.value?.contains(t) || ae();
		}
		return F(w, (e) => {
			e ? document.addEventListener("pointerdown", de, !0) : document.removeEventListener("pointerdown", de, !0);
		}), v(() => {
			document.removeEventListener("pointerdown", de, !0), clearTimeout(R);
		}), (r, c) => (x(), o("div", {
			ref_key: "rootEl",
			ref: E,
			class: g(["phlix-select", {
				"is-open": w.value,
				"is-disabled": n.disabled,
				"is-glass": n.tone === "glass"
			}])
		}, [s("button", {
			ref_key: "triggerEl",
			ref: O,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": w.value,
			"aria-controls": w.value ? `${k(b)}-list` : void 0,
			"aria-activedescendant": w.value ? H.value : void 0,
			"aria-label": n.label,
			disabled: n.disabled,
			onClick: c[0] ||= (e) => w.value ? ae() : ie(),
			onKeydown: le
		}, [s("span", { class: g(["phlix-select__value", { "is-placeholder": B.value < 0 }]) }, D(B.value >= 0 ? V.value : n.placeholder ?? k(p)("common.selectPlaceholder")), 3), u(Y, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, au), (x(), i(t, { to: "body" }, [L(s("ul", {
			id: `${k(b)}-list`,
			ref_key: "listEl",
			ref: M,
			class: g(["phlix-select__list", {
				"is-flipped": k(ee),
				"is-glass": n.tone === "glass"
			}]),
			style: _(re.value),
			role: "listbox",
			"aria-label": n.label
		}, [(x(!0), o(e, null, C(y.value, (e, t) => (x(), o("li", {
			id: `${k(b)}-opt-${t}`,
			key: e.value,
			class: g(["phlix-select__option", {
				"is-active": t === T.value,
				"is-disabled": e.disabled
			}]),
			role: "option",
			"aria-selected": e.value === n.modelValue,
			"aria-disabled": e.disabled || void 0,
			onClick: (e) => oe(t),
			onPointermove: (n) => !e.disabled && (T.value = t)
		}, [s("span", cu, [e.value === n.modelValue ? (x(), i(Y, {
			key: 0,
			name: "check"
		})) : a("", !0)]), l(" " + D(e.label), 1)], 42, su))), 128))], 14, ou), [[P, w.value]])]))], 2));
	}
}), [["__scopeId", "data-v-89feccaf"]]), uu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SpeedMenu",
	setup(e) {
		let t = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], n = qe(), { t: a } = J(), o = r(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (x(), i(lu, {
			class: "speed-menu",
			tone: "glass",
			"model-value": k(n).rate,
			options: o.value,
			label: k(a)("player.playbackSpeed"),
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), du = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "QualityMenu",
	props: /*@__PURE__*/ m({
		levels: { default: () => [] },
		variants: { default: null },
		currentLevel: { default: -1 },
		autoEnabled: {
			type: Boolean,
			default: !0
		},
		activeHeight: { default: null }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ m(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let o = e, s = j(e, "open"), c = S(null);
		function l() {
			c.value?.toggleMenu();
		}
		let u = n, d = qe(), f = Me(), { t: p } = J(), m = r(() => le(o.levels)), h = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = m.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = se(r.height);
				e.has(i) || n && ue(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: ce(r.height)
				}));
			}
			return t;
		}), g = r(() => m.value.length >= 2 ? m.value : h.value), _ = r(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), v = r(() => de(o.levels, _.value)), y = r(() => _.value && v.value >= 0 ? {
			value: oe,
			label: p("player.qualityOriginal", { height: _.value.height })
		} : null), b = r(() => g.value.length >= 2), C = r(() => o.activeHeight == null ? p("player.qualityAuto") : p("player.qualityAutoActive", { label: ce(o.activeHeight) })), w = r(() => [
			{
				value: ae,
				label: C.value
			},
			...y.value ? [y.value] : [],
			...g.value
		]), T = r(() => o.autoEnabled ? ae : y.value && o.currentLevel === v.value && (d.quality === "original" || f.defaultQuality === "original") ? oe : me(o.levels, o.currentLevel));
		function E(e) {
			let t = String(e);
			if (t === "auto") {
				d.setQuality(t), f.defaultQuality = t, u("select", "auto");
				return;
			}
			let n = t === "original" ? v.value : ue(o.levels, t);
			d.setQuality(t), f.defaultQuality = t, n >= 0 ? u("select", n) : u("select", t);
		}
		return t({ toggleMenu: l }), (e, t) => b.value || s.value ? (x(), i(lu, {
			key: 0,
			ref_key: "selectRef",
			ref: c,
			class: "quality-menu",
			tone: "glass",
			"model-value": T.value,
			options: w.value,
			label: k(p)("player.quality"),
			open: s.value,
			"onUpdate:open": t[0] ||= (e) => s.value = e,
			"onUpdate:modelValue": E
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]);
// src/components/player/captions.ts
function fu(e) {
	if (!e) return [];
	let t = typeof e.length == "number" ? e.length : 0, n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r];
		t != null && n.push(t);
	}
	return n;
}
function pu(e) {
	return e.kind === "subtitles" || e.kind === "captions";
}
function mu(e) {
	return e.uid ?? e.language;
}
function hu(e, t, n) {
	let r = n(e[t], t), i = 0;
	for (let a = 0; a <= t; a++) n(e[a], a) === r && (i += 1);
	return i > 1 ? `${r}#${i}` : r;
}
function gu(e, t) {
	return hu(e, t, (e, t) => e.language || e.id || e.label || `track-${t}`);
}
function _u(e, t) {
	return hu(e, t, (e, t) => e.language || e.id || `audio-${t}`);
}
function vu(e, t) {
	if (!e) return "";
	let n = Intl.DisplayNames;
	if (!n) return e;
	let r = t ? [t.replace(/_/g, "-"), "en"] : ["en"];
	try {
		return new n(r, { type: "language" }).of(e) ?? e;
	} catch {}
	try {
		return new n(["en"], { type: "language" }).of(e) ?? e;
	} catch {
		return e;
	}
}
function yu(e) {
	if (!e) return [];
	let t = fu(e.textTracks).filter(pu);
	return t.map((e, n) => {
		let r = gu(t, n);
		return {
			index: n,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || vu(e.language) || `Track ${n + 1}`,
			kind: e.kind,
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function bu(e) {
	let t = e?.audioTracks;
	if (!t) return [];
	let n = fu(t);
	return n.map((e, t) => {
		let r = _u(n, t);
		return {
			index: t,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || vu(e.language) || `Audio ${t + 1}`,
			kind: "audio",
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function xu(e, t) {
	if (!e || t == null) return null;
	let n = fu(e.textTracks).filter(pu);
	return n.find((e, r) => gu(n, r) === t) ?? null;
}
function Su(e, t) {
	return xu(e, t) != null;
}
function Cu(e, t) {
	if (!e) return;
	let n = fu(e.textTracks).filter(pu);
	n.forEach((e, r) => {
		try {
			e.mode = gu(n, r) === t ? "hidden" : "disabled";
		} catch {}
	});
}
function wu(e, t) {
	let n = e?.audioTracks;
	fu(n).forEach((e, n) => {
		try {
			e.enabled = n === t;
		} catch {}
	});
}
function Tu(e) {
	let t = e?.audioTracks;
	return fu(t).findIndex((e) => e.enabled);
}
var Eu = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0",
	lrm: "‎",
	rlm: "‏"
};
function Du(e) {
	try {
		return e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
	} catch {
		return "";
	}
}
function Ou(e) {
	return e.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (e, t) => {
		if (t[0] === "#") {
			let n = t[1]?.toLowerCase() === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
			return Number.isFinite(n) && Du(n) || e;
		}
		let n = t.toLowerCase();
		return Object.prototype.hasOwnProperty.call(Eu, n) ? Eu[n] : e;
	});
}
function ku(e) {
	return e ? e.replace(/<[^>]*>/g, "").split(/\r?\n/).map((e) => Ou(e).trim()).filter((e) => e.length > 0) : [];
}
function Au(e) {
	if (!e) return [];
	let t = fu(e.activeCues), n = [];
	for (let e of t) n.push(...ku(e.text));
	return n;
}
function ju(e, t) {
	return e - (Number.isFinite(t) ? t : 0);
}
function Mu(e, t) {
	if (!e || !Number.isFinite(t)) return [];
	let n = fu(e.cues), r = [];
	for (let e of n) {
		let { start: n, end: i } = e;
		typeof n == "number" && typeof i == "number" && n <= t && t < i && r.push(...ku(e.text));
	}
	return r;
}
var Nu = {
	sm: .75,
	md: 1,
	lg: 1.35,
	xl: 1.75
};
function Pu(e, t) {
	return {
		value: e,
		label: pn.player[t],
		key: `player.${t}`
	};
}
var Fu = [
	Pu("sm", "captionSizeSmall"),
	Pu("md", "captionSizeMedium"),
	Pu("lg", "captionSizeLarge"),
	Pu("xl", "captionSizeExtraLarge")
], Iu = [
	Pu("#ffffff", "captionColorWhite"),
	Pu("#ffd400", "captionColorYellow"),
	Pu("#66e0ff", "captionColorCyan"),
	Pu("#7cff7c", "captionColorGreen")
], Lu = [
	{
		value: "none",
		label: pn.player.off,
		key: "player.off"
	},
	Pu("semi", "captionBackgroundSemi"),
	Pu("solid", "captionBackgroundSolid")
], Ru = [
	Pu("none", "captionEdgeNone"),
	Pu("drop-shadow", "captionEdgeDropShadow"),
	Pu("outline", "captionEdgeOutline"),
	Pu("raised", "captionEdgeRaised")
];
function zu(e, t) {
	return e.map((e) => ({
		value: e.value,
		label: t(e.key)
	}));
}
function Bu(e, t, n) {
	if (e.labelKind === "generated") return t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	if (e.labelKind === "language") {
		let r = e.trackLanguage ?? e.language;
		return e.language === r ? vu(r, n) || e.label : t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	}
	return e.label;
}
function Vu(e) {
	switch (e) {
		case "semi": return "rgba(0, 0, 0, 0.6)";
		case "solid": return "#000000";
		default: return "transparent";
	}
}
function Hu(e) {
	switch (e) {
		case "drop-shadow": return "0 2px 6px rgba(0, 0, 0, 0.85)";
		case "outline": return "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 3px rgba(0, 0, 0, 0.9)";
		case "raised": return "1px 1px 0 rgba(0, 0, 0, 0.9), 2px 2px 3px rgba(0, 0, 0, 0.6)";
		default: return "none";
	}
}
function Uu(e) {
	return {
		"--cap-scale": String(Nu[e.size] ?? 1),
		"--cap-color": typeof e.textColor == "string" && ie(e.textColor) ? e.textColor : _e.textColor,
		"--cap-bg": Vu(e.background),
		"--cap-pad": e.background === "none" ? "0" : "0.12em 0.42em",
		"--cap-shadow": Hu(e.edge)
	};
}
// src/components/player/CaptionOverlay.vue
var Wu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: n }) {
		let i = t, s = qe(), c = r(() => s.subtitleOffset + s.audioOffset), l = S([]), u = S(0), d = r(() => i.lifted ? u.value : 0), f = r(() => ({
			...Uu(i.styleConfig),
			"--phlix-sub-offset": `${d.value}px`
		})), p = null;
		function m() {
			let e = i.controlsRoot;
			u.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function h() {
			p?.disconnect(), p = null;
		}
		function y() {
			h(), m();
			let e = i.controlsRoot;
			e && typeof ResizeObserver < "u" && (p = new ResizeObserver(() => m()), p.observe(e));
		}
		F(() => i.controlsRoot, y, { immediate: !0 }), v(h);
		let b = null, w = null, T = null;
		function E() {
			if (!b) return [];
			if (c.value === 0) return Au(b);
			let e = b.cues;
			if (!e || typeof e.length != "number") return Au(b);
			let t = i.video && typeof i.video.currentTime == "number" ? i.video.currentTime : 0;
			return Mu(b, ju(t, c.value));
		}
		let O = null;
		function k() {
			l.value = E();
		}
		function A() {
			O?.removeEventListener?.("timeupdate", k), O = null;
		}
		function j() {
			let e = i.video, t = c.value !== 0 && !!b && !!e && typeof e.addEventListener == "function";
			t && e && O !== e ? (A(), e.addEventListener("timeupdate", k), O = e) : !t && O && A(), l.value = E();
		}
		function M() {
			l.value = E();
		}
		function N() {
			T != null && (clearTimeout(T), T = null);
		}
		function P() {
			N(), T = setTimeout(() => {
				if (T = null, !b) return;
				Cu(i.video, i.language);
				let e = E();
				e.length && (l.value = e);
			}, 0);
		}
		function I() {
			N(), A(), b?.removeEventListener("cuechange", M), w?.removeEventListener("load", M), b = null, w = null;
		}
		function L(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		function R() {
			I(), Cu(i.video, i.language);
			let e = xu(i.video, i.language);
			if (e) {
				if (b = e, e.addEventListener("cuechange", M), l.value = E(), !l.value.length) {
					let t = L(i.video, e);
					t && t.readyState !== 2 && (w = t, t.addEventListener("load", M));
				}
				P(), j();
			} else l.value = [];
		}
		return F(() => [i.video, i.language], R, { immediate: !0 }), F(c, j), v(I), n({ lines: l }), (n, r) => l.value.length ? (x(), o("div", {
			key: 0,
			class: g(["player__captions", { "is-lifted": t.lifted }]),
			style: _(f.value)
		}, [(x(!0), o(e, null, C(l.value, (e, t) => (x(), o("p", {
			key: t,
			class: "player__caption-line"
		}, D(e), 1))), 128))], 6)) : a("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), Gu = ["aria-label", "aria-expanded"], Ku = ["aria-label"], qu = { class: "capmenu__head" }, Ju = { class: "capmenu__title" }, Yu = ["aria-label"], Xu = ["aria-checked", "tabindex"], Zu = { class: "capmenu__check" }, Qu = { class: "capmenu__optlabel" }, $u = [
	"aria-checked",
	"tabindex",
	"onClick"
], ed = { class: "capmenu__check" }, td = { class: "capmenu__optlabel" }, nd = { class: "capmenu__check" }, rd = { class: "capmenu__optlabel" }, id = { class: "capmenu__title capmenu__title--sub" }, ad = ["aria-label"], od = [
	"aria-checked",
	"tabindex",
	"onClick"
], sd = { class: "capmenu__check" }, cd = { class: "capmenu__optlabel" }, ld = { class: "capmenu__field" }, ud = { class: "capmenu__fieldlabel" }, dd = ["aria-label"], fd = ["aria-label"], pd = { class: "capmenu__stepvalue" }, md = ["aria-label"], hd = ["aria-label", "disabled"], gd = { class: "capmenu__field" }, _d = { class: "capmenu__fieldlabel" }, vd = ["aria-label"], yd = ["aria-label"], bd = { class: "capmenu__stepvalue" }, xd = ["aria-label"], Sd = ["aria-label", "disabled"], Cd = { class: "capmenu__title capmenu__title--sub" }, wd = { class: "capmenu__style" }, Td = { class: "capmenu__field" }, Ed = { class: "capmenu__fieldlabel" }, Dd = { class: "capmenu__field" }, Od = { class: "capmenu__fieldlabel" }, kd = { class: "capmenu__field" }, Ad = { class: "capmenu__fieldlabel" }, jd = { class: "capmenu__field" }, Md = { class: "capmenu__fieldlabel" }, Nd = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionsMenu",
	props: {
		tracks: { default: () => [] },
		audioTracks: { default: () => [] },
		activeAudio: { default: -1 },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"update:open",
		"select-audio",
		"add-subtitles"
	],
	setup(t, { emit: n }) {
		let c = t, l = n, d = qe(), p = Me(), { t: m } = J(), h = f("phlixConfig", null), _ = r(() => h?.locale ?? null), y = r(() => zu(Fu, m)), b = r(() => zu(Iu, m)), w = r(() => zu(Lu, m)), T = r(() => zu(Ru, m)), E = S(null), A = S(null), j = r(() => d.subtitleLang), M = r(() => c.tracks.some((e) => mu(e) === j.value)), N = r(() => M.value ? "captions" : "captions-off"), P = r(() => M.value ? c.tracks.findIndex((e) => mu(e) === j.value) + 1 : 0), I = r(() => c.activeAudio >= 0 ? c.activeAudio : 0);
		function L(e) {
			l("update:open", e);
		}
		function R() {
			L(!1);
		}
		function z(e) {
			d.setSubtitle(e), p.defaultSubtitleLang = e, p.subtitlePreferenceSet = !0;
		}
		function B(e) {
			l("select-audio", e);
		}
		function V() {
			l("add-subtitles"), R();
		}
		function H(e, t, n) {
			if (t === 0) return null;
			let r;
			switch (e.key) {
				case "ArrowDown":
				case "ArrowRight":
					r = (n + 1) % t;
					break;
				case "ArrowUp":
				case "ArrowLeft":
					r = (n - 1 + t) % t;
					break;
				case "Home":
					r = 0;
					break;
				case "End":
					r = t - 1;
					break;
				default: return null;
			}
			return e.preventDefault(), e.currentTarget.querySelectorAll("[role=\"radio\"]")[r]?.focus(), r;
		}
		function ee(e) {
			let t = H(e, c.tracks.length + 1, P.value);
			t !== null && z(t === 0 ? null : mu(c.tracks[t - 1]));
		}
		function U(e) {
			let t = H(e, c.audioTracks.length, I.value);
			t !== null && B(c.audioTracks[t].index);
		}
		function te(e) {
			p.captionStyle = {
				...p.captionStyle,
				size: e
			};
		}
		function ne(e) {
			p.captionStyle = {
				...p.captionStyle,
				textColor: String(e)
			};
		}
		function re(e) {
			p.captionStyle = {
				...p.captionStyle,
				background: e
			};
		}
		function ie(e) {
			p.captionStyle = {
				...p.captionStyle,
				edge: e
			};
		}
		function ae(e) {
			d.setSubtitleOffset(d.subtitleOffset + e * Ge);
		}
		function oe(e) {
			d.setAudioOffset(d.audioOffset + e * Ge);
		}
		function se() {
			d.setSubtitleOffset(0);
		}
		function ce() {
			d.setAudioOffset(0);
		}
		function le(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		wl(A, O(c, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function ue(e) {
			E.value && !E.value.contains(e.target) && R();
		}
		return F(() => c.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ue, !0) : document.removeEventListener("pointerdown", ue, !0));
		}, { immediate: !0 }), v(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ue, !0);
		}), (n, r) => (x(), o("div", {
			ref_key: "rootEl",
			ref: E,
			class: "capmenu"
		}, [s("button", {
			type: "button",
			class: g(["capmenu__btn", { "is-active": M.value }]),
			"aria-label": M.value ? k(m)("player.captionsOn") : k(m)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => L(!t.open)
		}, [u(Y, { name: N.value }, null, 8, ["name"])], 10, Gu), t.open ? (x(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: A,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": k(m)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			s("div", qu, [s("h3", Ju, D(k(m)("player.subtitles")), 1), u(ol, {
				name: "x",
				label: k(m)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": k(m)("player.subtitleTrack"),
				onKeydown: ee
			}, [s("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !M.value,
				tabindex: P.value === 0 ? 0 : -1,
				onClick: r[1] ||= (e) => z(null)
			}, [s("span", Zu, [M.value ? a("", !0) : (x(), i(Y, {
				key: 0,
				name: "check"
			}))]), s("span", Qu, D(k(m)("player.off")), 1)], 8, Xu), (x(!0), o(e, null, C(t.tracks, (e, t) => (x(), o("button", {
				key: k(mu)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": j.value === k(mu)(e),
				tabindex: P.value === t + 1 ? 0 : -1,
				onClick: (t) => z(k(mu)(e))
			}, [s("span", ed, [j.value === k(mu)(e) ? (x(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", td, D(k(Bu)(e, k(m), _.value)), 1)], 8, $u))), 128))], 40, Yu),
			s("button", {
				type: "button",
				class: "capmenu__add",
				onClick: V
			}, [s("span", nd, [u(Y, { name: "plus" })]), s("span", rd, D(k(m)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (x(), o(e, { key: 0 }, [s("h3", id, D(k(m)("player.audio")), 1), s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": k(m)("player.audioTrack"),
				onKeydown: U
			}, [(x(!0), o(e, null, C(t.audioTracks, (e) => (x(), o("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: I.value === e.index ? 0 : -1,
				onClick: (t) => B(e.index)
			}, [s("span", sd, [t.activeAudio === e.index ? (x(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", cd, D(k(Bu)(e, k(m), _.value)), 1)], 8, od))), 128))], 40, ad)], 64)) : a("", !0),
			s("div", ld, [s("span", ud, D(k(m)("player.subtitleDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": k(m)("player.subtitleDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayDecrease"),
					onClick: r[2] ||= (e) => ae(-1)
				}, "−", 8, fd),
				s("span", pd, D(k(m)("player.delayValue", { offset: le(k(d).subtitleOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayIncrease"),
					onClick: r[3] ||= (e) => ae(1)
				}, "+", 8, md),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": k(m)("player.delayReset"),
					disabled: k(d).subtitleOffset === 0,
					onClick: r[4] ||= (e) => se()
				}, "↺", 8, hd)
			], 8, dd)]),
			s("div", gd, [s("span", _d, D(k(m)("player.audioDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": k(m)("player.audioDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayDecrease"),
					onClick: r[5] ||= (e) => oe(-1)
				}, "−", 8, yd),
				s("span", bd, D(k(m)("player.delayValue", { offset: le(k(d).audioOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayIncrease"),
					onClick: r[6] ||= (e) => oe(1)
				}, "+", 8, xd),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": k(m)("player.delayReset"),
					disabled: k(d).audioOffset === 0,
					onClick: r[7] ||= (e) => ce()
				}, "↺", 8, Sd)
			], 8, vd)]),
			s("h3", Cd, D(k(m)("player.captionStyle")), 1),
			s("div", wd, [
				s("div", Td, [s("span", Ed, D(k(m)("player.size")), 1), u(lu, {
					"model-value": k(p).captionStyle.size,
					options: y.value,
					label: k(m)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", Dd, [s("span", Od, D(k(m)("player.color")), 1), u(lu, {
					"model-value": k(p).captionStyle.textColor,
					options: b.value,
					label: k(m)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", kd, [s("span", Ad, D(k(m)("player.background")), 1), u(lu, {
					"model-value": k(p).captionStyle.background,
					options: w.value,
					label: k(m)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", jd, [s("span", Md, D(k(m)("player.edge")), 1), u(lu, {
					"model-value": k(p).captionStyle.edge,
					options: T.value,
					label: k(m)("player.captionEdge"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, Ku)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Pd = ["aria-labelledby"], Fd = {
	key: 0,
	class: "phlix-modal__header"
}, Id = ["id"], Ld = { class: "phlix-modal__body" }, Rd = {
	key: 1,
	class: "phlix-modal__footer"
}, zd = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Modal",
	props: {
		modelValue: { type: Boolean },
		title: {},
		dismissible: {
			type: Boolean,
			default: !0
		},
		hideClose: {
			type: Boolean,
			default: !1
		},
		size: { default: "md" }
	},
	emits: ["update:modelValue", "close"],
	setup(e, { emit: c }) {
		let { t: l } = J(), d = e, f = c, p = r(() => d.modelValue), m = S(null), h = A();
		function _() {
			f("update:modelValue", !1), f("close");
		}
		function v() {
			d.dismissible && _();
		}
		return wl(m, p, { onEscape: () => d.dismissible ? (_(), !0) : !1 }), (r, c) => (x(), i(t, { to: "body" }, [u(n, { name: "phlix-modal" }, {
			default: I(() => [e.modelValue ? (x(), o("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: z(v, ["self"])
			}, [s("div", {
				ref_key: "panelEl",
				ref: m,
				class: g(["phlix-modal__panel", `phlix-modal__panel--${e.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? k(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (x(), o("header", Fd, [e.title ? (x(), o("h2", {
					key: 0,
					id: k(h),
					class: "phlix-modal__title"
				}, D(e.title), 9, Id)) : a("", !0), e.hideClose ? a("", !0) : (x(), i(ol, {
					key: 1,
					name: "x",
					label: k(l)("common.close"),
					size: "sm",
					class: "phlix-modal__close",
					onClick: _
				}, null, 8, ["label"]))])) : a("", !0),
				s("div", Ld, [w(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (x(), o("footer", Rd, [w(r.$slots, "footer", {}, void 0, !0)])) : a("", !0)
			], 10, Pd)], 32)) : a("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-e2d15186"]]), Bd = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], Vd = {
	key: 0,
	class: "phlix-btn__spinner"
}, Hd = { class: "phlix-btn__label" }, Ud = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Button",
	props: {
		variant: { default: "solid" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		block: {
			type: Boolean,
			default: !1
		},
		leftIcon: {},
		rightIcon: {}
	},
	setup(e) {
		let t = e, n = S(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function c(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let l = null;
		return y(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", c, !0), l = e);
		}), v(() => {
			l?.removeEventListener("submit", c, !0), l = null;
		}), (t, c) => (x(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: g(["phlix-btn", [
				`phlix-btn--${e.variant}`,
				`phlix-btn--${e.size}`,
				{
					"phlix-btn--block": e.block,
					"is-loading": e.loading
				}
			]]),
			disabled: e.disabled || void 0,
			"aria-disabled": e.loading || void 0,
			"aria-busy": e.loading || void 0,
			onClick: r
		}, [
			e.loading ? (x(), o("span", Vd, [u(Y, { name: "spinner" })])) : a("", !0),
			e.leftIcon && !e.loading ? (x(), i(Y, {
				key: 1,
				name: e.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0),
			s("span", Hd, [w(t.$slots, "default", {}, void 0, !0)]),
			e.rightIcon ? (x(), i(Y, {
				key: 2,
				name: e.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0)
		], 10, Bd));
	}
}), [["__scopeId", "data-v-6b86684a"]]), Wd = [
	"disabled",
	"aria-label",
	"aria-pressed"
], Gd = { class: "phlix-chip__label" }, Kd = ["disabled", "aria-label"], qd = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Chip",
	props: {
		selected: {
			type: Boolean,
			default: void 0
		},
		removable: {
			type: Boolean,
			default: !1
		},
		icon: {},
		size: { default: "sm" },
		disabled: {
			type: Boolean,
			default: !1
		},
		removeLabel: {},
		ariaLabel: {}
	},
	emits: [
		"update:selected",
		"click",
		"remove"
	],
	setup(e, { emit: t }) {
		let { t: n } = J(), r = e, c = t;
		function l() {
			r.disabled || (r.selected !== void 0 && c("update:selected", !r.selected), c("click"));
		}
		return (t, r) => (x(), o("span", { class: g(["phlix-chip", [`phlix-chip--${e.size}`, {
			"is-selected": e.selected,
			"is-disabled": e.disabled
		}]]) }, [s("button", {
			type: "button",
			class: "phlix-chip__main",
			disabled: e.disabled,
			"aria-label": e.ariaLabel,
			"aria-pressed": e.selected === void 0 ? void 0 : e.selected,
			onClick: l
		}, [e.icon ? (x(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-chip__icon"
		}, null, 8, ["name"])) : a("", !0), s("span", Gd, [w(t.$slots, "default", {}, void 0, !0)])], 8, Wd), e.removable ? (x(), o("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: e.disabled,
			"aria-label": e.removeLabel ?? k(n)("itemActions.remove"),
			onClick: r[0] ||= (e) => c("remove")
		}, [u(Y, { name: "x" })], 8, Kd)) : a("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]), Jd = ["aria-label"], Yd = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(e) {
		let t = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		};
		function n(e) {
			return Object.prototype.hasOwnProperty.call(t, e);
		}
		let i = e, { t: a } = J(), s = r(() => i.size === void 0 ? void 0 : typeof i.size == "number" ? `${i.size}px` : n(i.size) ? t[i.size] : i.size);
		return (t, n) => (x(), o("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": e.label ?? k(a)("common.loading"),
			style: _(s.value ? { fontSize: s.value } : void 0)
		}, [u(Y, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, Jd));
	}
}), [["__scopeId", "data-v-cff964ac"]]), Xd = ["role", "aria-label"], Zd = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Badge",
	props: {
		tone: { default: "neutral" },
		size: { default: "sm" },
		mono: {
			type: Boolean,
			default: !1
		},
		icon: {},
		label: {}
	},
	setup(e) {
		return (t, n) => (x(), o("span", {
			class: g(["phlix-badge", [
				`phlix-badge--${e.tone}`,
				`phlix-badge--${e.size}`,
				{ "phlix-badge--mono": e.mono }
			]]),
			role: e.label ? "img" : void 0,
			"aria-label": e.label
		}, [e.icon ? (x(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-badge__icon"
		}, null, 8, ["name"])) : a("", !0), w(t.$slots, "default", {}, void 0, !0)], 10, Xd));
	}
}), [["__scopeId", "data-v-1e0d86a2"]]), Qd = {
	class: "phlix-empty",
	role: "status"
}, $d = { class: "phlix-empty__icon" }, ef = { class: "phlix-empty__title" }, tf = {
	key: 0,
	class: "phlix-empty__desc"
}, nf = {
	key: 1,
	class: "phlix-empty__actions"
}, rf = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {}
	},
	setup(e) {
		return (t, n) => (x(), o("div", Qd, [
			s("span", $d, [u(Y, { name: e.icon }, null, 8, ["name"])]),
			s("h3", ef, D(e.title), 1),
			e.description || t.$slots.default ? (x(), o("p", tf, [w(t.$slots, "default", {}, () => [l(D(e.description), 1)], !0)])) : a("", !0),
			t.$slots.actions ? (x(), o("div", nf, [w(t.$slots, "actions", {}, void 0, !0)])) : a("", !0)
		]));
	}
}), [["__scopeId", "data-v-1790dcf5"]]), af = { class: "subsearch" }, of = { class: "subsearch__langs" }, sf = { class: "subsearch__legend" }, cf = { class: "subsearch__chips" }, lf = { class: "subsearch__actions" }, uf = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, df = {
	key: 2,
	class: "subsearch__prompt"
}, ff = {
	key: 3,
	class: "subsearch__list"
}, pf = { class: "subsearch__meta" }, mf = { class: "subsearch__release" }, hf = { class: "subsearch__signals" }, gf = { class: "subsearch__provider" }, _f = ["aria-label"], vf = {
	key: 2,
	class: "subsearch__stat"
}, yf = {
	key: 3,
	class: "subsearch__stat"
}, bf = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SubtitleSearch",
	props: {
		open: {
			type: Boolean,
			default: !1
		},
		mediaId: {},
		apiBase: { default: "" },
		preferredLangs: { default: () => [] },
		client: { default: void 0 }
	},
	emits: ["update:open", "added"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = nr(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), _ = [
			"en",
			"es",
			"fr",
			"de",
			"it",
			"pt",
			"nl",
			"ru",
			"ja",
			"ko",
			"zh",
			"ar"
		], v = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of [...c.preferredLangs, ..._]) {
				let r = (n || "").toLowerCase();
				r && !e.has(r) && (e.add(r), t.push(r));
			}
			return t;
		}), y = S(/* @__PURE__ */ new Set());
		function b() {
			let e = /* @__PURE__ */ new Set();
			for (let t of c.preferredLangs) {
				let n = (t || "").toLowerCase();
				n && e.add(n);
			}
			e.size === 0 && e.add("en"), y.value = e;
		}
		function w(e) {
			let t = new Set(y.value);
			t.has(e) ? t.delete(e) : t.add(e), y.value = t;
		}
		let T = S(!1), E = S(!1), O = S([]), A = S(/* @__PURE__ */ new Set()), j = S(/* @__PURE__ */ new Set());
		function M(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let N = r(() => [...O.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), P = r(() => y.value.size > 0 && !T.value);
		function L() {
			return c.client ?? new tr({ baseUrl: c.apiBase ?? "" });
		}
		async function R() {
			if (P.value) {
				T.value = !0, E.value = !0;
				try {
					O.value = await L().searchSubtitles(c.mediaId, [...y.value]);
				} catch {
					O.value = [], m.error(p("player.subtitleSearchError"));
				} finally {
					T.value = !1;
				}
			}
		}
		function z() {
			d("update:open", !1);
		}
		function B(e) {
			if (e instanceof it) {
				if (e.status === 429) {
					let t = e.body && typeof e.body == "object" ? e.body : {}, n = typeof t.downloadsRemaining == "number" ? t.downloadsRemaining : null, r = typeof t.resetTimeUtc == "string" ? t.resetTimeUtc : null;
					r ? m.warning(p("player.subtitleQuotaReset", { time: V(r) })) : n === null ? m.warning(p("player.subtitleQuota")) : m.warning(p("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (e.status === 404) {
					m.error(p("player.subtitleAddNotFound"));
					return;
				}
			}
			m.error(p("player.subtitleAddError"));
		}
		function V(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function H(e) {
			let t = M(e);
			if (A.value.has(t) || j.value.has(t)) return;
			let n = new Set(A.value);
			n.add(t), A.value = n;
			try {
				let n = Lc([(await L().downloadSubtitle(c.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(j.value);
				r.add(t), j.value = r;
				let i = vu(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && d("added", n);
			} catch (e) {
				B(e);
			} finally {
				let e = new Set(A.value);
				e.delete(t), A.value = e;
			}
		}
		return F(() => c.open, (e) => {
			e && (b(), O.value = [], E.value = !1, T.value = !1, A.value = /* @__PURE__ */ new Set(), j.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (n, r) => (x(), i(zd, {
			"model-value": t.open,
			title: k(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": r[0] ||= (e) => d("update:open", e)
		}, {
			footer: I(() => [u(Ud, {
				variant: "ghost",
				onClick: z
			}, {
				default: I(() => [l(D(k(p)("common.close")), 1)]),
				_: 1
			})]),
			default: I(() => [s("div", af, [
				s("fieldset", of, [s("legend", sf, D(k(p)("player.subtitleSearchLanguages")), 1), s("div", cf, [(x(!0), o(e, null, C(v.value, (e) => (x(), i(qd, {
					key: e,
					selected: y.value.has(e),
					size: "md",
					"aria-label": k(vu)(e, g.value),
					"onUpdate:selected": (t) => w(e)
				}, {
					default: I(() => [l(D(k(vu)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				s("div", lf, [u(Ud, {
					variant: "solid",
					"left-icon": "search",
					loading: T.value,
					disabled: !P.value,
					onClick: R
				}, {
					default: I(() => [l(D(k(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				T.value ? (x(), o("div", uf, [u(Yd, { label: k(p)("player.subtitleSearching") }, null, 8, ["label"]), s("span", null, D(k(p)("player.subtitleSearching")), 1)])) : E.value && N.value.length === 0 ? (x(), i(rf, {
					key: 1,
					icon: "captions",
					title: k(p)("player.subtitleSearchEmpty"),
					description: k(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : E.value ? (x(), o("ul", ff, [(x(!0), o(e, null, C(N.value, (e) => (x(), o("li", {
					key: M(e),
					class: "subsearch__item"
				}, [s("div", pf, [s("p", mf, D(e.releaseName || e.provider), 1), s("div", hf, [
					u(Zd, {
						tone: "neutral",
						size: "sm"
					}, {
						default: I(() => [l(D(k(vu)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (x(), i(Zd, {
						key: 0,
						tone: "info",
						size: "sm",
						label: k(p)("player.subtitleHearingImpairedFull")
					}, {
						default: I(() => [l(D(k(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : a("", !0),
					s("span", gf, D(e.provider), 1),
					e.rating > 0 ? (x(), o("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": k(p)("player.subtitleRating", { rating: e.rating })
					}, [u(Y, { name: "star" }), l(" " + D(e.rating), 1)], 8, _f)) : a("", !0),
					e.downloadCount > 0 ? (x(), o("span", vf, D(k(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : a("", !0),
					e.fps ? (x(), o("span", yf, D(k(p)("player.subtitleFps", { fps: e.fps })), 1)) : a("", !0)
				])]), u(Ud, {
					variant: "outline",
					size: "sm",
					"left-icon": j.value.has(M(e)) ? "check" : "plus",
					loading: A.value.has(M(e)),
					disabled: A.value.has(M(e)) || j.value.has(M(e)),
					"aria-label": k(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => H(e)
				}, {
					default: I(() => [l(D(A.value.has(M(e)) ? k(p)("player.subtitleAdding") : k(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (x(), o("p", df, D(k(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), xf = 32, Sf = 18, Cf = 250, wf = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function Tf(e, t, n, r, i, a, o) {
	let s = Math.max(0, Math.min(t, Math.floor(r))), c = Math.max(0, Math.min(n, Math.floor(i))), l = Math.max(s, Math.min(t, Math.ceil(a))), u = Math.max(c, Math.min(n, Math.ceil(o))), d = 0, f = 0, p = 0, m = 0;
	for (let n = c; n < u; n++) for (let r = s; r < l; r++) {
		let i = (n * t + r) * 4;
		d += e[i], f += e[i + 1], p += e[i + 2], m++;
	}
	return m === 0 ? {
		r: 0,
		g: 0,
		b: 0
	} : {
		r: wf(d / m),
		g: wf(f / m),
		b: wf(p / m)
	};
}
function Ef(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: Tf(e, t, n, 0, 0, r, n),
		right: Tf(e, t, n, t - r, 0, t, n),
		center: Tf(e, t, n, 0, 0, t, n)
	};
}
function Df({ r: e, g: t, b: n }) {
	return `rgb(${e}, ${t}, ${n})`;
}
function Of({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var kf = (e) => `${Math.round(e * 1e3) / 10}%`;
function Af(e, t = 1) {
	return jf(e, t).map((e) => `radial-gradient(${kf(e.rx)} ${kf(e.ry)} at ${kf(e.cx)} ${kf(e.cy)}, ${Of(e.color, e.alpha)}, transparent ${kf(e.stop)})`).join(", ");
}
function jf(e, t = 1) {
	let n = (e) => {
		let n = e * t;
		return n < 0 ? 0 : n > 1 ? 1 : n;
	};
	return [
		{
			cx: .12,
			cy: .3,
			rx: .4,
			ry: .6,
			color: e.left,
			alpha: n(.55),
			stop: .7
		},
		{
			cx: .88,
			cy: .7,
			rx: .45,
			ry: .55,
			color: e.right,
			alpha: n(.5),
			stop: .7
		},
		{
			cx: .5,
			cy: .5,
			rx: .5,
			ry: .5,
			color: e.center,
			alpha: n(.3),
			stop: .75
		}
	];
}
function Mf(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, Of(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function Nf(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function Pf(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var Ff = ["width", "height"], If = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "AmbientCanvas",
	props: {
		video: { default: null },
		enabled: {
			type: Boolean,
			default: !0
		},
		playing: {
			type: Boolean,
			default: !1
		},
		reducedMotion: {
			type: Boolean,
			default: !1
		},
		intensity: { default: 1 }
	},
	setup(e, { expose: t }) {
		let n = e, i = S(!1), a = null;
		function c() {
			i.value = Pf(a);
		}
		let l = r(() => n.enabled && !n.reducedMotion && !i.value), u = r(() => Math.min(1, .85 * Math.max(0, n.intensity))), d = S(null), f = S(!1), p = S(null), m = null, h = null, b = !1;
		function C(e) {
			if (b || typeof document > "u") return !1;
			try {
				if (!h && (m = document.createElement("canvas"), m.width = 112, m.height = 72, h = m.getContext("2d"), !h)) throw Error("no 2d context");
				Mf(h, jf(e));
				let t = m;
				if (!t) throw Error("glow canvas missing");
				let n = p.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return Nf(t, r), !0;
			} catch {
				return b = !0, h = null, m = null, !1;
			}
		}
		let w = null, T = null, E = !1, D = !1;
		function O() {
			if (E) return T;
			if (D || typeof document > "u") return D = !0, null;
			w = document.createElement("canvas"), w.width = 32, w.height = 18;
			try {
				T = w.getContext("2d", { willReadFrequently: !0 });
			} catch {
				T = null;
			}
			return T ? (E = !0, T) : (D = !0, null);
		}
		function A() {
			let e = n.video;
			if (!l.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = O();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = Ef(n, 32, 18);
				C(r) ? (f.value = !0, d.value = null) : (f.value = !1, d.value = Af(r));
			} catch {
				D = !0, d.value = null, f.value = !1;
			}
		}
		function j(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let M = null, N = null, P = null, I = 0, L = !1;
		function R(e) {
			N = e, M = e.requestVideoFrameCallback(z);
		}
		function z(e) {
			if (!L) return;
			e - I >= 250 && (I = e, A());
			let t = n.video;
			j(t) && R(t);
		}
		function B() {
			if (L || !l.value || !n.video) return;
			let e = n.video;
			j(e) ? (L = !0, I = 0, R(e)) : (A(), D || (L = !0, P = setInterval(A, 250)));
		}
		function V() {
			L = !1, M != null && N && N.cancelVideoFrameCallback(M), M = null, N = null, P != null && (clearInterval(P), P = null);
		}
		F(() => [
			l.value,
			n.playing,
			n.video
		], ([e, t]) => {
			V(), e && t && B();
		}, { immediate: !0 }), y(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				a = e, c(), a.addEventListener?.("chargingchange", c), a.addEventListener?.("levelchange", c);
			}).catch(() => {});
		}), v(() => {
			V(), a?.removeEventListener?.("chargingchange", c), a?.removeEventListener?.("levelchange", c);
		});
		let H = r(() => {
			let e = { opacity: String(u.value) };
			return !f.value && d.value && (e.background = d.value), e;
		});
		return t({ sampleNow: A }), (e, t) => (x(), o("div", {
			class: g(["player__ambient", {
				"is-active": l.value,
				"is-bitmap": l.value && f.value
			}]),
			style: _(l.value ? H.value : void 0),
			"aria-hidden": "true"
		}, [s("canvas", {
			ref_key: "overlayRef",
			ref: p,
			class: "player__ambient-overlay",
			width: k(112),
			height: k(72),
			"aria-hidden": "true"
		}, null, 8, Ff)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), Lf = ["aria-label"], Rf = { class: "resume__label" }, zf = { class: "resume__time numeric" }, Bf = { class: "resume__actions" }, Vf = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: i } = J(), a = r(() => i("player.resumeFrom").split("{time}"));
		return (t, r) => (x(), o("div", {
			class: "resume",
			role: "region",
			"aria-label": k(i)("player.resumePlayback")
		}, [s("p", Rf, [
			l(D(a.value[0]), 1),
			s("span", zf, D(k(sc)(e.seconds)), 1),
			l(D(a.value[1]), 1)
		]), s("div", Bf, [s("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: r[0] ||= (e) => n("resume")
		}, [u(Y, { name: "play" }), s("span", null, D(k(i)("player.resume")), 1)]), s("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: r[1] ||= (e) => n("restart")
		}, [u(Y, { name: "rewind" }), s("span", null, D(k(i)("player.startOver")), 1)])])], 8, Lf));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), Hf = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], Uf = [
	"mkv",
	"avi",
	"wmv",
	"flv",
	"ts",
	"m2ts",
	"mts",
	"mpg",
	"mpeg",
	"vob",
	"divx",
	"3gp",
	"rmvb"
], Wf = new Set(Uf);
function Gf(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function Kf(...e) {
	return e.some((e) => Wf.has(Gf(e)));
}
function qf(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function Jf(e) {
	return e?.error?.code === 2;
}
var Yf = 3e4;
function Xf(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && ip.get(t) === "hevc";
}
function Zf(e) {
	let t = { forceTranscode: "1" };
	return Xf(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Qf(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
var $f = 8, ep = 15, tp = 2 * Math.PI * 15;
function np(e, t, n = tp) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var rp = /* @__PURE__ */ new Map([
	["aac", "mp4a.40.2"],
	["aac-latm", "mp4a.40.2"],
	["ac3", "ac-3"],
	["eac3", "ec-3"],
	["ec3", "ec-3"],
	["dts", "dtsc"],
	["dtshd", "dtshd"],
	["mp3", "mp4a.40.34"],
	["opus", "opus"],
	["vorbis", "vorbis"],
	["flac", "flac"],
	["truehd", "mlp"]
]), ip = /* @__PURE__ */ new Map([
	["h264", "h264"],
	["avc", "h264"],
	["avc1", "h264"],
	["x264", "h264"],
	["hevc", "hevc"],
	["h265", "hevc"],
	["hvc1", "hevc"],
	["hev1", "hevc"],
	["x265", "hevc"],
	["av1", "av1"],
	["av01", "av1"],
	["vp9", "vp9"],
	["vp09", "vp9"],
	["vp8", "vp8"],
	["vp08", "vp8"],
	["theora", "theora"]
]), ap = /* @__PURE__ */ new Set(["h264"]), op = /* @__PURE__ */ new Map([
	["hevc", [
		"hvc1.1.6.L93.B0",
		"hvc1.1.4.L120.90",
		"hev1.1.4.L120.90",
		"hvc1.1.4.L120"
	]],
	["av1", ["av01.0.08M.08", "av01.0.05M.08"]],
	["vp9", ["vp09.00.10.08", "vp9"]],
	["vp8", ["vp8"]],
	["theora", ["theora"]]
]);
function sp(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = ip.get(t);
	return n === void 0 ? "transcode" : ap.has(n) ? "direct" : "probe";
}
function cp(e) {
	if (!Array.isArray(e)) return "";
	for (let t of e) {
		if (typeof t != "object" || !t) continue;
		let e = t, n = e.stream_type ?? e.streamType;
		if (typeof n != "string" || n.trim().toLowerCase() !== "video") continue;
		let r = typeof e.codec == "string" ? e.codec.trim() : "";
		if (r !== "") return r;
	}
	return "";
}
var lp = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function up(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return lp.get(t) ?? "video/mp4";
}
function dp(e, t = "video/mp4") {
	let n = rp.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function fp(e, t = "video/mp4") {
	if (!e) return !0;
	let n = dp(e, t);
	if (!n) return !1;
	if (typeof navigator < "u" && typeof navigator.mediaCapabilities?.decodingInfo == "function") try {
		return (await navigator.mediaCapabilities.decodingInfo({
			type: "media-source",
			video: {
				contentType: t,
				width: 1920,
				height: 1080,
				bitrate: 1e7,
				framerate: 30
			},
			audio: {
				contentType: n,
				channels: 6,
				bitrate: 384e3,
				samplerate: 48e3
			}
		})).supported;
	} catch {}
	if (typeof document < "u") {
		let e = document.createElement("video").canPlayType(n);
		return e === "probably" || e === "maybe";
	}
	return !1;
}
async function pp(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = ip.get(n), i = r === void 0 ? void 0 : op.get(r);
	if (!i || i.length === 0 || typeof navigator > "u") return !1;
	let a = navigator.mediaCapabilities;
	if (a && typeof a.decodingInfo == "function") try {
		if ((await a.decodingInfo({
			type: "media-source",
			video: {
				contentType: `${t}; codecs="${i[0]}"`,
				width: 3840,
				height: 2160,
				bitrate: 5e7,
				framerate: 60
			}
		})).supported) return !0;
	} catch {}
	if (typeof document < "u") {
		let e = document.createElement("video");
		for (let n of i) {
			let r = e.canPlayType(`${t}; codecs="${n}"`);
			if (r === "probably" || r === "maybe") return !0;
		}
	}
	return !1;
}
async function mp(e, t, n = "") {
	if (Kf(...e)) return !0;
	let r = e.map((e) => Gf(e)).find((e) => Hf.includes(e)) ?? "";
	if (!Hf.includes(r)) return !1;
	let i = up(r), a = sp(n);
	if (a === "transcode" || a === "probe" && !await pp(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await fp(e.codec, i)) return !0;
	}
	return !1;
}
// src/utils/imageSrc.ts
function hp(e) {
	return e.length > 1 && e[0] === "/" && e[1] !== "/" && e[1] !== "\\";
}
function gp(e, t) {
	if (typeof t != "string" || t === "" || !hp(t)) return t;
	let n = e.replace(/\/+$/, "");
	return n === "" ? t : n + t;
}
function _p(e, t) {
	if (typeof t != "string" || t.trim() === "") return t;
	let n = [];
	for (let r of t.split(",")) {
		let t = r.trim();
		if (t === "") continue;
		let i = t.search(/\s/), a = i === -1 ? t : t.slice(0, i), o = i === -1 ? "" : t.slice(i);
		n.push(String(gp(e, a)) + o);
	}
	return n.length > 0 ? n.join(", ") : t;
}
// src/composables/useImageSrc.ts
function vp() {
	let e = mr();
	return {
		imgSrc: (t) => gp(e.value, t),
		imgSrcset: (t) => _p(e.value, t)
	};
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var yp = ["aria-label"], bp = ["src"], xp = { class: "upnext__body" }, Sp = { class: "upnext__eyebrow" }, Cp = { class: "upnext__title" }, wp = {
	key: 0,
	class: "upnext__cd numeric"
}, Tp = { class: "upnext__actions" }, Ep = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, Dp = ["r"], Op = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], kp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "UpNext",
	props: {
		media: {},
		remaining: { default: 0 },
		total: { default: 0 },
		counting: {
			type: Boolean,
			default: !1
		},
		posterUrl: { default: void 0 }
	},
	emits: ["play-now", "cancel"],
	setup(e, { emit: t }) {
		let { t: n } = J(), { imgSrc: i } = vp(), c = e, l = t, d = r(() => c.posterUrl ?? c.media.poster_url ?? null), f = r(() => np(c.remaining, c.total));
		return (t, r) => (x(), o("aside", {
			class: "upnext",
			role: "region",
			"aria-label": k(n)("player.upNext")
		}, [
			d.value ? (x(), o("img", {
				key: 0,
				class: "upnext__thumb",
				src: k(i)(d.value),
				alt: "",
				loading: "lazy"
			}, null, 8, bp)) : a("", !0),
			s("div", xp, [
				s("p", Sp, D(k(n)("player.upNext")), 1),
				s("h4", Cp, D(e.media.name), 1),
				e.counting ? (x(), o("p", wp, D(e.remaining > 0 ? k(n)("player.startsIn", { count: e.remaining }) : k(n)("player.startingNow")), 1)) : a("", !0),
				s("div", Tp, [s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: r[0] ||= (e) => l("play-now")
				}, [u(Y, { name: "play" }), s("span", null, D(k(n)("player.playNow")), 1)]), s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: r[1] ||= (e) => l("cancel")
				}, D(k(n)("player.cancel")), 1)])
			]),
			e.counting ? (x(), o("svg", Ep, [s("circle", {
				cx: "18",
				cy: "18",
				r: k(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, Dp), s("circle", {
				cx: "18",
				cy: "18",
				r: k(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": k(tp),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, Op)])) : a("", !0)
		], 8, yp));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Ap = {
	class: "transcode",
	role: "alert"
}, jp = { class: "transcode__card" }, Mp = { class: "transcode__heading" }, Np = { class: "transcode__body" }, Pp = { class: "transcode__actions" }, Fp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = J();
		return (t, i) => (x(), o("div", Ap, [s("div", jp, [
			u(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			s("h3", Mp, D(k(r)("player.transcodeHeading")), 1),
			s("p", Np, D(e.title ? k(r)("player.transcodeBodyTitled", { title: e.title }) : k(r)("player.transcodeBodyUntitled")), 1),
			s("div", Pp, [s("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [u(Y, { name: "refresh" }), s("span", null, D(k(r)("common.retry")), 1)]), s("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, D(k(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), Ip = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, Lp = { class: "prep__card" }, Rp = { class: "prep__heading" }, zp = { class: "prep__body" }, Bp = ["aria-label", "aria-valuenow"], Vp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = J(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (x(), o("div", Ip, [s("div", Lp, [
			u(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			s("h3", Rp, D(k(n)("player.transcodePreparingHeading")), 1),
			s("p", zp, D(e.title ? k(n)("player.transcodePreparingTitled", { title: e.title }) : k(n)("player.transcodePreparingUntitled")), 1),
			s("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": k(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [s("div", {
				class: "prep__bar-fill",
				style: _({ width: r() + "%" })
			}, null, 4)], 8, Bp),
			s("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, D(k(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), Hp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SkipButton",
	props: {
		position: {},
		introMarker: {},
		outroMarker: {}
	},
	emits: ["skip"],
	setup(e, { emit: t }) {
		let c = e, l = t, { t: d } = J();
		function f(e, t) {
			return !!t && t.end > t.start && e >= t.start && e < t.end;
		}
		let p = r(() => f(c.position, c.introMarker) ? {
			label: d("player.skipIntro"),
			target: c.introMarker.end
		} : f(c.position, c.outroMarker) ? {
			label: d("player.skipOutro"),
			target: c.outroMarker.end
		} : null);
		function m() {
			p.value && l("skip", p.value.target);
		}
		return (e, t) => (x(), i(n, { name: "skip" }, {
			default: I(() => [p.value ? (x(), o("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: z(m, ["stop"])
			}, [s("span", null, D(p.value.label), 1), u(Y, { name: "skip-forward" })])) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), Up = ["aria-label"], Wp = ["onClick"], Gp = { class: "skip-controls__label" }, Kp = 5, qp = 30, Jp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SkipControls",
	props: {
		position: {},
		markers: {}
	},
	emits: ["skip"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J();
		function d(e) {
			return e / 1e3;
		}
		function f(e, t) {
			return t >= d(e.endMs);
		}
		function p(e, t) {
			if (f(e, t)) return !1;
			let n = d(e.startMs), r = n - Kp, i = n + qp;
			return t >= r && t < i;
		}
		let m = [
			"intro",
			"outro",
			"credits"
		];
		function h(e) {
			return m.includes(e);
		}
		function g(e) {
			return h(e.type);
		}
		function _(e) {
			switch (e) {
				case "intro": return l("player.skipIntro");
				case "outro": return l("player.skipOutro");
				case "credits": return l("player.skipLabelSkipCredits");
			}
		}
		let v = r(() => Math.floor(i.position)), y = r(() => !i.markers || i.markers.length === 0 ? [] : i.markers.filter(g).sort((e, t) => e.startMs - t.startMs)), b = r(() => y.value.filter((e) => p(e, v.value)));
		function S(e) {
			c("skip", d(e.startMs));
		}
		return (t, n) => b.value.length > 0 ? (x(), o("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": k(l)("player.skipControls")
		}, [(x(!0), o(e, null, C(b.value, (e) => (x(), o("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: z((t) => S(e), ["stop"])
		}, [s("span", Gp, D(_(e.type)), 1), u(Y, { name: "skip-forward" })], 8, Wp))), 128))], 8, Up)) : a("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), Yp = ["aria-label", "aria-expanded"], Xp = ["aria-label"], Zp = { class: "chapterlist__head" }, Qp = { class: "chapterlist__title" }, $p = ["aria-label"], em = ["onClick"], tm = { class: "chapterlist__index" }, nm = { class: "chapterlist__name" }, rm = { class: "chapterlist__meta" }, im = { class: "chapterlist__time" }, am = {
	key: 0,
	class: "chapterlist__duration"
}, om = {
	key: 1,
	class: "chapterlist__empty"
}, sm = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ChapterList",
	props: {
		chapters: { default: () => [] },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "seek"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J();
		function d() {
			c("update:open", !1);
		}
		function f() {
			c("update:open", !i.open);
		}
		let p = r(() => i.chapters.map((e, t) => {
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = sc(e.start), a;
			return e.end != null && e.end > e.start && (a = sc(e.end - e.start)), {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), m = S(null), h = S(null);
		wl(h, O(i, "open"), {
			lockScroll: !1,
			onEscape: () => (d(), !0)
		});
		function _(e) {
			m.value && !m.value.contains(e.target) && d();
		}
		F(() => i.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", _, !0) : document.removeEventListener("pointerdown", _, !0));
		}), v(() => {
			document.removeEventListener("pointerdown", _, !0);
		});
		function y(e) {
			c("seek", e.start), d();
		}
		return (n, r) => (x(), o("div", {
			ref_key: "rootEl",
			ref: m,
			class: "chapterlist"
		}, [s("button", {
			type: "button",
			class: g(["chapterlist__btn player__iconbtn", { "is-active": t.open }]),
			"aria-label": k(l)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: f
		}, [u(Y, { name: "list" })], 10, Yp), t.open ? (x(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": k(l)("player.chapterList"),
			tabindex: "-1"
		}, [s("div", Zp, [s("h3", Qp, D(k(l)("player.chapters")), 1), u(ol, {
			name: "x",
			label: k(l)("common.close"),
			size: "sm",
			onClick: d
		}, null, 8, ["label"])]), p.value.length > 0 ? (x(), o("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": k(l)("player.chapterList")
		}, [(x(!0), o(e, null, C(p.value, (e) => (x(), o("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [s("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => y(e.chapter)
		}, [
			s("span", tm, D(e.index), 1),
			s("span", nm, D(e.label), 1),
			s("span", rm, [s("span", im, D(e.startLabel), 1), e.durationLabel ? (x(), o("span", am, "· " + D(e.durationLabel), 1)) : a("", !0)])
		], 8, em)]))), 128))], 8, $p)) : (x(), o("p", om, D(k(l)("player.noChapters")), 1))], 8, Xp)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), cm = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, lm = { class: "marker-timeline__ticks" }, um = [
	"title",
	"aria-label",
	"onClick"
], dm = { class: "marker-timeline__tooltip" }, fm = { class: "marker-timeline__tooltip-label" }, pm = { class: "marker-timeline__tooltip-time numeric" }, mm = ["onClick"], hm = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MarkerTimeline",
	props: {
		position: {},
		duration: {},
		markers: {}
	},
	emits: ["seek", "similar"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: u } = J();
		function d(e) {
			return e / 1e3;
		}
		let f = {
			intro: "var(--marker-intro, #3b82f6)",
			outro: "var(--marker-outro, #f97316)",
			credits: "var(--marker-credits, #a855f7)",
			ad: "var(--marker-ad, #ef4444)"
		};
		function p(e) {
			return f[e];
		}
		let m = r(() => i.duration <= 0 || !i.markers || i.markers.length === 0 ? [] : i.markers.filter((e) => {
			let t = d(e.startMs);
			return t > 0 && t < i.duration;
		}).map((e) => ({
			...e,
			startSec: d(e.startMs),
			endSec: d(e.endMs),
			ratio: d(e.startMs) / i.duration,
			color: p(e.type),
			isAd: e.type === "ad"
		}))), h = r(() => i.markers ? i.markers.find((e) => e.type === "ad" && i.position >= d(e.startMs) && i.position <= d(e.endMs)) ?? null : null), v = r(() => h.value !== null), y = r(() => h.value?.label ?? "Ad");
		function b(e) {
			c("seek", e.startSec);
		}
		function S(e) {
			c("similar", e.type, e.startMs);
		}
		return (t, n) => m.value.length > 0 ? (x(), o("div", {
			key: 0,
			class: g(["marker-timeline", { "is-ad-active": v.value }]),
			"aria-label": "Marker timeline"
		}, [v.value ? (x(), o("div", cm, [n[0] ||= s("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [s("polygon", { points: "5,3 19,12 5,21" })], -1), l(" " + D(y.value), 1)])) : a("", !0), s("div", lm, [(x(!0), o(e, null, C(m.value, (e) => (x(), o("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: _({ left: `${e.ratio * 100}%` })
		}, [s("button", {
			type: "button",
			class: g(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: _({ "--tick-color": e.color }),
			title: `${e.label} — ${k(sc)(e.startSec)}`,
			"aria-label": `${e.label} at ${k(sc)(e.startSec)}`,
			onClick: z((t) => b(e), ["stop"])
		}, null, 14, um), s("span", dm, [
			s("span", fm, D(e.label), 1),
			s("span", pm, D(k(sc)(e.startSec)), 1),
			s("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: z((t) => S(e), ["stop"])
			}, D(k(u)("player.findSimilar")), 9, mm)
		])], 4))), 128))])], 2)) : a("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), gm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], _m = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, vm = ["aria-label"], ym = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], bm = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SleepTimer",
	props: { onExpire: { type: Function } },
	setup(t, { expose: i }) {
		let c = t, { t: l } = J(), d = [
			5,
			15,
			30,
			45,
			60,
			90
		], f = r(() => [{
			value: 0,
			label: l("player.off")
		}, ...d.map((e) => ({
			value: e * 60,
			label: l("media.runtimeMinutes", { minutes: e })
		}))]), p = S(0), m = S(0), _ = r(() => m.value > 0), y;
		function b() {
			y &&= (clearInterval(y), void 0);
		}
		function w(e) {
			b(), m.value = e, e <= 0 || (y = setInterval(() => {
				--m.value, m.value <= 0 && (b(), m.value = 0, c.onExpire());
			}, 1e3));
		}
		function T(e) {
			p.value = e, e === 0 ? (b(), m.value = 0) : w(e);
		}
		function E(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let O = S(!1), A = S(null), j = S(null), M = S(null), N = S(0);
		function P() {
			_.value ? (T(0), O.value = !1) : O.value = !O.value;
		}
		function L() {
			return Array.from(M.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function B(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function V() {
			let e = f.value.findIndex((e) => e.value === p.value);
			N.value = e >= 0 ? e : 0, O.value = !0;
		}
		function H(e) {
			O.value = !1, e && h(() => j.value?.focus());
		}
		function ee(e, t = !0) {
			T(e), O.value = !1, t && h(() => j.value?.focus());
		}
		function U(e) {
			let t = L();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), B(t, N.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), B(t, N.value - 1);
					break;
				case "Home":
					e.preventDefault(), B(t, 0);
					break;
				case "End":
					e.preventDefault(), B(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), ee(f.value[N.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), H(!0);
					break;
				case "Tab": H(!1);
			}
		}
		function te(e) {
			N.value = e;
		}
		function ne(e) {
			A.value && e.target instanceof Node && !A.value.contains(e.target) && H(!1);
		}
		return F(O, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ne, !0), h(() => B(L(), N.value))) : document.removeEventListener("pointerdown", ne, !0));
		}), v(() => {
			b(), typeof document < "u" && document.removeEventListener("pointerdown", ne, !0);
		}), i({ toggleOpen: P }), (t, r) => (x(), o("div", {
			ref_key: "rootEl",
			ref: A,
			class: g(["sleep-timer", { "is-active": _.value }])
		}, [s("button", {
			ref_key: "triggerEl",
			ref: j,
			type: "button",
			class: g(["sleep-timer__trigger", { "is-active": _.value }]),
			"aria-label": _.value ? k(l)("player.sleepTimerRemaining", { time: E(m.value) }) : k(l)("player.sleepTimer"),
			"aria-expanded": O.value,
			"aria-haspopup": "listbox",
			"aria-controls": O.value ? "sleep-timer-menu" : void 0,
			onClick: P,
			onKeydown: [R(z(V, ["prevent"]), ["down"]), R(z(V, ["prevent"]), ["up"])]
		}, [u(Y, { name: "moon" }), _.value ? (x(), o("span", _m, D(E(m.value)), 1)) : a("", !0)], 42, gm), u(n, { name: "dropdown" }, {
			default: I(() => [O.value ? (x(), o("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: M,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": k(l)("player.sleepTimer"),
				onKeydown: U
			}, [(x(!0), o(e, null, C(f.value, (e, t) => (x(), o("li", {
				key: e.value,
				class: g(["sleep-timer__option", { "is-selected": p.value === e.value }]),
				role: "option",
				"aria-selected": p.value === e.value,
				tabindex: N.value === t ? 0 : -1,
				onFocus: (e) => te(t),
				onClick: (t) => ee(e.value)
			}, D(e.label), 43, ym))), 128))], 40, vm)) : a("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), xm = [
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
];
function Sm(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function Cm(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function wm(e) {
	let t = Cm(e), n = t.length * 8;
	for (t.push(128); t.length % 64 != 56;) t.push(0);
	let r = Math.floor(n / 4294967296), i = n % 4294967296;
	t.push(r >>> 24 & 255, r >>> 16 & 255, r >>> 8 & 255, r & 255, i >>> 24 & 255, i >>> 16 & 255, i >>> 8 & 255, i & 255);
	let a = 1779033703, o = 3144134277, s = 1013904242, c = 2773480762, l = 1359893119, u = 2600822924, d = 528734635, f = 1541459225, p = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let n = 0; n < 16; n += 1) {
			let r = e + n * 4;
			p[n] = (t[r] << 24 | t[r + 1] << 16 | t[r + 2] << 8 | t[r + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e += 1) {
			let t = (Sm(p[e - 15], 7) ^ Sm(p[e - 15], 18) ^ p[e - 15] >>> 3) >>> 0, n = (Sm(p[e - 2], 17) ^ Sm(p[e - 2], 19) ^ p[e - 2] >>> 10) >>> 0;
			p[e] = p[e - 16] + t + p[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, h = l, g = u, _ = d, v = f;
		for (let e = 0; e < 64; e += 1) {
			let t = (Sm(h, 6) ^ Sm(h, 11) ^ Sm(h, 25)) >>> 0, a = (h & g ^ ~h & _) >>> 0, o = v + t + a + xm[e] + p[e] >>> 0, s = ((Sm(n, 2) ^ Sm(n, 13) ^ Sm(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
			v = _, _ = g, g = h, h = m + o >>> 0, m = i, i = r, r = n, n = o + s >>> 0;
		}
		a = a + n >>> 0, o = o + r >>> 0, s = s + i >>> 0, c = c + m >>> 0, l = l + h >>> 0, u = u + g >>> 0, d = d + _ >>> 0, f = f + v >>> 0;
	}
	return [
		a,
		o,
		s,
		c,
		l,
		u,
		d,
		f
	].map((e) => (e >>> 0).toString(16).padStart(8, "0")).join("");
}
function Tm(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return wm(e);
}
// src/api/socketHint.ts
var Em = {
	wsUrl: null,
	wsPath: null
}, Dm = /^wss?:\/\/[^/?#@]+$/i, Om = /^\/[^?#]*$/;
function km(e) {
	if (typeof e != "object" || !e) return Em;
	let t = e;
	if (typeof t.wsUrl != "string" || !Dm.test(t.wsUrl)) return Em;
	let n = typeof t.wsPath == "string" && Om.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
}
function Am() {
	return typeof window > "u" ? Em : km(window.__PHLIX__);
}
// ../../../../../../home/sites/phlix/phlix-ui/node_modules/@phlix/syncplay/dist/phlix-syncplay.js
var Z = {
	GROUP_CREATE: "syncplay_group_create",
	GROUP_JOIN: "syncplay_group_join",
	GROUP_LEAVE: "syncplay_group_leave",
	GROUP_STATE: "syncplay_group_state",
	GROUP_LIST: "syncplay_group_list",
	PLAYBACK_PLAY: "syncplay_playback_play",
	PLAYBACK_PAUSE: "syncplay_playback_pause",
	PLAYBACK_SEEK: "syncplay_playback_seek",
	PLAYBACK_QUEUE: "syncplay_playback_queue",
	PLAYBACK_SYNC: "syncplay_playback_sync",
	CHAT: "syncplay_chat",
	TYPING: "syncplay_typing",
	HOST_TRANSFER: "syncplay_host_transfer",
	HOST_ELECT: "syncplay_host_elect",
	TIME_PING: "syncplay_time_ping",
	TIME_PONG: "syncplay_time_pong",
	TIME_SYNC: "syncplay_time_sync",
	ERROR: "syncplay_error",
	INFO: "syncplay_info"
}, jm = Object.freeze([
	Z.GROUP_CREATE,
	Z.GROUP_JOIN,
	Z.GROUP_LEAVE,
	Z.GROUP_STATE,
	Z.GROUP_LIST,
	Z.PLAYBACK_PLAY,
	Z.PLAYBACK_PAUSE,
	Z.PLAYBACK_SEEK,
	Z.PLAYBACK_QUEUE,
	Z.PLAYBACK_SYNC,
	Z.CHAT,
	Z.TYPING,
	Z.HOST_TRANSFER,
	Z.HOST_ELECT,
	Z.TIME_PING,
	Z.TIME_PONG,
	Z.TIME_SYNC,
	Z.ERROR,
	Z.INFO
]);
function Mm(e) {
	return jm.includes(e);
}
function Nm(e) {
	"@babel/helpers - typeof";
	return Nm = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Nm(e);
}
function Pm(e, t) {
	if (Nm(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (Nm(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Fm(e) {
	var t = Pm(e, "string");
	return Nm(t) == "symbol" ? t : t + "";
}
function Q(e, t, n) {
	return (t = Fm(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Im(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Lm(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Im(Object(n), !0).forEach(function(t) {
			Q(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Im(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Rm(e, t, n) {
	return Lm(Lm({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function zm(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return null;
	}
	if (typeof t != "object" || !t || Array.isArray(t)) return null;
	let n = t;
	if (typeof n.type != "string") return null;
	let r = n.data, i = !("protocol_version" in n) && typeof r == "object" && r && !Array.isArray(r) ? (() => {
		let e = {};
		for (let t of Object.keys(n)) t !== "data" && Object.defineProperty(e, t, {
			value: n[t],
			enumerable: !0,
			writable: !0,
			configurable: !0
		});
		return Lm(Lm({}, r), e);
	})() : n;
	return Bm(i), i;
}
function Bm(e) {
	return typeof e.type == "string" && Mm(e.type);
}
function Vm(e) {
	return JSON.stringify(e);
}
var Hm = .1, Um = .99, Wm = 1.01, Gm = class {
	constructor(e) {
		Q(this, "samples", []), Q(this, "driftRate", 1), Q(this, "now", void 0), Q(this, "samplesVersion", 0), Q(this, "cacheVersion", -1), Q(this, "cachedOffset", 0), Q(this, "cachedLatency", 0), Q(this, "cachedIsStable", !1), this.now = e;
	}
	addSample(e, t, n, r) {
		let i = r - e - (n - t);
		if (i < 0 || i > 1e3) return !1;
		let a = i / 2, o = t - e - Math.trunc(a);
		return this.samples.push({
			offset: o,
			rtt: i,
			timestamp: this.now() / 1e3
		}), this.samples.length > 10 && this.samples.shift(), this.samplesVersion++, this.updateDriftRate(), !0;
	}
	ensureWindowCache() {
		this.cacheVersion !== this.samplesVersion && (this.cachedOffset = this.computeOffset(), this.cachedLatency = this.computeLatency(), this.cachedIsStable = this.computeIsStable(), this.cacheVersion = this.samplesVersion);
	}
	getOffset() {
		return this.ensureWindowCache(), this.cachedOffset;
	}
	computeOffset() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0, n = 0;
		for (let r of e) {
			let e = 1 / Math.max(1, r.rtt);
			t += r.offset * e, n += e;
		}
		return n === 0 ? 0 : Math.round(t / n);
	}
	getLatency() {
		return this.ensureWindowCache(), this.cachedLatency;
	}
	computeLatency() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0;
		for (let n of e) t += n.rtt / 2;
		return Math.trunc(t / Math.max(1, e.length));
	}
	isStable() {
		return this.ensureWindowCache(), this.cachedIsStable;
	}
	computeIsStable() {
		if (this.samples.length < 5) return !1;
		let e = this.samples.slice(-5).map((e) => e.offset), t = e.reduce((e, t) => e + t, 0) / e.length, n = 0;
		for (let r of e) {
			let e = r - t;
			n += e * e;
		}
		return n / e.length < 50;
	}
	updateDriftRate() {
		if (this.samples.length < 2) return;
		let e = this.samples.slice(-5);
		if (e.length < 2) return;
		let t = e[0], n = e[e.length - 1], r = n.timestamp - t.timestamp;
		if (r <= 0) return;
		let i = (n.offset - t.offset) / r;
		this.driftRate = 1 + Hm * i / 1e3, this.driftRate = Math.min(Wm, Math.max(Um, this.driftRate));
	}
	getDriftRate() {
		return this.driftRate;
	}
	getSampleCount() {
		return this.samples.length;
	}
	getSynchronizedTime(e) {
		return e + this.getOffset();
	}
	getAdjustedPosition(e, t, n) {
		let r = this.getSynchronizedTime(n);
		return e + Math.max(0, r - t) * this.driftRate;
	}
	reset() {
		this.samples = [], this.driftRate = 1, this.samplesVersion++;
	}
	getSampleAgeMs() {
		let e = this.samples[this.samples.length - 1];
		return e === void 0 ? null : Math.max(0, this.now() - e.timestamp * 1e3);
	}
	getStatus() {
		return {
			offset: this.getOffset(),
			latency: this.getLatency(),
			driftRate: this.driftRate,
			isStable: this.isStable(),
			sampleCount: this.samples.length
		};
	}
};
function Km(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
var qm = 250, Jm = 2e3, Ym = class e {
	constructor(t) {
		Q(this, "send", void 0), Q(this, "now", void 0), Q(this, "memberId", void 0), Q(this, "memberName", void 0), Q(this, "options", void 0), Q(this, "timeSync", void 0), Q(this, "seekThrottleMs", void 0), Q(this, "seekWindowOpen", !1), Q(this, "pendingSeek", null), Q(this, "seekFlushTimer", null), Q(this, "group", null), Q(this, "stateFoldStamp", null), Q(this, "intendsMembership", !0), Q(this, "destroyed", !1), Q(this, "lastPingSendTime", null), Q(this, "connectionEpoch", 0), Q(this, "pingEpoch", 0), Q(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new Gm(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return qm;
		if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 2147483647) throw TypeError(`SyncPlayClient: seekThrottleMs must be a finite number in [0, 2147483647] (0 disables the seek coalescing throttle), got ${String(e)}`);
		return e;
	}
	static parsePasswordHash(e) {
		if (e !== void 0) {
			if (typeof e != "string" || !/^([0-9a-f]{64})$/.test(e)) throw TypeError(`SyncPlayClient: passwordHash must be undefined or 64 lowercase hex characters (unsalted SHA-256 hex; SPEC §4/§8.2, canonical form of the server gate SyncPlayManager::groupPasswordGate) — this library ships canonical form only: a present-but-malformed value is refused as a local fail-fast (stricter than the server, whose gate case-folds before matching) and is never shipped or coerced. Got a ${typeof e}.`);
			return e;
		}
	}
	static assertPosition(e, t) {
		if (typeof t != "number" || !Number.isFinite(t) || t < 0) throw TypeError(`SyncPlayClient: ${e} must be a finite number >= 0, got ${typeof t == "number" ? String(t) : typeof t}`);
	}
	getTimeSync() {
		return this.timeSync;
	}
	getGroup() {
		return this.group;
	}
	getMemberId() {
		return this.memberId;
	}
	isHost() {
		return this.group !== null && this.group.host_id === this.memberId;
	}
	adoptServerIdentity(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: adoptServerIdentity requires the server-stamped `your_id` as a non-empty string (SPEC §9.2 — it arrives via onState/onIdentityMismatch), got " + (typeof e == "string" ? "an empty string" : `a ${typeof e}`) + ".");
		return this.destroyed || e === this.memberId ? !1 : (this.memberId = e, !0);
	}
	getSynchronizedTime() {
		return this.timeSync.getSynchronizedTime(this.now());
	}
	isSyncReady() {
		return this.timeSync.getSampleCount() > 0;
	}
	createGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_name: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(Z.GROUP_CREATE, i);
	}
	joinGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_id: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(Z.GROUP_JOIN, i);
	}
	leaveGroup() {
		if (this.group === null) return !1;
		this.cancelSeekCoalescing();
		let e = this.group.group_id;
		return this.group = null, this.intendsMembership = !1, this.dispatch(Z.GROUP_LEAVE, {
			group_id: e,
			member_id: this.memberId
		}), !0;
	}
	sendPlay(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PLAY, Lm({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PAUSE, Lm({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendSeek(t, n) {
		return e.assertPosition("fromPosition", t), e.assertPosition("toPosition", n), this.group === null ? !1 : this.seekWindowOpen ? (this.pendingSeek = {
			from: t,
			to: n
		}, !0) : (this.dispatchSeek(t, n), this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow(), !0);
	}
	seekTo(t) {
		if (e.assertPosition("toPosition", t), this.group === null) return !1;
		let n = this.group.playback_position;
		return !Number.isFinite(n) || n < 0 ? !1 : this.sendSeek(n, t);
	}
	dispatchSeek(e, t) {
		this.group !== null && this.dispatch(Z.PLAYBACK_SEEK, Lm({
			group_id: this.group.group_id,
			member_id: this.memberId,
			from_position: e,
			to_position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {}));
	}
	openSeekWindow() {
		this.seekWindowOpen = !0, this.seekFlushTimer = setTimeout(() => {
			try {
				this.closeSeekWindow();
			} catch {
				try {
					var e, t;
					(e = (t = this.options).onFrameDropped) == null || e.call(t, "send-failed", null);
				} catch {}
			}
		}, this.seekThrottleMs);
	}
	closeSeekWindow() {
		this.seekWindowOpen = !1, this.seekFlushTimer = null;
		let e = this.pendingSeek;
		e !== null && (this.pendingSeek = null, this.group !== null && (this.dispatchSeek(e.from, e.to), !this.destroyed && this.group !== null && this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow()));
	}
	cancelSeekCoalescing() {
		this.pendingSeek = null, this.seekFlushTimer !== null && (clearTimeout(this.seekFlushTimer), this.seekFlushTimer = null), this.seekWindowOpen = !1;
	}
	reportPosition(t, n) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_SYNC, Lm({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t,
			is_playing: n
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	listGroups() {
		return !this.destroyed && (this.dispatch(Z.GROUP_LIST, {}), !0);
	}
	sendQueue(e) {
		if (!Array.isArray(e)) throw TypeError("SyncPlayClient: queue must be an array");
		let t = [];
		for (let n of e) {
			if (typeof n != "object" || !n || typeof n.media_id != "string") throw TypeError("SyncPlayClient: every queue item needs a string media_id");
			let e = { media_id: n.media_id };
			n.media_info !== void 0 && (e.media_info = n.media_info), t.push(e);
		}
		return this.group !== null && (this.dispatch(Z.PLAYBACK_QUEUE, {
			group_id: this.group.group_id,
			queue: t
		}), !0);
	}
	transferHost(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: newHostId must be a non-empty string");
		return this.group !== null && (this.dispatch(Z.HOST_TRANSFER, {
			group_id: this.group.group_id,
			current_host_id: this.memberId,
			new_host_id: e
		}), !0);
	}
	sendChat(e) {
		return this.group !== null && (this.dispatch(Z.CHAT, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			message: e
		}), !0);
	}
	sendTyping(e) {
		return this.group !== null && (this.dispatch(Z.TYPING, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			is_typing: e
		}), !0);
	}
	pingTime() {
		if (this.destroyed) return;
		let e = Math.trunc(this.now());
		Km(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(Z.TIME_PING, { client_time: e }));
	}
	onDisconnect() {
		var e, t;
		this.destroyed || (this.cancelSeekCoalescing(), this.connectionEpoch += 1, this.timeSync.reset(), this.consecutiveSyncRejections = 0, this.group = null, this.lastPingSendTime = null, (e = (t = this.options).onDisconnect) == null || e.call(t));
	}
	destroy() {
		this.destroyed = !0, this.cancelSeekCoalescing(), this.timeSync.reset(), this.group = null, this.lastPingSendTime = null;
	}
	handleIncoming(e) {
		if (this.destroyed) return;
		let t = zm(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!Bm(t)) {
			var i, a;
			(i = (a = this.options).onUnknownFrame) == null || i.call(a, t);
			return;
		}
		let o = t;
		if ("protocol_version" in o) {
			let e = o.protocol_version;
			if (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > 1) {
				var s, c;
				(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", o);
				return;
			}
		}
		switch (o.type) {
			case Z.TIME_PONG:
				this.handleTimePong(o);
				break;
			case Z.GROUP_STATE:
				this.handleGroupState(o);
				break;
			case Z.PLAYBACK_PLAY:
				this.handlePlayback("play", o);
				break;
			case Z.PLAYBACK_PAUSE:
				this.handlePlayback("pause", o);
				break;
			case Z.PLAYBACK_SEEK:
				this.handleSeek(o);
				break;
			case Z.HOST_ELECT:
				this.handleHostElect(o);
				break;
			case Z.INFO:
				this.handleInfo(o);
				break;
			case Z.ERROR:
				this.handleError(o);
				break;
			case Z.TYPING:
				this.handleTyping(o);
				break;
			case Z.HOST_TRANSFER:
				this.handleHostTransfer(o);
				break;
			case Z.PLAYBACK_SYNC:
				this.handlePlaybackSync(o);
				break;
			case Z.TIME_SYNC:
				this.handleTimeSync(o);
				break;
			case Z.GROUP_LIST:
				this.handleGroupList(o);
				break;
			case Z.CHAT:
				this.handleChat(o);
				break;
			case Z.PLAYBACK_QUEUE:
				this.handlePlaybackQueueBroadcast(o);
				break;
			default:
				var l, u;
				(l = (u = this.options).onUnknownFrame) == null || l.call(u, o);
		}
	}
	handleTimePong(t) {
		let n = this.lastPingSendTime;
		if (n === null) return;
		let r = t, i = typeof r.client_time == "number" && Number.isFinite(r.client_time) ? r.client_time : null;
		if (i !== null && i !== n || this.pingEpoch !== this.connectionEpoch) return;
		let a = Math.trunc(this.now()), o = i ?? n;
		this.lastPingSendTime = null;
		let s = typeof r.server_time == "number" && Number.isFinite(r.server_time) ? e.pongServerTimeOrReject(o, r.server_time) : null;
		if (s === null) {
			var c, l;
			this.consecutiveSyncRejections += 1, (c = (l = this.options).onSyncDegraded) == null || c.call(l, this.consecutiveSyncRejections);
		} else if (this.timeSync.addSample(o, s, s, a)) {
			var u, d;
			this.consecutiveSyncRejections = 0, (u = (d = this.options).onSync) == null || u.call(d, {
				offset: this.timeSync.getOffset(),
				latency: this.timeSync.getLatency(),
				isStable: this.timeSync.isStable()
			});
		} else {
			var f, p;
			this.consecutiveSyncRejections += 1, (f = (p = this.options).onSyncDegraded) == null || f.call(p, this.consecutiveSyncRejections);
		}
	}
	static normalizeMembers(e, t) {
		let n;
		return n = Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => Lm(Lm({}, t), {}, { id: e })) : [], n.map((e) => ({
			id: typeof e.id == "string" ? e.id : "",
			name: typeof e.name == "string" ? e.name : "",
			is_host: e.id === t,
			joined_at: typeof e.joined_at == "number" && Number.isFinite(e.joined_at) ? e.joined_at : 0
		}));
	}
	static freezeGroup(e) {
		for (let t of e.members) Object.freeze(t);
		if (Object.freeze(e.members), e.queue !== void 0) {
			for (let t of e.queue) Object.freeze(t);
			Object.freeze(e.queue);
		}
		return Object.freeze(e);
	}
	static foldHostId(t, n) {
		return e.freezeGroup(Lm(Lm({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => Lm(Lm({}, e), {}, { is_host: e.id === n }))
		}));
	}
	static serverTimeToMs(e) {
		return e < 0xe8d4a51000 ? e * 1e3 : e;
	}
	static saneServerStamp(t) {
		if (!(typeof t != "number" || !Number.isFinite(t) || t < 1e3)) return t >= 0xe8d4a51000 || t >= 1e9 && t < 4e9 ? e.serverTimeToMs(t) : void 0;
	}
	static serverTimeOrNow(t, n) {
		return e.saneServerStamp(t) ?? n();
	}
	static pongServerTimeOrReject(t, n) {
		if (t >= 0xe8d4a51000 || t >= 1e9 && t < 4e9) {
			let t = e.serverTimeOrNow(n, () => NaN);
			return Number.isNaN(t) ? null : t;
		}
		return n;
	}
	static normalizeQueue(e) {
		if (Array.isArray(e)) return e.filter((e) => typeof e == "object" && !!e).map((e) => ({
			media_id: typeof e.media_id == "string" ? e.media_id : "",
			media_info: typeof e.media_info == "object" && e.media_info !== null ? e.media_info : void 0,
			added_at: typeof e.added_at == "number" && Number.isFinite(e.added_at) ? e.added_at : void 0,
			added_by: typeof e.added_by == "string" || e.added_by === null ? e.added_by : void 0
		}));
	}
	static normalizeNudge(t) {
		if (typeof t != "object" || !t) return;
		let n = t;
		return {
			drift_ms: e.finiteOrUndefined(n.drift_ms),
			direction: n.direction === "behind" || n.direction === "ahead" ? n.direction : void 0,
			suggested_rate: e.nudgeRateOrUndefined(n.suggested_rate),
			tolerance_ms: e.nonnegOrUndefined(n.tolerance_ms),
			cooldown_ms: e.nonnegOrUndefined(n.cooldown_ms)
		};
	}
	static strOr(e, t) {
		return typeof e == "string" ? e : t;
	}
	static strOrNull(e) {
		return typeof e == "string" ? e : null;
	}
	static finiteOr(e, t) {
		return typeof e == "number" && Number.isFinite(e) ? e : t;
	}
	static finiteOrUndefined(e) {
		return typeof e == "number" && Number.isFinite(e) ? e : void 0;
	}
	static nudgeRateOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < .9 || e > 1.1)) return e;
	}
	static nonnegOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < 0)) return e;
	}
	static nonnegOrNull(e) {
		return typeof e != "number" || !Number.isFinite(e) || e < 0 ? null : e;
	}
	positionOrDrop(e) {
		if (typeof e != "number" || !Number.isFinite(e) || e < 0) return null;
		let t = this.group?.current_media_duration;
		return typeof t == "number" && Number.isFinite(t) && t > 0 && e > t ? t : e;
	}
	static clampedPosition(t, n) {
		let r = e.finiteOr(t, 0);
		return r < 0 ? 0 : n !== null && n > 0 && r > n ? n : r;
	}
	static playbackState(e) {
		return e === "playing" || e === "paused" || e === "buffering" || e === "stopped" ? e : "stopped";
	}
	handleGroupState(t) {
		var n, r;
		if (!this.intendsMembership) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		let o = t, s = o.group;
		if (typeof s != "object" || !s) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", t);
			return;
		}
		if (typeof s.group_id != "string") {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		if (s.members === void 0) {
			var f, p;
			(f = (p = this.options).onFrameDropped) == null || f.call(p, "malformed", t);
			return;
		}
		let m = s.group_id, h = e.strOrNull(s.host_id), g = e.saneServerStamp(t.timestamp);
		if (g !== void 0 && this.stateFoldStamp !== null && this.stateFoldStamp.groupId === m && this.stateFoldStamp.stampMs - g > Jm) {
			var _, v;
			(_ = (v = this.options).onFrameDropped) == null || _.call(v, "malformed", t);
			return;
		}
		this.group !== null && this.group.group_id !== m && this.cancelSeekCoalescing();
		let y = this.group, b = e.normalizeMembers(s.members, h), x = e.nonnegOrNull(s.current_media_duration);
		if (this.group = e.freezeGroup({
			group_id: m,
			group_name: e.strOr(s.group_name, ""),
			members: b,
			member_count: e.finiteOrUndefined(s.member_count),
			host_id: h,
			current_media_id: e.strOrNull(s.current_media_id),
			current_media_duration: x,
			playback_position: e.clampedPosition(s.playback_position, x),
			playback_state: e.playbackState(s.playback_state),
			queue: e.normalizeQueue(s.queue),
			created_at: e.finiteOrUndefined(s.created_at),
			last_activity_at: e.finiteOrUndefined(s.last_activity_at)
		}), g === void 0 ? this.stateFoldStamp !== null && this.stateFoldStamp.groupId !== m && (this.stateFoldStamp = null) : this.stateFoldStamp = {
			groupId: m,
			stampMs: g
		}, y !== null && y.group_id === m) {
			let e = new Set(b.map((e) => e.id));
			for (let t of y.members) if (!e.has(t.id)) {
				var S, C;
				(S = (C = this.options).onMemberLeft) == null || S.call(C, {
					id: t.id,
					name: t.name
				});
			}
		}
		(n = (r = this.options).onState) == null || n.call(r, this.group, typeof o.your_id == "string" ? o.your_id : void 0);
		let w = o.your_id;
		if (typeof w == "string" && w !== this.memberId) {
			var T, E;
			(T = (E = this.options).onIdentityMismatch) == null || T.call(E, w, this.memberId);
		}
	}
	handlePlayback(t, n) {
		var r, i;
		if (this.group === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", n);
			return;
		}
		if ((typeof n.member_id == "string" ? n.member_id : void 0) === this.memberId) return;
		let s = this.positionOrDrop(n.position);
		if (s === null) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", n);
			return;
		}
		let u = e.serverTimeOrNow(n.server_time, () => this.getSynchronizedTime());
		(r = (i = this.options).onPlaybackCommand) == null || r.call(i, {
			type: t,
			position: s,
			serverTime: u
		});
	}
	handleSeek(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if ((typeof t.member_id == "string" ? t.member_id : void 0) === this.memberId) return;
		let o = this.positionOrDrop(t.to_position);
		if (o === null) {
			var s, c;
			(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", t);
			return;
		}
		let l = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime());
		(n = (r = this.options).onPlaybackCommand) == null || n.call(r, {
			type: "seek",
			position: o,
			serverTime: l
		});
	}
	handleHostElect(t) {
		var n, r;
		let i = t, a = e.strOrNull(i.elected_id);
		if (this.group !== null) {
			let t = typeof i.elected_by == "string" && i.elected_by !== "" ? i.elected_by : null, n = this.group, r = t !== null && t !== this.memberId ? n.members.filter((e) => e.id !== t) : n.members;
			if (r.length !== n.members.length) {
				var o, s;
				let i = n.members.find((e) => e.id === t);
				if (n = Lm(Lm({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
					var c, l;
					(c = (l = this.options).onMemberLeft) == null || c.call(l, {
						id: i.id,
						name: i.name
					});
				}
				(o = (s = this.options).onHostChanged) == null || o.call(s, a);
				return;
			}
			if (a === n.host_id) return;
			this.group = e.foldHostId(n, a);
		}
		(n = (r = this.options).onHostChanged) == null || n.call(r, a);
	}
	handleInfo(e) {
		let t = e;
		if (this.group !== null && typeof t.member_id == "string" && typeof t.member_name == "string") {
			var n, r;
			(n = (r = this.options).onMemberJoined) == null || n.call(r, {
				id: t.member_id,
				name: t.member_name
			});
		}
		if (typeof t.message == "string") {
			var i, a;
			(i = (a = this.options).onInfo) == null || i.call(a, t.message);
		}
	}
	handleError(e) {
		var t, n;
		let r = e, i = typeof r.error_code == "string" ? r.error_code : typeof r.code == "string" ? r.code : "UNKNOWN", a = typeof r.message == "string" ? r.message : "Unknown error", o = typeof r.details == "object" && r.details !== null && !Array.isArray(r.details) ? r.details : void 0;
		(t = (n = this.options).onError) == null || t.call(n, i, a, o);
	}
	handleTyping(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
			return;
		}
		let o = typeof r.is_typing == "boolean" && r.is_typing;
		(t = (n = this.options).onMemberTyping) == null || t.call(n, r.member_id, o);
	}
	handleChat(t) {
		var n, r;
		let i = t;
		if (typeof i.member_id != "string" || typeof i.message != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = typeof i.member_name == "string" ? i.member_name : "", c = e.saneServerStamp(t.timestamp);
		(n = (r = this.options).onChat) == null || n.call(r, i.member_id, s, i.message, c);
	}
	handlePlaybackQueueBroadcast(t) {
		var n, r;
		let i = this.group;
		if (i === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = t, c = e.normalizeQueue(s.queue);
		if (c === void 0) {
			var l, u;
			(l = (u = this.options).onFrameDropped) == null || l.call(u, "malformed", t);
		} else this.group = e.freezeGroup(Lm(Lm({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
	}
	handleHostTransfer(t) {
		var n, r;
		let i = t;
		if (typeof i.current_host_id != "string" || typeof i.new_host_id != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
		} else this.group !== null && (this.group = e.foldHostId(this.group, i.new_host_id)), (n = (r = this.options).onHostTransfer) == null || n.call(r, i.current_host_id, i.new_host_id);
	}
	handlePlaybackSync(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if (typeof t.member_id != "string") {
			var o, s;
			(o = (s = this.options).onFrameDropped) == null || o.call(s, "malformed", t);
			return;
		}
		let c = t.member_id, l = this.positionOrDrop(t.position);
		if (l === null) {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		let f = typeof t.is_playing == "boolean" && t.is_playing, p = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime()), m = e.normalizeNudge(t.nudge);
		if ((n = (r = this.options).onPlaybackSync) == null || n.call(r, c, l, f, p, m), m !== void 0) {
			var h, g;
			(h = (g = this.options).onNudge) == null || h.call(g, c, m);
		}
	}
	handleTimeSync(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string" || typeof r.group_id != "string" || !(typeof r.server_time == "number" && Number.isFinite(r.server_time)) || !(typeof r.offset_ms == "number" && Number.isFinite(r.offset_ms)) || !(typeof r.latency_ms == "number" && Number.isFinite(r.latency_ms)) || !(typeof r.drift_rate == "number" && Number.isFinite(r.drift_rate)) || typeof r.is_stable != "boolean") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
		} else (t = (n = this.options).onTimeSync) == null || t.call(n, {
			memberId: r.member_id,
			groupId: r.group_id,
			serverTimeSec: r.server_time,
			offsetMs: r.offset_ms,
			latencyMs: r.latency_ms,
			driftRate: r.drift_rate,
			isStable: r.is_stable
		});
	}
	handleGroupList(t) {
		var n, r;
		let i = t.groups;
		if (!Array.isArray(i)) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = i.filter((e) => typeof e == "object" && !!e && typeof e.id == "string").map((t) => ({
			id: t.id,
			name: typeof t.name == "string" ? t.name : "",
			member_count: e.finiteOr(t.member_count, 0),
			has_password: typeof t.has_password == "boolean" && t.has_password,
			current_media: typeof t.current_media == "string" ? t.current_media : null,
			is_playing: typeof t.is_playing == "boolean" && t.is_playing
		}));
		(n = (r = this.options).onGroupList) == null || n.call(r, s);
	}
	dispatch(e, t) {
		this.send(Rm(e, t, this.now));
	}
};
// src/api/syncplay.ts
function Xm(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function Zm(e) {
	return e / 1e3;
}
function Qm(e) {
	let t = Xm(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function $m(e) {
	return e.group_id ?? e.id ?? "";
}
function eh(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: e.name ?? "Unknown",
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: Qm(e.joined_at)
	})) : [];
}
function th(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function nh(e) {
	let t = e ?? {}, n = $m(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: Xm(t.member_count, eh(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: Qm(t.created_at)
	};
}
function rh(e) {
	let t = e ?? {}, n = $m(t), r = th(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: Qm(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: Zm(Xm(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: Xm(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: Qm(t.last_activity_at),
		activeUsers: eh(t),
		roles: Object.fromEntries(eh(t).map((e) => [e.id, e.role]))
	};
}
var ih = class {
	constructor(e) {
		rt(this, "client", void 0), this.client = new tr({ baseUrl: e });
	}
	async createRoom(e) {
		return nh((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: nh(i.group),
			session: rh(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return rh((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return eh((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(nh) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function ah(e) {
	if (!(e instanceof it) || e.status !== 400) return !1;
	let t = e.body;
	return typeof t == "object" && !!t && t.error === "Invalid password";
}
var oh = null, sh = null;
function ch(e) {
	return oh && sh === e || (oh = new ih(e), sh = e), oh;
}
var lh = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, uh = null;
function dh(e) {
	uh = e;
}
var fh = null;
function ph(e) {
	fh = e;
}
var mh = null, hh = null, gh = 0, _h = 5, vh = 1e3, yh = null;
function bh() {
	yh !== null && (clearTimeout(yh), yh = null);
}
var xh = 0, Sh = !1, Ch = !1, wh = null;
function Th(e) {
	wh = e;
}
var Eh = () => {
	Ch && (lh.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), jh());
}, Dh = () => {
	typeof document < "u" && document.visibilityState === "visible" && Eh();
}, Oh = !1;
function kh(e) {
	Oh !== e && (typeof window < "u" && (e ? (window.addEventListener("online", Eh), document.addEventListener("visibilitychange", Dh)) : (window.removeEventListener("online", Eh), document.removeEventListener("visibilitychange", Dh))), Oh = e);
}
function Ah(e) {
	Ch !== e && (Ch = e, kh(e), wh?.(e));
}
function jh() {
	return !Ch || !hh ? !1 : (Ah(!1), gh = 0, Hh(hh), !0);
}
var $ = null, Mh = null, Nh = null, Ph = null, Fh = null;
function Ih() {
	try {
		return Dn().getAccessToken();
	} catch {
		return null;
	}
}
function Lh(e) {
	let t = Am();
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function Rh() {
	let e = Ih();
	return e ? ["bearer", e] : void 0;
}
function zh(e) {
	if ($) try {
		let t = JSON.parse(e.data);
		$.handleIncoming(t);
	} catch {
		xh++, Sh || (Sh = !0, lh.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function Bh(e) {
	if (!(e && e.target !== mh) && !Ch) {
		if (mh = null, $ && $.onDisconnect(), hh && yh === null && gh < _h) {
			let e = vh * 2 ** gh;
			gh++;
			let t = hh;
			lh.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${gh})`), yh = setTimeout(() => {
				yh = null, Ch || hh === t && Hh(t);
			}, e);
		} else gh >= _h && (lh.warn("[SyncPlay] Max reconnect attempts reached, giving up"), gh = 0, $ = null, bh(), Ah(!0));
	}
}
function Vh(e, t, n, r, i) {
	gh = 0, Ah(!1), Ph = i ?? null, bh(), xh = 0, Sh = !1, Hh(e, t, n, r);
}
function Hh(e, t, n, r) {
	if (t && (Fh = t), mh && hh !== e) {
		let e = mh;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), mh = null, hh = null, $ = null;
	}
	if (mh && hh === e) return;
	hh = e;
	let i = n ?? Mh ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, a = r ?? Nh ?? "Anonymous";
	Mh = i, Nh = a, $ = new Ym({
		send: (e) => {
			mh && mh.readyState === WebSocket.OPEN && mh.send(Vm(e));
		},
		now: () => Date.now(),
		memberId: i,
		memberName: a,
		onPlaybackCommand: (e) => {
			Fh && Fh({
				type: e.type,
				position: Zm(e.position),
				roomId: hh ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r) => {
			Fh && Fh({
				type: n ? "play" : "pause",
				position: Zm(t),
				roomId: hh ?? void 0,
				serverTimeMs: r
			});
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			lh.error(`[SyncPlay] Error: ${e} - ${t}`), uh?.(e, t), fh?.(e, t);
		},
		onInfo: (e) => {
			lh.log(`[SyncPlay] Info: ${e}`);
		}
	});
	let o = Lh(e);
	lh.log(`[SyncPlay] Opening WebSocket to ${o}`);
	let s;
	try {
		s = new WebSocket(o, Rh());
	} catch (e) {
		lh.error("[SyncPlay] WebSocket constructor refused the handshake", e), Bh();
		return;
	}
	mh = s, s.onopen = () => {
		lh.log("[SyncPlay] WebSocket connected"), gh = 0, $ && hh && $.joinGroup(hh, Ph ?? void 0);
	}, s.onmessage = zh, s.onclose = Bh, s.onerror = (e) => {
		lh.error("[SyncPlay] WebSocket error", e);
	};
}
function Uh() {
	if ($) {
		try {
			$.leaveGroup();
		} catch {}
		$.onDisconnect(), $ = null;
	}
	if (mh) {
		let e = mh;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), mh = null;
	}
	hh = null, gh = 0, bh(), Ah(!1), Ph = null;
}
function Wh(e) {
	$ && mh && mh.readyState === WebSocket.OPEN && $.reportPosition(e.playbackPosition, e.playbackRate > 0);
}
function Gh(e) {
	if (!$ || !mh || mh.readyState !== WebSocket.OPEN) return !1;
	switch (e.type) {
		case "play": return $.sendPlay(e.position ?? 0), !0;
		case "pause": return $.sendPause(e.position ?? 0), !0;
		case "seek":
			if (e.position !== void 0) {
				let t = $.getGroup()?.playback_position;
				return typeof t != "number" || !Number.isFinite(t) || t < 0 ? !1 : $.sendSeek(t, e.position);
			}
			return !1;
		case "sync":
			if (e.position !== void 0) {
				let t = e.rate === void 0 ? $.getGroup()?.playback_state === "playing" : e.rate > 0;
				return $.reportPosition(e.position, t);
			}
			return !1;
	}
}
// src/pages/playerErrors.ts
function Kh(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function qh(e, t) {
	if (!Kh(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function Jh(e, t, n) {
	if (e instanceof it) {
		let n = qh(e.body, "code");
		if (n !== null && en(n)) return rn(n, t);
	}
	return e instanceof Error && e.message !== "" && console.error("[phlix-ui] unlocalized error detail:", e.message), n;
}
var Yh = .25;
function Xh(e, t) {
	let n = t.position === void 0 ? {} : { playbackPosition: t.position };
	switch (t.type) {
		case "play": return {
			session: {
				...e,
				...n,
				state: "playing",
				playbackRate: t.rate ?? 1
			},
			reanchor: t.position !== void 0
		};
		case "pause": return {
			session: {
				...e,
				...n,
				state: "paused"
			},
			reanchor: t.position !== void 0
		};
		case "seek": return {
			session: {
				...e,
				...n
			},
			reanchor: t.position !== void 0
		};
		case "sync": return {
			session: {
				...e,
				...n,
				...t.rate === void 0 ? {} : { playbackRate: t.rate }
			},
			reanchor: t.position !== void 0
		};
		default: return {
			session: e,
			reanchor: !1
		};
	}
}
var Zh = .5;
function Qh(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > Zh;
		default: return !1;
	}
}
var $h = 5e3;
function eg() {
	let e = wr().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var tg = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), rt(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, ng = V("phlix-syncplay", () => {
	let { t: e } = J(), t = f("phlixConfig", null), n = S(null), i = S(null), a = S(null), o = S([]), s = S(null), c = S(!1), l = S(!1);
	Th((e) => {
		l.value = e;
	});
	let u = S(0), d = 0, p = S(null), m = null, h = null;
	function g() {
		return Date.now() + (p.value ?? 0);
	}
	function _() {
		d = g();
	}
	function v(e) {
		if (e === void 0 || !Number.isFinite(e)) return;
		let t = e - Date.now(), n = p.value;
		if (n === null) {
			p.value = t;
			return;
		}
		let r = t - n;
		Math.abs(r) <= 500 ? p.value = n + r * Yh : p.value = t;
	}
	let y = r(() => i.value !== null), b = r(() => i.value ? i.value.state === "playing" || i.value.state === "paused" : !1), x = r(() => o.value.filter((e) => e.isOnline)), C = r(() => {
		let e = i.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		let t = (g() - d) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return u.value - n;
	}), w = r(() => i.value ? i.value.state === "waiting" ? "re-syncing" : Math.abs(C.value) > 2 ? "outOfSync" : "synced" : "outOfSync");
	function T() {
		let e = i.value;
		e ? e.state === "playing" && Wh({
			sessionId: e.id,
			playbackPosition: u.value * 1e3,
			playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
			serverTime: e.serverTime,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		}) : D();
	}
	function E() {
		D(), m = setInterval(T, $h);
	}
	function D() {
		m !== null && (clearInterval(m), m = null);
	}
	function O(e) {
		a.value = e, i.value &&= {
			...i.value,
			currentMediaId: e.mediaId
		};
	}
	function k() {
		a.value = null;
	}
	function A(e, t, r, a, s) {
		let { room: c, session: l } = r;
		i.value = l, p.value = null, _(), n.value = {
			...n.value ?? {},
			...c,
			currentSession: l
		}, o.value = l.activeUsers, Vh(t, (e) => {
			P(e);
		}, void 0, a, s), h = e, ph(() => R()), E();
	}
	async function j(r, i) {
		c.value = !0, s.value = null;
		let a = null;
		try {
			let e = ch(r), t = eg(), o = i.password !== void 0 && i.password.trim() !== "" ? i.password : void 0, s = o === void 0 ? void 0 : Tm(o), c = await e.createRoom({
				name: i.name,
				...o === void 0 ? {} : { password: o },
				memberName: t
			});
			n.value = c, a = c.id, A(r, c.id, await e.joinRoom(c.id, t, o), t, s);
		} catch (n) {
			if (s.value = Jh(n, t?.locale, e("syncplay.errorCreate")), a !== null) try {
				await ch(r).leaveRoom(a);
			} catch {}
			throw n;
		} finally {
			c.value = !1;
		}
	}
	async function M(n, r, i) {
		c.value = !0, s.value = null;
		try {
			let e = ch(n), t = eg(), a = i !== void 0 && i !== "" ? i : void 0, o = a === void 0 ? void 0 : Tm(a);
			A(n, r, await e.joinRoom(r, t, a), t, o);
		} catch (n) {
			throw s.value = Jh(n, t?.locale, e("syncplay.errorJoin")), n;
		} finally {
			c.value = !1;
		}
	}
	async function N(r) {
		if (n.value) {
			c.value = !0, s.value = null;
			try {
				let i = ch(r);
				try {
					await i.leaveRoom(n.value.id);
				} catch (n) {
					s.value = Jh(n, t?.locale, e("syncplay.errorLeave"));
				}
			} finally {
				D(), Uh(), n.value = null, i.value = null, o.value = [], u.value = 0, p.value = null, ph(null), h = null, a.value = null, c.value = !1;
			}
		}
	}
	function P(e) {
		if (!i.value) return;
		v("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = Xh(i.value, e);
		t.reanchor && _(), i.value = t.session;
	}
	function F(t, n, r) {
		if (i.value) {
			if (!Gh({
				type: n,
				position: r?.position === void 0 ? void 0 : r.position * 1e3,
				rate: r?.rate,
				issuedBy: i.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw s.value = e("syncplay.commandNotDelivered"), new tg(n);
			if (i.value) {
				let e = Xh(i.value, {
					type: n,
					position: r?.position,
					rate: r?.rate
				});
				e.reanchor && _(), i.value = e.session;
			}
		}
	}
	function I(e, t, n) {
		let r = i.value;
		if (r && Qh(r, t, n?.position)) try {
			F(e, t, n);
		} catch {}
	}
	async function L(n) {
		if (i.value) try {
			let e = await ch(n).getState(i.value.id);
			i.value = e, _();
		} catch (n) {
			throw s.value = Jh(n, t?.locale, e("syncplay.errorRefreshState")), n;
		}
	}
	function R() {
		let e = h;
		i.value && e && L(e).catch(() => {});
	}
	async function z(r) {
		if (n.value) try {
			let e = await ch(r).getMembers(n.value.id);
			o.value = e;
		} catch (n) {
			throw s.value = Jh(n, t?.locale, e("syncplay.errorRefreshMembers")), n;
		}
	}
	function B() {
		s.value = null;
	}
	function V() {
		return jh();
	}
	function H(e) {
		Object.is(u.value, e) || (u.value = e);
	}
	return {
		currentRoom: n,
		currentSession: i,
		members: o,
		error: s,
		isLoading: c,
		reconnectExhausted: l,
		localPlaybackPosition: u,
		pendingPlayMedia: a,
		isInRoom: y,
		isSynced: b,
		onlineMembers: x,
		syncStatus: w,
		driftAmount: C,
		serverClockOffsetMs: p,
		createAndJoinRoom: j,
		joinRoom: M,
		leaveRoom: N,
		onRemoteStateUpdate: P,
		sendCommand: F,
		notifyTransportCommand: I,
		refreshState: L,
		refreshMembers: z,
		clearError: B,
		retryRealtimeConnection: V,
		updateLocalPosition: H,
		applyPendingPlayMedia: O,
		consumePendingPlayMedia: k
	};
}), rg = {
	key: 0,
	class: "syncplay-overlay"
}, ig = { class: "syncplay-overlay__badge" }, ag = { class: "syncplay-overlay__label" }, og = { class: "syncplay-overlay__status-label" }, sg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, cg = { class: "syncplay-overlay__reconnect-label" }, lg = { class: "syncplay-overlay__members" }, ug = { class: "syncplay-overlay__member-count" }, dg = { class: "syncplay-overlay__member-list" }, fg = { class: "syncplay-overlay__member-name" }, pg = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, mg = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let n = t, { t: i } = J(), c = ng(), d = mr(), f = r(() => n.apiBase ?? d.value), p = r(() => c.currentRoom?.name ?? "SyncPlay"), m = r(() => c.onlineMembers.length), h = r(() => c.syncStatus), _ = r(() => {
			switch (h.value) {
				case "synced": return i("syncplay.synced");
				case "re-syncing": return i("syncplay.reSyncing");
				default: return i("syncplay.outOfSync");
			}
		}), v = r(() => {
			switch (h.value) {
				case "synced": return "check";
				case "re-syncing": return "spinner";
				default: return "alert";
			}
		});
		async function y() {
			await c.leaveRoom(f.value);
		}
		function b() {
			c.retryRealtimeConnection();
		}
		return (t, n) => k(c).isInRoom ? (x(), o("div", rg, [
			s("div", ig, [u(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), s("span", ag, "SyncPlay: " + D(p.value), 1)]),
			s("div", { class: g(["syncplay-overlay__status", `syncplay-overlay__status--${h.value}`]) }, [u(Y, {
				name: v.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), s("span", og, D(_.value), 1)], 2),
			k(c).reconnectExhausted ? (x(), o("div", sg, [
				u(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				s("span", cg, D(k(i)("syncplay.reconnectExhausted")), 1),
				u(Ud, {
					variant: "ghost",
					size: "sm",
					onClick: b
				}, {
					default: I(() => [l(D(k(i)("common.retry")), 1)]),
					_: 1
				})
			])) : a("", !0),
			s("div", lg, [s("span", ug, [u(Y, { name: "user" }), l(" " + D(k(i)("syncplay.members", { count: m.value })), 1)]), s("ul", dg, [(x(!0), o(e, null, C(k(c).onlineMembers.slice(0, 5), (e) => (x(), o("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= s("span", { class: "syncplay-overlay__member-dot" }, null, -1), s("span", fg, D(e.name), 1)]))), 128)), k(c).onlineMembers.length > 5 ? (x(), o("li", pg, D(k(i)("syncplay.moreMembers", { count: k(c).onlineMembers.length - 5 })), 1)) : a("", !0)])]),
			u(Ud, {
				variant: "ghost",
				size: "sm",
				onClick: y
			}, {
				default: I(() => [l(D(k(i)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]), hg = ["aria-label"], gg = ["aria-checked", "tabindex"], _g = ["aria-checked", "tabindex"], vg = {
	key: 0,
	class: "syncplay-modal__fields"
}, yg = { class: "syncplay-modal__field" }, bg = {
	class: "syncplay-modal__label",
	for: "room-name"
}, xg = ["placeholder"], Sg = { class: "syncplay-modal__field" }, Cg = {
	class: "syncplay-modal__label",
	for: "room-password"
}, wg = { class: "syncplay-modal__pw-wrap" }, Tg = ["type"], Eg = ["aria-label", "aria-pressed"], Dg = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, Og = {
	key: 1,
	class: "syncplay-modal__fields"
}, kg = { class: "syncplay-modal__field" }, Ag = {
	class: "syncplay-modal__label",
	for: "room-id"
}, jg = ["placeholder"], Mg = { class: "syncplay-modal__field" }, Ng = {
	class: "syncplay-modal__label",
	for: "room-password"
}, Pg = { class: "syncplay-modal__pw-wrap" }, Fg = [
	"type",
	"required",
	"aria-describedby"
], Ig = ["aria-label", "aria-pressed"], Lg = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, Rg = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, zg = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, Bg = {
	key: 4,
	class: "syncplay-modal__rooms"
}, Vg = { class: "syncplay-modal__rooms-title" }, Hg = { class: "syncplay-modal__rooms-list" }, Ug = ["onClick"], Wg = { class: "syncplay-modal__room-name" }, Gg = { class: "syncplay-modal__room-count" }, Kg = {
	key: 5,
	class: "syncplay-modal__loading",
	role: "status"
}, qg = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = ng(), _ = mr(), v = r(() => c.apiBase ?? _.value), y = S("create"), b = S(null), w = S(null);
		function T(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), y.value = "create", b.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), y.value = "join", w.value?.focus();
			}
		}
		let E = S(""), O = S(""), A = S(""), j = S(!1), P = S(!1), R = S(null), B = f("phlixConfig", null), V = S(!1), H = S(null), ee = S(!1), U = S([]), te = S(!1), ne = r(() => E.value.trim().length > 0), re = r(() => O.value.trim().length > 0 && (!P.value || A.value !== "")), ie = r(() => (y.value === "create" ? ne.value : re.value) && !V.value);
		F(() => c.modelValue, async (e) => {
			e && (H.value = null, ee.value = !1, E.value = "", A.value = "", j.value = !1, P.value = !1, c.prefilledRoomId ? (O.value = c.prefilledRoomId, y.value = "join") : (O.value = "", y.value = "create"), await ae());
		});
		async function ae() {
			te.value = !0, ee.value = !1;
			try {
				let e = new ih(v.value);
				U.value = await e.listGroups();
			} catch (e) {
				U.value = [], ee.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				te.value = !1;
			}
		}
		async function oe() {
			if (ie.value) {
				V.value = !0, H.value = null;
				try {
					y.value === "create" ? await m.createAndJoinRoom(v.value, {
						name: E.value.trim(),
						password: A.value
					}) : await m.joinRoom(v.value, O.value.trim(), A.value), m.currentRoom && d("joined", m.currentRoom), d("update:modelValue", !1);
				} catch (e) {
					y.value === "join" && ah(e) ? (P.value = !0, H.value = rn("syncplay.invalid_password", B?.locale, null), h(() => R.value?.focus())) : H.value = Jh(e, B?.locale, y.value === "create" ? p("syncplay.errorCreate") : p("syncplay.errorJoin"));
				} finally {
					V.value = !1;
				}
			}
		}
		function se(e) {
			y.value = "join", O.value = e.id, E.value = e.name, P.value = !e.isPublic;
		}
		function ce() {
			d("update:modelValue", !1);
		}
		return (n, r) => (x(), i(zd, {
			"model-value": t.modelValue,
			title: k(p)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": r[8] ||= (e) => d("update:modelValue", e),
			onClose: ce
		}, {
			footer: I(() => [u(Ud, {
				variant: "ghost",
				type: "button",
				onClick: ce
			}, {
				default: I(() => [l(D(k(p)("common.close")), 1)]),
				_: 1
			}), u(Ud, {
				variant: "solid",
				type: "button",
				loading: V.value,
				disabled: !ie.value,
				onClick: oe
			}, {
				default: I(() => [l(D(y.value === "create" ? k(p)("syncplay.createRoom") : k(p)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: I(() => [s("form", {
				class: "syncplay-modal",
				onSubmit: z(oe, ["prevent"])
			}, [
				s("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": k(p)("syncplay.modeSelect"),
					onKeydown: T
				}, [s("button", {
					ref_key: "createOptionEl",
					ref: b,
					type: "button",
					role: "radio",
					class: g(["syncplay-modal__tab", { "is-active": y.value === "create" }]),
					"aria-checked": y.value === "create",
					tabindex: y.value === "create" ? 0 : -1,
					onClick: r[0] ||= (e) => y.value = "create"
				}, D(k(p)("syncplay.createRoom")), 11, gg), s("button", {
					ref_key: "joinOptionEl",
					ref: w,
					type: "button",
					role: "radio",
					class: g(["syncplay-modal__tab", { "is-active": y.value === "join" }]),
					"aria-checked": y.value === "join",
					tabindex: y.value === "join" ? 0 : -1,
					onClick: r[1] ||= (e) => y.value = "join"
				}, D(k(p)("syncplay.joinRoom")), 11, _g)], 40, hg),
				y.value === "create" ? (x(), o("div", vg, [s("div", yg, [s("label", bg, D(k(p)("syncplay.roomName")), 1), L(s("input", {
					id: "room-name",
					"onUpdate:modelValue": r[2] ||= (e) => E.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: k(p)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, xg), [[N, E.value]])]), s("div", Sg, [
					s("label", Cg, D(k(p)("syncplay.roomPassword")), 1),
					s("div", wg, [L(s("input", {
						id: "room-password",
						"onUpdate:modelValue": r[3] ||= (e) => A.value = e,
						type: j.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, Tg), [[M, A.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": j.value ? k(p)("auth.hidePassword") : k(p)("auth.showPassword"),
						"aria-pressed": j.value,
						onClick: r[4] ||= (e) => j.value = !j.value
					}, [u(Y, { name: j.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, Eg)]),
					s("p", Dg, D(k(p)("syncplay.passwordOptional")), 1)
				])])) : (x(), o("div", Og, [s("div", kg, [s("label", Ag, D(k(p)("syncplay.roomId")), 1), L(s("input", {
					id: "room-id",
					"onUpdate:modelValue": r[5] ||= (e) => O.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: k(p)("syncplay.roomIdPlaceholder"),
					autocomplete: "off"
				}, null, 8, jg), [[N, O.value]])]), s("div", Mg, [
					s("label", Ng, D(k(p)("syncplay.roomPassword")), 1),
					s("div", Pg, [L(s("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: R,
						"onUpdate:modelValue": r[6] ||= (e) => A.value = e,
						type: j.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: P.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": P.value ? "room-password-hint" : void 0
					}, null, 8, Fg), [[M, A.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": j.value ? k(p)("auth.hidePassword") : k(p)("auth.showPassword"),
						"aria-pressed": j.value,
						onClick: r[7] ||= (e) => j.value = !j.value
					}, [u(Y, { name: j.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, Ig)]),
					P.value ? (x(), o("p", Lg, D(k(p)("syncplay.lockedRoomHint")), 1)) : a("", !0)
				])])),
				H.value ? (x(), o("p", Rg, D(H.value), 1)) : a("", !0),
				y.value === "join" && ee.value ? (x(), o("div", zg, [s("span", null, D(k(p)("syncplay.errorLoadRooms")), 1), s("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: ae
				}, D(k(p)("common.retry")), 1)])) : a("", !0),
				y.value === "join" && U.value.length > 0 ? (x(), o("div", Bg, [s("h3", Vg, D(k(p)("syncplay.availableRooms")), 1), s("ul", Hg, [(x(!0), o(e, null, C(U.value, (e) => (x(), o("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [s("button", {
					type: "button",
					class: "syncplay-modal__room-btn",
					onClick: (t) => se(e)
				}, [
					u(Y, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					s("span", Wg, D(e.name), 1),
					e.isPublic ? a("", !0) : (x(), i(Y, {
						key: 0,
						name: "lock",
						label: k(p)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					s("span", Gg, D(k(p)("syncplay.members", { count: e.memberCount })), 1)
				], 8, Ug)]))), 128))])])) : a("", !0),
				te.value ? (x(), o("div", Kg, [u(Y, { name: "spinner" }), s("span", null, D(k(p)("common.loading")), 1)])) : a("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-4564f3ca"]]), Jg = {
	key: 0,
	class: "syncplay-controls"
}, Yg = ["aria-label"], Xg = { class: "syncplay-controls__wait-label" }, Zg = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, Qg = { class: "syncplay-controls__reconnect-label" }, $g = { class: "syncplay-controls__transport" }, e_ = ["aria-label"], t_ = ["aria-label"], n_ = ["aria-label"], r_ = { class: "syncplay-controls__status-label" }, i_ = 10, a_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
	setup(e, { emit: t }) {
		let n = e, i = t, { t: c } = J(), l = ng(), d = nr(), p = f("phlixConfig", null), m = mr(), h = r(() => n.apiBase ?? m.value);
		dh((e) => {
			d.error(rn(e, p?.locale, c("syncplay.commandRejected")));
		}), b(() => dh(null));
		let _ = S(!1), v = r(() => _.value || l.syncStatus === "re-syncing");
		function y() {
			l.retryRealtimeConnection();
		}
		async function C() {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "play"), i("play");
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function w() {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "pause"), i("pause");
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function T() {
			n.isPlaying ? await w() : await C();
		}
		async function E(e) {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "seek", { position: e }), i("seek", e);
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function O() {
			await E(Math.max(0, n.position - i_));
		}
		async function A() {
			await E(Math.min(n.duration, n.position + i_));
		}
		return F(() => l.syncStatus, (e) => {
			e === "re-syncing" ? _.value = !0 : _.value = !1;
		}), (t, n) => k(l).isInRoom ? (x(), o("div", Jg, [
			v.value ? (x(), o("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": k(c)("syncplay.waitingForMembers")
			}, [u(Y, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), s("span", Xg, D(k(c)("syncplay.waitingForMembers")), 1)], 8, Yg)) : a("", !0),
			k(l).reconnectExhausted ? (x(), o("div", Zg, [
				u(Y, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				s("span", Qg, D(k(c)("syncplay.reconnectExhausted")), 1),
				s("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: y
				}, D(k(c)("common.retry")), 1)
			])) : a("", !0),
			s("div", $g, [
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": k(c)("syncplay.rewind"),
					onClick: O
				}, [u(Y, { name: "rewind" })], 8, e_),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? k(c)("syncplay.pauseAll") : k(c)("syncplay.playAll"),
					onClick: T
				}, [u(Y, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, t_),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": k(c)("syncplay.fastForward"),
					onClick: A
				}, [u(Y, { name: "forward" })], 8, n_)
			]),
			s("div", { class: g(["syncplay-controls__status", `syncplay-controls__status--${k(l).syncStatus}`]) }, [u(Y, {
				name: k(l).syncStatus === "synced" ? "check" : k(l).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), s("span", r_, D(k(l).syncStatus === "synced" ? k(c)("syncplay.synced") : k(l).syncStatus === "outOfSync" ? k(c)("syncplay.outOfSync") : k(c)("syncplay.reSyncing")), 1)], 2)
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
// src/utils/subtitleSrc.ts
function o_(e, t) {
	return String(gp(e, t));
}
function s_(e, t) {
	let n = !1, r = t.map((t) => {
		let r = o_(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var c_ = { class: "player__stage" }, l_ = ["src", "poster"], u_ = [
	"src",
	"srclang",
	"label"
], d_ = {
	key: 0,
	class: "player__buffering"
}, f_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, p_ = { class: "player__meta" }, m_ = ["aria-label"], h_ = { class: "player__meta-text" }, g_ = { class: "player__eyebrow" }, __ = { class: "player__title" }, v_ = { class: "player__sub numeric" }, y_ = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, b_ = {
	key: 1,
	class: "player__center"
}, x_ = ["aria-label"], S_ = ["aria-label"], C_ = ["aria-label"], w_ = { class: "player__btnrow" }, T_ = ["aria-label"], E_ = ["aria-label"], D_ = ["aria-label"], O_ = { class: "player__time numeric" }, k_ = ["aria-label", "aria-pressed"], A_ = ["title"], j_ = ["aria-label"], M_ = ["aria-label"], N_ = ["aria-label", "aria-pressed"], P_ = ["aria-label", "aria-pressed"], F_ = ["aria-label"], I_ = { class: "similar-modal" }, L_ = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, R_ = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, z_ = { class: "similar-modal__state-title" }, B_ = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, V_ = { class: "similar-modal__state-title" }, H_ = { class: "similar-modal__state-hint" }, U_ = {
	key: 3,
	class: "similar-modal__results"
}, W_ = ["onClick"], G_ = { class: "similar-modal__poster" }, K_ = ["src", "alt"], q_ = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, J_ = { class: "similar-modal__result-body" }, Y_ = { class: "similar-modal__result-title" }, X_ = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Z_ = { key: 0 }, Q_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Player",
	props: {
		media: {},
		streamUrl: {},
		idleTimeout: {},
		chapters: {},
		introMarker: {},
		outroMarker: {},
		markers: {},
		thumbnailAt: { type: Function },
		streamUrlFor: { type: Function },
		resolvePendingMedia: { type: Function },
		apiBase: {},
		prevEpisode: {},
		nextEpisode: {},
		playbackAudioTracks: {},
		playbackSubtitleTracks: {},
		autoplay: { type: Boolean }
	},
	emits: [
		"back",
		"captions",
		"theater",
		"pip",
		"play-next",
		"play-episode",
		"pending-media"
	],
	setup(t, { emit: n }) {
		let { imgSrc: c } = vp(), d = t, p = n, m = qe(), _ = Me(), { t: b } = J(), w = ng(), T = Nr(), E = r(() => T.isFavorite(d.media.id)), O = r(() => T.likeLevel(d.media.id));
		function A() {
			T.toggleFavorite(d.media.id, Ee());
		}
		function j(e) {
			T.setLike(d.media.id, e, Ee());
		}
		let M = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], N = S(null), P = S(null), L = S(null), R = S(!0), V = r(() => Math.floor(m.position)), H = S(!1), ee = S(!1), U = S(!1), te = S(!1), ne = kl(), re = S(!1), ie = S(!1), se = S(!1), ce = S(!1), le = S(null), de = S(null), me = S(!1), he = nr(), ge = S(!1);
		function _e(e) {
			he.success(b("syncplay.joinedRoom", { name: e.name }));
		}
		let ve = r(() => re.value ? 1.35 : 1), W = S(Kf(d.streamUrl, d.media.path)), ye = r(() => cp(d.media.streams)), be = 0;
		async function xe() {
			let e = ++be;
			if (W.value) return;
			let t = await mp([d.streamUrl, d.media.path], d.playbackAudioTracks ?? [], ye.value);
			if (e !== be || !t || W.value) return;
			W.value = !0;
			let n = N.value?.currentTime ?? 0;
			Ie(n > 0 ? n : He.value);
		}
		F([() => d.playbackAudioTracks, ye], () => {
			xe();
		}, { immediate: !0 });
		let Se = f("phlixConfig", null), Ce = mr(), we = f("resumeReporter", null), Te = !1;
		function Ee() {
			return Ce.value;
		}
		let G = $c({
			apiBase: () => d.apiBase ?? "",
			hlsConfig: Se?.playerHlsConfig
		}), De = mc({ apiBase: () => d.apiBase ?? "" }), Oe = null;
		function ke(e) {
			Oe !== null && clearTimeout(Oe), Oe = setTimeout(() => {
				Oe = null, De.fetch(e);
			}, 0);
		}
		let Ae = r(() => d.thumbnailAt ?? De.thumbnailAt), je = r(() => W.value ? void 0 : d.streamUrl), Ne = r(() => W.value && G.state.value !== "ready"), Pe = r(() => W.value && (G.state.value === "preparing" || G.state.value === "idle")), Fe = r(() => W.value && G.state.value === "error");
		function Ie(e = 0) {
			let t = N.value, n = navigator.connection?.downlinkMax, r = Gc(n);
			t && G.start(t, d.media.id, r, e);
		}
		function Le() {
			let e = N.value?.currentTime ?? 0;
			Ie(e > 0 ? e : He.value);
		}
		function Re(e) {
			m.quality === "original" && e !== "auto" ? G.loadVariantPlaylist(oe) : typeof e == "string" && e !== "auto" ? G.loadVariantPlaylist(e) : G.setLevel(e);
		}
		let ze = !1;
		function Be() {
			_.defaultQuality = ae;
		}
		function Ve() {
			let e = G.levels.value;
			if (e.length === 0) return !1;
			let t = _.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = G.variants.value;
				if (!t || t.length === 0) return !1;
				if (pe(e, t)) G.loadVariantPlaylist(oe);
				else {
					let t = fe(e);
					t >= 0 && G.setNextLevel(t), Be();
				}
				return !0;
			}
			let n = ue(e, t);
			return n >= 0 ? G.setNextLevel(n) : Be(), !0;
		}
		F(() => G.levels.value, (e) => {
			ze || e.length === 0 || Ve() && (ze = !0);
		}), F(() => G.variants.value, (e) => {
			!ze && e?.length && h(() => {
				ze || Ve() && (ze = !0);
			});
		}, { deep: !0 });
		let He = S(m.resumePositionFor(d.media.id) ?? 0), Ue = S(!W.value && He.value > 0), We = null, Ge = S(!1), Ke = S(8), Je, Ye = S(null), Xe = S(0), Ze = S(!1), Qe = S([]), et = S(!1), tt = S(null);
		function nt(e, t) {
			Ye.value = e, Xe.value = t, Qe.value = [], tt.value = null, Ze.value = !0, st(e, t);
		}
		let rt = null, it = null, at = null;
		function ot() {
			let e = d.apiBase ?? "";
			return (it === null || at !== e) && (it = new tr({ baseUrl: e }), at = e), it;
		}
		async function st(e, t) {
			rt?.abort(), rt = new AbortController(), et.value = !0, tt.value = null;
			try {
				let n = await ot().searchByMarker(e, t, 30, 20, rt.signal);
				Qe.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				tt.value = b("player.similarFailed"), Qe.value = [];
			} finally {
				et.value = !1;
			}
		}
		function ct() {
			rt?.abort(), Ze.value = !1, Qe.value = [], tt.value = null, Ye.value = null;
		}
		let lt = f(B, null), K = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, ut = r(() => Ye.value ? b(K[Ye.value]) : b("player.similarMedia"));
		function dt(e) {
			ct(), lt?.hasRoute("player") && lt.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let ft = r(() => m.upNext);
		function pt() {
			W.value = Kf(d.streamUrl, d.media.path), xe(), He.value = m.resumePositionFor(d.media.id) ?? 0, Ue.value = !W.value && He.value > 0, We = null, cn = !1, Yt = !1, Kt.value = [], Gt.value = !1, Xt = !1, Lt.value = -1, nn = null, ze = !1, Te = !1, kt(), Ct = !1, Et = 0, Tt = 0, _t(), Ge.value = !1, G.reset(), N.value && (N.value.currentTime = 0), W.value && Ie(He.value), ke(d.media.id);
		}
		function mt(e) {
			let t = N.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : We = n, w.notifyTransportCommand("", "seek", { position: n });
		}
		function ht() {
			mt(He.value), Ue.value = !1, N.value?.play()?.catch(() => {});
		}
		function gt() {
			We = null, mt(0), m.clearResume(d.media.id), Ue.value = !1, N.value?.play()?.catch(() => {});
		}
		function _t() {
			Je &&= (clearInterval(Je), void 0);
		}
		function vt() {
			Ke.value = 8, _t(), Je = setInterval(() => {
				--Ke.value, Ke.value <= 0 && (_t(), bt());
			}, 1e3);
		}
		function yt() {
			Te || (Te = !0, we?.finish()), Wn(), R.value = !0, m.upNext && (Ge.value = !0, _.autoplay && vt());
		}
		function bt() {
			_t(), Ge.value = !1;
			let e = m.next(d.streamUrlFor);
			e && p("play-next", e);
		}
		function xt() {
			_t(), Ge.value = !1;
		}
		function St() {
			if (W.value) return;
			let e = N.value, t = Jf(e) && (e?.currentTime ?? 0) === 0;
			(qf(e) || t) && (Dt(), kt(), W.value = !0, Ie(e?.currentTime ?? 0));
		}
		let Ct = !1, wt = null, Tt = 0, Et = 0;
		function Dt() {
			if (Ct) return;
			Ct = !0;
			let e = d.media?.id;
			e != null && e !== "" && ot().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Zf({ videoCodec: ye.value })).catch(() => {});
		}
		function Ot() {
			if (wt !== null || Ct || W.value) return;
			let e = N.value;
			e && (Tt = Date.now(), Et = e.currentTime, wt = setTimeout(() => {
				wt = null;
				let e = N.value;
				e && !W.value && Qf(Date.now(), Tt, e.currentTime, Et) && (Dt(), W.value = !0, Ie(e.currentTime));
			}, Yf));
		}
		function kt() {
			wt !== null && (clearTimeout(wt), wt = null);
		}
		let At = S([]), jt = S([]), Mt = S(-1), Nt = S(!1), Pt = r(() => G.state.value === "ready" && G.audioTracks.value.length > 0), Ft = r(() => G.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), It = r(() => (d.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), Lt = S(-1), Rt = r(() => !Pt.value && !W.value && jt.value.length === 0 && It.value.length > 1), zt = r(() => jt.value.length > 0 ? !1 : G.state.value === "ready" ? !Pt.value && G.hasAudio.value : !W.value && !Rt.value && It.value.length === 1), Bt = r(() => Pt.value ? Ft.value : Rt.value ? It.value : jt.value.length > 0 ? jt.value : zt.value ? [{
			index: 0,
			language: "",
			label: b("player.audioOriginal"),
			kind: "audio"
		}] : jt.value), Vt = r(() => {
			if (Pt.value) return G.currentAudioTrack.value;
			if (Rt.value) {
				if (Lt.value >= 0) return Lt.value;
				let e = (d.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : d.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return jt.value.length === 0 && zt.value ? 0 : Mt.value;
		}), Ht = S(!1), Ut = m.subtitleLang, Wt = r(() => {
			let e = d.apiBase ?? "", t = W.value ? G.subtitleTracks.value : s_(e, d.playbackSubtitleTracks ?? []);
			if (Kt.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = s_(e, Kt.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), Gt = S(!1), Kt = S([]), qt = r(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(_.defaultSubtitleLang), t(_.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function Jt(e) {
			Kt.value.some((t) => t.url === e.url) || (Kt.value = [...Kt.value, e]);
		}
		let Yt = !1, Xt = !1;
		function Zt() {
			if (Yt) return;
			if (_.subtitlePreferenceSet) {
				Yt = !0;
				return;
			}
			let e = Wt.value.find((e) => e.default);
			if (!e) return;
			let t = At.value.find((t) => t.language === (e.language || e.label));
			t && (m.setSubtitle(t.language), Ut = t.language, Yt = !0);
		}
		function Qt() {
			if (Xt) return;
			let e = _.defaultAudioLang;
			if (!e) return;
			let t = Bt.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = Vt.value;
			r >= 0 && r < t.length || (rn(n), Xt = !0);
		}
		let $t = r(() => At.value.some((e) => e.language === m.subtitleLang));
		function en() {
			let e = N.value;
			At.value = yu(e), jt.value = bu(e), Mt.value = Tu(e), Zt(), Qt();
		}
		function tn() {
			if ($t.value) Ut = m.subtitleLang, m.setSubtitle(null);
			else {
				let e = Ut && At.value.some((e) => e.language === Ut) ? Ut : At.value[0]?.language ?? null;
				m.setSubtitle(e);
			}
			p("captions");
		}
		let nn = null;
		function rn(e) {
			if (!zt.value) {
				if (Pt.value) G.setAudioTrack(e);
				else if (Rt.value) {
					if (e === Vt.value) return;
					Lt.value = e, nn = e, W.value = !0, Ie(N.value?.currentTime ?? 0);
				} else wu(N.value, e), Mt.value = e;
			}
		}
		F(Pt, (e) => {
			if (!e || nn === null) return;
			let t = nn;
			nn = null, t >= 0 && t < G.audioTracks.value.length && G.setAudioTrack(t);
		}), F(Wt, () => {
			h(() => en());
		}, { deep: !0 });
		let an = null, on, sn = r(() => {
			let e = [];
			d.media.year && e.push({ text: String(d.media.year) }), d.media.rating && e.push({
				text: d.media.rating,
				cert: !0
			}), d.media.runtime && e.push({ text: `${d.media.runtime}m` });
			let t = d.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), cn = !1;
		function ln() {
			if (!d.autoplay || cn || Ue.value || Ne.value) return;
			let e = N.value;
			if (!e || !e.paused) return;
			cn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (m.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function un() {
			ln();
		}
		function dn() {
			d.prevEpisode && p("play-episode", d.prevEpisode);
		}
		function fn() {
			d.nextEpisode && p("play-episode", d.nextEpisode);
		}
		function pn() {
			let e = N.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function mn(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function hn() {
			if (q !== null && (clearInterval(q), q = null), Pn) {
				Pn = !1;
				let e = N.value;
				e && Math.abs(e.volume - m.volume) > .001 && (e.volume = m.volume);
			}
			m.play(), m.setMediaPositionState(), Ot(), w.notifyTransportCommand("", "play");
		}
		function gn() {
			m.pause(), m.setMediaPositionState(), H.value = !1, w.notifyTransportCommand("", "pause");
		}
		function _n() {
			H.value = !0, Wn(), R.value = !0;
		}
		function vn() {
			H.value = !1, Jn();
		}
		function yn() {
			let e = N.value;
			e && (wt !== null && e.currentTime > Et && kt(), m.updateProgress(e.currentTime, e.duration, mn(e)), w.isInRoom && w.updateLocalPosition(e.currentTime));
		}
		function bn() {
			let e = N.value;
			e && (e.volume = m.volume, e.muted = m.muted, e.playbackRate = m.rate, We !== null && (e.currentTime = e.duration ? Math.min(e.duration, We) : We, We = null), m.updateProgress(e.currentTime, e.duration, mn(e)), m.setMediaPositionState(), en());
		}
		function xn() {
			let e = N.value;
			e && m.updateProgress(e.currentTime, e.duration, mn(e));
		}
		function Sn() {
			let e = N.value;
			e && (!Pn && Math.abs(e.volume - m.volume) > .001 && m.setVolume(e.volume), e.muted !== m.muted && m.toggleMute());
		}
		function Cn() {
			let e = N.value;
			e && e.playbackRate !== m.rate && m.setRate(e.playbackRate), m.setMediaPositionState();
		}
		function wn() {
			m.setMediaPositionState();
		}
		function Tn() {
			m.setMediaPositionState();
		}
		function En(e) {
			let t = N.value;
			if (t && m.duration > 0) {
				let n = Math.min(m.duration, Math.max(0, e));
				t.currentTime = n, w.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Dn(e) {
			En(m.position + e);
		}
		function On() {
			U.value = !0, Jn();
		}
		function kn() {
			U.value = !1, Jn();
		}
		function An(e) {
			let t = M.reduce((e, t, n) => Math.abs(t - m.rate) < Math.abs(M[e] - m.rate) ? n : e, 0), n = M[Math.min(M.length - 1, Math.max(0, t + e))];
			m.setRate(n);
		}
		function jn() {
			if (!d.markers) return;
			let e = m.position, t = d.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && En(t.startMs / 1e3);
		}
		function Mn() {
			if (!d.markers) return;
			let e = m.position, t = d.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && En(t.startMs / 1e3);
		}
		function Nn() {
			le.value?.toggleOpen();
		}
		let q = null, Pn = !1;
		function Fn() {
			let e = N.value;
			if (!e) {
				m.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), m.pause();
				return;
			}
			q !== null && (clearInterval(q), q = null), Pn = !0;
			let t = .05;
			q = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(q), q = null, e.volume = 0, e.pause(), m.pause());
			}, 50);
		}
		zl({
			playPause: pn,
			seekBy: Dn,
			frameStep: (e) => {
				m.playing || En(m.position + e / 30);
			},
			volumeBy: (e) => m.setVolume(m.volume + e),
			toggleMute: In,
			toggleFullscreen: Rn,
			toggleCaptions: tn,
			toggleTheater: Ln,
			togglePip: Bn,
			skipIntro: jn,
			skipOutro: Mn,
			sleepTimer: Nn,
			seekToPercent: (e) => En(e * m.duration),
			speedStep: An,
			toggleHelp: () => {
				te.value = !te.value;
			},
			toggleQuality: () => {
				W.value ? (me.value = !me.value, de.value?.toggleMenu?.()) : he.show({
					message: b("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !te.value && !Nt.value && !Ht.value && !ge.value && !Gt.value && !Ze.value });
		function In() {
			m.toggleMute();
		}
		function Ln() {
			re.value = !re.value, p("theater", re.value);
		}
		F(() => m.muted, (e) => {
			let t = N.value;
			t && t.muted !== e && (t.muted = e);
		}), F(() => m.volume, (e) => {
			let t = N.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), F(() => m.rate, (e) => {
			let t = N.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), F(() => m.lastCommand, (e) => {
			e && (e.type === "seekTo" ? mt(e.value) : e.type === "seekBy" && mt(m.position + e.value));
		});
		function Rn() {
			if (typeof document > "u") return;
			if (!ce.value) {
				Ln();
				return;
			}
			let e = P.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function zn() {
			ee.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function Bn() {
			let e = N.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			p("pip");
		}
		function Vn() {
			ie.value = !0;
		}
		function Hn() {
			ie.value = !1;
		}
		let Un = 0;
		function Wn() {
			on &&= (clearTimeout(on), void 0);
		}
		function Gn(e) {
			on = setTimeout(Kn, e);
		}
		function Kn() {
			if (on = void 0, !m.playing || U.value || H.value) return;
			let e = d.idleTimeout ?? 3e3, t = Date.now() - Un;
			t < e ? Gn(e - t) : R.value = !1;
		}
		function qn() {
			Wn(), !m.playing || U.value || H.value || Gn(d.idleTimeout ?? 3e3);
		}
		function Jn() {
			Un = Date.now(), R.value = !0, qn();
		}
		function Yn() {
			Un = Date.now(), R.value && on !== void 0 || Jn();
		}
		function Xn(e) {
			Ll(e) && Jn();
		}
		let Zn = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", Qn = "data-phlix-prev-tabindex", $n = "__phlix_no_tabindex__";
		function er(e) {
			let t = P.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Zn) ? [n] : Array.from(n.querySelectorAll(Zn));
				for (let n of t) if (e) {
					let e = n.getAttribute(Qn);
					e === null || e === $n ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(Qn);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(Qn, n.getAttribute("tabindex") ?? $n), n.setAttribute("tabindex", "-1"));
			}
		}
		F(R, (e) => {
			typeof document < "u" && (er(e), !e && document.activeElement instanceof HTMLElement && P.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), F(() => m.playing, (e) => {
			e ? (Ue.value = !1, xt(), qn()) : (Wn(), H.value = !1, R.value = !0);
		}), $e(N);
		let rr = null;
		y(() => {
			m.setCurrent(d.media, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), T.hydrate(d.media), typeof document < "u" && (document.addEventListener("fullscreenchange", zn), document.addEventListener("keydown", Xn), se.value = document.pictureInPictureEnabled === !0, ce.value = document.fullscreenEnabled === !0), rr = m.bindMediaSession({
				onPlay: () => void N.value?.play()?.catch(() => {}),
				onPause: () => N.value?.pause(),
				onSeek: (e) => En(e),
				onNext: () => bt(),
				onPrevious: () => dn()
			}), an = N.value?.textTracks ?? null, an?.addEventListener?.("addtrack", en), an?.addEventListener?.("removetrack", en), en(), W.value && Ie(He.value), ke(d.media.id);
		}), F(() => d.media, (e) => {
			m.setCurrent(e, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), pt();
		}), F(() => d.media?.id, () => {
			T.hydrate(d.media);
		}), F(() => w.currentSession, (e) => {
			e && (e.state === "playing" ? (N.value?.play()?.catch(() => {}), m.play()) : e.state === "paused" && (N.value?.pause(), m.pause()), w.updateLocalPosition(m.position), Math.abs(w.driftAmount) > 2 && mt(e.playbackPosition));
		});
		let ir = null;
		return F(() => w.pendingPlayMedia, async (e) => {
			if (!e) return;
			let t = null;
			if (d.resolvePendingMedia) {
				try {
					t = await d.resolvePendingMedia({
						mediaId: e.mediaId,
						title: e.title
					});
				} catch {
					t = null;
				}
				if (w.pendingPlayMedia !== e) return;
			}
			if (t) {
				m.setCurrent(t, {
					resetPosition: !0,
					streamUrl: d.streamUrlFor?.(t) ?? ""
				}), N.value?.play()?.catch(() => {}), m.play(), w.consumePendingPlayMedia(), ir = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			ir !== n && (ir = n, p("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), v(() => {
			we?.reportFinal?.(), Wn(), _t(), G.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", zn), document.removeEventListener("keydown", Xn)), rr?.(), an?.removeEventListener?.("addtrack", en), an?.removeEventListener?.("removetrack", en), q !== null && (clearInterval(q), q = null), Oe !== null && (clearTimeout(Oe), Oe = null), kt();
		}), (n, r) => (x(), o("div", {
			ref_key: "containerRef",
			ref: P,
			class: g(["player", {
				"is-chrome-hidden": !R.value,
				"is-theater": re.value
			}]),
			"data-player-surface": "",
			onPointermove: Yn,
			onPointerdown: Jn,
			onFocusin: Jn
		}, [u(If, {
			video: N.value,
			enabled: k(_).atmosphere,
			playing: k(m).playing,
			"reduced-motion": k(_).effectiveReducedMotion,
			intensity: ve.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), s("div", c_, [
			s("video", {
				ref_key: "videoRef",
				ref: N,
				class: "player__video",
				src: je.value,
				poster: k(c)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: hn,
				onPause: gn,
				onTimeupdate: yn,
				onLoadedmetadata: bn,
				onCanplay: un,
				onWaiting: _n,
				onStalled: _n,
				onPlaying: vn,
				onProgress: xn,
				onVolumechange: Sn,
				onRatechange: Cn,
				onSeeked: wn,
				onDurationchange: Tn,
				onEnded: yt,
				onError: St,
				onEnterpictureinpicture: Vn,
				onLeavepictureinpicture: Hn,
				onClick: pn
			}, [(x(!0), o(e, null, C(Wt.value, (e) => (x(), o("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, u_))), 128))], 40, l_),
			r[20] ||= s("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			r[21] ||= s("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			H.value ? (x(), o("div", d_, [u(Yd, {
				size: 38,
				label: k(b)("player.buffering")
			}, null, 8, ["label"]), s("span", f_, D(k(b)("player.buffering")), 1)])) : a("", !0),
			s("div", p_, [s("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": k(b)("player.back"),
				onClick: r[0] ||= z((e) => p("back"), ["stop"])
			}, [u(Y, { name: "arrow-left" })], 8, m_), s("div", h_, [
				s("p", g_, D(k(b)("player.nowPlaying")), 1),
				s("h2", __, D(t.media.name), 1),
				s("div", v_, [(x(!0), o(e, null, C(sn.value, (t, n) => (x(), o(e, { key: n }, [n > 0 && !t.cert ? (x(), o("span", y_, "·")) : a("", !0), s("span", { class: g({ player__cert: t.cert }) }, D(t.text), 3)], 64))), 128))])
			])]),
			Ne.value ? a("", !0) : (x(), o("div", b_, [
				R.value ? (x(), o("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": k(b)("player.seekBackward"),
					onClick: r[1] ||= z((e) => Dn(-10), ["stop"])
				}, [u(Y, { name: "rewind" }), s("span", { class: "player__center-skip-count" }, D(10))], 8, x_)) : a("", !0),
				s("button", {
					type: "button",
					class: g(["player__bigplay", { "is-playing": k(m).playing }]),
					"aria-label": k(m).playing ? k(b)("player.pause") : k(b)("player.play"),
					onClick: z(pn, ["stop"])
				}, [u(Y, { name: k(m).playing ? "pause" : "play" }, null, 8, ["name"])], 10, S_),
				R.value ? (x(), o("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": k(b)("player.seekForward"),
					onClick: r[2] ||= z((e) => Dn(10), ["stop"])
				}, [u(Y, { name: "forward" }), s("span", { class: "player__center-skip-count" }, D(10))], 8, C_)) : a("", !0)
			])),
			u(Wu, {
				video: N.value,
				language: k(m).subtitleLang,
				"style-config": k(_).captionStyle,
				lifted: R.value,
				"controls-root": L.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			Ne.value ? a("", !0) : (x(), o("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: L,
				class: "player__controls",
				onClick: r[9] ||= z(() => {}, ["stop"])
			}, [
				u(bc, {
					position: V.value,
					duration: k(m).duration,
					buffered: k(m).buffered,
					chapters: t.chapters,
					"thumbnail-at": Ae.value,
					onSeek: En,
					onScrubStart: On,
					onScrubEnd: kn
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				k(_).showMarkerTimeline && t.markers && t.markers.length > 0 ? (x(), i(hm, {
					key: 0,
					position: V.value,
					duration: k(m).duration,
					markers: t.markers,
					onSeek: En,
					onSimilar: nt
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : a("", !0),
				s("div", w_, [
					t.prevEpisode ? (x(), o("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.previousEpisode"),
						onClick: dn
					}, [u(Y, { name: "skip-back" })], 8, T_)) : a("", !0),
					s("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": k(m).playing ? k(b)("player.pause") : k(b)("player.play"),
						onClick: pn
					}, [u(Y, { name: k(m).playing ? "pause" : "play" }, null, 8, ["name"])], 8, E_),
					t.nextEpisode ? (x(), o("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.nextEpisode"),
						onClick: fn
					}, [u(Y, { name: "skip-forward" })], 8, D_)) : a("", !0),
					s("span", O_, [
						l(D(k(sc)(V.value)), 1),
						r[18] ||= s("span", { class: "player__sep" }, " / ", -1),
						l(D(k(sc)(k(m).duration)), 1)
					]),
					r[19] ||= s("span", { class: "player__grow" }, null, -1),
					s("button", {
						type: "button",
						class: g(["player__iconbtn player__favorite", { "is-on": E.value }]),
						"aria-label": E.value ? k(b)("itemActions.removeFavorite") : k(b)("itemActions.addFavorite"),
						"aria-pressed": E.value ? "true" : "false",
						onClick: A
					}, [u(Y, { name: E.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, k_),
					u(oc, {
						level: O.value,
						onCycle: j
					}, null, 8, ["level"]),
					u(Ql),
					u(uu),
					u(du, {
						ref_key: "qualityMenuRef",
						ref: de,
						open: me.value,
						"onUpdate:open": r[3] ||= (e) => me.value = e,
						levels: k(G).levels.value,
						variants: k(G).variants.value,
						"current-level": k(G).currentLevel.value,
						"auto-enabled": k(G).autoEnabled.value,
						"active-height": k(G).activeLevelHeight.value,
						onSelect: Re
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					W.value ? a("", !0) : (x(), o("span", {
						key: 2,
						class: "player__direct-badge",
						title: k(b)("player.qualityDirectStream")
					}, D(k(b)("player.directStream")), 9, A_)),
					u(Nd, {
						open: Nt.value,
						"onUpdate:open": r[4] ||= (e) => Nt.value = e,
						tracks: At.value,
						"audio-tracks": Bt.value,
						"active-audio": Vt.value,
						onSelectAudio: rn,
						onAddSubtitles: r[5] ||= (e) => Gt.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					u(sm, {
						open: Ht.value,
						"onUpdate:open": r[6] ||= (e) => Ht.value = e,
						chapters: t.chapters ?? [],
						onSeek: En
					}, null, 8, ["open", "chapters"]),
					u(bm, {
						ref_key: "sleepTimerRef",
						ref: le,
						"on-expire": Fn
					}, null, 512),
					s("button", {
						type: "button",
						class: g(["player__iconbtn player__syncplay", { "is-on": k(w).isInRoom }]),
						"aria-label": k(w).isInRoom ? k(b)("syncplay.inRoom") : k(b)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: r[7] ||= (e) => ge.value = !0
					}, [u(Y, { name: "user" })], 10, j_),
					s("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: r[8] ||= (e) => te.value = !0
					}, [u(Y, { name: "info" })], 8, M_),
					se.value ? (x(), o("button", {
						key: 3,
						type: "button",
						class: g(["player__iconbtn", { "is-on": ie.value }]),
						"aria-label": ie.value ? k(b)("player.exitPip") : k(b)("player.pip"),
						"aria-pressed": ie.value,
						onClick: Bn
					}, [u(Y, { name: "pip" })], 10, N_)) : a("", !0),
					s("button", {
						type: "button",
						class: g(["player__iconbtn", { "is-on": re.value }]),
						"aria-label": re.value ? k(b)("player.exitTheater") : k(b)("player.theater"),
						"aria-pressed": re.value,
						onClick: Ln
					}, [u(Y, { name: "theater" })], 10, P_),
					ce.value ? (x(), o("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ee.value ? k(b)("player.exitFullscreen") : k(b)("player.fullscreen"),
						onClick: Rn
					}, [u(Y, { name: ee.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, F_)) : a("", !0)
				])
			], 512)),
			Ne.value ? a("", !0) : (x(), i(Hp, {
				key: 3,
				position: V.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: En
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			Ne.value ? a("", !0) : (x(), i(Jp, {
				key: 4,
				position: V.value,
				markers: t.markers,
				onSkip: En
			}, null, 8, ["position", "markers"])),
			Ue.value && !Ne.value ? (x(), i(Vf, {
				key: 5,
				seconds: He.value,
				onResume: ht,
				onRestart: gt
			}, null, 8, ["seconds"])) : a("", !0),
			Ge.value && ft.value && !Ne.value ? (x(), i(kp, {
				key: 6,
				media: ft.value,
				remaining: Ke.value,
				total: k(8),
				counting: k(_).autoplay,
				onPlayNow: bt,
				onCancel: xt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : a("", !0),
			u(zd, {
				modelValue: Ze.value,
				"onUpdate:modelValue": r[10] ||= (e) => Ze.value = e,
				title: ut.value,
				size: "lg",
				onClose: ct
			}, {
				default: I(() => [s("div", I_, [et.value ? (x(), o("div", L_, [u(Yd, { label: k(b)("player.similarSearching") }, null, 8, ["label"])])) : tt.value ? (x(), o("div", R_, [u(Y, {
					name: "error",
					class: "similar-modal__state-icon"
				}), s("p", z_, D(tt.value), 1)])) : !et.value && Qe.value.length === 0 ? (x(), o("div", B_, [
					u(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					s("p", V_, D(k(b)("player.similarEmpty")), 1),
					s("p", H_, D(k(b)("player.similarEmptyHint")), 1)
				])) : (x(), o("ul", U_, [(x(!0), o(e, null, C(Qe.value, (e) => (x(), o("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [s("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => dt(e)
				}, [s("span", G_, [e.poster_url ? (x(), o("img", {
					key: 0,
					src: k(c)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, K_)) : (x(), o("span", q_, [u(Y, { name: "film" })]))]), s("span", J_, [s("span", Y_, D(e.name), 1), e.year ? (x(), o("span", X_, [l(D(e.year) + " ", 1), e.runtime ? (x(), o("span", Z_, " · " + D(e.runtime) + "m", 1)) : a("", !0)])) : a("", !0)])], 8, W_)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Pe.value ? (x(), i(Vp, {
				key: 7,
				title: t.media.name,
				progress: k(G).progress.value,
				onBack: r[11] ||= (e) => p("back")
			}, null, 8, ["title", "progress"])) : a("", !0),
			Fe.value ? (x(), i(Fp, {
				key: 8,
				title: t.media.name,
				onBack: r[12] ||= (e) => p("back"),
				onRetry: Le
			}, null, 8, ["title"])) : a("", !0),
			k(w).isInRoom ? (x(), i(a_, {
				key: 9,
				position: V.value,
				duration: k(m).duration,
				"is-playing": k(m).playing,
				onSeek: En,
				onPlay: r[13] ||= (e) => void N.value?.play()?.catch(() => {}),
				onPause: r[14] ||= (e) => void N.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : a("", !0),
			k(w).isInRoom ? (x(), i(mg, { key: 10 })) : a("", !0),
			u(qg, {
				modelValue: ge.value,
				"onUpdate:modelValue": r[15] ||= (e) => ge.value = e,
				onJoined: _e
			}, null, 8, ["modelValue"]),
			u(Jl, {
				open: te.value,
				shortcuts: k(ne),
				onClose: r[16] ||= (e) => te.value = !1
			}, null, 8, ["open", "shortcuts"]),
			u(bf, {
				open: Gt.value,
				"onUpdate:open": r[17] ||= (e) => Gt.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": qt.value,
				onAdded: Jt
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-dab1783e"]]), $_ = "1.0.3", ev = ["aria-label"], tv = ["src", "poster"], nv = { class: "mini__body" }, rv = { class: "mini__title" }, iv = { class: "mini__controls" }, av = ["aria-label"], ov = ["aria-label", "aria-pressed"], sv = ["aria-label"], cv = ["aria-label"], lv = {
	class: "mini__progress",
	"aria-hidden": "true"
}, uv = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: c } = vp(), l = t, d = qe(), p = ng(), { t: m } = J(), h = S(null), b = S(null), C = f("resumeReporter", null), w = !1, T = Nr(), E = mr(), O = r(() => d.current ? T.isFavorite(d.current.id) : !1);
		function A() {
			let e = d.current?.id;
			e && T.toggleFavorite(e, E.value);
		}
		let j = r(() => d.miniPlayer && !!d.current && (!!d.streamUrl || !!d.hlsMasterUrl)), M = r(() => d.current?.name ?? ""), N = r(() => Math.max(0, Math.min(1, d.progress)));
		F(() => p.currentSession, (e) => {
			if (!j.value || !e) return;
			let t = h.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), d.play()) : e.state === "paused" && (t.pause(), d.pause()), p.updateLocalPosition(t.currentTime), Math.abs(p.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, d.updateProgress(n, t.duration || d.duration);
			}
		});
		function P() {
			let e = h.value;
			e && (e.volume = d.volume, e.muted = d.muted, e.playbackRate = d.rate, d.position > 0 && (!e.duration || d.position < e.duration) && (e.currentTime = d.position), d.playing && e.play()?.catch(() => {}));
		}
		function L() {
			d.play(), p.notifyTransportCommand("", "play");
		}
		function R() {
			d.pause(), p.notifyTransportCommand("", "pause");
		}
		function z() {
			let e = h.value;
			e && (d.updateProgress(e.currentTime, e.duration), p.isInRoom && p.updateLocalPosition(e.currentTime));
		}
		function B() {
			w || (w = !0, C?.finish());
		}
		function V() {
			let e = h.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function H() {
			d.current && l("expand", d.current.id);
		}
		function ee() {
			C?.reportFinal?.(), d.closePlayer();
		}
		let U = 0;
		async function te() {
			let e = h.value;
			if (!e || !d.hlsMasterUrl) return;
			let t = ++U, n = d.hlsMasterUrl;
			b.value?.destroy(), b.value = null;
			try {
				let r = await Ac(e, n, {
					startPosition: d.position,
					onReady: () => {
						let e = h.value;
						e && (e.volume = d.volume, e.muted = d.muted, e.playbackRate = d.rate, d.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== U || !j.value || d.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				b.value = r;
			} catch {
				return;
			}
		}
		return F(() => [j.value, d.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (b.value?.destroy(), b.value = null) : await te();
		}, { flush: "post" }), y(async () => {
			j.value && d.hlsMasterUrl && await te();
		}), F(() => d.current?.id, () => {
			w = !1;
		}), F(() => d.playing, (e) => {
			let t = h.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), F(() => d.lastCommand, (e) => {
			let t = h.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : d.position + e.value, r = t.duration && t.duration > 0 ? t.duration : d.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, d.updateProgress(i, t.duration || void 0);
		}), v(() => {
			C?.reportFinal?.(), U++, b.value?.destroy(), b.value = null, h.value?.pause?.();
		}), (e, t) => (x(), i(n, { name: "mini" }, {
			default: I(() => [j.value ? (x(), o("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": k(m)("player.miniPlayer")
			}, [
				s("video", {
					ref_key: "videoRef",
					ref: h,
					class: "mini__video",
					src: k(d).streamUrl,
					poster: k(c)(k(d).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: P,
					onPlay: L,
					onPause: R,
					onTimeupdate: z,
					onEnded: B,
					onClick: H
				}, null, 40, tv),
				s("div", nv, [s("p", rv, D(M.value), 1), s("div", iv, [
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": k(d).playing ? k(m)("player.pause") : k(m)("player.play"),
						onClick: V
					}, [u(Y, { name: k(d).playing ? "pause" : "play" }, null, 8, ["name"])], 8, av),
					k(d).current ? (x(), o("button", {
						key: 0,
						type: "button",
						class: g(["mini__btn mini__btn--favorite", { "is-on": O.value }]),
						"aria-label": O.value ? k(m)("itemActions.removeFavorite") : k(m)("itemActions.addFavorite"),
						"aria-pressed": O.value ? "true" : "false",
						onClick: A
					}, [u(Y, { name: O.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, ov)) : a("", !0),
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": k(m)("player.expand"),
						onClick: H
					}, [u(Y, { name: "expand" })], 8, sv),
					s("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": k(m)("player.closePlayer"),
						onClick: ee
					}, [u(Y, { name: "x" })], 8, cv)
				])]),
				s("div", lv, [s("div", {
					class: "mini__progress-fill",
					style: _({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, ev)) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-19f3cc75"]]);
export { Sf as AMBIENT_SAMPLE_H, Cf as AMBIENT_SAMPLE_INTERVAL_MS, xf as AMBIENT_SAMPLE_W, Al as ARROW_ICONS, Pl as ARROW_LABELS, If as AmbientCanvas, Lu as CAPTION_BACKGROUND_OPTIONS, Iu as CAPTION_COLOR_OPTIONS, Ru as CAPTION_EDGE_OPTIONS, Fu as CAPTION_SIZE_OPTIONS, Nu as CAPTION_SIZE_SCALE, Wu as CaptionOverlay, Nd as CaptionsMenu, Hf as DIRECT_PLAY_EXTENSIONS, uv as MiniPlayer, El as PLAYER_SHORTCUTS, Q_ as Player, du as QualityMenu, Pe as RESUME_MAX_RATIO, Ne as RESUME_MIN_SECONDS, Vf as ResumePrompt, bc as Scrubber, Jl as ShortcutsHelp, Hp as SkipButton, uu as SpeedMenu, bf as SubtitleSearch, Uf as TRANSCODE_EXTENSIONS, Fp as TranscodeNotice, Vp as TranscodePreparing, $f as UPNEXT_COUNTDOWN_SECONDS, tp as UPNEXT_RING_CIRCUMFERENCE, ep as UPNEXT_RING_RADIUS, kp as UpNext, Ql as VolumeControl, Tu as activeAudioIndex, Af as ambientGradient, wu as applyAudioTrack, Cu as applyTrackModes, Ac as attachHls, Tf as averageRegion, Uu as captionStyleVars, ku as cleanCueText, Hu as edgeShadow, Gf as extensionOf, sc as formatTime, Rl as handleShortcut, Su as hasActiveCaptions, Pf as isBatterySaving, Xc as isFailedStatus, qf as isFatalMediaError, Ec as isNativeHlsSupported, Yc as isPlayable, Il as isTypingTarget, bu as listAudioTracks, yu as listSubtitleTracks, Kf as needsTranscode, Lc as parseSubtitleTracks, qc as parseTranscodeStart, Jc as parseTranscodeStatus, $_ as phlixUiVersion, Au as readActiveCueLines, Zc as resolveStreamUrl, xu as resolveTextTrack, Df as rgbString, Of as rgbaString, np as ringDashoffset, Ef as sampleAmbient, zc as transcodeStartPath, Kc as transcodeStatusPath, $c as useHlsTranscode, zl as useKeyboardShortcuts, qe as usePlayerStore };

//# sourceMappingURL=player.js.map