import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createStaticVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, markRaw as p, mergeModels as m, nextTick as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, onMounted as y, onScopeDispose as b, openBlock as x, ref as S, renderList as C, renderSlot as w, resolveDynamicComponent as T, shallowRef as E, toDisplayString as D, toRef as O, unref as k, useId as A, useModel as j, vModelDynamic as M, vModelText as N, vShow as P, watch as F, withCtx as I, withDirectives as L, withKeys as R, withModifiers as z } from "vue";
import { routerKey as B } from "vue-router";
import { defineStore as V, getActivePinia as H } from "pinia";
new Set(/* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."));
var ee = 128, U = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, te = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, ne = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", re = RegExp(`^(?:rgba?|hsla?)\\((?: *)${ne}(?:(?: *)[,/](?: *)${ne}){2,3}(?: *)\\)$`, "i"), ie = ["transparent", "currentcolor"];
function ae(e) {
	let t = e.trim();
	return t === "" || t.length > ee ? !1 : ie.includes(t.toLowerCase()) ? !0 : U.test(t) || re.test(t) || te.test(t);
}
// src/components/player/quality.ts
var oe = "auto", se = "original";
function ce(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function le(e) {
	return e >= 2160 ? "4K" : ce(e);
}
function ue(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = ce(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: le(r.height)
		}));
	}
	return n;
}
function de(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) ce(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function fe(e, t) {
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
function pe(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function me(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && fe(e, n) >= 0;
}
function he(e, t) {
	if (t < 0) return oe;
	let n = e.find((e) => e.index === t);
	return n ? ce(n.height) : oe;
}
var ge = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function _e(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? ge[e] : ge.high;
}
// src/stores/usePreferencesStore.ts
var ve = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, W = [
	"sm",
	"md",
	"lg",
	"xl"
], ye = [
	"none",
	"semi",
	"solid"
], be = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function xe(e) {
	let t = { ...ve };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && W.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && ae(r) && (t.textColor = r), typeof n.background == "string" && ye.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && be.includes(n.edge) && (t.edge = n.edge), t;
}
var Se = {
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
	captionStyle: { ...ve },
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
function Ce(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function we() {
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
function Te() {
	return `preset-${we()}`;
}
function Ee(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!Ce(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : Te();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (Ce(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var G = "phlix.prefs";
function De() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function Oe() {
	return typeof window > "u" ? !1 : window.__PHLIX__?.defaultTv === !0;
}
function ke() {
	return !(De() || Oe());
}
function Ae() {
	return {
		...Se,
		atmosphere: ke()
	};
}
function je(e, t) {
	if (!Ce(e)) return {};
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
			r === "captionStyle" ? n[r] = xe(i) : r === "filterPresets" && (n[r] = Ee(i));
		}
	}
	return n;
}
function Me() {
	let e = Ae();
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(G);
		return t ? {
			...e,
			...je(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
var Ne = V("phlix-prefs", () => {
	let e = Me(), t = S(e.theme), n = S(e.accent), i = S(e.density), a = S(e.cardSize), o = S(e.gridDensity), s = S(e.viewMode), c = S(e.reducedMotion), l = S(e.autoplay), u = S(e.defaultVolume), d = S(e.defaultQuality), f = S(e.defaultSubtitleLang), p = S(e.defaultAudioLang), m = S(e.subtitlePreferenceSet), h = S({
		...ve,
		...e.captionStyle
	}), g = S(e.atmosphere), _ = S(e.tv), v = S(e.filterPresets ? [...e.filterPresets] : []), y = S(e.showMarkerTimeline), x = S(e.crossfadeDuration), C = S(e.crossfadeFadeIn), w = S(e.crossfadeFadeOut), T = S(e.gaplessEnabled), E = S(e.preferredAudioQuality), D = S(e.subtitleOffsetSeconds), O = S(e.audioOffsetSeconds), k = S(e.loudnessNormalization), A = S(De()), j = null, M = (e) => {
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
			id: r >= 0 ? v.value[r].id : Te(),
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
			localStorage.setItem(G, JSON.stringify(e));
		} catch {}
	}
	F(P, (e) => {
		R !== null && clearTimeout(R), R = setTimeout(() => {
			R = null;
			try {
				localStorage.setItem(G, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", z), b(() => {
		R !== null && (clearTimeout(R), R = null), typeof window < "u" && window.removeEventListener("pagehide", z), j &&= (j.removeEventListener?.("change", M), null);
	});
	function B() {
		let e = Se;
		t.value = e.theme, n.value = e.accent, i.value = e.density, a.value = e.cardSize, o.value = e.gridDensity, s.value = e.viewMode, c.value = e.reducedMotion, l.value = e.autoplay, u.value = e.defaultVolume, d.value = e.defaultQuality, f.value = e.defaultSubtitleLang, p.value = e.defaultAudioLang, m.value = e.subtitlePreferenceSet, h.value = { ...ve }, g.value = ke(), _.value = e.tv, v.value = [...e.filterPresets], y.value = e.showMarkerTimeline, x.value = e.crossfadeDuration, C.value = e.crossfadeFadeIn, w.value = e.crossfadeFadeOut, T.value = e.gaplessEnabled, E.value = e.preferredAudioQuality, D.value = e.subtitleOffsetSeconds, O.value = e.audioOffsetSeconds, k.value = e.loudnessNormalization;
	}
	function V() {
		return _e(E.value);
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
}), Pe = 30, Fe = .95, Ie = 5e3, Le = "phlix.resume", Re = "phlix.resume.touched";
function ze() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(Le), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function Be() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(Re), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function Ve(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function He(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function Ue(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${Ve(n).toString(36)}-${He(n).toString(36)}`;
}
function We(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
function Ge(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
}
var Ke = .1;
function qe(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var Je = V("phlix-player", () => {
	let e = Ne(), t = S(null), n = S(""), i = S([]), a = S(!1), o = S(0), s = S(0), c = S(0), l = S(e.defaultVolume), u = S(!1), d = S(!1), f = S(1), p = S(e.defaultQuality), m = S(e.defaultSubtitleLang), h = S(qe(e.subtitleOffsetSeconds) ?? 0), g = S(qe(e.audioOffsetSeconds) ?? 0), _ = S(""), v = S(!1), y = S(ze()), b = S(Be()), x = S(null), C = 0, w = r(() => s.value > 0 ? o.value / s.value : 0), T = r(() => i.value[0] ?? null);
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
				localStorage.setItem(Le, JSON.stringify(y.value)), localStorage.setItem(Re, JSON.stringify(b.value));
			};
			try {
				e();
			} catch {
				try {
					D(Math.floor(Object.keys(y.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - k;
		e || n >= Ie ? (clearTimeout(O), O = void 0, t()) : O === void 0 && (O = setTimeout(() => {
			O = void 0, t();
		}, Ie - n));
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
			id: Ue(e),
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
		let t = We(e);
		t !== null && (l.value = t, t > 0 && (u.value = !1, d.value = !1));
	}
	function ne() {
		u.value = !u.value, d.value = !1;
	}
	function re(e) {
		let t = Ge(e);
		t !== null && (f.value = t);
	}
	function ie(e) {
		p.value = e;
	}
	function ae(e) {
		m.value = e;
	}
	function oe(t) {
		let n = qe(t);
		n !== null && (h.value = n, e.subtitleOffsetSeconds = n);
	}
	function se(t) {
		let n = qe(t);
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
		let t = We(e.defaultVolume);
		t !== null && (l.value = t), p.value = e.defaultQuality, m.value = e.defaultSubtitleLang;
		let n = qe(e.subtitleOffsetSeconds);
		n !== null && (h.value = n);
		let r = qe(e.audioOffsetSeconds);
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
}), Ye = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function Xe(e) {
	return e ? {
		mode: "client-compressor",
		source: "preferences",
		...Ye
	} : null;
}
function Ze(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function Qe() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function $e(e, t, n) {
	let r = n ?? Qe();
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
function et(e) {
	let t = Ne(), n = E("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!Ze(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = Xe(!0);
				if (t === null) return;
				if (r = $e(e, t), r === null) {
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
function tt(e) {
	"@babel/helpers - typeof";
	return tt = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, tt(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPrimitive.js
function nt(e, t) {
	if (tt(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (tt(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPropertyKey.js
function rt(e) {
	var t = nt(e, "string");
	return tt(t) == "symbol" ? t : t + "";
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/defineProperty.js
function it(e, t, n) {
	return (t = rt(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// src/api/errors.ts
var K = class extends Error {
	constructor(e, t, n = null) {
		super(e), it(this, "status", void 0), it(this, "body", void 0), this.status = t, this.body = n, this.name = "ApiError";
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
// node_modules/@phlix/contracts/dist/phlix-contracts.js
var lt = {
	SERVERS_READ: "mcp:servers:read",
	LIBRARY_READ: "mcp:library:read",
	PLAYBACK_READ: "mcp:playback:read",
	PLAYBACK_CONTROL: "mcp:playback:control"
};
lt.SERVERS_READ, lt.LIBRARY_READ, lt.PLAYBACK_READ, lt.PLAYBACK_CONTROL;
var q = {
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
}, ut = /* @__PURE__ */ "auth.hub.claim.server.proxy.quota.stream.access.gateway.relay.mcp.mcp_token.alexa.tls.csrf.user.plugin.library.metadata.poster.profile.dlna.casting.quickconnect.common.federation.share.invite.request.admin.updates.identity.provider.oauth.ldap.syncplay.legacy".split("."), dt = Object.values(q.auth), ft = Object.values(q.hub), pt = Object.values(q.claim), mt = Object.values(q.server), ht = Object.values(q.proxy), gt = Object.values(q.quota), _t = Object.values(q.stream), vt = Object.values(q.access), yt = Object.values(q.gateway), bt = Object.values(q.relay), xt = Object.values(q.mcp), St = Object.values(q.mcp_token), Ct = Object.values(q.alexa), wt = Object.values(q.tls), Tt = Object.values(q.csrf), Et = Object.values(q.user), Dt = Object.values(q.plugin), Ot = Object.values(q.library), kt = Object.values(q.metadata), At = Object.values(q.poster), jt = Object.values(q.profile), Mt = Object.values(q.dlna), Nt = Object.values(q.casting), Pt = Object.values(q.quickconnect), Ft = Object.values(q.common), It = Object.values(q.federation), Lt = Object.values(q.share), Rt = Object.values(q.invite), zt = Object.values(q.request), Bt = Object.values(q.admin), Vt = Object.values(q.updates), Ht = Object.values(q.identity), Ut = Object.values(q.provider), Wt = Object.values(q.oauth), Gt = Object.values(q.ldap), Kt = Object.values(q.syncplay), qt = Object.values(q.legacy), Jt = {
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
		noResultsDescription: "Try a different spelling or fewer words.",
		kindMovie: "Movies",
		kindSeries: "Series",
		kindSeason: "Seasons",
		kindEpisode: "Episodes",
		kindTrack: "Tracks",
		kindMusic: "Music",
		kindAlbum: "Albums",
		kindArtist: "Artists",
		kindVideo: "Videos",
		kindAudio: "Audio",
		kindBook: "Books",
		kindPhoto: "Photos",
		kindAudiobook: "Audiobooks",
		kindOther: "Other"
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
		it(this, "storage", void 0), it(this, "memory", {}), this.storage = e;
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
function Pn(e) {
	return typeof e == "string" ? e : typeof e == "number" && !Number.isNaN(e) ? String(e) : null;
}
function Fn(e) {
	return typeof e == "number" && !Number.isNaN(e) ? e : typeof e == "string" && e.trim() !== "" && !Number.isNaN(Number(e)) ? Number(e) : null;
}
function In(e) {
	let t = e && typeof e == "object" ? e : {}, n = Pn(t.name) ?? "Unknown Artist", r = Fn(t.album_count), i = Fn(t.track_count);
	return {
		id: n,
		name: n,
		imageUrl: Pn(t.image_url),
		albumCount: r ?? void 0,
		trackCount: i ?? void 0
	};
}
function Ln(e) {
	let t = e && typeof e == "object" ? e : {}, n = t.metadata && typeof t.metadata == "object" ? t.metadata : {}, r = Pn(n.title) ?? Pn(t.name) ?? Pn(t.title) ?? "Unknown Track";
	return {
		id: Pn(t.id) ?? "",
		title: r,
		durationSecs: Fn(n.duration_secs) ?? Fn(t.duration_secs) ?? 0,
		trackNumber: Fn(n.track_number) ?? Fn(t.track_number),
		streamUrl: Pn(t.stream_url)
	};
}
function Rn(e) {
	let t = e && typeof e == "object" ? e : {}, n = Pn(t.name) ?? Pn(t.title) ?? "Unknown Album", r = Array.isArray(t.tracks) ? t.tracks : [], i = Fn(t.track_count) ?? r.length;
	return {
		id: n,
		title: n,
		artist: Pn(t.artist),
		albumArtUrl: Pn(t.album_art_url),
		year: Fn(t.year),
		totalTracks: i,
		tracks: r.map(Ln),
		tracksTruncated: Nn(t.tracks_truncated)
	};
}
function zn(e, t, n) {
	return {
		total: Fn(e.total) ?? t,
		limit: Fn(e.limit) ?? n.limit ?? 100,
		offset: Fn(e.offset) ?? n.offset ?? 0
	};
}
function Bn(e) {
	let t = {};
	return e.limit !== void 0 && (t.limit = String(e.limit)), e.offset !== void 0 && (t.offset = String(e.offset)), t;
}
function Vn(e) {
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
function Hn(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		type: typeof t.type == "string" ? t.type : "movie"
	}];
}
function Un(e) {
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
function Wn(e) {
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
var Gn = /^(?:[a-z][a-z0-9_]*_[a-z0-9_]*|[A-Z][A-Z0-9_]*_[A-Z0-9_]*|[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)$/;
function Kn(e) {
	return Gn.test(e);
}
function qn(e) {
	if (e !== null && en(e)) {
		let t = tn.en[e];
		if (typeof t == "string" && t !== "") return t;
	}
	return null;
}
var Jn = /* @__PURE__ */ new WeakMap(), Yn = /* @__PURE__ */ new Map(), Xn = 16;
function Zn(e, t) {
	if (Yn.size >= Xn) {
		let t = Yn.keys().next();
		!t.done && t.value !== e && Yn.delete(t.value);
	}
	Yn.set(e, t);
}
var Qn = /* @__PURE__ */ new Set();
function $n(e) {
	if (Qn.size >= Xn && !Qn.has(e)) {
		let e = Qn.values().next();
		e.done || Qn.delete(e.value);
	}
	Qn.add(e);
}
function er() {
	Yn.clear(), Qn.clear();
}
function tr(e) {
	return e === 429 || e >= 500;
}
var nr = class {
	constructor(e = {}) {
		it(this, "baseUrl", void 0), it(this, "explicitTokenStore", void 0), it(this, "doFetch", void 0), it(this, "timeoutMs", void 0), it(this, "instanceHeaders", void 0), it(this, "loginPath", void 0), this.baseUrl = e.baseUrl ?? (typeof window < "u" ? window.location.origin : ""), this.explicitTokenStore = e.tokenStore ?? null, this.doFetch = e.fetchImpl ?? globalThis.fetch.bind(globalThis), this.timeoutMs = e.timeoutMs ?? An, this.instanceHeaders = Mn(e.headers ?? {}), this.loginPath = e.loginPath ?? "/login";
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
			return e.ok && Sn(this.tokens) === "cookie" && a === this.probeTarget() && Qn.delete(a), e.status === 401 && this.hasSessionArtifact() && await this.refreshToken() && (e = await l()), await this.handleResponse(e);
		} catch (e) {
			throw e instanceof ot || r?.aborted || e instanceof K ? e : e instanceof TypeError || ct() ? new at() : e;
		} finally {
			r && r.removeEventListener("abort", c);
		}
	}
	probeTarget() {
		return `${this.baseUrl}/api/v1/auth/me`;
	}
	hasSessionArtifact() {
		return Sn(this.tokens) === "cookie" ? !Qn.has(this.probeTarget()) : this.tokens.getAccessToken() !== null || this.tokens.getRefreshToken() !== null;
	}
	async handleResponse(e) {
		if (e.status === 204 || e.status === 205) return;
		let t = (e.headers.get("content-type") ?? "").includes("application/json"), n;
		if (t) try {
			n = await e.json();
		} catch {
			throw new K("Invalid JSON in response body", e.status, null);
		}
		else n = await e.text();
		if (!e.ok) throw new K(this.extractError(n), e.status, n);
		return n;
	}
	extractError(e) {
		if (e && typeof e == "object") {
			let t = e, n = typeof t.error == "string" && t.error !== "" ? t.error : null, r = typeof t.message == "string" && t.message !== "" ? t.message : null, i = typeof t.code == "string" ? t.code : null;
			if (n !== null && Kn(n)) {
				let e = qn(i) ?? qn(n);
				return e === null ? r ?? n : e;
			}
			if (r !== null) return r;
			if (n !== null) return n;
			let a = qn(i);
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
		let e = this.tokens, t = Jn.get(e);
		if (t !== void 0) return t;
		let n = this.performRefresh(e).finally(() => {
			Jn.delete(e);
		});
		return Jn.set(e, n), n;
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
			return n.ok ? (Qn.delete(this.probeTarget()), !0) : (tr(n.status) || this.expireSession(), !1);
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
			if (!r.ok) return tr(r.status) || this.expireSessionUnlessRotated(t), !1;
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
		let e = `${this.baseUrl}/api/v1/auth/me`, t = Yn.get(e);
		if (t !== void 0) return t;
		let n = this.performCookieProbe(e).then((t) => (t === "unreachable" ? Yn.delete(e) : t === "none" ? $n(e) : Qn.delete(e), t));
		return Zn(e, n), n;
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
		if (!t || typeof t != "object") throw new K("Malformed /auth/me response: missing user object", 200, e);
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
			trailers: r.map((e) => Un(e)),
			count: typeof n?.count == "number" ? n.count : r.length
		};
	}
	async createPlaylist(e, t) {
		let n = await this.post("/api/v1/playlists", {
			name: e,
			library_id: t
		}), r = n?.collection;
		if (!r || typeof r != "object") throw new K("Malformed /api/v1/playlists response: missing collection object", 200, n);
		let i = r;
		if (typeof i.id != "string" || i.id === "") throw new K("Malformed /api/v1/playlists response: collection has no usable id", 200, n);
		return {
			id: i.id,
			name: typeof i.name == "string" ? i.name : e
		};
	}
	addToPlaylist(e, t) {
		return this.post(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	getPlaylists(e) {
		return this.get("/api/v1/collections", void 0, e).then((e) => (Array.isArray(e?.collections) ? e.collections : []).flatMap(Vn));
	}
	getPlaylist(e, t) {
		return this.get(`/api/v1/collections/${encodeURIComponent(e)}`, void 0, t).then((e) => {
			let t = Vn(e?.collection)[0];
			if (!t) throw new K("Malformed /api/v1/collections/{id} response: missing collection object", 200, e);
			let n = Array.isArray(e?.items) ? e.items.flatMap(Hn) : [];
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
		return Array.isArray(a.candidates) ? a.candidates.map(Wn) : [];
	}
	downloadSubtitle(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/subtitles/download`, t);
	}
	async listArtists(e = {}, t) {
		let n = Bn(e), r = await this.get("/api/v1/music/artists", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.artists) ? r.artists : [];
		return {
			artists: i.map(In),
			...zn(r, i.length, e)
		};
	}
	async getArtist(e, t) {
		return In((await this.get(`/api/v1/music/artist?name=${encodeURIComponent(e)}`, void 0, t)).artist);
	}
	async listAlbums(e = {}, t) {
		let n = Bn(e);
		e.artist !== void 0 && e.artist !== "" && (n.artist = e.artist);
		let r = await this.get("/api/v1/music/albums", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.albums) ? r.albums : [];
		return {
			albums: i.map(Rn),
			...zn(r, i.length, e),
			artist: Pn(r.artist)
		};
	}
	async getAlbum(e, t, n) {
		let r = t !== void 0 && t !== "" ? `&artist=${encodeURIComponent(t)}` : "";
		return Rn((await this.get(`/api/v1/music/album?name=${encodeURIComponent(e)}${r}`, void 0, n)).album);
	}
	async listTracks(e = {}, t) {
		let n = Bn(e), r = await this.get("/api/v1/music/tracks", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.tracks) ? r.tracks : [];
		return {
			tracks: i.map(Ln),
			...zn(r, i.length, e)
		};
	}
	async getTrack(e, t) {
		return Ln((await this.get(`/api/v1/music/tracks/${encodeURIComponent(e)}`, void 0, t)).track);
	}
	logout(e = !0) {
		return er(), this.tokens.clear(), Sn(this.tokens) === "cookie" ? this.postLogoutClear().then(() => {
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
new nr();
var rr = V("phlix-toast", () => {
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
function ir(e) {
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
function ar(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function or(e) {
	return {
		user_id: typeof e.user_id == "string" ? e.user_id : String(e.user_id ?? ""),
		bytes_in: ar(e.bytes_in),
		bytes_out: ar(e.bytes_out),
		quota_bytes_in: ar(e.quota_bytes_in),
		quota_bytes_out: ar(e.quota_bytes_out),
		max_concurrent_streams: ar(e.max_concurrent_streams),
		throttle_bps: ar(e.throttle_bps)
	};
}
var sr = [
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
], cr = {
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
sr.length - 1, sr.map((e) => ({
	value: e,
	label: cr[e]
}));
function lr(e) {
	let t = sr.indexOf(e);
	if (t === -1) throw Error(`Unknown content rating "${String(e)}" — expected one of: ${sr.join(", ")}`);
	return t;
}
function ur(e) {
	return {
		...e,
		is_active: Nn(e.is_active),
		is_admin: Nn(e.is_admin)
	};
}
var dr = class {
	constructor(e) {
		it(this, "client", void 0), this.client = e;
	}
	async list(e) {
		let t = e?.status ? `?status=${encodeURIComponent(e.status)}` : "", { users: n } = await this.client.get(`/api/v1/admin/users${t}`);
		return Array.isArray(n) ? n.map(ir) : [];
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
		return ir(t);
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
		return or(await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/bandwidth`) ?? {});
	}
	async setThrottle(e, t) {
		return or(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/throttle`, { throttle_bps: t }) ?? {});
	}
	async setQuota(e, t) {
		return or(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/quota`, t) ?? {});
	}
	async listProfiles(e) {
		let { profiles: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`);
		return Array.isArray(t) ? t : [];
	}
	createProfile(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`, {
			name: t.name,
			rating: lr(t.rating)
		});
	}
	async getProfile(e) {
		let { profile: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
		return t;
	}
	updateProfile(e, t) {
		let n = {};
		return t.name !== void 0 && (n.name = t.name), t.rating !== void 0 && (n.rating = lr(t.rating)), this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}`, n);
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
		return Array.isArray(e) ? e.map(ur) : [];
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
}, fr = class {
	constructor(e) {
		it(this, "client", void 0), this.client = e;
	}
	verifyPin(e, t) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/pin/verify`, { pin: t });
	}
};
// src/composables/useApiBase.ts
function pr(e) {
	return typeof e == "string" ? e : e?.value ?? "";
}
function mr() {
	let e = f("apiBase", "");
	return r(() => pr(e));
}
function hr() {
	let e = f("mediaApiBase", void 0), t = f("apiBase", "");
	return r(() => pr(e) || pr(t));
}
// src/composables/useMessages.ts
var gr = [
	"en",
	"es",
	"fr",
	"de",
	"it",
	"pt_BR",
	"ja"
], _r = [
	"ar",
	"he",
	"fa",
	"ur"
];
function vr(e) {
	let t = e.split(/[-_]/)[0].toLowerCase();
	return _r.includes(t) ? "rtl" : "ltr";
}
function yr(e) {
	let t = (typeof e == "string" && gr.includes(e) ? e : "en").replace(/_/g, "-");
	return {
		lang: t,
		dir: vr(t)
	};
}
function br(e) {
	if (typeof document > "u" || typeof document.documentElement?.setAttribute != "function") return;
	let t = document.documentElement, { lang: n, dir: r } = yr(e);
	t.getAttribute("lang") !== n && t.setAttribute("lang", n), t.getAttribute("dir") !== r && t.setAttribute("dir", r);
}
function J() {
	let e = f("phlixConfig", null);
	return br(e?.locale), { t: _n(e?.messages) };
}
// src/utils/wireErrors.ts
function xr(e) {
	if (e instanceof K) {
		let t = e.body;
		if (typeof t == "object" && t && typeof t.code == "string") return t.code;
	}
	return null;
}
// src/stores/useAuthStore.ts
function Sr(e) {
	return typeof e == "string" ? e : e?.value ?? "/login";
}
function Cr(e) {
	return !(e instanceof K) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
var wr = null, Tr = V("auth", () => {
	let e = Dn(), t = mr(), { t: n } = J(), i = f("loginPath", "/login"), a = r(() => Sr(i)), o = new nr({
		tokenStore: e,
		baseUrl: t.value,
		loginPath: a.value
	});
	F(t, (e) => o.setBaseUrl(e));
	let s = S(null), c = S(!1), l = S(null), u = S(null), d = S(e.getAccessToken()), p = S(!1), m = null, h = S(0);
	function g() {
		h.value += 1;
	}
	let _ = r(() => d.value !== null), v = r(() => s.value?.is_admin === !0);
	if (typeof window < "u") {
		wr && window.removeEventListener("phlix:auth-expired", wr);
		let e = () => {
			d.value = null, s.value = null, g();
		};
		window.addEventListener("phlix:auth-expired", e), wr = e, b(() => {
			window.removeEventListener("phlix:auth-expired", e), wr === e && (wr = null);
		});
	}
	function y(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), d.value = Sn(e) === "cookie" || t, er();
	}
	async function x(e, t) {
		if (c.value) return !1;
		c.value = !0, l.value = null, u.value = null;
		try {
			let n = {
				username: e,
				password: t
			};
			e.includes("@") && (n.email = e);
			let r = await o.post("/api/v1/auth/login", n);
			return y(r.access_token, r.refresh_token), await w(), _.value && g(), _.value;
		} catch (e) {
			return l.value = e instanceof Error ? e.message : n("auth.signInFailed"), u.value = Cr(e), !1;
		} finally {
			c.value = !1;
		}
	}
	async function C(e, t, r) {
		if (c.value) return !1;
		c.value = !0, l.value = null, u.value = null;
		try {
			let n = await o.post("/api/v1/auth/register", {
				email: e,
				username: t,
				password: r
			});
			return y(n.access_token, n.refresh_token), await w(), _.value && g(), _.value;
		} catch (e) {
			return l.value = e instanceof Error ? e.message : n("auth.signupFailed"), u.value = Cr(e), !1;
		} finally {
			c.value = !1;
		}
	}
	async function w() {
		if (!_.value) return "valid";
		u.value = null;
		try {
			return s.value = await o.getCurrentUser(), "valid";
		} catch (t) {
			return u.value = Cr(t), s.value = null, t instanceof K ? (e.clear(), d.value = null, g(), "invalid") : (l.value = t instanceof Error ? t.message : n("auth.serverUnreachable"), "unreachable");
		}
	}
	async function T() {
		if (d.value === null && Sn(e) === "cookie") {
			let e = await o.probeCookieSession();
			if (e === "session") d.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return w();
	}
	async function E() {
		if (!p.value) return m === null && (m = T().then((e) => {
			e === "unreachable" ? m = null : p.value = !0;
		})), m;
	}
	async function D() {
		d.value = null, s.value = null, g(), await o.logout(!1), typeof window < "u" && (window.location.href = a.value);
	}
	async function O(e) {
		c.value = !0, l.value = null, u.value = null;
		try {
			let t = await o.uploadAvatar(e);
			s.value && (s.value.avatar_url = t.avatar_url);
		} catch (e) {
			throw l.value = e instanceof Error ? e.message : "Avatar upload failed", u.value = Cr(e), e;
		} finally {
			c.value = !1;
		}
	}
	async function k() {
		c.value = !0, l.value = null, u.value = null;
		try {
			await o.deleteAvatar(), s.value && (s.value.avatar_url = null);
		} catch (e) {
			throw l.value = e instanceof Error ? e.message : "Avatar deletion failed", u.value = Cr(e), e;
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
		accountEpoch: h,
		isLoggedIn: _,
		isAdmin: v,
		client: o,
		login: x,
		signup: C,
		setTokens: y,
		fetchUser: w,
		init: E,
		logout: D,
		resetAllForAccount: g,
		uploadAvatar: O,
		deleteAvatar: k
	};
}), Er = "phlix.active_profile", Dr = Er;
function Or(e) {
	return `${Er}.${e}`;
}
function kr(e) {
	if (typeof localStorage > "u" || e === null) return null;
	let t = localStorage.getItem(Or(e));
	return typeof t == "string" && t !== "" ? t : null;
}
function Ar(e, t) {
	if (typeof localStorage > "u" || e === null) return;
	let n = Or(e);
	t === null ? localStorage.removeItem(n) : localStorage.setItem(n, t);
}
function jr() {
	typeof localStorage < "u" && localStorage.removeItem(Dr);
}
var Mr = V("profile", () => {
	let e = Tr(), t = mr();
	function n() {
		let t = e.user?.id;
		return typeof t == "string" && t !== "" ? t : null;
	}
	let i = n();
	jr();
	let a = S([]), o = S(!1), s = S(!1), c = S(null), l = S(null), u = S(kr(i)), d = S(null), f = S(!1), p = S(!1), m = S(0), h = null;
	function g(e) {
		return h ? h.setBaseUrl(e) : h = new nr({ baseUrl: e }), h;
	}
	function _(e) {
		return new dr(g(e));
	}
	let { t: v } = J();
	function y(e, t) {
		let n = xr(e);
		if (n !== null && en(n)) return n;
		let r = e instanceof K ? e.body : null, i = r && typeof r == "object" ? r.error : void 0;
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
				n !== null && n !== u.value && (u.value = n, Ar(i, n));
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
			return e.setTokens(r.access_token, r.refresh_token), r.user && typeof r.user == "object" && (e.user = r.user), u.value = r.profile_id ?? n, Ar(i, u.value), f.value = !0, p.value = !1, a.value = a.value.map((e) => ({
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
			return await new fr(g(t.value)).verifyPin(e, n), { kind: "ok" };
		} catch (e) {
			if (e instanceof K) {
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
			return n && (u.value = null, Ar(i, null)), await D(!0), n && u.value !== null && (m.value += 1), !0;
		} catch (e) {
			return b("profiles.deleteError", e), !1;
		}
	}
	function L() {
		a.value = [], o.value = !1, E = null, s.value = !1, c.value = null, l.value = null, d.value = null, f.value = !1, p.value = !1, u.value = null, Ar(i, null);
	}
	return F(u, (e, t) => {
		t !== null && e !== t && (m.value += 1);
	}), F(() => e.isLoggedIn, (e) => {
		e || L();
	}), F(n, (e, t) => {
		e !== null && e !== t && (i = e, u.value === null && (u.value = kr(e)));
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
}), Nr = /* @__PURE__ */ new Map(), Pr = null, Fr = null;
function Ir() {
	if (H() == null) return;
	let e = Mr();
	e !== Pr && (Fr?.(), Pr = e, Fr = F(() => e.epoch, () => {
		Nr.clear();
	}));
}
function Lr() {
	Ir(), Nr.clear();
}
// src/stores/useUserItemDataStore.ts
var Rr = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
}), zr = V("user-item-data", () => {
	let e = S(/* @__PURE__ */ new Map()), t = Mr();
	F(() => t.epoch, () => {
		e.value = /* @__PURE__ */ new Map(), d.clear();
	});
	let n = Tr();
	F(() => n.accountEpoch, () => {
		e.value = /* @__PURE__ */ new Map(), d.clear(), a = null, Lr();
	});
	let { t: r } = J();
	function i(e) {
		return e instanceof at ? r("errors.network") : e instanceof ot ? r("errors.timeout") : e instanceof K && e.message === pn.errors.requestFailed ? r("errors.requestFailed") : st(e, r("errors.requestFailed"));
	}
	let a = null;
	function o(e) {
		return a ? a.setBaseUrl(e) : a = new nr({ baseUrl: e }), a;
	}
	function s(t) {
		return e.value.get(t)?.favorite ?? !1;
	}
	function c(t) {
		return e.value.get(t)?.like_level ?? 0;
	}
	function l(t) {
		return e.value.get(t)?.watched ?? !1;
	}
	function u(t) {
		return e.value.get(t) ?? { ...Rr };
	}
	let d = /* @__PURE__ */ new Map();
	function f(e, t) {
		let n = d.get(e) ?? { ...Rr };
		d.set(e, {
			...n,
			...t
		});
	}
	function p(t) {
		if (!t || typeof t.id != "string") return;
		let n = t.user_data, r = {
			favorite: n?.favorite ?? !1,
			rating: n?.rating ?? null,
			like_level: n?.like_level ?? 0,
			watched: n?.watched ?? !1
		};
		e.value.set(t.id, r), d.set(t.id, { ...r });
	}
	function m(t, n) {
		let r = e.value.get(t) ?? { ...Rr };
		e.value.set(t, {
			...r,
			...n
		});
	}
	async function h(e, t) {
		let n = s(e), a = !n;
		m(e, { favorite: a });
		try {
			let n = o(t);
			a ? await n.addFavorite(e) : await n.removeFavorite(e), f(e, { favorite: a });
		} catch (t) {
			let o = d.get(e);
			m(e, { favorite: o ? o.favorite : n });
			let s = r(a ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
			rr().error(`${s}: ${i(t)}`);
		}
	}
	async function g(e, t) {
		let n = l(e), a = !n;
		m(e, { watched: a });
		try {
			let n = o(t);
			a ? await n.markWatched(e) : await n.markUnwatched(e), f(e, { watched: a });
		} catch (t) {
			let o = d.get(e);
			m(e, { watched: o ? o.watched : n });
			let s = r(a ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
			rr().error(`${s}: ${i(t)}`);
		}
	}
	async function _(e, t, n) {
		let a = Math.trunc(Number(t));
		Number.isFinite(a) || (a = 0), a < -2 && (a = -2), a > 2 && (a = 2);
		let s = c(e);
		m(e, { like_level: a });
		try {
			await o(n).setLikeLevel(e, a), f(e, { like_level: a });
		} catch (t) {
			let n = d.get(e);
			m(e, { like_level: n ? n.like_level : s }), rr().error(`${r("itemActions.ratingSaveError")}: ${i(t)}`);
		}
	}
	function v() {
		e.value = /* @__PURE__ */ new Map(), d.clear(), a = null;
	}
	return {
		entries: e,
		isFavorite: s,
		likeLevel: c,
		isWatched: l,
		get: u,
		hydrate: p,
		toggleFavorite: h,
		toggleWatched: g,
		setLike: _,
		reset: v
	};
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
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
	}, null, -1)]]);
}
var Hr = p({
	name: "lucide-play",
	render: Vr
}), Ur = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wr(e, t) {
	return x(), o("svg", Ur, [...t[0] ||= [s("g", {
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
var Gr = p({
	name: "lucide-pause",
	render: Wr
}), Kr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function qr(e, t) {
	return x(), o("svg", Kr, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
	}, null, -1)]]);
}
var Jr = p({
	name: "lucide-skip-back",
	render: qr
}), Yr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Xr(e, t) {
	return x(), o("svg", Yr, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
	}, null, -1)]]);
}
var Zr = p({
	name: "lucide-skip-forward",
	render: Xr
}), Qr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function $r(e, t) {
	return x(), o("svg", Qr, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), s("path", { d: "M3 3v5h5" })], -1)]]);
}
var ei = p({
	name: "lucide-rotate-ccw",
	render: $r
}), ti = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ni(e, t) {
	return x(), o("svg", ti, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), s("path", { d: "M21 3v5h-5" })], -1)]]);
}
var ri = p({
	name: "lucide-rotate-cw",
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
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
	}, null, -1)]]);
}
var oi = p({
	name: "lucide-volume-2",
	render: ai
}), si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ci(e, t) {
	return x(), o("svg", si, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
	}, null, -1)]]);
}
var li = p({
	name: "lucide-volume-1",
	render: ci
}), ui = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function di(e, t) {
	return x(), o("svg", ui, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
	}, null, -1)]]);
}
var fi = p({
	name: "lucide-volume-x",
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
	}, [s("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), s("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
}
var hi = p({
	name: "lucide-shuffle",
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
	}, [
		s("path", { d: "m17 2l4 4l-4 4" }),
		s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
		s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
	], -1)]]);
}
var vi = p({
	name: "lucide-repeat",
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
	}, [
		s("path", { d: "m17 2l4 4l-4 4" }),
		s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
		s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3m8-8h1v4" })
	], -1)]]);
}
var xi = p({
	name: "lucide-repeat-1",
	render: bi
}), Si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ci(e, t) {
	return x(), o("svg", Si, [...t[0] ||= [s("g", {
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
var wi = p({
	name: "lucide-list-music",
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
	}, [s("rect", {
		width: "18",
		height: "14",
		x: "3",
		y: "5",
		rx: "2",
		ry: "2"
	}), s("path", { d: "M7 15h4m4 0h2M7 11h2m4 0h4" })], -1)]]);
}
var Di = p({
	name: "lucide-captions",
	render: Ei
}), Oi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ki(e, t) {
	return x(), o("svg", Oi, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
	}, null, -1)]]);
}
var Ai = p({
	name: "lucide-captions-off",
	render: ki
}), ji = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Mi(e, t) {
	return x(), o("svg", ji, [...t[0] ||= [s("g", {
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
var Ni = p({
	name: "lucide-picture-in-picture-2",
	render: Mi
}), Pi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Fi(e, t) {
	return x(), o("svg", Pi, [...t[0] ||= [s("rect", {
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
var Ii = p({
	name: "lucide-rectangle-horizontal",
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
		d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
	}, null, -1)]]);
}
var zi = p({
	name: "lucide-maximize",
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
		d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
	}, null, -1)]]);
}
var Hi = p({
	name: "lucide-minimize",
	render: Vi
}), Ui = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wi(e, t) {
	return x(), o("svg", Ui, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
	}, null, -1)]]);
}
var Gi = p({
	name: "lucide-maximize-2",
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
		d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
	}, null, -1)]]);
}
var Ji = p({
	name: "lucide-cast",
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
	}, [s("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }), s("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})], -1)]]);
}
var Zi = p({
	name: "lucide-settings",
	render: Xi
}), Qi = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function $i(e, t) {
	return x(), o("svg", Qi, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
	}, null, -1)]]);
}
var ea = p({
	name: "lucide-gauge",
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
	}, [s("rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}), s("path", { d: "M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18m0-13.5h4m-4 9h4" })], -1)]]);
}
var ra = p({
	name: "lucide-film",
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
var oa = p({
	name: "lucide-image",
	render: aa
}), sa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ca(e, t) {
	return x(), o("svg", sa, [...t[0] ||= [s("g", {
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
var la = p({
	name: "lucide-music",
	render: ca
}), ua = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function da(e, t) {
	return x(), o("svg", ua, [...t[0] ||= [s("g", {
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
var fa = p({
	name: "lucide-tv",
	render: da
}), pa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ma(e, t) {
	return x(), o("svg", pa, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
	}, null, -1)]]);
}
var ha = p({
	name: "lucide-book",
	render: ma
}), ga = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function _a(e, t) {
	return x(), o("svg", ga, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
	}, null, -1)]]);
}
var va = p({
	name: "lucide-headphones",
	render: _a
}), ya = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ba(e, t) {
	return x(), o("svg", ya, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
}
var xa = p({
	name: "lucide-disc-3",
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
var wa = p({
	name: "lucide-mic-2",
	render: Ca
}), Ta = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ea(e, t) {
	return x(), o("svg", Ta, [...t[0] ||= [s("g", {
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
var Da = p({
	name: "lucide-video",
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
	}, [s("path", { d: "m21 21l-4.34-4.34" }), s("circle", {
		cx: "11",
		cy: "11",
		r: "8"
	})], -1)]]);
}
var Aa = p({
	name: "lucide-search",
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
		d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
	}, null, -1)]]);
}
var Na = p({
	name: "lucide-sliders-horizontal",
	render: Ma
}), Pa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Fa(e, t) {
	return x(), o("svg", Pa, [...t[0] ||= [s("g", {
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
var Ia = p({
	name: "lucide-calendar",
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
		d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
	}, null, -1)]]);
}
var za = p({
	name: "lucide-arrow-up-down",
	render: Ra
}), Ba = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Va(e, t) {
	return x(), o("svg", Ba, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
	}, null, -1)]]);
}
var Ha = p({
	name: "lucide-star",
	render: Va
}), Ua = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Wa(e, t) {
	return x(), o("svg", Ua, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
	}, null, -1)]]);
}
var Ga = p({
	name: "lucide-list",
	render: Wa
}), Ka = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function qa(e, t) {
	return x(), o("svg", Ka, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
}
var Ja = p({
	name: "lucide-layout-grid",
	render: qa
}), Ya = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Xa(e, t) {
	return x(), o("svg", Ya, [...t[0] ||= [s("g", {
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
var Za = p({
	name: "lucide-gallery-horizontal",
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
var eo = p({
	name: "lucide-table",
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
		d: "M5 12h14m-7-7v14"
	}, null, -1)]]);
}
var ro = p({
	name: "lucide-plus",
	render: no
}), io = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ao(e, t) {
	return x(), o("svg", io, [...t[0] ||= [s("g", {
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
var oo = p({
	name: "lucide-info",
	render: ao
}), so = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function co(e, t) {
	return x(), o("svg", so, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M18 6L6 18M6 6l12 12"
	}, null, -1)]]);
}
var lo = p({
	name: "lucide-x",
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
		d: "M20 6L9 17l-5-5"
	}, null, -1)]]);
}
var po = p({
	name: "lucide-check",
	render: fo
}), mo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ho(e, t) {
	return x(), o("svg", mo, [...t[0] ||= [s("g", {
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
var go = p({
	name: "lucide-lock",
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
		d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
	}, null, -1)]]);
}
var yo = p({
	name: "lucide-bookmark",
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
		d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
	}, null, -1)]]);
}
var So = p({
	name: "lucide-bookmark-plus",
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
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
	}, null, -1)]]);
}
var To = p({
	name: "lucide-heart",
	render: wo
}), Eo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Do(e, t) {
	return x(), o("svg", Eo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
	}, null, -1)]]);
}
var Oo = p({
	name: "lucide-thumbs-up",
	render: Do
}), ko = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ao(e, t) {
	return x(), o("svg", ko, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
	}, null, -1)]]);
}
var jo = p({
	name: "lucide-thumbs-down",
	render: Ao
}), Mo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function No(e, t) {
	return x(), o("svg", Mo, [...t[0] ||= [s("g", {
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
var Po = p({
	name: "lucide-user",
	render: No
}), Fo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Io(e, t) {
	return x(), o("svg", Fo, [...t[0] ||= [s("g", {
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
var Lo = p({
	name: "lucide-users",
	render: Io
}), Ro = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function zo(e, t) {
	return x(), o("svg", Ro, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
	}, null, -1)]]);
}
var Bo = p({
	name: "lucide-log-out",
	render: zo
}), Vo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ho(e, t) {
	return x(), o("svg", Vo, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M4 5h16M4 12h16M4 19h16"
	}, null, -1)]]);
}
var Uo = p({
	name: "lucide-menu",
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
var Ko = p({
	name: "lucide-more-horizontal",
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
	}, [s("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 .696a10.75 10.75 0 0 1-19.876 0" }), s("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})], -1)]]);
}
var Yo = p({
	name: "lucide-eye",
	render: Jo
}), Xo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Zo(e, t) {
	return x(), o("svg", Xo, [...t[0] ||= [s("g", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2"
	}, [s("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), s("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
}
var Qo = p({
	name: "lucide-eye-off",
	render: Zo
}), $o = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function es(e, t) {
	return x(), o("svg", $o, [...t[0] ||= [s("g", {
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
var ts = p({
	name: "lucide-key",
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
		d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
	}, null, -1)]]);
}
var is = p({
	name: "lucide-trash",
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
		d: "m12 19l-7-7l7-7m7 7H5"
	}, null, -1)]]);
}
var ss = p({
	name: "lucide-arrow-left",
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
		d: "M5 12h14m-7-7l7 7l-7 7"
	}, null, -1)]]);
}
var us = p({
	name: "lucide-arrow-right",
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
		d: "m5 12l7-7l7 7m-7 7V5"
	}, null, -1)]]);
}
var ps = p({
	name: "lucide-arrow-up",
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
		d: "M12 5v14m7-7l-7 7l-7-7"
	}, null, -1)]]);
}
var gs = p({
	name: "lucide-arrow-down",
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
		d: "m6 9l6 6l6-6"
	}, null, -1)]]);
}
var ys = p({
	name: "lucide-chevron-down",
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
		d: "m18 15l-6-6l-6 6"
	}, null, -1)]]);
}
var Ss = p({
	name: "lucide-chevron-up",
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
		d: "m15 18l-6-6l6-6"
	}, null, -1)]]);
}
var Ts = p({
	name: "lucide-chevron-left",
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
		d: "m9 18l6-6l-6-6"
	}, null, -1)]]);
}
var Os = p({
	name: "lucide-chevron-right",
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
		d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
	}, null, -1)]]);
}
var js = p({
	name: "lucide-chevrons-left",
	render: As
}), Ms = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Ns(e, t) {
	return x(), o("svg", Ms, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
	}, null, -1)]]);
}
var Ps = p({
	name: "lucide-chevrons-right",
	render: Ns
}), Fs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Is(e, t) {
	return x(), o("svg", Fs, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M21 12a9 9 0 1 1-6.219-8.56"
	}, null, -1)]]);
}
var Ls = p({
	name: "lucide-loader-circle",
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
	}), s("path", { d: "M12 8v4m0 4h.01" })], -1)]]);
}
var Bs = p({
	name: "lucide-circle-alert",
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
		r: "10"
	}), s("path", { d: "m16 9l-5.5 5.5L8 12" })], -1)]]);
}
var Us = p({
	name: "lucide-circle-check",
	render: Hs
}), Ws = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function Gs(e, t) {
	return x(), o("svg", Ws, [...t[0] ||= [s("g", {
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
var Ks = p({
	name: "lucide-circle-x",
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
	}, [s("circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}), s("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })], -1)]]);
}
var Ys = p({
	name: "lucide-sun",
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
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
	}, null, -1)]]);
}
var Qs = p({
	name: "lucide-moon",
	render: Zs
}), $s = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function ec(e, t) {
	return x(), o("svg", $s, [...t[0] ||= [s("g", {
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
var tc = p({
	name: "lucide-monitor",
	render: ec
}), nc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
};
function rc(e, t) {
	return x(), o("svg", nc, [...t[0] ||= [s("path", {
		fill: "none",
		stroke: "currentColor",
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"stroke-width": "2",
		d: "M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
	}, null, -1)]]);
}
// src/components/icon-registry.ts
var ic = {
	play: Hr,
	pause: Gr,
	"skip-back": Jr,
	"skip-forward": Zr,
	rewind: ei,
	forward: ri,
	volume: oi,
	"volume-low": li,
	mute: fi,
	shuffle: hi,
	repeat: vi,
	"repeat-1": xi,
	"list-music": wi,
	captions: Di,
	"captions-off": Ai,
	pip: Ni,
	theater: Ii,
	fullscreen: zi,
	"fullscreen-exit": Hi,
	expand: Gi,
	cast: Ji,
	settings: Zi,
	speed: ea,
	film: ra,
	image: oa,
	music: la,
	tv: fa,
	book: ha,
	headphones: va,
	disc: xa,
	mic: wa,
	video: Da,
	search: Aa,
	filter: Na,
	calendar: Ia,
	sort: za,
	star: Ha,
	list: Ga,
	grid: Ja,
	backdrop: Za,
	table: eo,
	plus: ro,
	info: oo,
	x: lo,
	check: po,
	lock: go,
	bookmark: yo,
	"bookmark-plus": So,
	heart: To,
	"thumbs-up": Oo,
	"thumbs-down": jo,
	user: Po,
	users: Lo,
	"log-out": Bo,
	menu: Uo,
	more: Ko,
	eye: Yo,
	"eye-off": Qo,
	refresh: ri,
	key: ts,
	trash: is,
	"arrow-left": ss,
	"arrow-right": us,
	"arrow-up": ps,
	"arrow-down": gs,
	"chevron-down": ys,
	"chevron-up": Ss,
	"chevron-left": Ts,
	"chevron-right": Os,
	"chevrons-left": js,
	"chevrons-right": Ps,
	spinner: Ls,
	alert: Bs,
	"alert-circle": Bs,
	success: Us,
	error: Ks,
	sun: Ys,
	moon: Qs,
	monitor: tc,
	"external-link": p({
		name: "lucide-external-link",
		render: rc
	})
};
Object.keys(ic);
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
		let t = e, n = r(() => ic[t.name]), a = r(() => t.size === void 0 ? void 0 : typeof t.size == "number" ? `${t.size}px` : t.size);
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
}), ac = ["id"], oc = 8, sc = /*@__PURE__*/ d({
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
			let a = n.getBoundingClientRect(), o = a.right - (i.right - oc), l = i.left + oc - a.left, u = 0;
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
			}, [w(t.$slots, "content", {}, () => [l(D(e.text), 1)], !0)], 10, ac)) : a("", !0)]),
			_: 3
		})], 544));
	}
}), X = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, cc = /*#__PURE__*/ X(sc, [["__scopeId", "data-v-5ed1e548"]]), lc = ["data-level"], uc = [
	"disabled",
	"aria-label",
	"aria-pressed"
], dc = [
	"disabled",
	"aria-label",
	"aria-pressed"
], fc = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, [f.value ? (x(), i(cc, {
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
			})], 10, uc)]),
			_: 1
		}, 8, ["text"])) : a("", !0), p.value ? (x(), i(cc, {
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
			})], 10, dc)]),
			_: 1
		}, 8, ["text"])) : a("", !0)], 8, lc));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
// src/components/player/format-time.ts
function pc(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function mc(e) {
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
function hc(e) {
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
function gc(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function _c(e, t, n) {
	let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
	return {
		url: e,
		x: r / 5 * 100,
		y: a > 1 ? i / (a - 1) * 100 : 0
	};
}
function vc(e, t) {
	return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
}
function yc(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function bc(e) {
	let t = S(null), n = S(!1), r = S(null), i = /* @__PURE__ */ new Map();
	function a() {
		return new nr({ baseUrl: e.apiBase() });
	}
	function o(e) {
		let n = t.value;
		return !n || n.sprite_url === null || n.timeline.length === 0 ? null : _c(n.sprite_url, gc(n.timeline, e), n.timeline.length);
	}
	async function s(o, s) {
		if (i.has(o)) {
			t.value = i.get(o) ?? null;
			return;
		}
		let c = vc(s, e.signal);
		if (!c?.aborted) {
			n.value = !0, r.value = null;
			try {
				let e = a(), n = mc(await e.getTrickplay(o, c));
				if (n.spriteUrl === null || n.timelineUrl === null) {
					let e = {
						sprite_url: null,
						timeline: []
					};
					i.set(o, e), t.value = e;
					return;
				}
				let r = hc(await e.get(n.timelineUrl, void 0, c)), s = {
					sprite_url: n.spriteUrl,
					timeline: r
				};
				i.set(o, s), t.value = s;
			} catch (e) {
				if (yc(e)) return;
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
var xc = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], Sc = { class: "scrubber__track" }, Cc = ["title"], wc = { class: "scrubber__time numeric" }, Tc = 1600, Ec = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			}, Tc);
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
			"aria-valuetext": k(pc)(t.position),
			"aria-label": k(c)("player.seek"),
			onPointerdown: B,
			onPointermove: V,
			onPointerup: H,
			onPointercancel: H,
			onPointerenter: ee,
			onPointerleave: U,
			onKeydown: te
		}, [s("div", Sc, [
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
			}, null, 12, Cc))), 128)),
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
		}, null, 4)) : a("", !0), s("span", wc, D(k(pc)(N.value)), 1)], 4)) : a("", !0)], 40, xc));
	}
}), [["__scopeId", "data-v-8a2e1bc6"]]), Dc = "phlix-bandwidth-estimate";
function Oc(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function kc() {
	try {
		let e = localStorage.getItem(Dc);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? Oc(t) : 0;
	} catch {
		return 0;
	}
}
function Ac() {
	try {
		return Ne().audioQualityMinAutoBitrate();
	} catch {
		return _e(void 0);
	}
}
function jc(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(Dc, String(e));
	} catch {}
}
function Mc(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function Nc(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var Pc = /* @__PURE__ */ new Set();
function Fc(e) {
	Pc.has(e) && jc(e.hls.bandwidthEstimate);
}
async function Ic(e, t, n = {}) {
	if (typeof MediaSource > "u" && Mc(e)) {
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
		let i = kc(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: Ac(),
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
		Pc.add(o), o.interval = setInterval(() => Fc(o), 3e4);
		function s() {
			Pc.has(o) && (u(), jc(a.bandwidthEstimate), Pc.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => Nc(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/components/player/transcode.ts
var Lc = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Rc(e, t) {
	return typeof e == "string" && Lc.has(e) ? e : t;
}
var zc = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Bc(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Vc(e) {
	return e === !0 || e === "true" || e === 1;
}
function Hc(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function Uc(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Bc(e.url ?? e.src);
		r !== "" && t.push({
			index: Hc(e.index),
			language: Bc(e.language ?? e.lang ?? e.srclang),
			label: Bc(e.label),
			default: Vc(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function Wc(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Hc(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Bc(e.id),
			label: Bc(e.label),
			height: r,
			width: Hc(e.width),
			bitrate: Hc(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function Gc(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var Kc = .7, qc = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], Jc = 1e7, Yc = "mobile-low";
function Xc(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * Kc;
}
function Zc(e) {
	let t = Xc(e);
	if (t === void 0 || t >= Jc) return;
	let n = Yc;
	for (let [e, r] of qc) r <= t && (n = e);
	return n;
}
function Qc(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function $c(e) {
	let t = e ?? {};
	return {
		jobId: Bc(t.job_id ?? t.jobId),
		masterUrl: Bc(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Rc(t.status, "running"),
		reused: Vc(t.reused),
		subtitles: Uc(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Wc(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function el(e) {
	let t = e ?? {};
	return {
		jobId: Bc(t.job_id ?? t.jobId),
		status: Rc(t.status, "running"),
		playlistReady: Vc(t.playlist_ready ?? t.playlistReady),
		progress: Hc(t.progress),
		masterUrl: Bc(t.master_url ?? t.masterUrl),
		subtitles: Uc(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Wc(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function tl(e) {
	return e.playlistReady || e.status === "completed";
}
function nl(e) {
	return zc.has(e);
}
function rl(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var il = "_master.m3u8";
function al(e) {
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
			...e.url ? { url: rl(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: rl(n, e.playlistUrl) } : {}
		}));
		I = r, c.value = r;
	}
	function b(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: rl(n, e.url)
		}));
	}
	let x = e.attach ?? Ic, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? ol, A = e.probeRungPlaylist ?? ((e) => ul(e, k)), j = null, M = null, N = null, P = null, F = !1, I = [], L = 0, R = null, z = 0;
	function B() {
		return e.client ?? new nr({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function V(i, a, o, s) {
		ne(), F = !1;
		let c = ++z, l = () => F || c !== z;
		R = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h();
		try {
			let r = B(), c = $c(await r.post(Gc(a, o), void 0, R.signal));
			if (l()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			b(c.subtitles), y(c.variants), f.value = c.jobId, p.value = rl(e.apiBase(), c.masterUrl);
			let u = c.status === "completed", d = 0;
			for (let e = 0; !u && e < E; e++) {
				let e;
				try {
					e = await r.get(Qc(c.jobId), void 0, R.signal);
				} catch {
					if (l()) return;
					if (d += 1, d >= D) throw Error(`transcode status poll failed ${d} times in a row`);
					if (await T(O * 2 ** (d - 1)), l()) return;
					continue;
				}
				if (l()) return;
				let t = el(e);
				if (d = 0, n.value = t.progress, b(t.subtitles), y(t.variants), nl(t.status)) throw Error(`transcode ${t.status}`);
				if (tl(t)) {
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
				let e = Je();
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
		let t = I.find((t) => t.id === e), n = t?.playlistUrl ?? cl(p.value, e), r = t?.url ?? ll(p.value, e), i = ++L;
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
			Je().hlsMasterUrl = "";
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
function ol() {
	try {
		return Dn().getAccessToken();
	} catch {
		return null;
	}
}
function sl(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function cl(e, t) {
	let [n, r] = sl(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${il}${r}`;
}
function ll(e, t) {
	let [n, r] = sl(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function ul(e, t) {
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
var dl = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], fl = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, null, 8, ["name", "class"])], 10, dl));
	}
}), [["__scopeId", "data-v-e23891ee"]]);
// src/composables/layerFocusStack.ts
function pl() {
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
var ml = pl(), hl = /* @__PURE__ */ new Set(), gl = "data-focus-trap", _l = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", vl = 0, yl = "";
function bl() {
	vl === 0 && (yl = document.body.style.overflow, document.body.style.overflow = "hidden"), vl++;
}
function xl() {
	vl !== 0 && (vl--, vl === 0 && (document.body.style.overflow = yl));
}
var Sl = ml;
function Cl() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = wl();
	return t && document.contains(t) ? t : null;
}
function wl() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return Infinity;
		let n = Number(t);
		return Number.isFinite(n) ? n : Infinity;
	}, t = Array.from(hl).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function Tl(e) {
	let t = getComputedStyle(e);
	if (t.visibility === "hidden" || t.visibility === "collapse") return !0;
	for (let t = e; t !== null; t = t.parentElement) if (getComputedStyle(t).display === "none") return !0;
	return !1;
}
function El(e) {
	return Array.from(e.querySelectorAll(_l)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !Tl(e));
}
var Dl = /* @__PURE__ */ new Set();
function Ol() {
	let e = null;
	for (let t of Dl) e = t;
	return e;
}
function kl(e) {
	let t = [];
	for (; Sl.depth() > 0;) {
		let n = Sl.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) Sl.push(t[e]);
}
function Al(e, t, n = {}) {
	let r = n.lockScroll ?? !0, i = null, a = null, o = !1, s = !1;
	function c() {
		s && (s = !1, a !== null && Dl.delete(a), kl(a));
	}
	function l() {
		let t = e.value;
		return t ? El(t) : [];
	}
	function u(r) {
		if (!t.value || !e.value || Sl.depth() > 0 && !(a !== null && Sl.isTop(a))) return;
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
		}, Sl.push(a), Dl.add(a), !0), e.value?.setAttribute(gl, ""), r && (bl(), o = !0), document.addEventListener("keydown", u, !0), h(() => {
			e.value?.setAttribute(gl, ""), (l()[0] ?? e.value)?.focus();
		});
	}
	function f() {
		e.value?.removeAttribute(gl), document.removeEventListener("keydown", u, !0), o &&= (xl(), !1);
		let t = s, n = t && a !== null && Sl.isTop(a);
		if (c(), a = null, !t) {
			i = null;
			return;
		}
		let r = document.activeElement;
		if (!n && Sl.depth() > 0) {
			let e = Ol()?.container.value ?? null;
			e && !e.contains(r) && (El(e)[0] ?? e).focus?.();
		} else if (i && i !== document.body && document.contains(i)) i.focus?.();
		else if (Sl.depth() === 0) {
			let e = i !== null && !document.contains(i), t = !r || r === document.body || r === document.documentElement;
			(e || t) && Cl()?.focus?.();
		}
		i = null;
	}
	F(t, (e) => e ? d() : f(), { immediate: !0 }), v(() => {
		e.value?.removeAttribute(gl), document.removeEventListener("keydown", u, !0), o &&= (xl(), !1), c();
	});
}
function jl(e, t) {
	let n = null, r = null;
	function i() {
		if (n !== null) return;
		n = {
			opener: document.activeElement,
			container: e
		}, Sl.push(n), Dl.add(n);
		let t = e.value;
		t && (r = t, t.setAttribute(gl, "")), h(() => {
			if (n === null) return;
			let t = e.value ?? r;
			t && (r = t, t.setAttribute(gl, ""));
		});
	}
	function a() {
		(r ?? e.value)?.removeAttribute(gl), r = null, n !== null && Dl.delete(n), kl(n), n = null;
	}
	F(t, (e) => e ? i() : a(), { immediate: !0 }), v(a);
}
// src/components/player/shortcuts.ts
var Ml = [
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
], Nl = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Enter"
];
function Pl() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches;
}
function Fl(e = Ml, t = Pl()) {
	if (t) return e;
	let n = [];
	for (let t of e) {
		let e = t.keys.filter((e) => Nl.includes(e));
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
var Il = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, Ll = {
	ArrowLeft: "player.arrowLeft",
	ArrowRight: "player.arrowRight",
	ArrowUp: "player.arrowUp",
	ArrowDown: "player.arrowDown"
}, Rl = _n();
function zl(e, t) {
	let n = Ll[e];
	return n ? (t ?? Rl)(n) : e;
}
var Bl = {
	get ArrowLeft() {
		return zl("ArrowLeft");
	},
	get ArrowRight() {
		return zl("ArrowRight");
	},
	get ArrowUp() {
		return zl("ArrowUp");
	},
	get ArrowDown() {
		return zl("ArrowDown");
	}
};
function Vl(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
}
function Hl(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	if (n === "input" || n === "textarea" || n === "select" || t.isContentEditable) return !0;
	let r = t.getAttribute?.("role");
	return r === "textbox" || r === "searchbox";
}
function Ul(e) {
	return e.ctrlKey || e.metaKey || e.altKey || Hl(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function Wl(e, t) {
	switch (e.key) {
		case " ": return !Vl(e.target) && (t.playPause(), !0);
		case "Enter": return !Vl(e.target) && (t.playPause(), !0);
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
function Gl(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || Hl(n.target) || Wl(n, e) && n.preventDefault();
	}
	y(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), v(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var Kl = ["aria-label"], ql = { class: "shortcuts__head" }, Jl = { class: "shortcuts__title" }, Yl = { class: "shortcuts__grid" }, Xl = { class: "shortcuts__keys" }, Zl = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Ql = {
	key: 1,
	class: "shortcuts__key"
}, $l = { class: "shortcuts__label" }, eu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => Ml }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let r = t, c = n, { t: d } = J(), f = S(null);
		return Al(f, O(r, "open"), {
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
		}, [s("div", ql, [s("h3", Jl, D(k(d)("player.keyboard")), 1), u(fl, {
			name: "x",
			label: k(d)("common.close"),
			size: "sm",
			onClick: r[0] ||= (e) => c("close")
		}, null, 8, ["label"])]), s("ul", Yl, [(x(!0), o(e, null, C(t.shortcuts, (t) => (x(), o("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [s("span", Xl, [(x(!0), o(e, null, C(t.keys, (t, n) => (x(), o(e, { key: n }, [t === "–" ? (x(), o("span", Zl, "–")) : (x(), o("kbd", Ql, [k(Il)[t] ? (x(), i(Y, {
			key: 0,
			name: k(Il)[t],
			label: k(Bl)[t] ?? t
		}, null, 8, ["name", "label"])) : (x(), o(e, { key: 1 }, [l(D(t), 1)], 64))]))], 64))), 128))]), s("span", $l, D(t.label), 1)]))), 128))])], 8, Kl)])) : a("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), tu = [
	"tabindex",
	"aria-label",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], nu = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, null, 4)], 544)], 42, tu));
	}
}), [["__scopeId", "data-v-5f0282a2"]]), ru = { class: "volume" }, iu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "VolumeControl",
	setup(e) {
		let t = Je(), n = Ne(), { t: i } = J(), a = r(() => t.muted ? 0 : t.volume), s = r(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function c(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return F(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (x(), o("div", ru, [u(fl, {
			name: s.value,
			label: k(t).muted ? k(i)("player.unmute") : k(i)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => k(t).toggleMute()
		}, null, 8, ["name", "label"]), u(nu, {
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
function au(e) {
	return e.map((e) => typeof e == "object" ? e : {
		value: e,
		label: String(e)
	});
}
function ou(e, t, n) {
	let r = e.length;
	if (r === 0) return -1;
	let i = t;
	for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
	return t;
}
function su(e, t) {
	return t === "first" ? ou(e, -1, 1) : ou(e, 0, -1);
}
// src/components/ui/useAnchoredPlacement.ts
var cu = 8;
function lu(e, t, n, r, i, a) {
	let o = i - e.bottom, s = o < n + a && e.top > o, c = e.left;
	c + t > r - cu && (c = r - t - cu), c < cu && (c = cu);
	let l = s ? Math.max(cu, e.top - n - a) : e.bottom + a;
	return {
		left: Math.round(c),
		top: Math.round(l),
		flipped: s
	};
}
function uu(e, t, n, r) {
	let i = S(!1), a = S({});
	function o() {
		if (!e.value) return;
		let r = lu(e.value.getBoundingClientRect(), t.value?.offsetWidth ?? n.fallbackWidth, t.value?.offsetHeight ?? n.fallbackHeight, window.innerWidth, window.innerHeight, n.gap);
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
var du = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], fu = ["id", "aria-label"], pu = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], mu = { class: "phlix-select__check" }, hu = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let f = n, { t: p } = J(), m = d, y = r(() => au(f.options)), b = A(), w = S(!1), T = S(-1), E = S(null), O = S(null), M = S(null);
		function N() {
			w.value ? ae() : ie();
		}
		c({ toggleMenu: N });
		let I = "", R, z = j(n, "open"), B = r(() => y.value.findIndex((e) => e.value === f.modelValue));
		F(z, (e) => {
			e && !w.value ? ie() : !e && w.value && ae();
		}, { immediate: !0 });
		let V = r(() => y.value[B.value]?.label ?? ""), H = r(() => T.value >= 0 ? `${b}-opt-${T.value}` : void 0), { flipped: ee, style: U, updatePosition: te } = uu(O, M, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, w), ne = S(""), re = r(() => ne.value ? {
			...U.value,
			minWidth: ne.value
		} : U.value);
		jl(M, w);
		function ie() {
			f.disabled || w.value || (w.value = !0, z.value = !0, T.value = B.value >= 0 ? B.value : su(y.value, "first"), h(() => {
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
			T.value = ou(y.value, T.value, e), h(ce);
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
					if (y.value.length === 0 || T.value < 0 || T.value === su(y.value, t ? "last" : "first")) {
						ae();
						break;
					}
					e.preventDefault(), se(t ? 1 : -1);
					break;
				}
				case "Home":
					w.value && (e.preventDefault(), T.value = su(y.value, "first"), h(ce));
					break;
				case "End":
					w.value && (e.preventDefault(), T.value = su(y.value, "last"), h(ce));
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
		})], 40, du), (x(), i(t, { to: "body" }, [L(s("ul", {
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
		}, [s("span", mu, [e.value === n.modelValue ? (x(), i(Y, {
			key: 0,
			name: "check"
		})) : a("", !0)]), l(" " + D(e.label), 1)], 42, pu))), 128))], 14, fu), [[P, w.value]])]))], 2));
	}
}), [["__scopeId", "data-v-89feccaf"]]), gu = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		], n = Je(), { t: a } = J(), o = r(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (x(), i(hu, {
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
}), [["__scopeId", "data-v-4530b308"]]), _u = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let u = n, d = Je(), f = Ne(), { t: p } = J(), m = r(() => ue(o.levels)), h = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = m.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = ce(r.height);
				e.has(i) || n && de(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: le(r.height)
				}));
			}
			return t;
		}), g = r(() => m.value.length >= 2 ? m.value : h.value), _ = r(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), v = r(() => fe(o.levels, _.value)), y = r(() => _.value && v.value >= 0 ? {
			value: se,
			label: p("player.qualityOriginal", { height: _.value.height })
		} : null), b = r(() => g.value.length >= 2), C = r(() => o.activeHeight == null ? p("player.qualityAuto") : p("player.qualityAutoActive", { label: le(o.activeHeight) })), w = r(() => [
			{
				value: oe,
				label: C.value
			},
			...y.value ? [y.value] : [],
			...g.value
		]), T = r(() => o.autoEnabled ? oe : y.value && o.currentLevel === v.value && (d.quality === "original" || f.defaultQuality === "original") ? se : he(o.levels, o.currentLevel));
		function E(e) {
			let t = String(e);
			if (t === "auto") {
				d.setQuality(t), f.defaultQuality = t, u("select", "auto");
				return;
			}
			let n = t === "original" ? v.value : de(o.levels, t);
			d.setQuality(t), f.defaultQuality = t, n >= 0 ? u("select", n) : u("select", t);
		}
		return t({ toggleMenu: l }), (e, t) => b.value || s.value ? (x(), i(hu, {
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
function vu(e) {
	if (!e) return [];
	let t = typeof e.length == "number" ? e.length : 0, n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r];
		t != null && n.push(t);
	}
	return n;
}
function yu(e) {
	return e.kind === "subtitles" || e.kind === "captions";
}
function bu(e) {
	return e.uid ?? e.language;
}
function xu(e, t, n) {
	let r = n(e[t], t), i = 0;
	for (let a = 0; a <= t; a++) n(e[a], a) === r && (i += 1);
	return i > 1 ? `${r}#${i}` : r;
}
function Su(e, t) {
	return xu(e, t, (e, t) => e.language || e.id || e.label || `track-${t}`);
}
function Cu(e, t) {
	return xu(e, t, (e, t) => e.language || e.id || `audio-${t}`);
}
function wu(e, t) {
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
function Tu(e) {
	if (!e) return [];
	let t = vu(e.textTracks).filter(yu);
	return t.map((e, n) => {
		let r = Su(t, n);
		return {
			index: n,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || wu(e.language) || `Track ${n + 1}`,
			kind: e.kind,
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function Eu(e) {
	let t = e?.audioTracks;
	if (!t) return [];
	let n = vu(t);
	return n.map((e, t) => {
		let r = Cu(n, t);
		return {
			index: t,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || wu(e.language) || `Audio ${t + 1}`,
			kind: "audio",
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function Du(e, t) {
	if (!e || t == null) return null;
	let n = vu(e.textTracks).filter(yu);
	return n.find((e, r) => Su(n, r) === t) ?? null;
}
function Ou(e, t) {
	return Du(e, t) != null;
}
function ku(e, t) {
	if (!e) return;
	let n = vu(e.textTracks).filter(yu);
	n.forEach((e, r) => {
		try {
			e.mode = Su(n, r) === t ? "hidden" : "disabled";
		} catch {}
	});
}
function Au(e, t) {
	let n = e?.audioTracks;
	vu(n).forEach((e, n) => {
		try {
			e.enabled = n === t;
		} catch {}
	});
}
function ju(e) {
	let t = e?.audioTracks;
	return vu(t).findIndex((e) => e.enabled);
}
var Mu = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0",
	lrm: "‎",
	rlm: "‏"
};
function Nu(e) {
	try {
		return e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
	} catch {
		return "";
	}
}
function Pu(e) {
	return e.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (e, t) => {
		if (t[0] === "#") {
			let n = t[1]?.toLowerCase() === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
			return Number.isFinite(n) && Nu(n) || e;
		}
		let n = t.toLowerCase();
		return Object.prototype.hasOwnProperty.call(Mu, n) ? Mu[n] : e;
	});
}
function Fu(e) {
	return e ? e.replace(/<[^>]*>/g, "").split(/\r?\n/).map((e) => Pu(e).trim()).filter((e) => e.length > 0) : [];
}
function Iu(e) {
	if (!e) return [];
	let t = vu(e.activeCues), n = [];
	for (let e of t) n.push(...Fu(e.text));
	return n;
}
function Lu(e, t) {
	return e - (Number.isFinite(t) ? t : 0);
}
function Ru(e, t) {
	if (!e || !Number.isFinite(t)) return [];
	let n = vu(e.cues), r = [];
	for (let e of n) {
		let { start: n, end: i } = e;
		typeof n == "number" && typeof i == "number" && n <= t && t < i && r.push(...Fu(e.text));
	}
	return r;
}
var zu = {
	sm: .75,
	md: 1,
	lg: 1.35,
	xl: 1.75
};
function Bu(e, t) {
	return {
		value: e,
		label: pn.player[t],
		key: `player.${t}`
	};
}
var Vu = [
	Bu("sm", "captionSizeSmall"),
	Bu("md", "captionSizeMedium"),
	Bu("lg", "captionSizeLarge"),
	Bu("xl", "captionSizeExtraLarge")
], Hu = [
	Bu("#ffffff", "captionColorWhite"),
	Bu("#ffd400", "captionColorYellow"),
	Bu("#66e0ff", "captionColorCyan"),
	Bu("#7cff7c", "captionColorGreen")
], Uu = [
	{
		value: "none",
		label: pn.player.off,
		key: "player.off"
	},
	Bu("semi", "captionBackgroundSemi"),
	Bu("solid", "captionBackgroundSolid")
], Wu = [
	Bu("none", "captionEdgeNone"),
	Bu("drop-shadow", "captionEdgeDropShadow"),
	Bu("outline", "captionEdgeOutline"),
	Bu("raised", "captionEdgeRaised")
];
function Gu(e, t) {
	return e.map((e) => ({
		value: e.value,
		label: t(e.key)
	}));
}
function Ku(e, t, n) {
	if (e.labelKind === "generated") return t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	if (e.labelKind === "language") {
		let r = e.trackLanguage ?? e.language;
		return e.language === r ? wu(r, n) || e.label : t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	}
	return e.label;
}
function qu(e) {
	switch (e) {
		case "semi": return "rgba(0, 0, 0, 0.6)";
		case "solid": return "#000000";
		default: return "transparent";
	}
}
function Ju(e) {
	switch (e) {
		case "drop-shadow": return "0 2px 6px rgba(0, 0, 0, 0.85)";
		case "outline": return "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 3px rgba(0, 0, 0, 0.9)";
		case "raised": return "1px 1px 0 rgba(0, 0, 0, 0.9), 2px 2px 3px rgba(0, 0, 0, 0.6)";
		default: return "none";
	}
}
function Yu(e) {
	return {
		"--cap-scale": String(zu[e.size] ?? 1),
		"--cap-color": typeof e.textColor == "string" && ae(e.textColor) ? e.textColor : ve.textColor,
		"--cap-bg": qu(e.background),
		"--cap-pad": e.background === "none" ? "0" : "0.12em 0.42em",
		"--cap-shadow": Ju(e.edge)
	};
}
// src/components/player/CaptionOverlay.vue
var Xu = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: n }) {
		let i = t, s = Je(), c = r(() => s.subtitleOffset + s.audioOffset), l = S([]), u = S(0), d = r(() => i.lifted ? u.value : 0), f = r(() => ({
			...Yu(i.styleConfig),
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
			if (c.value === 0) return Iu(b);
			let e = b.cues;
			if (!e || typeof e.length != "number") return Iu(b);
			let t = i.video && typeof i.video.currentTime == "number" ? i.video.currentTime : 0;
			return Ru(b, Lu(t, c.value));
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
				ku(i.video, i.language);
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
			I(), ku(i.video, i.language);
			let e = Du(i.video, i.language);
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
}), [["__scopeId", "data-v-0c8b04d6"]]), Zu = ["aria-label", "aria-expanded"], Qu = ["aria-label"], $u = { class: "capmenu__head" }, ed = { class: "capmenu__title" }, td = ["aria-label"], nd = ["aria-checked", "tabindex"], rd = { class: "capmenu__check" }, id = { class: "capmenu__optlabel" }, ad = [
	"aria-checked",
	"tabindex",
	"onClick"
], od = { class: "capmenu__check" }, sd = { class: "capmenu__optlabel" }, cd = { class: "capmenu__check" }, ld = { class: "capmenu__optlabel" }, ud = { class: "capmenu__title capmenu__title--sub" }, dd = ["aria-label"], fd = [
	"aria-checked",
	"tabindex",
	"onClick"
], pd = { class: "capmenu__check" }, md = { class: "capmenu__optlabel" }, hd = { class: "capmenu__field" }, gd = { class: "capmenu__fieldlabel" }, _d = ["aria-label"], vd = ["aria-label"], yd = { class: "capmenu__stepvalue" }, bd = ["aria-label"], xd = ["aria-label", "disabled"], Sd = { class: "capmenu__field" }, Cd = { class: "capmenu__fieldlabel" }, wd = ["aria-label"], Td = ["aria-label"], Ed = { class: "capmenu__stepvalue" }, Dd = ["aria-label"], Od = ["aria-label", "disabled"], kd = { class: "capmenu__title capmenu__title--sub" }, Ad = { class: "capmenu__style" }, jd = { class: "capmenu__field" }, Md = { class: "capmenu__fieldlabel" }, Nd = { class: "capmenu__field" }, Pd = { class: "capmenu__fieldlabel" }, Fd = { class: "capmenu__field" }, Id = { class: "capmenu__fieldlabel" }, Ld = { class: "capmenu__field" }, Rd = { class: "capmenu__fieldlabel" }, zd = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let c = t, l = n, d = Je(), p = Ne(), { t: m } = J(), h = f("phlixConfig", null), _ = r(() => h?.locale ?? null), y = r(() => Gu(Vu, m)), b = r(() => Gu(Hu, m)), w = r(() => Gu(Uu, m)), T = r(() => Gu(Wu, m)), E = S(null), A = S(null), j = r(() => d.subtitleLang), M = r(() => c.tracks.some((e) => bu(e) === j.value)), N = r(() => M.value ? "captions" : "captions-off"), P = r(() => M.value ? c.tracks.findIndex((e) => bu(e) === j.value) + 1 : 0), I = r(() => c.activeAudio >= 0 ? c.activeAudio : 0);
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
			t !== null && z(t === 0 ? null : bu(c.tracks[t - 1]));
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
			d.setSubtitleOffset(d.subtitleOffset + e * Ke);
		}
		function oe(e) {
			d.setAudioOffset(d.audioOffset + e * Ke);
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
		Al(A, O(c, "open"), {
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
		}, [u(Y, { name: N.value }, null, 8, ["name"])], 10, Zu), t.open ? (x(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: A,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": k(m)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			s("div", $u, [s("h3", ed, D(k(m)("player.subtitles")), 1), u(fl, {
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
			}, [s("span", rd, [M.value ? a("", !0) : (x(), i(Y, {
				key: 0,
				name: "check"
			}))]), s("span", id, D(k(m)("player.off")), 1)], 8, nd), (x(!0), o(e, null, C(t.tracks, (e, t) => (x(), o("button", {
				key: k(bu)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": j.value === k(bu)(e),
				tabindex: P.value === t + 1 ? 0 : -1,
				onClick: (t) => z(k(bu)(e))
			}, [s("span", od, [j.value === k(bu)(e) ? (x(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", sd, D(k(Ku)(e, k(m), _.value)), 1)], 8, ad))), 128))], 40, td),
			s("button", {
				type: "button",
				class: "capmenu__add",
				onClick: V
			}, [s("span", cd, [u(Y, { name: "plus" })]), s("span", ld, D(k(m)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (x(), o(e, { key: 0 }, [s("h3", ud, D(k(m)("player.audio")), 1), s("div", {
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
			}, [s("span", pd, [t.activeAudio === e.index ? (x(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", md, D(k(Ku)(e, k(m), _.value)), 1)], 8, fd))), 128))], 40, dd)], 64)) : a("", !0),
			s("div", hd, [s("span", gd, D(k(m)("player.subtitleDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": k(m)("player.subtitleDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayDecrease"),
					onClick: r[2] ||= (e) => ae(-1)
				}, "−", 8, vd),
				s("span", yd, D(k(m)("player.delayValue", { offset: le(k(d).subtitleOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayIncrease"),
					onClick: r[3] ||= (e) => ae(1)
				}, "+", 8, bd),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": k(m)("player.delayReset"),
					disabled: k(d).subtitleOffset === 0,
					onClick: r[4] ||= (e) => se()
				}, "↺", 8, xd)
			], 8, _d)]),
			s("div", Sd, [s("span", Cd, D(k(m)("player.audioDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": k(m)("player.audioDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayDecrease"),
					onClick: r[5] ||= (e) => oe(-1)
				}, "−", 8, Td),
				s("span", Ed, D(k(m)("player.delayValue", { offset: le(k(d).audioOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": k(m)("player.delayIncrease"),
					onClick: r[6] ||= (e) => oe(1)
				}, "+", 8, Dd),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": k(m)("player.delayReset"),
					disabled: k(d).audioOffset === 0,
					onClick: r[7] ||= (e) => ce()
				}, "↺", 8, Od)
			], 8, wd)]),
			s("h3", kd, D(k(m)("player.captionStyle")), 1),
			s("div", Ad, [
				s("div", jd, [s("span", Md, D(k(m)("player.size")), 1), u(hu, {
					"model-value": k(p).captionStyle.size,
					options: y.value,
					label: k(m)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", Nd, [s("span", Pd, D(k(m)("player.color")), 1), u(hu, {
					"model-value": k(p).captionStyle.textColor,
					options: b.value,
					label: k(m)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", Fd, [s("span", Id, D(k(m)("player.background")), 1), u(hu, {
					"model-value": k(p).captionStyle.background,
					options: w.value,
					label: k(m)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", Ld, [s("span", Rd, D(k(m)("player.edge")), 1), u(hu, {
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
		], 8, Qu)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Bd = ["aria-labelledby"], Vd = {
	key: 0,
	class: "phlix-modal__header"
}, Hd = ["id"], Ud = { class: "phlix-modal__body" }, Wd = {
	key: 1,
	class: "phlix-modal__footer"
}, Gd = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		return Al(m, p, { onEscape: () => d.dismissible ? (_(), !0) : !1 }), (r, c) => (x(), i(t, { to: "body" }, [u(n, { name: "phlix-modal" }, {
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
				e.title || !e.hideClose ? (x(), o("header", Vd, [e.title ? (x(), o("h2", {
					key: 0,
					id: k(h),
					class: "phlix-modal__title"
				}, D(e.title), 9, Hd)) : a("", !0), e.hideClose ? a("", !0) : (x(), i(fl, {
					key: 1,
					name: "x",
					label: k(l)("common.close"),
					size: "sm",
					class: "phlix-modal__close",
					onClick: _
				}, null, 8, ["label"]))])) : a("", !0),
				s("div", Ud, [w(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (x(), o("footer", Wd, [w(r.$slots, "footer", {}, void 0, !0)])) : a("", !0)
			], 10, Bd)], 32)) : a("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-e2d15186"]]), Kd = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], qd = {
	key: 0,
	class: "phlix-btn__spinner"
}, Jd = { class: "phlix-btn__label" }, Yd = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			e.loading ? (x(), o("span", qd, [u(Y, { name: "spinner" })])) : a("", !0),
			e.leftIcon && !e.loading ? (x(), i(Y, {
				key: 1,
				name: e.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0),
			s("span", Jd, [w(t.$slots, "default", {}, void 0, !0)]),
			e.rightIcon ? (x(), i(Y, {
				key: 2,
				name: e.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0)
		], 10, Kd));
	}
}), [["__scopeId", "data-v-6b86684a"]]), Xd = [
	"disabled",
	"aria-label",
	"aria-pressed"
], Zd = { class: "phlix-chip__label" }, Qd = ["disabled", "aria-label"], $d = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, null, 8, ["name"])) : a("", !0), s("span", Zd, [w(t.$slots, "default", {}, void 0, !0)])], 8, Xd), e.removable ? (x(), o("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: e.disabled,
			"aria-label": e.removeLabel ?? k(n)("itemActions.remove"),
			onClick: r[0] ||= (e) => c("remove")
		}, [u(Y, { name: "x" })], 8, Qd)) : a("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]), ef = ["aria-label"], tf = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		})], 12, ef));
	}
}), [["__scopeId", "data-v-cff964ac"]]), nf = ["role", "aria-label"], rf = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, null, 8, ["name"])) : a("", !0), w(t.$slots, "default", {}, void 0, !0)], 10, nf));
	}
}), [["__scopeId", "data-v-1e0d86a2"]]), af = {
	class: "phlix-empty",
	role: "status"
}, of = { class: "phlix-empty__icon" }, sf = { class: "phlix-empty__title" }, cf = {
	key: 0,
	class: "phlix-empty__desc"
}, lf = {
	key: 1,
	class: "phlix-empty__actions"
}, uf = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {}
	},
	setup(e) {
		return (t, n) => (x(), o("div", af, [
			s("span", of, [u(Y, { name: e.icon }, null, 8, ["name"])]),
			s("h3", sf, D(e.title), 1),
			e.description || t.$slots.default ? (x(), o("p", cf, [w(t.$slots, "default", {}, () => [l(D(e.description), 1)], !0)])) : a("", !0),
			t.$slots.actions ? (x(), o("div", lf, [w(t.$slots, "actions", {}, void 0, !0)])) : a("", !0)
		]));
	}
}), [["__scopeId", "data-v-1790dcf5"]]), df = { class: "subsearch" }, ff = { class: "subsearch__langs" }, pf = { class: "subsearch__legend" }, mf = { class: "subsearch__chips" }, hf = { class: "subsearch__actions" }, gf = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, _f = {
	key: 2,
	class: "subsearch__prompt"
}, vf = {
	key: 3,
	class: "subsearch__list"
}, yf = { class: "subsearch__meta" }, bf = { class: "subsearch__release" }, xf = { class: "subsearch__signals" }, Sf = { class: "subsearch__provider" }, Cf = ["aria-label"], wf = {
	key: 2,
	class: "subsearch__stat"
}, Tf = {
	key: 3,
	class: "subsearch__stat"
}, Ef = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let c = t, d = n, { t: p } = J(), m = rr(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), _ = [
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
			return c.client ?? new nr({ baseUrl: c.apiBase ?? "" });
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
			if (e instanceof K) {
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
				let n = Uc([(await L().downloadSubtitle(c.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(j.value);
				r.add(t), j.value = r;
				let i = wu(e.language, g.value);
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
		}, { immediate: !0 }), (n, r) => (x(), i(Gd, {
			"model-value": t.open,
			title: k(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": r[0] ||= (e) => d("update:open", e)
		}, {
			footer: I(() => [u(Yd, {
				variant: "ghost",
				onClick: z
			}, {
				default: I(() => [l(D(k(p)("common.close")), 1)]),
				_: 1
			})]),
			default: I(() => [s("div", df, [
				s("fieldset", ff, [s("legend", pf, D(k(p)("player.subtitleSearchLanguages")), 1), s("div", mf, [(x(!0), o(e, null, C(v.value, (e) => (x(), i($d, {
					key: e,
					selected: y.value.has(e),
					size: "md",
					"aria-label": k(wu)(e, g.value),
					"onUpdate:selected": (t) => w(e)
				}, {
					default: I(() => [l(D(k(wu)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				s("div", hf, [u(Yd, {
					variant: "solid",
					"left-icon": "search",
					loading: T.value,
					disabled: !P.value,
					onClick: R
				}, {
					default: I(() => [l(D(k(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				T.value ? (x(), o("div", gf, [u(tf, { label: k(p)("player.subtitleSearching") }, null, 8, ["label"]), s("span", null, D(k(p)("player.subtitleSearching")), 1)])) : E.value && N.value.length === 0 ? (x(), i(uf, {
					key: 1,
					icon: "captions",
					title: k(p)("player.subtitleSearchEmpty"),
					description: k(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : E.value ? (x(), o("ul", vf, [(x(!0), o(e, null, C(N.value, (e) => (x(), o("li", {
					key: M(e),
					class: "subsearch__item"
				}, [s("div", yf, [s("p", bf, D(e.releaseName || e.provider), 1), s("div", xf, [
					u(rf, {
						tone: "neutral",
						size: "sm"
					}, {
						default: I(() => [l(D(k(wu)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (x(), i(rf, {
						key: 0,
						tone: "info",
						size: "sm",
						label: k(p)("player.subtitleHearingImpairedFull")
					}, {
						default: I(() => [l(D(k(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : a("", !0),
					s("span", Sf, D(e.provider), 1),
					e.rating > 0 ? (x(), o("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": k(p)("player.subtitleRating", { rating: e.rating })
					}, [u(Y, { name: "star" }), l(" " + D(e.rating), 1)], 8, Cf)) : a("", !0),
					e.downloadCount > 0 ? (x(), o("span", wf, D(k(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : a("", !0),
					e.fps ? (x(), o("span", Tf, D(k(p)("player.subtitleFps", { fps: e.fps })), 1)) : a("", !0)
				])]), u(Yd, {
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
				])]))), 128))])) : (x(), o("p", _f, D(k(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), Df = 32, Of = 18, kf = 250, Af = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function jf(e, t, n, r, i, a, o) {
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
		r: Af(d / m),
		g: Af(f / m),
		b: Af(p / m)
	};
}
function Mf(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: jf(e, t, n, 0, 0, r, n),
		right: jf(e, t, n, t - r, 0, t, n),
		center: jf(e, t, n, 0, 0, t, n)
	};
}
function Nf({ r: e, g: t, b: n }) {
	return `rgb(${e}, ${t}, ${n})`;
}
function Pf({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var Ff = (e) => `${Math.round(e * 1e3) / 10}%`;
function If(e, t = 1) {
	return Lf(e, t).map((e) => `radial-gradient(${Ff(e.rx)} ${Ff(e.ry)} at ${Ff(e.cx)} ${Ff(e.cy)}, ${Pf(e.color, e.alpha)}, transparent ${Ff(e.stop)})`).join(", ");
}
function Lf(e, t = 1) {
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
function Rf(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, Pf(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function zf(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function Bf(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var Vf = ["width", "height"], Hf = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			i.value = Bf(a);
		}
		let l = r(() => n.enabled && !n.reducedMotion && !i.value), u = r(() => Math.min(1, .85 * Math.max(0, n.intensity))), d = S(null), f = S(!1), p = S(null), m = null, h = null, b = !1;
		function C(e) {
			if (b || typeof document > "u") return !1;
			try {
				if (!h && (m = document.createElement("canvas"), m.width = 112, m.height = 72, h = m.getContext("2d"), !h)) throw Error("no 2d context");
				Rf(h, Lf(e));
				let t = m;
				if (!t) throw Error("glow canvas missing");
				let n = p.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return zf(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = Mf(n, 32, 18);
				C(r) ? (f.value = !0, d.value = null) : (f.value = !1, d.value = If(r));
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
		}, null, 8, Vf)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), Uf = ["aria-label"], Wf = { class: "resume__label" }, Gf = { class: "resume__time numeric" }, Kf = { class: "resume__actions" }, qf = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: i } = J(), a = r(() => i("player.resumeFrom").split("{time}"));
		return (t, r) => (x(), o("div", {
			class: "resume",
			role: "region",
			"aria-label": k(i)("player.resumePlayback")
		}, [s("p", Wf, [
			l(D(a.value[0]), 1),
			s("span", Gf, D(k(pc)(e.seconds)), 1),
			l(D(a.value[1]), 1)
		]), s("div", Kf, [s("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: r[0] ||= (e) => n("resume")
		}, [u(Y, { name: "play" }), s("span", null, D(k(i)("player.resume")), 1)]), s("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: r[1] ||= (e) => n("restart")
		}, [u(Y, { name: "rewind" }), s("span", null, D(k(i)("player.startOver")), 1)])])], 8, Uf));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), Jf = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], Yf = [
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
], Xf = new Set(Yf);
function Zf(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function Qf(...e) {
	return e.some((e) => Xf.has(Zf(e)));
}
function $f(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function ep(e) {
	return e?.error?.code === 2;
}
var tp = 3e4;
function np(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && up.get(t) === "hevc";
}
function rp(e) {
	let t = { forceTranscode: "1" };
	return np(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function ip(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
var ap = 8, op = 15, sp = 2 * Math.PI * 15;
function cp(e, t, n = sp) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var lp = /* @__PURE__ */ new Map([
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
]), up = /* @__PURE__ */ new Map([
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
]), dp = /* @__PURE__ */ new Set(["h264"]), fp = /* @__PURE__ */ new Map([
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
function pp(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = up.get(t);
	return n === void 0 ? "transcode" : dp.has(n) ? "direct" : "probe";
}
function mp(e) {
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
var hp = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function gp(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return hp.get(t) ?? "video/mp4";
}
function _p(e, t = "video/mp4") {
	let n = lp.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function vp(e, t = "video/mp4") {
	if (!e) return !0;
	let n = _p(e, t);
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
async function yp(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = up.get(n), i = r === void 0 ? void 0 : fp.get(r);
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
async function bp(e, t, n = "") {
	if (Qf(...e)) return !0;
	let r = e.map((e) => Zf(e)).find((e) => Jf.includes(e)) ?? "";
	if (!Jf.includes(r)) return !1;
	let i = gp(r), a = pp(n);
	if (a === "transcode" || a === "probe" && !await yp(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await vp(e.codec, i)) return !0;
	}
	return !1;
}
// src/utils/imageSrc.ts
function xp(e) {
	return e.length > 1 && e[0] === "/" && e[1] !== "/" && e[1] !== "\\";
}
function Sp(e, t) {
	if (typeof t != "string" || t === "" || !xp(t)) return t;
	let n = e.replace(/\/+$/, "");
	return n === "" ? t : n + t;
}
function Cp(e, t) {
	if (typeof t != "string" || t.trim() === "") return t;
	let n = [];
	for (let r of t.split(",")) {
		let t = r.trim();
		if (t === "") continue;
		let i = t.search(/\s/), a = i === -1 ? t : t.slice(0, i), o = i === -1 ? "" : t.slice(i);
		n.push(String(Sp(e, a)) + o);
	}
	return n.length > 0 ? n.join(", ") : t;
}
// src/composables/useImageSrc.ts
function wp() {
	let e = hr();
	return {
		imgSrc: (t) => Sp(e.value, t),
		imgSrcset: (t) => Cp(e.value, t)
	};
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var Tp = ["aria-label"], Ep = ["src"], Dp = { class: "upnext__body" }, Op = { class: "upnext__eyebrow" }, kp = { class: "upnext__title" }, Ap = {
	key: 0,
	class: "upnext__cd numeric"
}, jp = { class: "upnext__actions" }, Mp = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, Np = ["r"], Pp = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], Fp = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let { t: n } = J(), { imgSrc: i } = wp(), c = e, l = t, d = r(() => c.posterUrl ?? c.media.poster_url ?? null), f = r(() => cp(c.remaining, c.total));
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
			}, null, 8, Ep)) : a("", !0),
			s("div", Dp, [
				s("p", Op, D(k(n)("player.upNext")), 1),
				s("h4", kp, D(e.media.name), 1),
				e.counting ? (x(), o("p", Ap, D(e.remaining > 0 ? k(n)("player.startsIn", { count: e.remaining }) : k(n)("player.startingNow")), 1)) : a("", !0),
				s("div", jp, [s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: r[0] ||= (e) => l("play-now")
				}, [u(Y, { name: "play" }), s("span", null, D(k(n)("player.playNow")), 1)]), s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: r[1] ||= (e) => l("cancel")
				}, D(k(n)("player.cancel")), 1)])
			]),
			e.counting ? (x(), o("svg", Mp, [s("circle", {
				cx: "18",
				cy: "18",
				r: k(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, Np), s("circle", {
				cx: "18",
				cy: "18",
				r: k(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": k(sp),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, Pp)])) : a("", !0)
		], 8, Tp));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Ip = {
	class: "transcode",
	role: "alert"
}, Lp = { class: "transcode__card" }, Rp = { class: "transcode__heading" }, zp = { class: "transcode__body" }, Bp = { class: "transcode__actions" }, Vp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = J();
		return (t, i) => (x(), o("div", Ip, [s("div", Lp, [
			u(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			s("h3", Rp, D(k(r)("player.transcodeHeading")), 1),
			s("p", zp, D(e.title ? k(r)("player.transcodeBodyTitled", { title: e.title }) : k(r)("player.transcodeBodyUntitled")), 1),
			s("div", Bp, [s("button", {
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
}), [["__scopeId", "data-v-e7de5c54"]]), Hp = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, Up = { class: "prep__card" }, Wp = { class: "prep__heading" }, Gp = { class: "prep__body" }, Kp = ["aria-label", "aria-valuenow"], qp = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = J(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (x(), o("div", Hp, [s("div", Up, [
			u(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			s("h3", Wp, D(k(n)("player.transcodePreparingHeading")), 1),
			s("p", Gp, D(e.title ? k(n)("player.transcodePreparingTitled", { title: e.title }) : k(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, Kp),
			s("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, D(k(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), Jp = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
}), [["__scopeId", "data-v-d3fc1b53"]]), Yp = ["aria-label"], Xp = ["onClick"], Zp = { class: "skip-controls__label" }, Qp = 5, $p = 30, em = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			let n = d(e.startMs), r = n - Qp, i = n + $p;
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
		}, [s("span", Zp, D(_(e.type)), 1), u(Y, { name: "skip-forward" })], 8, Xp))), 128))], 8, Yp)) : a("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), tm = ["aria-label", "aria-expanded"], nm = ["aria-label"], rm = { class: "chapterlist__head" }, im = { class: "chapterlist__title" }, am = ["aria-label"], om = ["onClick"], sm = { class: "chapterlist__index" }, cm = { class: "chapterlist__name" }, lm = { class: "chapterlist__meta" }, um = { class: "chapterlist__time" }, dm = {
	key: 0,
	class: "chapterlist__duration"
}, fm = {
	key: 1,
	class: "chapterlist__empty"
}, pm = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = pc(e.start), a;
			return e.end != null && e.end > e.start && (a = pc(e.end - e.start)), {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), m = S(null), h = S(null);
		Al(h, O(i, "open"), {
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
		}, [u(Y, { name: "list" })], 10, tm), t.open ? (x(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": k(l)("player.chapterList"),
			tabindex: "-1"
		}, [s("div", rm, [s("h3", im, D(k(l)("player.chapters")), 1), u(fl, {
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
			s("span", sm, D(e.index), 1),
			s("span", cm, D(e.label), 1),
			s("span", lm, [s("span", um, D(e.startLabel), 1), e.durationLabel ? (x(), o("span", dm, "· " + D(e.durationLabel), 1)) : a("", !0)])
		], 8, om)]))), 128))], 8, am)) : (x(), o("p", fm, D(k(l)("player.noChapters")), 1))], 8, nm)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), mm = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, hm = { class: "marker-timeline__ticks" }, gm = [
	"title",
	"aria-label",
	"onClick"
], _m = { class: "marker-timeline__tooltip" }, vm = { class: "marker-timeline__tooltip-label" }, ym = { class: "marker-timeline__tooltip-time numeric" }, bm = ["onClick"], xm = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, [v.value ? (x(), o("div", mm, [n[0] ||= s("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [s("polygon", { points: "5,3 19,12 5,21" })], -1), l(" " + D(y.value), 1)])) : a("", !0), s("div", hm, [(x(!0), o(e, null, C(m.value, (e) => (x(), o("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: _({ left: `${e.ratio * 100}%` })
		}, [s("button", {
			type: "button",
			class: g(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: _({ "--tick-color": e.color }),
			title: `${e.label} — ${k(pc)(e.startSec)}`,
			"aria-label": `${e.label} at ${k(pc)(e.startSec)}`,
			onClick: z((t) => b(e), ["stop"])
		}, null, 14, gm), s("span", _m, [
			s("span", vm, D(e.label), 1),
			s("span", ym, D(k(pc)(e.startSec)), 1),
			s("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: z((t) => S(e), ["stop"])
			}, D(k(u)("player.findSimilar")), 9, bm)
		])], 4))), 128))])], 2)) : a("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), Sm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], Cm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, wm = ["aria-label"], Tm = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], Em = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, [u(Y, { name: "moon" }), _.value ? (x(), o("span", Cm, D(E(m.value)), 1)) : a("", !0)], 42, Sm), u(n, { name: "dropdown" }, {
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
			}, D(e.label), 43, Tm))), 128))], 40, wm)) : a("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Dm = [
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
function Om(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function km(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function Am(e) {
	let t = km(e), n = t.length * 8;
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
			let t = (Om(p[e - 15], 7) ^ Om(p[e - 15], 18) ^ p[e - 15] >>> 3) >>> 0, n = (Om(p[e - 2], 17) ^ Om(p[e - 2], 19) ^ p[e - 2] >>> 10) >>> 0;
			p[e] = p[e - 16] + t + p[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, h = l, g = u, _ = d, v = f;
		for (let e = 0; e < 64; e += 1) {
			let t = (Om(h, 6) ^ Om(h, 11) ^ Om(h, 25)) >>> 0, a = (h & g ^ ~h & _) >>> 0, o = v + t + a + Dm[e] + p[e] >>> 0, s = ((Om(n, 2) ^ Om(n, 13) ^ Om(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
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
function jm(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return Am(e);
}
// src/api/socketHint.ts
var Mm = {
	wsUrl: null,
	wsPath: null
}, Nm = /^wss?:\/\/[^/?#@]+$/i, Pm = /^\/[^?#]*$/;
function Fm(e) {
	if (typeof e != "object" || !e) return Mm;
	let t = e;
	if (typeof t.wsUrl != "string" || !Nm.test(t.wsUrl)) return Mm;
	let n = typeof t.wsPath == "string" && Pm.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
}
function Im() {
	return typeof window > "u" ? Mm : Fm(window.__PHLIX__);
}
// node_modules/@phlix/syncplay/dist/phlix-syncplay.js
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
}, Lm = Object.freeze([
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
function Rm(e) {
	return Lm.includes(e);
}
function zm(e) {
	"@babel/helpers - typeof";
	return zm = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, zm(e);
}
function Bm(e, t) {
	if (zm(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (zm(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Vm(e) {
	var t = Bm(e, "string");
	return zm(t) == "symbol" ? t : t + "";
}
function Q(e, t, n) {
	return (t = Vm(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Hm(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Um(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Hm(Object(n), !0).forEach(function(t) {
			Q(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Hm(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Wm(e, t, n) {
	return Um(Um({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function Gm(e) {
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
		return Um(Um({}, r), e);
	})() : n;
	return Km(i), i;
}
function Km(e) {
	return typeof e.type == "string" && Rm(e.type);
}
function qm(e) {
	return JSON.stringify(e);
}
var Jm = .1, Ym = .99, Xm = 1.01, Zm = class {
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
		this.driftRate = 1 + Jm * i / 1e3, this.driftRate = Math.min(Xm, Math.max(Ym, this.driftRate));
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
function Qm(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
var $m = 250, eh = 2e3, th = class e {
	constructor(t) {
		Q(this, "send", void 0), Q(this, "now", void 0), Q(this, "memberId", void 0), Q(this, "memberName", void 0), Q(this, "options", void 0), Q(this, "timeSync", void 0), Q(this, "seekThrottleMs", void 0), Q(this, "seekWindowOpen", !1), Q(this, "pendingSeek", null), Q(this, "seekFlushTimer", null), Q(this, "group", null), Q(this, "stateFoldStamp", null), Q(this, "intendsMembership", !0), Q(this, "destroyed", !1), Q(this, "lastPingSendTime", null), Q(this, "connectionEpoch", 0), Q(this, "pingEpoch", 0), Q(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new Zm(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return $m;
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
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PLAY, Um({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PAUSE, Um({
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
		this.group !== null && this.dispatch(Z.PLAYBACK_SEEK, Um({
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
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_SYNC, Um({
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
		Qm(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(Z.TIME_PING, { client_time: e }));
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
		let t = Gm(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!Km(t)) {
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
		return n = Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => Um(Um({}, t), {}, { id: e })) : [], n.map((e) => ({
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
		return e.freezeGroup(Um(Um({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => Um(Um({}, e), {}, { is_host: e.id === n }))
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
		if (g !== void 0 && this.stateFoldStamp !== null && this.stateFoldStamp.groupId === m && this.stateFoldStamp.stampMs - g > eh) {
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
				if (n = Um(Um({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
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
		} else this.group = e.freezeGroup(Um(Um({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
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
		this.send(Wm(e, t, this.now));
	}
};
// src/api/syncplay.ts
function nh(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function rh(e) {
	return e / 1e3;
}
function ih(e) {
	let t = nh(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function ah(e) {
	return e.group_id ?? e.id ?? "";
}
function oh(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: e.name ?? "Unknown",
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: ih(e.joined_at)
	})) : [];
}
function sh(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function ch(e) {
	let t = e ?? {}, n = ah(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: nh(t.member_count, oh(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: ih(t.created_at)
	};
}
function lh(e) {
	let t = e ?? {}, n = ah(t), r = sh(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: ih(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: rh(nh(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: nh(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: ih(t.last_activity_at),
		activeUsers: oh(t),
		roles: Object.fromEntries(oh(t).map((e) => [e.id, e.role]))
	};
}
var uh = class {
	constructor(e) {
		it(this, "client", void 0), this.client = new nr({ baseUrl: e });
	}
	async createRoom(e) {
		return ch((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: ch(i.group),
			session: lh(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return lh((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return oh((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(ch) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function dh(e) {
	if (!(e instanceof K) || e.status !== 400) return !1;
	let t = e.body;
	return typeof t == "object" && !!t && t.error === "Invalid password";
}
var fh = null, ph = null;
function mh(e) {
	return fh && ph === e || (fh = new uh(e), ph = e), fh;
}
var hh = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, gh = null;
function _h(e) {
	gh = e;
}
var vh = null;
function yh(e) {
	vh = e;
}
var bh = null, xh = null, Sh = 0, Ch = 5, wh = 1e3, Th = null;
function Eh() {
	Th !== null && (clearTimeout(Th), Th = null);
}
var Dh = 0, Oh = !1, kh = !1, Ah = null;
function jh(e) {
	Ah = e;
}
var Mh = () => {
	kh && (hh.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), Lh());
}, Nh = () => {
	typeof document < "u" && document.visibilityState === "visible" && Mh();
}, Ph = !1;
function Fh(e) {
	Ph !== e && (typeof window < "u" && (e ? (window.addEventListener("online", Mh), document.addEventListener("visibilitychange", Nh)) : (window.removeEventListener("online", Mh), document.removeEventListener("visibilitychange", Nh))), Ph = e);
}
function Ih(e) {
	kh !== e && (kh = e, Fh(e), Ah?.(e));
}
function Lh() {
	return !kh || !xh ? !1 : (Ih(!1), Sh = 0, Jh(xh), !0);
}
var $ = null, Rh = null, zh = null, Bh = null, Vh = null;
function Hh() {
	try {
		return Dn().getAccessToken();
	} catch {
		return null;
	}
}
function Uh(e) {
	let t = Im();
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function Wh() {
	let e = Hh();
	return e ? ["bearer", e] : void 0;
}
function Gh(e) {
	if ($) try {
		let t = JSON.parse(e.data);
		$.handleIncoming(t);
	} catch {
		Dh++, Oh || (Oh = !0, hh.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function Kh(e) {
	if (!(e && e.target !== bh) && !kh) {
		if (bh = null, $ && $.onDisconnect(), xh && Th === null && Sh < Ch) {
			let e = wh * 2 ** Sh;
			Sh++;
			let t = xh;
			hh.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${Sh})`), Th = setTimeout(() => {
				Th = null, kh || xh === t && Jh(t);
			}, e);
		} else Sh >= Ch && (hh.warn("[SyncPlay] Max reconnect attempts reached, giving up"), Sh = 0, $ = null, Eh(), Ih(!0));
	}
}
function qh(e, t, n, r, i) {
	Sh = 0, Ih(!1), Bh = i ?? null, Eh(), Dh = 0, Oh = !1, Jh(e, t, n, r);
}
function Jh(e, t, n, r) {
	if (t && (Vh = t), bh && xh !== e) {
		let e = bh;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), bh = null, xh = null, $ = null;
	}
	if (bh && xh === e) return;
	xh = e;
	let i = n ?? Rh ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, a = r ?? zh ?? "Anonymous";
	Rh = i, zh = a, $ = new th({
		send: (e) => {
			bh && bh.readyState === WebSocket.OPEN && bh.send(qm(e));
		},
		now: () => Date.now(),
		memberId: i,
		memberName: a,
		onPlaybackCommand: (e) => {
			Vh && Vh({
				type: e.type,
				position: rh(e.position),
				roomId: xh ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r) => {
			Vh && Vh({
				type: n ? "play" : "pause",
				position: rh(t),
				roomId: xh ?? void 0,
				serverTimeMs: r
			});
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			hh.error(`[SyncPlay] Error: ${e} - ${t}`), gh?.(e, t), vh?.(e, t);
		},
		onInfo: (e) => {
			hh.log(`[SyncPlay] Info: ${e}`);
		}
	});
	let o = Uh(e);
	hh.log(`[SyncPlay] Opening WebSocket to ${o}`);
	let s;
	try {
		s = new WebSocket(o, Wh());
	} catch (e) {
		hh.error("[SyncPlay] WebSocket constructor refused the handshake", e), Kh();
		return;
	}
	bh = s, s.onopen = () => {
		hh.log("[SyncPlay] WebSocket connected"), Sh = 0, $ && xh && $.joinGroup(xh, Bh ?? void 0);
	}, s.onmessage = Gh, s.onclose = Kh, s.onerror = (e) => {
		hh.error("[SyncPlay] WebSocket error", e);
	};
}
function Yh() {
	if ($) {
		try {
			$.leaveGroup();
		} catch {}
		$.onDisconnect(), $ = null;
	}
	if (bh) {
		let e = bh;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), bh = null;
	}
	xh = null, Sh = 0, Eh(), Ih(!1), Bh = null;
}
function Xh(e) {
	$ && bh && bh.readyState === WebSocket.OPEN && $.reportPosition(e.playbackPosition, e.playbackRate > 0);
}
function Zh(e) {
	if (!$ || !bh || bh.readyState !== WebSocket.OPEN) return !1;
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
function Qh(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function $h(e, t) {
	if (!Qh(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function eg(e, t, n) {
	if (e instanceof K) {
		let n = $h(e.body, "code");
		if (n !== null && en(n)) return rn(n, t);
	}
	return e instanceof Error && e.message !== "" && console.error("[phlix-ui] unlocalized error detail:", e.message), n;
}
var tg = .25;
function ng(e, t) {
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
var rg = .5;
function ig(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > rg;
		default: return !1;
	}
}
var ag = 5e3;
function og() {
	let e = Tr().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var sg = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), it(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, cg = V("phlix-syncplay", () => {
	let { t: e } = J(), t = f("phlixConfig", null), n = S(null), i = S(null), a = S(null), o = S([]), s = S(null), c = S(!1), l = S(!1);
	jh((e) => {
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
		Math.abs(r) <= 500 ? p.value = n + r * tg : p.value = t;
	}
	let y = r(() => i.value !== null), b = r(() => i.value ? i.value.state === "playing" || i.value.state === "paused" : !1), x = r(() => o.value.filter((e) => e.isOnline)), C = r(() => {
		let e = i.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		let t = (g() - d) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return u.value - n;
	}), w = r(() => i.value ? i.value.state === "waiting" ? "re-syncing" : Math.abs(C.value) > 2 ? "outOfSync" : "synced" : "outOfSync");
	function T() {
		let e = i.value;
		e ? e.state === "playing" && Xh({
			sessionId: e.id,
			playbackPosition: u.value * 1e3,
			playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
			serverTime: e.serverTime,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		}) : D();
	}
	function E() {
		D(), m = setInterval(T, ag);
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
		}, o.value = l.activeUsers, qh(t, (e) => {
			P(e);
		}, void 0, a, s), h = e, yh(() => R()), E();
	}
	async function j(r, i) {
		c.value = !0, s.value = null;
		let a = null;
		try {
			let e = mh(r), t = og(), o = i.password !== void 0 && i.password.trim() !== "" ? i.password : void 0, s = o === void 0 ? void 0 : jm(o), c = await e.createRoom({
				name: i.name,
				...o === void 0 ? {} : { password: o },
				memberName: t
			});
			n.value = c, a = c.id, A(r, c.id, await e.joinRoom(c.id, t, o), t, s);
		} catch (n) {
			if (s.value = eg(n, t?.locale, e("syncplay.errorCreate")), a !== null) try {
				await mh(r).leaveRoom(a);
			} catch {}
			throw n;
		} finally {
			c.value = !1;
		}
	}
	async function M(n, r, i) {
		c.value = !0, s.value = null;
		try {
			let e = mh(n), t = og(), a = i !== void 0 && i !== "" ? i : void 0, o = a === void 0 ? void 0 : jm(a);
			A(n, r, await e.joinRoom(r, t, a), t, o);
		} catch (n) {
			throw s.value = eg(n, t?.locale, e("syncplay.errorJoin")), n;
		} finally {
			c.value = !1;
		}
	}
	async function N(r) {
		if (n.value) {
			c.value = !0, s.value = null;
			try {
				let i = mh(r);
				try {
					await i.leaveRoom(n.value.id);
				} catch (n) {
					s.value = eg(n, t?.locale, e("syncplay.errorLeave"));
				}
			} finally {
				D(), Yh(), n.value = null, i.value = null, o.value = [], u.value = 0, p.value = null, yh(null), h = null, a.value = null, c.value = !1;
			}
		}
	}
	function P(e) {
		if (!i.value) return;
		v("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = ng(i.value, e);
		t.reanchor && _(), i.value = t.session;
	}
	function F(t, n, r) {
		if (i.value) {
			if (!Zh({
				type: n,
				position: r?.position === void 0 ? void 0 : r.position * 1e3,
				rate: r?.rate,
				issuedBy: i.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw s.value = e("syncplay.commandNotDelivered"), new sg(n);
			if (i.value) {
				let e = ng(i.value, {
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
		if (r && ig(r, t, n?.position)) try {
			F(e, t, n);
		} catch {}
	}
	async function L(n) {
		if (i.value) try {
			let e = await mh(n).getState(i.value.id);
			i.value = e, _();
		} catch (n) {
			throw s.value = eg(n, t?.locale, e("syncplay.errorRefreshState")), n;
		}
	}
	function R() {
		let e = h;
		i.value && e && L(e).catch(() => {});
	}
	async function z(r) {
		if (n.value) try {
			let e = await mh(r).getMembers(n.value.id);
			o.value = e;
		} catch (n) {
			throw s.value = eg(n, t?.locale, e("syncplay.errorRefreshMembers")), n;
		}
	}
	function B() {
		s.value = null;
	}
	function V() {
		return Lh();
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
}), lg = {
	key: 0,
	class: "syncplay-overlay"
}, ug = { class: "syncplay-overlay__badge" }, dg = { class: "syncplay-overlay__label" }, fg = { class: "syncplay-overlay__status-label" }, pg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, mg = { class: "syncplay-overlay__reconnect-label" }, hg = { class: "syncplay-overlay__members" }, gg = { class: "syncplay-overlay__member-count" }, _g = { class: "syncplay-overlay__member-list" }, vg = { class: "syncplay-overlay__member-name" }, yg = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, bg = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let n = t, { t: i } = J(), c = cg(), d = hr(), f = r(() => n.apiBase ?? d.value), p = r(() => c.currentRoom?.name ?? "SyncPlay"), m = r(() => c.onlineMembers.length), h = r(() => c.syncStatus), _ = r(() => {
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
		return (t, n) => k(c).isInRoom ? (x(), o("div", lg, [
			s("div", ug, [u(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), s("span", dg, "SyncPlay: " + D(p.value), 1)]),
			s("div", { class: g(["syncplay-overlay__status", `syncplay-overlay__status--${h.value}`]) }, [u(Y, {
				name: v.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), s("span", fg, D(_.value), 1)], 2),
			k(c).reconnectExhausted ? (x(), o("div", pg, [
				u(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				s("span", mg, D(k(i)("syncplay.reconnectExhausted")), 1),
				u(Yd, {
					variant: "ghost",
					size: "sm",
					onClick: b
				}, {
					default: I(() => [l(D(k(i)("common.retry")), 1)]),
					_: 1
				})
			])) : a("", !0),
			s("div", hg, [s("span", gg, [u(Y, { name: "user" }), l(" " + D(k(i)("syncplay.members", { count: m.value })), 1)]), s("ul", _g, [(x(!0), o(e, null, C(k(c).onlineMembers.slice(0, 5), (e) => (x(), o("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= s("span", { class: "syncplay-overlay__member-dot" }, null, -1), s("span", vg, D(e.name), 1)]))), 128)), k(c).onlineMembers.length > 5 ? (x(), o("li", yg, D(k(i)("syncplay.moreMembers", { count: k(c).onlineMembers.length - 5 })), 1)) : a("", !0)])]),
			u(Yd, {
				variant: "ghost",
				size: "sm",
				onClick: y
			}, {
				default: I(() => [l(D(k(i)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]), xg = ["aria-label"], Sg = ["aria-checked", "tabindex"], Cg = ["aria-checked", "tabindex"], wg = {
	key: 0,
	class: "syncplay-modal__fields"
}, Tg = { class: "syncplay-modal__field" }, Eg = {
	class: "syncplay-modal__label",
	for: "room-name"
}, Dg = ["placeholder"], Og = { class: "syncplay-modal__field" }, kg = {
	class: "syncplay-modal__label",
	for: "room-password"
}, Ag = { class: "syncplay-modal__pw-wrap" }, jg = ["type"], Mg = ["aria-label", "aria-pressed"], Ng = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, Pg = {
	key: 1,
	class: "syncplay-modal__fields"
}, Fg = { class: "syncplay-modal__field" }, Ig = {
	class: "syncplay-modal__label",
	for: "room-id"
}, Lg = ["placeholder"], Rg = { class: "syncplay-modal__field" }, zg = {
	class: "syncplay-modal__label",
	for: "room-password"
}, Bg = { class: "syncplay-modal__pw-wrap" }, Vg = [
	"type",
	"required",
	"aria-describedby"
], Hg = ["aria-label", "aria-pressed"], Ug = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, Wg = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, Gg = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, Kg = {
	key: 4,
	class: "syncplay-modal__rooms"
}, qg = { class: "syncplay-modal__rooms-title" }, Jg = { class: "syncplay-modal__rooms-list" }, Yg = ["onClick"], Xg = { class: "syncplay-modal__room-name" }, Zg = { class: "syncplay-modal__room-count" }, Qg = {
	key: 5,
	class: "syncplay-modal__loading",
	role: "status"
}, $g = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = cg(), _ = hr(), v = r(() => c.apiBase ?? _.value), y = S("create"), b = S(null), w = S(null);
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
				let e = new uh(v.value);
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
					y.value === "join" && dh(e) ? (P.value = !0, H.value = rn("syncplay.invalid_password", B?.locale, null), h(() => R.value?.focus())) : H.value = eg(e, B?.locale, y.value === "create" ? p("syncplay.errorCreate") : p("syncplay.errorJoin"));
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
		return (n, r) => (x(), i(Gd, {
			"model-value": t.modelValue,
			title: k(p)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": r[8] ||= (e) => d("update:modelValue", e),
			onClose: ce
		}, {
			footer: I(() => [u(Yd, {
				variant: "ghost",
				type: "button",
				onClick: ce
			}, {
				default: I(() => [l(D(k(p)("common.close")), 1)]),
				_: 1
			}), u(Yd, {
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
				}, D(k(p)("syncplay.createRoom")), 11, Sg), s("button", {
					ref_key: "joinOptionEl",
					ref: w,
					type: "button",
					role: "radio",
					class: g(["syncplay-modal__tab", { "is-active": y.value === "join" }]),
					"aria-checked": y.value === "join",
					tabindex: y.value === "join" ? 0 : -1,
					onClick: r[1] ||= (e) => y.value = "join"
				}, D(k(p)("syncplay.joinRoom")), 11, Cg)], 40, xg),
				y.value === "create" ? (x(), o("div", wg, [s("div", Tg, [s("label", Eg, D(k(p)("syncplay.roomName")), 1), L(s("input", {
					id: "room-name",
					"onUpdate:modelValue": r[2] ||= (e) => E.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: k(p)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, Dg), [[N, E.value]])]), s("div", Og, [
					s("label", kg, D(k(p)("syncplay.roomPassword")), 1),
					s("div", Ag, [L(s("input", {
						id: "room-password",
						"onUpdate:modelValue": r[3] ||= (e) => A.value = e,
						type: j.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, jg), [[M, A.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": j.value ? k(p)("auth.hidePassword") : k(p)("auth.showPassword"),
						"aria-pressed": j.value,
						onClick: r[4] ||= (e) => j.value = !j.value
					}, [u(Y, { name: j.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, Mg)]),
					s("p", Ng, D(k(p)("syncplay.passwordOptional")), 1)
				])])) : (x(), o("div", Pg, [s("div", Fg, [s("label", Ig, D(k(p)("syncplay.roomId")), 1), L(s("input", {
					id: "room-id",
					"onUpdate:modelValue": r[5] ||= (e) => O.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: k(p)("syncplay.roomIdPlaceholder"),
					autocomplete: "off"
				}, null, 8, Lg), [[N, O.value]])]), s("div", Rg, [
					s("label", zg, D(k(p)("syncplay.roomPassword")), 1),
					s("div", Bg, [L(s("input", {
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
					}, null, 8, Vg), [[M, A.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": j.value ? k(p)("auth.hidePassword") : k(p)("auth.showPassword"),
						"aria-pressed": j.value,
						onClick: r[7] ||= (e) => j.value = !j.value
					}, [u(Y, { name: j.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, Hg)]),
					P.value ? (x(), o("p", Ug, D(k(p)("syncplay.lockedRoomHint")), 1)) : a("", !0)
				])])),
				H.value ? (x(), o("p", Wg, D(H.value), 1)) : a("", !0),
				y.value === "join" && ee.value ? (x(), o("div", Gg, [s("span", null, D(k(p)("syncplay.errorLoadRooms")), 1), s("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: ae
				}, D(k(p)("common.retry")), 1)])) : a("", !0),
				y.value === "join" && U.value.length > 0 ? (x(), o("div", Kg, [s("h3", qg, D(k(p)("syncplay.availableRooms")), 1), s("ul", Jg, [(x(!0), o(e, null, C(U.value, (e) => (x(), o("li", {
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
					s("span", Xg, D(e.name), 1),
					e.isPublic ? a("", !0) : (x(), i(Y, {
						key: 0,
						name: "lock",
						label: k(p)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					s("span", Zg, D(k(p)("syncplay.members", { count: e.memberCount })), 1)
				], 8, Yg)]))), 128))])])) : a("", !0),
				te.value ? (x(), o("div", Qg, [u(Y, { name: "spinner" }), s("span", null, D(k(p)("common.loading")), 1)])) : a("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-4564f3ca"]]), e_ = {
	key: 0,
	class: "syncplay-controls"
}, t_ = ["aria-label"], n_ = { class: "syncplay-controls__wait-label" }, r_ = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, i_ = { class: "syncplay-controls__reconnect-label" }, a_ = { class: "syncplay-controls__transport" }, o_ = ["aria-label"], s_ = ["aria-label"], c_ = ["aria-label"], l_ = { class: "syncplay-controls__status-label" }, u_ = 10, d_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let n = e, i = t, { t: c } = J(), l = cg(), d = rr(), p = f("phlixConfig", null), m = hr(), h = r(() => n.apiBase ?? m.value);
		_h((e) => {
			d.error(rn(e, p?.locale, c("syncplay.commandRejected")));
		}), b(() => _h(null));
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
			await E(Math.max(0, n.position - u_));
		}
		async function A() {
			await E(Math.min(n.duration, n.position + u_));
		}
		return F(() => l.syncStatus, (e) => {
			e === "re-syncing" ? _.value = !0 : _.value = !1;
		}), (t, n) => k(l).isInRoom ? (x(), o("div", e_, [
			v.value ? (x(), o("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": k(c)("syncplay.waitingForMembers")
			}, [u(Y, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), s("span", n_, D(k(c)("syncplay.waitingForMembers")), 1)], 8, t_)) : a("", !0),
			k(l).reconnectExhausted ? (x(), o("div", r_, [
				u(Y, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				s("span", i_, D(k(c)("syncplay.reconnectExhausted")), 1),
				s("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: y
				}, D(k(c)("common.retry")), 1)
			])) : a("", !0),
			s("div", a_, [
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": k(c)("syncplay.rewind"),
					onClick: O
				}, [u(Y, { name: "rewind" })], 8, o_),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? k(c)("syncplay.pauseAll") : k(c)("syncplay.playAll"),
					onClick: T
				}, [u(Y, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, s_),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": k(c)("syncplay.fastForward"),
					onClick: A
				}, [u(Y, { name: "forward" })], 8, c_)
			]),
			s("div", { class: g(["syncplay-controls__status", `syncplay-controls__status--${k(l).syncStatus}`]) }, [u(Y, {
				name: k(l).syncStatus === "synced" ? "check" : k(l).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), s("span", l_, D(k(l).syncStatus === "synced" ? k(c)("syncplay.synced") : k(l).syncStatus === "outOfSync" ? k(c)("syncplay.outOfSync") : k(c)("syncplay.reSyncing")), 1)], 2)
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
// src/utils/subtitleSrc.ts
function f_(e, t) {
	return String(Sp(e, t));
}
function p_(e, t) {
	let n = !1, r = t.map((t) => {
		let r = f_(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var m_ = { class: "player__stage" }, h_ = ["src", "poster"], g_ = [
	"src",
	"srclang",
	"label"
], __ = {
	key: 0,
	class: "player__buffering"
}, v_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, y_ = { class: "player__meta" }, b_ = ["aria-label"], x_ = { class: "player__meta-text" }, S_ = { class: "player__eyebrow" }, C_ = { class: "player__title" }, w_ = { class: "player__sub numeric" }, T_ = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, E_ = {
	key: 1,
	class: "player__center"
}, D_ = ["aria-label"], O_ = ["aria-label"], k_ = ["aria-label"], A_ = { class: "player__btnrow" }, j_ = ["aria-label"], M_ = ["aria-label"], N_ = ["aria-label"], P_ = { class: "player__time numeric" }, F_ = ["aria-label", "aria-pressed"], I_ = ["title"], L_ = ["aria-label"], R_ = ["aria-label"], z_ = ["aria-label", "aria-pressed"], B_ = ["aria-label", "aria-pressed"], V_ = ["aria-label"], H_ = { class: "similar-modal" }, U_ = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, W_ = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, G_ = { class: "similar-modal__state-title" }, K_ = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, q_ = { class: "similar-modal__state-title" }, J_ = { class: "similar-modal__state-hint" }, Y_ = {
	key: 3,
	class: "similar-modal__results"
}, X_ = ["onClick"], Z_ = { class: "similar-modal__poster" }, Q_ = ["src", "alt"], $_ = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, ev = { class: "similar-modal__result-body" }, tv = { class: "similar-modal__result-title" }, nv = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, rv = { key: 0 }, iv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let { imgSrc: c } = wp(), d = t, p = n, m = Je(), _ = Ne(), { t: b } = J(), w = cg(), T = zr(), E = r(() => T.isFavorite(d.media.id)), O = r(() => T.likeLevel(d.media.id));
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
		], N = S(null), P = S(null), L = S(null), R = S(!0), V = r(() => Math.floor(m.position)), H = S(!1), ee = S(!1), U = S(!1), te = S(!1), ne = Fl(), re = S(!1), ie = S(!1), ae = S(!1), ce = S(!1), le = S(null), ue = S(null), fe = S(!1), he = rr(), ge = S(!1);
		function _e(e) {
			he.success(b("syncplay.joinedRoom", { name: e.name }));
		}
		let ve = r(() => re.value ? 1.35 : 1), W = S(Qf(d.streamUrl, d.media.path)), ye = r(() => mp(d.media.streams)), be = 0;
		async function xe() {
			let e = ++be;
			if (W.value) return;
			let t = await bp([d.streamUrl, d.media.path], d.playbackAudioTracks ?? [], ye.value);
			if (e !== be || !t || W.value) return;
			W.value = !0;
			let n = N.value?.currentTime ?? 0;
			Ie(n > 0 ? n : He.value);
		}
		F([() => d.playbackAudioTracks, ye], () => {
			xe();
		}, { immediate: !0 });
		let Se = f("phlixConfig", null), Ce = hr(), we = f("resumeReporter", null), Te = !1;
		function Ee() {
			return Ce.value;
		}
		let G = al({
			apiBase: () => d.apiBase ?? "",
			hlsConfig: Se?.playerHlsConfig
		}), De = bc({ apiBase: () => d.apiBase ?? "" }), Oe = null;
		function ke(e) {
			Oe !== null && clearTimeout(Oe), Oe = setTimeout(() => {
				Oe = null, De.fetch(e);
			}, 0);
		}
		let Ae = r(() => d.thumbnailAt ?? De.thumbnailAt), je = r(() => W.value ? void 0 : d.streamUrl), Me = r(() => W.value && G.state.value !== "ready"), Pe = r(() => W.value && (G.state.value === "preparing" || G.state.value === "idle")), Fe = r(() => W.value && G.state.value === "error");
		function Ie(e = 0) {
			let t = N.value, n = navigator.connection?.downlinkMax, r = Zc(n);
			t && G.start(t, d.media.id, r, e);
		}
		function Le() {
			let e = N.value?.currentTime ?? 0;
			Ie(e > 0 ? e : He.value);
		}
		function Re(e) {
			m.quality === "original" && e !== "auto" ? G.loadVariantPlaylist(se) : typeof e == "string" && e !== "auto" ? G.loadVariantPlaylist(e) : G.setLevel(e);
		}
		let ze = !1;
		function Be() {
			_.defaultQuality = oe;
		}
		function Ve() {
			let e = G.levels.value;
			if (e.length === 0) return !1;
			let t = _.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = G.variants.value;
				if (!t || t.length === 0) return !1;
				if (me(e, t)) G.loadVariantPlaylist(se);
				else {
					let t = pe(e);
					t >= 0 && G.setNextLevel(t), Be();
				}
				return !0;
			}
			let n = de(e, t);
			return n >= 0 ? G.setNextLevel(n) : Be(), !0;
		}
		F(() => G.levels.value, (e) => {
			ze || e.length === 0 || Ve() && (ze = !0);
		}), F(() => G.variants.value, (e) => {
			!ze && e?.length && h(() => {
				ze || Ve() && (ze = !0);
			});
		}, { deep: !0 });
		let He = S(m.resumePositionFor(d.media.id) ?? 0), Ue = S(!W.value && He.value > 0), We = null, Ge = S(!1), Ke = S(8), qe, Ye = S(null), Xe = S(0), Ze = S(!1), Qe = S([]), $e = S(!1), tt = S(null);
		function nt(e, t) {
			Ye.value = e, Xe.value = t, Qe.value = [], tt.value = null, Ze.value = !0, ot(e, t);
		}
		let rt = null, it = null, K = null;
		function at() {
			let e = d.apiBase ?? "";
			return (it === null || K !== e) && (it = new nr({ baseUrl: e }), K = e), it;
		}
		async function ot(e, t) {
			rt?.abort(), rt = new AbortController(), $e.value = !0, tt.value = null;
			try {
				let n = await at().searchByMarker(e, t, 30, 20, rt.signal);
				Qe.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				tt.value = b("player.similarFailed"), Qe.value = [];
			} finally {
				$e.value = !1;
			}
		}
		function st() {
			rt?.abort(), Ze.value = !1, Qe.value = [], tt.value = null, Ye.value = null;
		}
		let ct = f(B, null), lt = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, q = r(() => Ye.value ? b(lt[Ye.value]) : b("player.similarMedia"));
		function ut(e) {
			st(), ct?.hasRoute("player") && ct.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let dt = r(() => m.upNext);
		function ft() {
			W.value = Qf(d.streamUrl, d.media.path), xe(), He.value = m.resumePositionFor(d.media.id) ?? 0, Ue.value = !W.value && He.value > 0, We = null, sn = !1, Jt = !1, Gt.value = [], Wt.value = !1, Yt = !1, It.value = -1, tn = null, ze = !1, Te = !1, Ot(), St = !1, Tt = 0, wt = 0, gt(), Ge.value = !1, G.reset(), N.value && (N.value.currentTime = 0), W.value && Ie(He.value), ke(d.media.id);
		}
		function pt(e) {
			let t = N.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : We = n, w.notifyTransportCommand("", "seek", { position: n });
		}
		function mt() {
			pt(He.value), Ue.value = !1, N.value?.play()?.catch(() => {});
		}
		function ht() {
			We = null, pt(0), m.clearResume(d.media.id), Ue.value = !1, N.value?.play()?.catch(() => {});
		}
		function gt() {
			qe &&= (clearInterval(qe), void 0);
		}
		function _t() {
			Ke.value = 8, gt(), qe = setInterval(() => {
				--Ke.value, Ke.value <= 0 && (gt(), yt());
			}, 1e3);
		}
		function vt() {
			Te || (Te = !0, we?.finish()), Wn(), R.value = !0, m.upNext && (Ge.value = !0, _.autoplay && _t());
		}
		function yt() {
			gt(), Ge.value = !1;
			let e = m.next(d.streamUrlFor);
			e && p("play-next", e);
		}
		function bt() {
			gt(), Ge.value = !1;
		}
		function xt() {
			if (W.value) return;
			let e = N.value, t = ep(e) && (e?.currentTime ?? 0) === 0;
			($f(e) || t) && (Et(), Ot(), W.value = !0, Ie(e?.currentTime ?? 0));
		}
		let St = !1, Ct = null, wt = 0, Tt = 0;
		function Et() {
			if (St) return;
			St = !0;
			let e = d.media?.id;
			e != null && e !== "" && at().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, rp({ videoCodec: ye.value })).catch(() => {});
		}
		function Dt() {
			if (Ct !== null || St || W.value) return;
			let e = N.value;
			e && (wt = Date.now(), Tt = e.currentTime, Ct = setTimeout(() => {
				Ct = null;
				let e = N.value;
				e && !W.value && ip(Date.now(), wt, e.currentTime, Tt) && (Et(), W.value = !0, Ie(e.currentTime));
			}, tp));
		}
		function Ot() {
			Ct !== null && (clearTimeout(Ct), Ct = null);
		}
		let kt = S([]), At = S([]), jt = S(-1), Mt = S(!1), Nt = r(() => G.state.value === "ready" && G.audioTracks.value.length > 0), Pt = r(() => G.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), Ft = r(() => (d.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), It = S(-1), Lt = r(() => !Nt.value && !W.value && At.value.length === 0 && Ft.value.length > 1), Rt = r(() => At.value.length > 0 ? !1 : G.state.value === "ready" ? !Nt.value && G.hasAudio.value : !W.value && !Lt.value && Ft.value.length === 1), zt = r(() => Nt.value ? Pt.value : Lt.value ? Ft.value : At.value.length > 0 ? At.value : Rt.value ? [{
			index: 0,
			language: "",
			label: b("player.audioOriginal"),
			kind: "audio"
		}] : At.value), Bt = r(() => {
			if (Nt.value) return G.currentAudioTrack.value;
			if (Lt.value) {
				if (It.value >= 0) return It.value;
				let e = (d.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : d.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return At.value.length === 0 && Rt.value ? 0 : jt.value;
		}), Vt = S(!1), Ht = m.subtitleLang, Ut = r(() => {
			let e = d.apiBase ?? "", t = W.value ? G.subtitleTracks.value : p_(e, d.playbackSubtitleTracks ?? []);
			if (Gt.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = p_(e, Gt.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), Wt = S(!1), Gt = S([]), Kt = r(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(_.defaultSubtitleLang), t(_.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function qt(e) {
			Gt.value.some((t) => t.url === e.url) || (Gt.value = [...Gt.value, e]);
		}
		let Jt = !1, Yt = !1;
		function Xt() {
			if (Jt) return;
			if (_.subtitlePreferenceSet) {
				Jt = !0;
				return;
			}
			let e = Ut.value.find((e) => e.default);
			if (!e) return;
			let t = kt.value.find((t) => t.language === (e.language || e.label));
			t && (m.setSubtitle(t.language), Ht = t.language, Jt = !0);
		}
		function Zt() {
			if (Yt) return;
			let e = _.defaultAudioLang;
			if (!e) return;
			let t = zt.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = Bt.value;
			r >= 0 && r < t.length || (nn(n), Yt = !0);
		}
		let Qt = r(() => kt.value.some((e) => e.language === m.subtitleLang));
		function $t() {
			let e = N.value;
			kt.value = Tu(e), At.value = Eu(e), jt.value = ju(e), Xt(), Zt();
		}
		function en() {
			if (Qt.value) Ht = m.subtitleLang, m.setSubtitle(null);
			else {
				let e = Ht && kt.value.some((e) => e.language === Ht) ? Ht : kt.value[0]?.language ?? null;
				m.setSubtitle(e);
			}
			p("captions");
		}
		let tn = null;
		function nn(e) {
			if (!Rt.value) {
				if (Nt.value) G.setAudioTrack(e);
				else if (Lt.value) {
					if (e === Bt.value) return;
					It.value = e, tn = e, W.value = !0, Ie(N.value?.currentTime ?? 0);
				} else Au(N.value, e), jt.value = e;
			}
		}
		F(Nt, (e) => {
			if (!e || tn === null) return;
			let t = tn;
			tn = null, t >= 0 && t < G.audioTracks.value.length && G.setAudioTrack(t);
		}), F(Ut, () => {
			h(() => $t());
		}, { deep: !0 });
		let rn = null, an, on = r(() => {
			let e = [];
			d.media.year && e.push({ text: String(d.media.year) }), d.media.rating && e.push({
				text: d.media.rating,
				cert: !0
			}), d.media.runtime && e.push({ text: `${d.media.runtime}m` });
			let t = d.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), sn = !1;
		function cn() {
			if (!d.autoplay || sn || Ue.value || Me.value) return;
			let e = N.value;
			if (!e || !e.paused) return;
			sn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (m.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function ln() {
			cn();
		}
		function un() {
			d.prevEpisode && p("play-episode", d.prevEpisode);
		}
		function dn() {
			d.nextEpisode && p("play-episode", d.nextEpisode);
		}
		function fn() {
			let e = N.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function pn(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function mn() {
			if (Nn !== null && (clearInterval(Nn), Nn = null), Pn) {
				Pn = !1;
				let e = N.value;
				e && Math.abs(e.volume - m.volume) > .001 && (e.volume = m.volume);
			}
			m.play(), m.setMediaPositionState(), Dt(), w.notifyTransportCommand("", "play");
		}
		function hn() {
			m.pause(), m.setMediaPositionState(), H.value = !1, w.notifyTransportCommand("", "pause");
		}
		function gn() {
			H.value = !0, Wn(), R.value = !0;
		}
		function _n() {
			H.value = !1, Jn();
		}
		function vn() {
			let e = N.value;
			e && (Ct !== null && e.currentTime > Tt && Ot(), m.updateProgress(e.currentTime, e.duration, pn(e)), w.isInRoom && w.updateLocalPosition(e.currentTime));
		}
		function yn() {
			let e = N.value;
			e && (e.volume = m.volume, e.muted = m.muted, e.playbackRate = m.rate, We !== null && (e.currentTime = e.duration ? Math.min(e.duration, We) : We, We = null), m.updateProgress(e.currentTime, e.duration, pn(e)), m.setMediaPositionState(), $t());
		}
		function bn() {
			let e = N.value;
			e && m.updateProgress(e.currentTime, e.duration, pn(e));
		}
		function xn() {
			let e = N.value;
			e && (!Pn && Math.abs(e.volume - m.volume) > .001 && m.setVolume(e.volume), e.muted !== m.muted && m.toggleMute());
		}
		function Sn() {
			let e = N.value;
			e && e.playbackRate !== m.rate && m.setRate(e.playbackRate), m.setMediaPositionState();
		}
		function Cn() {
			m.setMediaPositionState();
		}
		function wn() {
			m.setMediaPositionState();
		}
		function Tn(e) {
			let t = N.value;
			if (t && m.duration > 0) {
				let n = Math.min(m.duration, Math.max(0, e));
				t.currentTime = n, w.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function En(e) {
			Tn(m.position + e);
		}
		function Dn() {
			U.value = !0, Jn();
		}
		function On() {
			U.value = !1, Jn();
		}
		function kn(e) {
			let t = M.reduce((e, t, n) => Math.abs(t - m.rate) < Math.abs(M[e] - m.rate) ? n : e, 0), n = M[Math.min(M.length - 1, Math.max(0, t + e))];
			m.setRate(n);
		}
		function An() {
			if (!d.markers) return;
			let e = m.position, t = d.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Tn(t.startMs / 1e3);
		}
		function jn() {
			if (!d.markers) return;
			let e = m.position, t = d.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Tn(t.startMs / 1e3);
		}
		function Mn() {
			le.value?.toggleOpen();
		}
		let Nn = null, Pn = !1;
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
			Nn !== null && (clearInterval(Nn), Nn = null), Pn = !0;
			let t = .05;
			Nn = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(Nn), Nn = null, e.volume = 0, e.pause(), m.pause());
			}, 50);
		}
		Gl({
			playPause: fn,
			seekBy: En,
			frameStep: (e) => {
				m.playing || Tn(m.position + e / 30);
			},
			volumeBy: (e) => m.setVolume(m.volume + e),
			toggleMute: In,
			toggleFullscreen: Rn,
			toggleCaptions: en,
			toggleTheater: Ln,
			togglePip: Bn,
			skipIntro: An,
			skipOutro: jn,
			sleepTimer: Mn,
			seekToPercent: (e) => Tn(e * m.duration),
			speedStep: kn,
			toggleHelp: () => {
				te.value = !te.value;
			},
			toggleQuality: () => {
				W.value ? (fe.value = !fe.value, ue.value?.toggleMenu?.()) : he.show({
					message: b("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !te.value && !Mt.value && !Vt.value && !ge.value && !Wt.value && !Ze.value });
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
			e && (e.type === "seekTo" ? pt(e.value) : e.type === "seekBy" && pt(m.position + e.value));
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
			an &&= (clearTimeout(an), void 0);
		}
		function Gn(e) {
			an = setTimeout(Kn, e);
		}
		function Kn() {
			if (an = void 0, !m.playing || U.value || H.value) return;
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
			Un = Date.now(), R.value && an !== void 0 || Jn();
		}
		function Xn(e) {
			Ul(e) && Jn();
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
			e ? (Ue.value = !1, bt(), qn()) : (Wn(), H.value = !1, R.value = !0);
		}), et(N);
		let tr = null;
		y(() => {
			m.setCurrent(d.media, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), T.hydrate(d.media), typeof document < "u" && (document.addEventListener("fullscreenchange", zn), document.addEventListener("keydown", Xn), ae.value = document.pictureInPictureEnabled === !0, ce.value = document.fullscreenEnabled === !0), tr = m.bindMediaSession({
				onPlay: () => void N.value?.play()?.catch(() => {}),
				onPause: () => N.value?.pause(),
				onSeek: (e) => Tn(e),
				onNext: () => yt(),
				onPrevious: () => un()
			}), rn = N.value?.textTracks ?? null, rn?.addEventListener?.("addtrack", $t), rn?.addEventListener?.("removetrack", $t), $t(), W.value && Ie(He.value), ke(d.media.id);
		}), F(() => d.media, (e) => {
			m.setCurrent(e, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), ft();
		}), F(() => d.media?.id, () => {
			T.hydrate(d.media);
		}), F(() => w.currentSession, (e) => {
			e && (e.state === "playing" ? (N.value?.play()?.catch(() => {}), m.play()) : e.state === "paused" && (N.value?.pause(), m.pause()), w.updateLocalPosition(m.position), Math.abs(w.driftAmount) > 2 && pt(e.playbackPosition));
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
			we?.reportFinal?.(), Wn(), gt(), G.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", zn), document.removeEventListener("keydown", Xn)), tr?.(), rn?.removeEventListener?.("addtrack", $t), rn?.removeEventListener?.("removetrack", $t), Nn !== null && (clearInterval(Nn), Nn = null), Oe !== null && (clearTimeout(Oe), Oe = null), Ot();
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
		}, [u(Hf, {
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
		]), s("div", m_, [
			s("video", {
				ref_key: "videoRef",
				ref: N,
				class: "player__video",
				src: je.value,
				poster: k(c)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: mn,
				onPause: hn,
				onTimeupdate: vn,
				onLoadedmetadata: yn,
				onCanplay: ln,
				onWaiting: gn,
				onStalled: gn,
				onPlaying: _n,
				onProgress: bn,
				onVolumechange: xn,
				onRatechange: Sn,
				onSeeked: Cn,
				onDurationchange: wn,
				onEnded: vt,
				onError: xt,
				onEnterpictureinpicture: Vn,
				onLeavepictureinpicture: Hn,
				onClick: fn
			}, [(x(!0), o(e, null, C(Ut.value, (e) => (x(), o("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, g_))), 128))], 40, h_),
			r[20] ||= s("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			r[21] ||= s("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			H.value ? (x(), o("div", __, [u(tf, {
				size: 38,
				label: k(b)("player.buffering")
			}, null, 8, ["label"]), s("span", v_, D(k(b)("player.buffering")), 1)])) : a("", !0),
			s("div", y_, [s("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": k(b)("player.back"),
				onClick: r[0] ||= z((e) => p("back"), ["stop"])
			}, [u(Y, { name: "arrow-left" })], 8, b_), s("div", x_, [
				s("p", S_, D(k(b)("player.nowPlaying")), 1),
				s("h2", C_, D(t.media.name), 1),
				s("div", w_, [(x(!0), o(e, null, C(on.value, (t, n) => (x(), o(e, { key: n }, [n > 0 && !t.cert ? (x(), o("span", T_, "·")) : a("", !0), s("span", { class: g({ player__cert: t.cert }) }, D(t.text), 3)], 64))), 128))])
			])]),
			Me.value ? a("", !0) : (x(), o("div", E_, [
				R.value ? (x(), o("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": k(b)("player.seekBackward"),
					onClick: r[1] ||= z((e) => En(-10), ["stop"])
				}, [u(Y, { name: "rewind" }), s("span", { class: "player__center-skip-count" }, D(10))], 8, D_)) : a("", !0),
				s("button", {
					type: "button",
					class: g(["player__bigplay", { "is-playing": k(m).playing }]),
					"aria-label": k(m).playing ? k(b)("player.pause") : k(b)("player.play"),
					onClick: z(fn, ["stop"])
				}, [u(Y, { name: k(m).playing ? "pause" : "play" }, null, 8, ["name"])], 10, O_),
				R.value ? (x(), o("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": k(b)("player.seekForward"),
					onClick: r[2] ||= z((e) => En(10), ["stop"])
				}, [u(Y, { name: "forward" }), s("span", { class: "player__center-skip-count" }, D(10))], 8, k_)) : a("", !0)
			])),
			u(Xu, {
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
			Me.value ? a("", !0) : (x(), o("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: L,
				class: "player__controls",
				onClick: r[9] ||= z(() => {}, ["stop"])
			}, [
				u(Ec, {
					position: V.value,
					duration: k(m).duration,
					buffered: k(m).buffered,
					chapters: t.chapters,
					"thumbnail-at": Ae.value,
					onSeek: Tn,
					onScrubStart: Dn,
					onScrubEnd: On
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				k(_).showMarkerTimeline && t.markers && t.markers.length > 0 ? (x(), i(xm, {
					key: 0,
					position: V.value,
					duration: k(m).duration,
					markers: t.markers,
					onSeek: Tn,
					onSimilar: nt
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : a("", !0),
				s("div", A_, [
					t.prevEpisode ? (x(), o("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.previousEpisode"),
						onClick: un
					}, [u(Y, { name: "skip-back" })], 8, j_)) : a("", !0),
					s("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": k(m).playing ? k(b)("player.pause") : k(b)("player.play"),
						onClick: fn
					}, [u(Y, { name: k(m).playing ? "pause" : "play" }, null, 8, ["name"])], 8, M_),
					t.nextEpisode ? (x(), o("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.nextEpisode"),
						onClick: dn
					}, [u(Y, { name: "skip-forward" })], 8, N_)) : a("", !0),
					s("span", P_, [
						l(D(k(pc)(V.value)), 1),
						r[18] ||= s("span", { class: "player__sep" }, " / ", -1),
						l(D(k(pc)(k(m).duration)), 1)
					]),
					r[19] ||= s("span", { class: "player__grow" }, null, -1),
					s("button", {
						type: "button",
						class: g(["player__iconbtn player__favorite", { "is-on": E.value }]),
						"aria-label": E.value ? k(b)("itemActions.removeFavorite") : k(b)("itemActions.addFavorite"),
						"aria-pressed": E.value ? "true" : "false",
						onClick: A
					}, [u(Y, { name: E.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, F_),
					u(fc, {
						level: O.value,
						onCycle: j
					}, null, 8, ["level"]),
					u(iu),
					u(gu),
					u(_u, {
						ref_key: "qualityMenuRef",
						ref: ue,
						open: fe.value,
						"onUpdate:open": r[3] ||= (e) => fe.value = e,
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
					}, D(k(b)("player.directStream")), 9, I_)),
					u(zd, {
						open: Mt.value,
						"onUpdate:open": r[4] ||= (e) => Mt.value = e,
						tracks: kt.value,
						"audio-tracks": zt.value,
						"active-audio": Bt.value,
						onSelectAudio: nn,
						onAddSubtitles: r[5] ||= (e) => Wt.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					u(pm, {
						open: Vt.value,
						"onUpdate:open": r[6] ||= (e) => Vt.value = e,
						chapters: t.chapters ?? [],
						onSeek: Tn
					}, null, 8, ["open", "chapters"]),
					u(Em, {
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
					}, [u(Y, { name: "user" })], 10, L_),
					s("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": k(b)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: r[8] ||= (e) => te.value = !0
					}, [u(Y, { name: "info" })], 8, R_),
					ae.value ? (x(), o("button", {
						key: 3,
						type: "button",
						class: g(["player__iconbtn", { "is-on": ie.value }]),
						"aria-label": ie.value ? k(b)("player.exitPip") : k(b)("player.pip"),
						"aria-pressed": ie.value,
						onClick: Bn
					}, [u(Y, { name: "pip" })], 10, z_)) : a("", !0),
					s("button", {
						type: "button",
						class: g(["player__iconbtn", { "is-on": re.value }]),
						"aria-label": re.value ? k(b)("player.exitTheater") : k(b)("player.theater"),
						"aria-pressed": re.value,
						onClick: Ln
					}, [u(Y, { name: "theater" })], 10, B_),
					ce.value ? (x(), o("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ee.value ? k(b)("player.exitFullscreen") : k(b)("player.fullscreen"),
						onClick: Rn
					}, [u(Y, { name: ee.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, V_)) : a("", !0)
				])
			], 512)),
			Me.value ? a("", !0) : (x(), i(Jp, {
				key: 3,
				position: V.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: Tn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			Me.value ? a("", !0) : (x(), i(em, {
				key: 4,
				position: V.value,
				markers: t.markers,
				onSkip: Tn
			}, null, 8, ["position", "markers"])),
			Ue.value && !Me.value ? (x(), i(qf, {
				key: 5,
				seconds: He.value,
				onResume: mt,
				onRestart: ht
			}, null, 8, ["seconds"])) : a("", !0),
			Ge.value && dt.value && !Me.value ? (x(), i(Fp, {
				key: 6,
				media: dt.value,
				remaining: Ke.value,
				total: k(8),
				counting: k(_).autoplay,
				onPlayNow: yt,
				onCancel: bt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : a("", !0),
			u(Gd, {
				modelValue: Ze.value,
				"onUpdate:modelValue": r[10] ||= (e) => Ze.value = e,
				title: q.value,
				size: "lg",
				onClose: st
			}, {
				default: I(() => [s("div", H_, [$e.value ? (x(), o("div", U_, [u(tf, { label: k(b)("player.similarSearching") }, null, 8, ["label"])])) : tt.value ? (x(), o("div", W_, [u(Y, {
					name: "error",
					class: "similar-modal__state-icon"
				}), s("p", G_, D(tt.value), 1)])) : !$e.value && Qe.value.length === 0 ? (x(), o("div", K_, [
					u(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					s("p", q_, D(k(b)("player.similarEmpty")), 1),
					s("p", J_, D(k(b)("player.similarEmptyHint")), 1)
				])) : (x(), o("ul", Y_, [(x(!0), o(e, null, C(Qe.value, (e) => (x(), o("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [s("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => ut(e)
				}, [s("span", Z_, [e.poster_url ? (x(), o("img", {
					key: 0,
					src: k(c)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Q_)) : (x(), o("span", $_, [u(Y, { name: "film" })]))]), s("span", ev, [s("span", tv, D(e.name), 1), e.year ? (x(), o("span", nv, [l(D(e.year) + " ", 1), e.runtime ? (x(), o("span", rv, " · " + D(e.runtime) + "m", 1)) : a("", !0)])) : a("", !0)])], 8, X_)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Pe.value ? (x(), i(qp, {
				key: 7,
				title: t.media.name,
				progress: k(G).progress.value,
				onBack: r[11] ||= (e) => p("back")
			}, null, 8, ["title", "progress"])) : a("", !0),
			Fe.value ? (x(), i(Vp, {
				key: 8,
				title: t.media.name,
				onBack: r[12] ||= (e) => p("back"),
				onRetry: Le
			}, null, 8, ["title"])) : a("", !0),
			k(w).isInRoom ? (x(), i(d_, {
				key: 9,
				position: V.value,
				duration: k(m).duration,
				"is-playing": k(m).playing,
				onSeek: Tn,
				onPlay: r[13] ||= (e) => void N.value?.play()?.catch(() => {}),
				onPause: r[14] ||= (e) => void N.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : a("", !0),
			k(w).isInRoom ? (x(), i(bg, { key: 10 })) : a("", !0),
			u($g, {
				modelValue: ge.value,
				"onUpdate:modelValue": r[15] ||= (e) => ge.value = e,
				onJoined: _e
			}, null, 8, ["modelValue"]),
			u(eu, {
				open: te.value,
				shortcuts: k(ne),
				onClose: r[16] ||= (e) => te.value = !1
			}, null, 8, ["open", "shortcuts"]),
			u(Ef, {
				open: Wt.value,
				"onUpdate:open": r[17] ||= (e) => Wt.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": Kt.value,
				onAdded: qt
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-dab1783e"]]), av = "1.0.3", ov = ["aria-label"], sv = ["src", "poster"], cv = { class: "mini__body" }, lv = { class: "mini__title" }, uv = { class: "mini__controls" }, dv = ["aria-label"], fv = ["aria-label", "aria-pressed"], pv = ["aria-label"], mv = ["aria-label"], hv = {
	class: "mini__progress",
	"aria-hidden": "true"
}, gv = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: c } = wp(), l = t, d = Je(), p = cg(), { t: m } = J(), h = S(null), b = S(null), C = f("resumeReporter", null), w = !1, T = zr(), E = hr(), O = r(() => d.current ? T.isFavorite(d.current.id) : !1);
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
				let r = await Ic(e, n, {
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
				}, null, 40, sv),
				s("div", cv, [s("p", lv, D(M.value), 1), s("div", uv, [
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": k(d).playing ? k(m)("player.pause") : k(m)("player.play"),
						onClick: V
					}, [u(Y, { name: k(d).playing ? "pause" : "play" }, null, 8, ["name"])], 8, dv),
					k(d).current ? (x(), o("button", {
						key: 0,
						type: "button",
						class: g(["mini__btn mini__btn--favorite", { "is-on": O.value }]),
						"aria-label": O.value ? k(m)("itemActions.removeFavorite") : k(m)("itemActions.addFavorite"),
						"aria-pressed": O.value ? "true" : "false",
						onClick: A
					}, [u(Y, { name: O.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, fv)) : a("", !0),
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": k(m)("player.expand"),
						onClick: H
					}, [u(Y, { name: "expand" })], 8, pv),
					s("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": k(m)("player.closePlayer"),
						onClick: ee
					}, [u(Y, { name: "x" })], 8, mv)
				])]),
				s("div", hv, [s("div", {
					class: "mini__progress-fill",
					style: _({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, ov)) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-19f3cc75"]]);
export { Of as AMBIENT_SAMPLE_H, kf as AMBIENT_SAMPLE_INTERVAL_MS, Df as AMBIENT_SAMPLE_W, Il as ARROW_ICONS, Bl as ARROW_LABELS, Hf as AmbientCanvas, Uu as CAPTION_BACKGROUND_OPTIONS, Hu as CAPTION_COLOR_OPTIONS, Wu as CAPTION_EDGE_OPTIONS, Vu as CAPTION_SIZE_OPTIONS, zu as CAPTION_SIZE_SCALE, Xu as CaptionOverlay, zd as CaptionsMenu, Jf as DIRECT_PLAY_EXTENSIONS, gv as MiniPlayer, Ml as PLAYER_SHORTCUTS, iv as Player, _u as QualityMenu, Fe as RESUME_MAX_RATIO, Pe as RESUME_MIN_SECONDS, qf as ResumePrompt, Ec as Scrubber, eu as ShortcutsHelp, Jp as SkipButton, gu as SpeedMenu, Ef as SubtitleSearch, Yf as TRANSCODE_EXTENSIONS, Vp as TranscodeNotice, qp as TranscodePreparing, ap as UPNEXT_COUNTDOWN_SECONDS, sp as UPNEXT_RING_CIRCUMFERENCE, op as UPNEXT_RING_RADIUS, Fp as UpNext, iu as VolumeControl, ju as activeAudioIndex, If as ambientGradient, Au as applyAudioTrack, ku as applyTrackModes, Ic as attachHls, jf as averageRegion, Yu as captionStyleVars, Fu as cleanCueText, Ju as edgeShadow, Zf as extensionOf, pc as formatTime, Wl as handleShortcut, Ou as hasActiveCaptions, Bf as isBatterySaving, nl as isFailedStatus, $f as isFatalMediaError, Mc as isNativeHlsSupported, tl as isPlayable, Hl as isTypingTarget, Eu as listAudioTracks, Tu as listSubtitleTracks, Qf as needsTranscode, Uc as parseSubtitleTracks, $c as parseTranscodeStart, el as parseTranscodeStatus, av as phlixUiVersion, Iu as readActiveCueLines, rl as resolveStreamUrl, Du as resolveTextTrack, Nf as rgbString, Pf as rgbaString, cp as ringDashoffset, Mf as sampleAmbient, Gc as transcodeStartPath, Qc as transcodeStatusPath, al as useHlsTranscode, Gl as useKeyboardShortcuts, Je as usePlayerStore };

//# sourceMappingURL=player.js.map