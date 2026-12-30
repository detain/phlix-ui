import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createStaticVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, markRaw as p, mergeModels as m, mergeProps as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, onMounted as b, onScopeDispose as x, openBlock as S, ref as C, renderList as w, renderSlot as T, resolveDynamicComponent as E, shallowReactive as D, shallowRef as O, toDisplayString as k, toRef as A, unref as j, useId as M, useModel as N, vModelDynamic as P, vModelText as F, watch as I, withCtx as L, withDirectives as R, withKeys as z, withModifiers as B } from "vue";
import { routerKey as ee } from "vue-router";
import { defineStore as V, getActivePinia as te } from "pinia";
new Set(/* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--scrim.--scrim-blur.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-muted.--surface-1.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."));
var H = 128, ne = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, re = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, ie = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)[Pp][Xx]$/, ae = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", oe = RegExp(`^(?:rgba?|hsla?)\\((?: *)${ae}(?:(?: *)[,/](?: *)${ae}){2,3}(?: *)\\)$`, "i"), se = ["transparent", "currentcolor"];
function ce(e) {
	let t = e.trim();
	return t === "" || t.length > H ? !1 : se.includes(t.toLowerCase()) ? !0 : ne.test(t) || oe.test(t) || re.test(t) || ie.test(t);
}
// src/components/player/quality.ts
var le = "auto", ue = "original";
function de(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function fe(e) {
	return e >= 2160 ? "4K" : de(e);
}
function pe(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = de(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: fe(r.height)
		}));
	}
	return n;
}
function me(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) de(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function he(e, t) {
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
function ge(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function _e(e, t) {
	if (t < 0) return le;
	let n = e.find((e) => e.index === t);
	return n ? de(n.height) : le;
}
var ve = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function ye(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? ve[e] : ve.high;
}
// src/stores/usePreferencesStore.ts
var be = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, xe = [
	"sm",
	"md",
	"lg",
	"xl"
], U = [
	"none",
	"semi",
	"solid"
], Se = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function Ce(e) {
	let t = { ...be };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && xe.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && ce(r) && (t.textColor = r), typeof n.background == "string" && U.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && Se.includes(n.edge) && (t.edge = n.edge), t;
}
var we = {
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
	captionStyle: { ...be },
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
function Te(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Ee() {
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
function et() {
	return `preset-${Ee()}`;
}
function tt(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!Te(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : et();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (Te(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var nt = "phlix.prefs";
function W() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function rt() {
	return !(W() || typeof window < "u" && window.__PHLIX__?.defaultTv === !0);
}
function it() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-color-scheme: light)").matches ? "daylight" : we.theme;
}
function at(e, t) {
	if (!Te(e)) return {};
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
			r === "captionStyle" ? n[r] = Ce(i) : r === "filterPresets" && (n[r] = tt(i));
		}
	}
	return n;
}
function ot() {
	let e = {
		...we,
		atmosphere: rt(),
		theme: it()
	};
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(nt);
		return t ? {
			...e,
			...at(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
var st = V("phlix-prefs", () => {
	let e = ot(), t = C(e.theme), n = C(e.accent), i = C(e.density), a = C(e.cardSize), o = C(e.gridDensity), s = C(e.viewMode), c = C(e.reducedMotion), l = C(e.autoplay), u = C(e.defaultVolume), d = C(e.defaultQuality), f = C(e.defaultSubtitleLang), p = C(e.defaultAudioLang), m = C(e.subtitlePreferenceSet), h = C({
		...be,
		...e.captionStyle
	}), g = C(e.atmosphere), _ = C(e.tv), v = C(e.filterPresets ? [...e.filterPresets] : []), y = C(e.showMarkerTimeline), b = C(e.crossfadeDuration), S = C(e.crossfadeFadeIn), w = C(e.crossfadeFadeOut), T = C(e.gaplessEnabled), E = C(e.preferredAudioQuality), D = C(e.subtitleOffsetSeconds), O = C(e.audioOffsetSeconds), k = C(e.loudnessNormalization), A = C(W()), j = null, M = (e) => {
		A.value = e.matches;
	};
	typeof window < "u" && typeof window.matchMedia == "function" && (j = window.matchMedia("(prefers-reduced-motion: reduce)")).addEventListener?.("change", M);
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
			crossfadeDuration: b.value,
			crossfadeFadeIn: S.value,
			crossfadeFadeOut: w.value,
			gaplessEnabled: T.value,
			preferredAudioQuality: E.value,
			subtitleOffsetSeconds: D.value,
			audioOffsetSeconds: O.value,
			loudnessNormalization: k.value
		};
	}
	let F = null;
	function L() {
		F !== null && (clearTimeout(F), F = null);
		let e = P();
		if (typeof localStorage < "u") try {
			localStorage.setItem(nt, JSON.stringify(e));
		} catch {}
	}
	return I(P, (e) => {
		F !== null && clearTimeout(F), F = setTimeout(() => {
			F = null;
			try {
				localStorage.setItem(nt, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", L), x(() => {
		F !== null && (clearTimeout(F), F = null), typeof window < "u" && window.removeEventListener("pagehide", L), j &&= (j.removeEventListener?.("change", M), null);
	}), {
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
		crossfadeDuration: b,
		crossfadeFadeIn: S,
		crossfadeFadeOut: w,
		gaplessEnabled: T,
		preferredAudioQuality: E,
		subtitleOffsetSeconds: D,
		audioOffsetSeconds: O,
		loudnessNormalization: k,
		systemReduced: A,
		effectiveReducedMotion: N,
		snapshot: P,
		audioQualityMinAutoBitrate: function() {
			return ye(E.value);
		},
		saveFilterPreset: function(e, t) {
			let n = e.trim(), r = v.value.findIndex((e) => e.name === n), i = {
				id: r >= 0 ? v.value[r].id : et(),
				name: n,
				query: t
			};
			return r >= 0 ? v.value.splice(r, 1, i) : v.value.push(i), i;
		},
		removeFilterPreset: function(e) {
			v.value = v.value.filter((t) => t.id !== e);
		},
		reset: function() {
			let e = we;
			t.value = it(), n.value = e.accent, i.value = e.density, a.value = e.cardSize, o.value = e.gridDensity, s.value = e.viewMode, c.value = e.reducedMotion, l.value = e.autoplay, u.value = e.defaultVolume, d.value = e.defaultQuality, f.value = e.defaultSubtitleLang, p.value = e.defaultAudioLang, m.value = e.subtitlePreferenceSet, h.value = { ...be }, g.value = rt(), _.value = e.tv, v.value = [...e.filterPresets], y.value = e.showMarkerTimeline, b.value = e.crossfadeDuration, S.value = e.crossfadeFadeIn, w.value = e.crossfadeFadeOut, T.value = e.gaplessEnabled, E.value = e.preferredAudioQuality, D.value = e.subtitleOffsetSeconds, O.value = e.audioOffsetSeconds, k.value = e.loudnessNormalization;
		}
	};
}), ct = 30, lt = .95, ut = 5e3, dt = "phlix.resume", ft = "phlix.resume.touched";
function pt() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(dt), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function mt() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(ft), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function ht(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function gt(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function _t(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${ht(n).toString(36)}-${gt(n).toString(36)}`;
}
function vt(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
var yt = .1;
function bt(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var xt = V("phlix-player", () => {
	let e = st(), t = C(null), n = C(""), i = C([]), a = C(!1), o = C(0), s = C(0), c = C(0), l = C(e.defaultVolume), u = C(!1), d = C(!1), f = C(1), p = C(e.defaultQuality), m = C(e.defaultSubtitleLang), h = C(bt(e.subtitleOffsetSeconds) ?? 0), g = C(bt(e.audioOffsetSeconds) ?? 0), _ = C(""), v = C(!1), y = C(pt()), b = C(mt()), x = C(null), S = 0, w = r(() => s.value > 0 ? o.value / s.value : 0), T = r(() => i.value[0] ?? null);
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
				localStorage.setItem(dt, JSON.stringify(y.value)), localStorage.setItem(ft, JSON.stringify(b.value));
			};
			try {
				e();
			} catch {
				try {
					D(Math.floor(Object.keys(y.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - k;
		e || n >= ut ? (clearTimeout(O), O = void 0, t()) : O === void 0 && (O = setTimeout(() => {
			O = void 0, t();
		}, ut - n));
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
	function N(e, r = {}) {
		d.value && (d.value = !1, u.value = !1), t.value && t.value.id !== e.id && (n.value = "", _.value = ""), t.value = e, r.streamUrl !== void 0 && (n.value = r.streamUrl), r.resetPosition !== !1 && (o.value = 0, s.value = typeof e.duration == "number" && isFinite(e.duration) && e.duration > 0 ? e.duration : 0, c.value = 0), P(e);
	}
	function P(e) {
		if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
		let t = globalThis.MediaMetadata;
		t && (navigator.mediaSession.metadata = new t({
			title: e.name,
			artist: e.director ?? e.genres?.join(", ") ?? "",
			album: e.year ? String(e.year) : "",
			artwork: e.poster_url ? [{ src: e.poster_url }] : []
		}));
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
		resumePositionFor: function(e) {
			return e ? y.value[e] ?? null : null;
		},
		clearResume: function(e) {
			delete y.value[e], delete b.value[e], A(!0);
		},
		mergeServerResume: function(e) {
			let t = !1;
			for (let [n, r] of Object.entries(e)) n && !(n in y.value) && r > 0 && (y.value[n] = Math.floor(r), E(n), t = !0);
			t && (D(200), A(!0));
		},
		setCurrent: N,
		updateProgress: function(e, n, r) {
			o.value = e, n !== void 0 && (s.value > 0 ? isFinite(n) && n > s.value && (s.value = n) : s.value = n), r !== void 0 && (c.value = r);
			let i = t.value;
			if (!i) return;
			let a = Math.floor(e), l = i.id in y.value;
			(j(e, s.value) ? l && y.value[i.id] === a : !l) || M(i.id, e, s.value);
		},
		seekTo: function(e) {
			x.value = {
				type: "seekTo",
				value: e,
				seq: ++S
			};
		},
		seekBy: function(e) {
			x.value = {
				type: "seekBy",
				value: e,
				seq: ++S
			};
		},
		playLocalFile: function(e, t = {}) {
			let n = decodeURIComponent(e.split(/[?#]/)[0].split("/").pop() ?? "") || e;
			N({
				id: _t(e),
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
		},
		play: function() {
			a.value = !0, typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "playing");
		},
		pause: function() {
			a.value = !1, t.value && M(t.value.id, o.value, s.value), A(!0), typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "paused");
		},
		setVolume: function(e) {
			let t = vt(e);
			t !== null && (l.value = t, t > 0 && (u.value = !1, d.value = !1));
		},
		toggleMute: function() {
			u.value = !u.value, d.value = !1;
		},
		muteForAutoplay: function() {
			u.value || (u.value = !0, d.value = !0);
		},
		setRate: function(e) {
			let t = typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
			t !== null && (f.value = t);
		},
		setQuality: function(e) {
			p.value = e;
		},
		setSubtitle: function(e) {
			m.value = e;
		},
		setSubtitleOffset: function(t) {
			let n = bt(t);
			n !== null && (h.value = n, e.subtitleOffsetSeconds = n);
		},
		setAudioOffset: function(t) {
			let n = bt(t);
			n !== null && (g.value = n, e.audioOffsetSeconds = n);
		},
		setQueue: function(e) {
			i.value = [...e];
		},
		enqueue: function(e) {
			i.value.push(e);
		},
		next: function(e) {
			let t = i.value.shift() ?? null;
			return t && N(t, { streamUrl: e?.(t) ?? "" }), t;
		},
		showMiniPlayer: function() {
			v.value = !0;
		},
		hideMiniPlayer: function() {
			v.value = !1;
		},
		closePlayer: function() {
			t.value && M(t.value.id, o.value, s.value), A(!0), a.value = !1, v.value = !1, t.value = null, n.value = "", _.value = "", typeof navigator < "u" && "mediaSession" in navigator && (navigator.mediaSession.metadata = null);
		},
		setMediaSessionMetadata: P,
		setMediaPositionState: function() {
			if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
			let e = navigator.mediaSession;
			if (typeof e.setPositionState == "function" && s.value > 0 && Number.isFinite(s.value)) try {
				e.setPositionState({
					duration: s.value,
					position: Math.min(Math.max(0, o.value), s.value),
					playbackRate: f.value || 1
				});
			} catch {}
		},
		bindMediaSession: function(e) {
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
		},
		seedFromPreferences: function() {
			let t = vt(e.defaultVolume);
			t !== null && (l.value = t), p.value = e.defaultQuality, m.value = e.defaultSubtitleLang;
			let n = bt(e.subtitleOffsetSeconds);
			n !== null && (h.value = n);
			let r = bt(e.audioOffsetSeconds);
			r !== null && (g.value = r);
		}
	};
}), St = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function Ct(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function wt() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function Tt(e, t, n) {
	let r = n ?? wt();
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
function Et(e) {
	let t = st(), n = O("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!Ct(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...St
				};
				if (t === null) return;
				if ((r = Tt(e, t)) === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return I([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), x(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/typeof.js
function en(e) {
	"@babel/helpers - typeof";
	return en = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, en(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/toPrimitive.js
function tn(e, t) {
	if (en(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (en(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/defineProperty.js
function nn(e, t, n) {
	return (t = function(e) {
		var t = tn(e, "string");
		return en(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// src/api/errors.ts
var G = class extends Error {
	constructor(e, t, n = null) {
		super(e), nn(this, "status", void 0), nn(this, "body", void 0), this.status = t, this.body = n, this.name = "ApiError";
	}
}, rn = class extends Error {
	constructor(e = "You appear to be offline. Check your connection and try again.") {
		super(e), this.name = "NetworkError";
	}
}, an = class extends Error {
	constructor(e = "The request timed out. Please try again.") {
		super(e), this.name = "TimeoutError";
	}
};
function on(e, t = "Something went wrong.") {
	return e instanceof Error && e.message ? e.message : t;
}
// node_modules/@phlix/contracts/dist/phlix-contracts.js
var sn = /* @__PURE__ */ "id.name.sort_title.type.path.library_id.poster_url.poster_srcset.backdrop_url.backdrop_srcset.genres.year.rating.runtime.duration.overview.actors.director.parent_id.season_number.episode_number.episode_title.air_date.artist.album.created_at.updated_at".split("."), cn = [
	"streams",
	"cast",
	"crew",
	"tags",
	"production_companies",
	"studio",
	"backdrop_url_large",
	"theme_audio_url",
	"trailer_url",
	"trailer_key",
	"trailer_site",
	"logo_url",
	"external_ids"
];
[...sn, ...cn];
var ln = {
	SERVERS_READ: "mcp:servers:read",
	LIBRARY_READ: "mcp:library:read",
	PLAYBACK_READ: "mcp:playback:read",
	PLAYBACK_CONTROL: "mcp:playback:control"
};
ln.SERVERS_READ, ln.LIBRARY_READ, ln.PLAYBACK_READ, ln.PLAYBACK_CONTROL;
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
}, un = /* @__PURE__ */ "auth.hub.claim.server.proxy.quota.stream.access.gateway.relay.mcp.mcp_token.alexa.tls.csrf.user.plugin.library.metadata.poster.profile.dlna.casting.quickconnect.common.federation.share.invite.request.admin.updates.identity.provider.oauth.ldap.syncplay.legacy".split("."), dn = Object.values(K.auth), fn = Object.values(K.hub), pn = Object.values(K.claim), mn = Object.values(K.server), hn = Object.values(K.proxy), gn = Object.values(K.quota), _n = Object.values(K.stream), vn = Object.values(K.access), yn = Object.values(K.gateway), bn = Object.values(K.relay), xn = Object.values(K.mcp), Sn = Object.values(K.mcp_token), Cn = Object.values(K.alexa), wn = Object.values(K.tls), Tn = Object.values(K.csrf), En = Object.values(K.user), er = Object.values(K.plugin), tr = Object.values(K.library), nr = Object.values(K.metadata), rr = Object.values(K.poster), ir = Object.values(K.profile), ar = Object.values(K.dlna), or = Object.values(K.casting), sr = Object.values(K.quickconnect), cr = Object.values(K.common), lr = Object.values(K.federation), ur = Object.values(K.share), dr = Object.values(K.invite), fr = Object.values(K.request), pr = Object.values(K.admin), mr = Object.values(K.updates), hr = Object.values(K.identity), gr = Object.values(K.provider), _r = Object.values(K.oauth), vr = Object.values(K.ldap), yr = Object.values(K.syncplay), br = Object.values(K.legacy), xr = {
	auth: dn,
	hub: fn,
	claim: pn,
	server: mn,
	proxy: hn,
	quota: gn,
	stream: _n,
	access: vn,
	gateway: yn,
	relay: bn,
	mcp: xn,
	mcp_token: Sn,
	alexa: Cn,
	tls: wn,
	csrf: Tn,
	user: En,
	plugin: er,
	library: tr,
	metadata: nr,
	poster: rr,
	profile: ir,
	dlna: ar,
	casting: or,
	quickconnect: sr,
	common: cr,
	federation: lr,
	share: ur,
	invite: dr,
	request: fr,
	admin: pr,
	updates: mr,
	identity: hr,
	provider: gr,
	oauth: _r,
	ldap: vr,
	syncplay: yr,
	legacy: br
}, Sr = un.flatMap((e) => xr[e]);
new Set(Sr), [...br, ...yr];
var Cr = [
	["DELETE", "/api/v1/admin/backup/{id}"],
	["DELETE", "/api/v1/admin/livetv/recordings/{id}"],
	["DELETE", "/api/v1/admin/livetv/series-rules/{id}"],
	["DELETE", "/api/v1/admin/livetv/tuners/{id}"],
	["DELETE", "/api/v1/admin/plugins/catalog/sources"],
	["DELETE", "/api/v1/admin/plugins/{name}"],
	["DELETE", "/api/v1/admin/profiles/{id}"],
	["DELETE", "/api/v1/admin/profiles/{id}/pin"],
	["DELETE", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["DELETE", "/api/v1/admin/profiles/{profileId}/tags/{tagId}"],
	["DELETE", "/api/v1/admin/users/{id}"],
	["DELETE", "/api/v1/admin/webhooks/subscriptions/{id}"],
	["DELETE", "/api/v1/admin/webhooks/{id}"],
	["DELETE", "/api/v1/auth/sessions/{id}"],
	["DELETE", "/api/v1/collections/{id}"],
	["DELETE", "/api/v1/collections/{id}/items/{mediaItemId}"],
	["DELETE", "/api/v1/libraries/{id}"],
	["DELETE", "/api/v1/libraries/{id}/theme-media"],
	["DELETE", "/api/v1/me/recommendations/{mediaItemId}"],
	["DELETE", "/api/v1/me/webauthn/credentials/{id}"],
	["DELETE", "/api/v1/media/{id}"],
	["DELETE", "/api/v1/media/{id}/favorite"],
	["DELETE", "/api/v1/media/{id}/markers/{markerId}"],
	["DELETE", "/api/v1/media/{id}/rating"],
	["DELETE", "/api/v1/profiles/{profileId}"],
	["DELETE", "/api/v1/profiles/{profileId}/pin"],
	["DELETE", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["DELETE", "/api/v1/profiles/{profileId}/tags/{tagId}"],
	["DELETE", "/api/v1/sessions/{id}"],
	["DELETE", "/api/v1/users/me/avatar"],
	["DELETE", "/api/v1/users/me/history"],
	["DELETE", "/api/v1/users/me/history/{mediaItemId}"],
	["DELETE", "/auth/identities/{id}"],
	["GET", "/.well-known/jwks.json"],
	["GET", "/admin/health/jobs"],
	["GET", "/api/v1"],
	["GET", "/api/v1/admin/auth-providers"],
	["GET", "/api/v1/admin/auth-providers/github/config"],
	["GET", "/api/v1/admin/auth-providers/github/schema"],
	["GET", "/api/v1/admin/auth-providers/ldap/config"],
	["GET", "/api/v1/admin/auth-providers/ldap/schema"],
	["GET", "/api/v1/admin/auth-providers/oidc/config"],
	["GET", "/api/v1/admin/auth-providers/oidc/schema"],
	["GET", "/api/v1/admin/auth-providers/{name}/config-schema"],
	["GET", "/api/v1/admin/backup/list"],
	["GET", "/api/v1/admin/backup/schedule"],
	["GET", "/api/v1/admin/dashboard/activity"],
	["GET", "/api/v1/admin/dashboard/now-playing"],
	["GET", "/api/v1/admin/dashboard/storage"],
	["GET", "/api/v1/admin/dashboard/top-media"],
	["GET", "/api/v1/admin/dashboard/top-users"],
	["GET", "/api/v1/admin/dlna/status"],
	["GET", "/api/v1/admin/fs/browse"],
	["GET", "/api/v1/admin/libraries/{id}/duplicates"],
	["GET", "/api/v1/admin/livetv/channels"],
	["GET", "/api/v1/admin/livetv/channels/{id}"],
	["GET", "/api/v1/admin/livetv/channels/{id}/stream"],
	["GET", "/api/v1/admin/livetv/guide"],
	["GET", "/api/v1/admin/livetv/guide/programs/{id}"],
	["GET", "/api/v1/admin/livetv/recordings"],
	["GET", "/api/v1/admin/livetv/recordings/series/{seriesId}"],
	["GET", "/api/v1/admin/livetv/recordings/upcoming"],
	["GET", "/api/v1/admin/livetv/recordings/{id}"],
	["GET", "/api/v1/admin/livetv/series-rules"],
	["GET", "/api/v1/admin/livetv/series-rules/{id}"],
	["GET", "/api/v1/admin/livetv/tuners"],
	["GET", "/api/v1/admin/livetv/tuners/scan"],
	["GET", "/api/v1/admin/livetv/tuners/{id}"],
	["GET", "/api/v1/admin/logs"],
	["GET", "/api/v1/admin/logs/tail"],
	["GET", "/api/v1/admin/logs/tail-all"],
	["GET", "/api/v1/admin/maintenance/jobs"],
	["GET", "/api/v1/admin/maintenance/jobs/{id}"],
	["GET", "/api/v1/admin/maintenance/tasks"],
	["GET", "/api/v1/admin/metadata/sources"],
	["GET", "/api/v1/admin/metrics/connections"],
	["GET", "/api/v1/admin/metrics/history"],
	["GET", "/api/v1/admin/metrics/routes"],
	["GET", "/api/v1/admin/metrics/snapshot"],
	["GET", "/api/v1/admin/plugins"],
	["GET", "/api/v1/admin/plugins/auto-update"],
	["GET", "/api/v1/admin/plugins/catalog"],
	["GET", "/api/v1/admin/plugins/catalog/channel"],
	["GET", "/api/v1/admin/plugins/updates"],
	["GET", "/api/v1/admin/plugins/{name}"],
	["GET", "/api/v1/admin/profiles/{id}"],
	["GET", "/api/v1/admin/profiles/{profileId}/active-streams"],
	["GET", "/api/v1/admin/profiles/{profileId}/schedules"],
	["GET", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["GET", "/api/v1/admin/profiles/{profileId}/stream-limits"],
	["GET", "/api/v1/admin/profiles/{profileId}/tags"],
	["GET", "/api/v1/admin/remote/hub/status"],
	["GET", "/api/v1/admin/remote/portforward/candidates"],
	["GET", "/api/v1/admin/remote/portforward/status"],
	["GET", "/api/v1/admin/remote/relay/status"],
	["GET", "/api/v1/admin/remote/subdomain/status"],
	["GET", "/api/v1/admin/services/lastfm/status"],
	["GET", "/api/v1/admin/services/trakt/status"],
	["GET", "/api/v1/admin/settings"],
	["GET", "/api/v1/admin/stats/playback"],
	["GET", "/api/v1/admin/stats/storage"],
	["GET", "/api/v1/admin/stats/top-media"],
	["GET", "/api/v1/admin/stats/top-users"],
	["GET", "/api/v1/admin/sync/status"],
	["GET", "/api/v1/admin/telemetry/clients"],
	["GET", "/api/v1/admin/transcoding/accelerators"],
	["GET", "/api/v1/admin/transcoding/tone-mapping"],
	["GET", "/api/v1/admin/updates/status"],
	["GET", "/api/v1/admin/users"],
	["GET", "/api/v1/admin/users/{id}"],
	["GET", "/api/v1/admin/users/{userId}/profiles"],
	["GET", "/api/v1/admin/watch-history"],
	["GET", "/api/v1/admin/webhooks"],
	["GET", "/api/v1/admin/webhooks/deliveries"],
	["GET", "/api/v1/admin/webhooks/subscriptions"],
	["GET", "/api/v1/airplay/devices"],
	["GET", "/api/v1/airplay/devices/{id}/status"],
	["GET", "/api/v1/audiobooks"],
	["GET", "/api/v1/audiobooks/{id}"],
	["GET", "/api/v1/audiobooks/{id}/chapters"],
	["GET", "/api/v1/audiobooks/{id}/progress"],
	["GET", "/api/v1/audiobooks/{id}/read"],
	["GET", "/api/v1/audiobooks/{id}/stream"],
	["GET", "/api/v1/auth/me"],
	["GET", "/api/v1/auth/quick-connect/{code}/status"],
	["GET", "/api/v1/auth/sessions"],
	["GET", "/api/v1/books"],
	["GET", "/api/v1/books/{id}"],
	["GET", "/api/v1/books/{id}/cover"],
	["GET", "/api/v1/books/{id}/download"],
	["GET", "/api/v1/books/{id}/progress"],
	["GET", "/api/v1/books/{id}/read"],
	["GET", "/api/v1/cast/devices"],
	["GET", "/api/v1/cast/devices/{id}/status"],
	["GET", "/api/v1/collections"],
	["GET", "/api/v1/collections/{id}"],
	["GET", "/api/v1/dlna/renderers"],
	["GET", "/api/v1/dlna/renderers/{id}/status"],
	["GET", "/api/v1/health/network"],
	["GET", "/api/v1/health/relay"],
	["GET", "/api/v1/libraries"],
	["GET", "/api/v1/libraries/{id}"],
	["GET", "/api/v1/libraries/{id}/items"],
	["GET", "/api/v1/libraries/{id}/scan-history"],
	["GET", "/api/v1/libraries/{id}/scan-status"],
	["GET", "/api/v1/libraries/{id}/theme-media"],
	["GET", "/api/v1/libraries/{libraryId}/collections"],
	["GET", "/api/v1/me/continue-watching"],
	["GET", "/api/v1/me/history"],
	["GET", "/api/v1/me/playback/preferences"],
	["GET", "/api/v1/me/recommendations"],
	["GET", "/api/v1/me/sessions"],
	["GET", "/api/v1/me/webauthn/credentials"],
	["GET", "/api/v1/media"],
	["GET", "/api/v1/media/facets"],
	["GET", "/api/v1/media/index"],
	["GET", "/api/v1/media/letter-index"],
	["GET", "/api/v1/media/most-watched"],
	["GET", "/api/v1/media/search"],
	["GET", "/api/v1/media/search/by-marker"],
	["GET", "/api/v1/media/{id}"],
	["GET", "/api/v1/media/{id}/chapters"],
	["GET", "/api/v1/media/{id}/chapters/{index}/thumbnail"],
	["GET", "/api/v1/media/{id}/collection"],
	["GET", "/api/v1/media/{id}/download"],
	["GET", "/api/v1/media/{id}/extras"],
	["GET", "/api/v1/media/{id}/extras/other"],
	["GET", "/api/v1/media/{id}/markers"],
	["GET", "/api/v1/media/{id}/markers/intro"],
	["GET", "/api/v1/media/{id}/markers/outro"],
	["GET", "/api/v1/media/{id}/markers/search"],
	["GET", "/api/v1/media/{id}/match/search"],
	["GET", "/api/v1/media/{id}/missing-episodes"],
	["GET", "/api/v1/media/{id}/playback"],
	["GET", "/api/v1/media/{id}/playback-info"],
	["GET", "/api/v1/media/{id}/posters"],
	["GET", "/api/v1/media/{id}/ratings"],
	["GET", "/api/v1/media/{id}/similar"],
	["GET", "/api/v1/media/{id}/subtitles"],
	["GET", "/api/v1/media/{id}/subtitles/external/{streamId}"],
	["GET", "/api/v1/media/{id}/subtitles/search"],
	["GET", "/api/v1/media/{id}/subtitles/{index}"],
	["GET", "/api/v1/media/{id}/trailers"],
	["GET", "/api/v1/media/{id}/trickplay"],
	["GET", "/api/v1/music/album"],
	["GET", "/api/v1/music/albums"],
	["GET", "/api/v1/music/albums/{mbid}"],
	["GET", "/api/v1/music/artist"],
	["GET", "/api/v1/music/artists"],
	["GET", "/api/v1/music/artists/{mbid}"],
	["GET", "/api/v1/music/now-playing"],
	["GET", "/api/v1/music/tracks"],
	["GET", "/api/v1/music/tracks/{id}"],
	["GET", "/api/v1/oauth/lastfm"],
	["GET", "/api/v1/oauth/lastfm/callback"],
	["GET", "/api/v1/oauth/trakt"],
	["GET", "/api/v1/oauth/trakt/callback"],
	["GET", "/api/v1/people/{personId}/photo"],
	["GET", "/api/v1/photo/albums"],
	["GET", "/api/v1/photo/albums/{id}"],
	["GET", "/api/v1/photo/photos"],
	["GET", "/api/v1/photo/photos/{id}"],
	["GET", "/api/v1/photo/photos/{id}/full"],
	["GET", "/api/v1/photo/photos/{id}/thumbnail"],
	["GET", "/api/v1/photo/slideshow"],
	["GET", "/api/v1/profiles"],
	["GET", "/api/v1/profiles/{profileId}"],
	["GET", "/api/v1/profiles/{profileId}/active-streams"],
	["GET", "/api/v1/profiles/{profileId}/schedules"],
	["GET", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["GET", "/api/v1/profiles/{profileId}/stream-limits"],
	["GET", "/api/v1/profiles/{profileId}/tags"],
	["GET", "/api/v1/roku/devices"],
	["GET", "/api/v1/roku/devices/{id}/status"],
	["GET", "/api/v1/servers"],
	["GET", "/api/v1/servers/{id}"],
	["GET", "/api/v1/sessions/{id}/progress"],
	["GET", "/api/v1/shows/{id}/markers/bulk"],
	["GET", "/api/v1/syncplay/groups"],
	["GET", "/api/v1/syncplay/groups/{id}"],
	["GET", "/api/v1/themes"],
	["GET", "/api/v1/themes/{id}"],
	["GET", "/api/v1/transcode/{jobId}/status"],
	["GET", "/api/v1/users/me/continue-watching"],
	["GET", "/api/v1/users/me/favorites"],
	["GET", "/api/v1/users/me/history"],
	["GET", "/api/v1/users/me/next-up"],
	["GET", "/api/v1/users/me/recently-watched"],
	["GET", "/api/v1/users/me/settings"],
	["GET", "/auth/github/authorize"],
	["GET", "/auth/github/callback"],
	["GET", "/auth/identities"],
	["GET", "/auth/identities/link/github"],
	["GET", "/auth/identities/link/oidc"],
	["GET", "/auth/logout"],
	["GET", "/auth/oidc/authorize"],
	["GET", "/auth/oidc/callback"],
	["GET", "/dash/{job_id}/manifest"],
	["GET", "/dash/{job_id}/{file}"],
	["GET", "/health"],
	["GET", "/hls/{job_id}/playlist"],
	["GET", "/hls/{job_id}/{file}"],
	["GET", "/livetv/recording/{id}/stream"],
	["GET", "/livetv/timeshift/{sessionId}/stream"],
	["GET", "/livetv/timeshift/{sessionId}/{segment}"],
	["GET", "/opds/v1.2"],
	["GET", "/opds/v1.2/books/{id}/cover"],
	["GET", "/opds/v1.2/books/{id}/download"],
	["GET", "/opds/v1.2/libraries"],
	["GET", "/opds/v1.2/libraries/{id}"],
	["GET", "/stream/theme-media/item/{mediaItemId}"],
	["GET", "/stream/theme-media/{libraryId}/audio"],
	["GET", "/stream/theme-media/{libraryId}/video"],
	["GET", "/system/info"],
	["GET", "/trickplay/{jobId}/sprite.jpg"],
	["GET", "/trickplay/{jobId}/thumbs.bif"],
	["GET", "/trickplay/{jobId}/timeline.json"],
	["PATCH", "/api/v1/media/{id}/metadata"],
	["POST", "/api/v1/admin/auth-providers/github/config"],
	["POST", "/api/v1/admin/auth-providers/ldap/config"],
	["POST", "/api/v1/admin/auth-providers/ldap/test"],
	["POST", "/api/v1/admin/auth-providers/oidc/config"],
	["POST", "/api/v1/admin/auth-providers/{name}/disable"],
	["POST", "/api/v1/admin/auth-providers/{name}/enable"],
	["POST", "/api/v1/admin/backup/create"],
	["POST", "/api/v1/admin/backup/{id}/restore"],
	["POST", "/api/v1/admin/backup/{id}/upload-s3"],
	["POST", "/api/v1/admin/dlna/start"],
	["POST", "/api/v1/admin/dlna/stop"],
	["POST", "/api/v1/admin/livetv/guide/refresh"],
	["POST", "/api/v1/admin/livetv/recordings"],
	["POST", "/api/v1/admin/livetv/series-rules"],
	["POST", "/api/v1/admin/maintenance/cleanup-orphaned-stats"],
	["POST", "/api/v1/admin/maintenance/dedupe-paths"],
	["POST", "/api/v1/admin/maintenance/reap-scan-jobs"],
	["POST", "/api/v1/admin/maintenance/reap-transcode-jobs"],
	["POST", "/api/v1/admin/maintenance/storage-snapshot"],
	["POST", "/api/v1/admin/media/merge"],
	["POST", "/api/v1/admin/plugins/catalog/sources"],
	["POST", "/api/v1/admin/plugins/install"],
	["POST", "/api/v1/admin/plugins/updates/apply"],
	["POST", "/api/v1/admin/plugins/{name}/disable"],
	["POST", "/api/v1/admin/plugins/{name}/enable"],
	["POST", "/api/v1/admin/plugins/{name}/test"],
	["POST", "/api/v1/admin/plugins/{name}/update"],
	["POST", "/api/v1/admin/profiles/{id}/pin"],
	["POST", "/api/v1/admin/profiles/{profileId}/schedules"],
	["POST", "/api/v1/admin/profiles/{profileId}/tags"],
	["POST", "/api/v1/admin/remote/hub/complete"],
	["POST", "/api/v1/admin/remote/hub/heartbeat"],
	["POST", "/api/v1/admin/remote/hub/pair"],
	["POST", "/api/v1/admin/remote/hub/poll"],
	["POST", "/api/v1/admin/remote/hub/unenroll"],
	["POST", "/api/v1/admin/remote/portforward/disable"],
	["POST", "/api/v1/admin/remote/portforward/enable"],
	["POST", "/api/v1/admin/remote/relay/disable"],
	["POST", "/api/v1/admin/remote/relay/enable"],
	["POST", "/api/v1/admin/remote/relay/ping"],
	["POST", "/api/v1/admin/remote/subdomain/claim"],
	["POST", "/api/v1/admin/remote/subdomain/release"],
	["POST", "/api/v1/admin/restart"],
	["POST", "/api/v1/admin/services/lastfm/disconnect"],
	["POST", "/api/v1/admin/services/trakt/disconnect"],
	["POST", "/api/v1/admin/sync/trash-guides"],
	["POST", "/api/v1/admin/updates/check"],
	["POST", "/api/v1/admin/users"],
	["POST", "/api/v1/admin/users/{id}/approve"],
	["POST", "/api/v1/admin/users/{id}/disable"],
	["POST", "/api/v1/admin/users/{id}/reject"],
	["POST", "/api/v1/admin/users/{id}/reset-password"],
	["POST", "/api/v1/admin/users/{id}/set-admin"],
	["POST", "/api/v1/admin/users/{userId}/profiles"],
	["POST", "/api/v1/admin/webhooks"],
	["POST", "/api/v1/admin/webhooks/subscriptions"],
	["POST", "/api/v1/admin/webhooks/{id}/test"],
	["POST", "/api/v1/airplay/devices/{id}/pause"],
	["POST", "/api/v1/airplay/devices/{id}/resume"],
	["POST", "/api/v1/airplay/devices/{id}/stop"],
	["POST", "/api/v1/airplay/devices/{id}/stream"],
	["POST", "/api/v1/audiobooks/{id}/progress"],
	["POST", "/api/v1/auth/hub-token"],
	["POST", "/api/v1/auth/login"],
	["POST", "/api/v1/auth/logout"],
	["POST", "/api/v1/auth/quick-connect/initiate"],
	["POST", "/api/v1/auth/quick-connect/{code}/approve"],
	["POST", "/api/v1/auth/quick-connect/{code}/token"],
	["POST", "/api/v1/auth/refresh"],
	["POST", "/api/v1/auth/register"],
	["POST", "/api/v1/auth/webauthn/login/options"],
	["POST", "/api/v1/auth/webauthn/login/verify"],
	["POST", "/api/v1/auth/webauthn/register/options"],
	["POST", "/api/v1/auth/webauthn/register/verify"],
	["POST", "/api/v1/books/{id}/progress"],
	["POST", "/api/v1/cast/devices/{id}/cast"],
	["POST", "/api/v1/cast/devices/{id}/pause"],
	["POST", "/api/v1/cast/devices/{id}/play"],
	["POST", "/api/v1/cast/devices/{id}/seek"],
	["POST", "/api/v1/cast/devices/{id}/stop"],
	["POST", "/api/v1/collections"],
	["POST", "/api/v1/collections/{id}/bulk-add"],
	["POST", "/api/v1/collections/{id}/items/{mediaItemId}"],
	["POST", "/api/v1/collections/{id}/refresh"],
	["POST", "/api/v1/dlna/renderers/{id}/pause"],
	["POST", "/api/v1/dlna/renderers/{id}/play"],
	["POST", "/api/v1/dlna/renderers/{id}/seek"],
	["POST", "/api/v1/dlna/renderers/{id}/stop"],
	["POST", "/api/v1/libraries"],
	["POST", "/api/v1/libraries/{id}/clear-artwork"],
	["POST", "/api/v1/libraries/{id}/clear-metadata"],
	["POST", "/api/v1/libraries/{id}/delete-all"],
	["POST", "/api/v1/libraries/{id}/match-metadata"],
	["POST", "/api/v1/libraries/{id}/prune"],
	["POST", "/api/v1/libraries/{id}/refresh-metadata"],
	["POST", "/api/v1/libraries/{id}/regenerate-assets"],
	["POST", "/api/v1/libraries/{id}/rescan"],
	["POST", "/api/v1/libraries/{id}/scan"],
	["POST", "/api/v1/libraries/{id}/theme-media/scan"],
	["POST", "/api/v1/media/{id}/favorite"],
	["POST", "/api/v1/media/{id}/markers"],
	["POST", "/api/v1/media/{id}/match/apply"],
	["POST", "/api/v1/media/{id}/ratings"],
	["POST", "/api/v1/media/{id}/subtitles/download"],
	["POST", "/api/v1/media/{id}/transcode"],
	["POST", "/api/v1/media/{id}/unwatched"],
	["POST", "/api/v1/media/{id}/watched"],
	["POST", "/api/v1/music/scan"],
	["POST", "/api/v1/playlists"],
	["POST", "/api/v1/profiles"],
	["POST", "/api/v1/profiles/{profileId}/avatar"],
	["POST", "/api/v1/profiles/{profileId}/pin"],
	["POST", "/api/v1/profiles/{profileId}/pin/verify"],
	["POST", "/api/v1/profiles/{profileId}/schedules"],
	["POST", "/api/v1/profiles/{profileId}/switch"],
	["POST", "/api/v1/profiles/{profileId}/tags"],
	["POST", "/api/v1/roku/devices/{id}/key/{keyName}"],
	["POST", "/api/v1/roku/devices/{id}/launch/{channelId}"],
	["POST", "/api/v1/roku/devices/{id}/send"],
	["POST", "/api/v1/sessions"],
	["POST", "/api/v1/sessions/{id}/complete"],
	["POST", "/api/v1/sessions/{id}/progress"],
	["POST", "/api/v1/shuffle"],
	["POST", "/api/v1/syncplay/groups"],
	["POST", "/api/v1/syncplay/groups/{id}/join"],
	["POST", "/api/v1/syncplay/groups/{id}/leave"],
	["POST", "/api/v1/telemetry/heartbeat"],
	["POST", "/api/v1/users/me/avatar"],
	["POST", "/auth/identities/link/hub"],
	["POST", "/auth/identities/link/ldap"],
	["POST", "/auth/login"],
	["POST", "/auth/logout"],
	["POST", "/auth/refresh"],
	["POST", "/auth/register"],
	["PUT", "/api/v1/admin/backup/schedule"],
	["PUT", "/api/v1/admin/livetv/channels/{id}"],
	["PUT", "/api/v1/admin/livetv/series-rules/{id}"],
	["PUT", "/api/v1/admin/livetv/tuners/{id}"],
	["PUT", "/api/v1/admin/plugins/auto-update"],
	["PUT", "/api/v1/admin/plugins/catalog/channel"],
	["PUT", "/api/v1/admin/plugins/{name}/settings"],
	["PUT", "/api/v1/admin/profiles/{id}"],
	["PUT", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["PUT", "/api/v1/admin/profiles/{profileId}/stream-limits"],
	["PUT", "/api/v1/admin/settings"],
	["PUT", "/api/v1/admin/sync/enable"],
	["PUT", "/api/v1/admin/transcoding/tone-mapping"],
	["PUT", "/api/v1/admin/updates/settings"],
	["PUT", "/api/v1/admin/users/{id}"],
	["PUT", "/api/v1/admin/webhooks/{id}"],
	["PUT", "/api/v1/collections/{id}"],
	["PUT", "/api/v1/libraries/{id}"],
	["PUT", "/api/v1/me/playback/preferences"],
	["PUT", "/api/v1/media/{id}/like"],
	["PUT", "/api/v1/media/{id}/poster"],
	["PUT", "/api/v1/media/{id}/rating"],
	["PUT", "/api/v1/profiles/{profileId}"],
	["PUT", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["PUT", "/api/v1/profiles/{profileId}/stream-limits"],
	["PUT", "/api/v1/users/me/settings"]
], wr = /* @__PURE__ */ new Map();
for (let [e, t] of Cr) {
	let n = wr.get(e);
	n === void 0 ? wr.set(e, [t]) : n.push(t);
}
// src/i18n/locales/error-catalogs/en.ts
var Tr = {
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
	es: () => import("./es-C-SYZMoj.js").then((e) => e.ES_ERROR_CATALOG),
	fr: () => import("./fr-Bfp48p7S.js").then((e) => e.FR_ERROR_CATALOG),
	de: () => import("./de-Dkc0-P0A.js").then((e) => e.DE_ERROR_CATALOG),
	it: () => import("./it-Vhh7lkJG.js").then((e) => e.IT_ERROR_CATALOG),
	pt_BR: () => import("./pt_BR-BfEzNR1N.js").then((e) => e.PT_BR_ERROR_CATALOG),
	ja: () => import("./ja-BhiTk21t.js").then((e) => e.JA_ERROR_CATALOG)
})];
var Er = /* @__PURE__ */ new Map(), ei = {
	en: "Something went wrong.",
	es: "Algo salió mal.",
	fr: "Une erreur est survenue.",
	de: "Etwas ist schiefgelaufen.",
	it: "Qualcosa è andato storto.",
	pt_BR: "Algo deu errado.",
	ja: "問題が発生しました。"
}, ti = new Set(Sr);
function ni(e) {
	return typeof e == "string" && ti.has(e);
}
var ri = {
	en: Tr,
	get es() {
		return Er.get("es") ?? Tr;
	},
	get fr() {
		return Er.get("fr") ?? Tr;
	},
	get de() {
		return Er.get("de") ?? Tr;
	},
	get it() {
		return Er.get("it") ?? Tr;
	},
	get pt_BR() {
		return Er.get("pt_BR") ?? Tr;
	},
	get ja() {
		return Er.get("ja") ?? Tr;
	}
};
function ii(e) {
	return typeof e == "string" && Object.prototype.hasOwnProperty.call(ri, e) ? e : "en";
}
function ai(e, t, n) {
	if (ni(e)) {
		let n = ri[ii(t)][e];
		if (typeof n == "string" && n !== "") return n;
		let r = ri.en[e];
		if (typeof r == "string" && r !== "") return r;
	}
	return typeof n == "string" && n.trim() !== "" ? n : ei[ii(t)];
}
// src/utils/plural.ts
var oi = [
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
], si = /* @__PURE__ */ new Map(), ci = "\0";
function li(e) {
	let t = e?.locale, n = e?.type ?? "cardinal", r = `${t ?? ""}${ci}${n}`, i = si.get(r);
	return i || (i = new Intl.PluralRules(t, { type: n }), si.set(r, i)), i;
}
function ui(e, t, n) {
	if (!e.includes("|")) return e;
	let r = e.split("|").map((e) => e.trim());
	if (r.length === 1) return r[0];
	let i = li(n), a = new Set(i.resolvedOptions().pluralCategories), o = oi.filter((e) => a.has(e)), s = {};
	return o.forEach((e, t) => {
		s[e] = r[Math.min(t, r.length - 1)];
	}), function(e, t, n) {
		let r = t[function(e, t) {
			return Number.isFinite(e) ? li(t).select(e) : "other";
		}(e, n)];
		return r === void 0 ? t.other : r;
	}(t, {
		...s,
		other: s.other ?? r[r.length - 1]
	}, n);
}
// src/i18n/messages.ts
var di = {
	common: {
		retry: "Retry",
		close: "Close",
		dismiss: "Dismiss",
		loading: "Loading",
		notifications: "Notifications",
		noMatches: "No matches",
		noOptions: "No options",
		detailsUnavailable: "Details for “{name}” aren’t available in this app.",
		missingMediaId: "No item was selected. Choose one from your library.",
		missingSeasonId: "No season was selected. Choose one from the series page.",
		searchPlaceholder: "Search…",
		selectPlaceholder: "Select…",
		breadcrumb: "Breadcrumb",
		pageOf: "Page {page} of {pages}",
		help: "Help",
		helpFor: "Help for {field}",
		learnMore: "Learn more",
		scrollLeft: "Scroll left",
		scrollRight: "Scroll right",
		toggle: "Toggle",
		seeAll: "See all",
		edit: "Edit",
		delete: "Delete",
		remove: "Remove",
		cancel: "Cancel",
		create: "Create",
		update: "Update",
		notSet: "Not set",
		notFound: "Not found"
	},
	help: { defaultTitle: "Help" },
	tabs: { defaultLabel: "Tabs" },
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
		navAdminGroup: "Admin · {label}",
		custodyStarveBanner: "Watch parties and play-on-this-device commands are unavailable under cookie sign-in."
	},
	nav: {
		admin: "Admin",
		dashboard: "Dashboard",
		users: "Users",
		logs: "Logs",
		webhooks: "Webhooks",
		webhookLogs: "Webhook logs",
		services: "Services",
		integrations: "Integrations",
		backup: "Backup",
		castDevices: "Cast devices",
		dlnaServer: "DLNA server",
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
		serverTraffic: "Server traffic",
		auditLogs: "Audit logs",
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
		missingAudiobookId: "No audiobook was selected. Choose one from your library.",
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
		similarFailed: "Couldn’t load similar titles. Please try again.",
		castButton: "Cast",
		castMenuTitle: "Cast to a device",
		castSearching: "Searching for devices…",
		castNoneFound: "No devices found on your network",
		castLoadFailed: "Could not list devices",
		castFamilyChromecast: "Chromecast",
		castFamilyAirplay: "AirPlay",
		castFamilyRoku: "Roku",
		castFamilyDlna: "DLNA",
		castTakeOver: "Take over",
		castSendBack: "Send back",
		castActiveSession: "Active session",
		castStarted: "Playing on {device}",
		castStartFailed: "Could not start playback on this device",
		castStopFailed: "Could not stop playback on this device"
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
		revokeFailed: "Couldn’t revoke the share.",
		permRead: "Read",
		permReadwrite: "Read and write",
		statusPending: "Pending",
		statusAccepted: "Accepted",
		statusRejected: "Rejected",
		statusActive: "Active",
		statusRevoked: "Revoked"
	},
	servers: {
		statusOnline: "Online",
		statusOffline: "Offline",
		statusClaiming: "Claiming",
		statusDisabled: "Disabled"
	},
	federation: { removeConfirm: "Remove “{name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone." },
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
		loadMoreFailed: "Couldn’t load more.",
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
		hintUse: "An MCP token lets an assistant reach the servers {you} own, and nothing else. The token is shown {once} when you create it and is never recoverable afterwards. {revoke} removes it immediately.",
		hintYou: "you",
		hintOnce: "once",
		newToken: "New token",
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
		revealUse: "Give it to your MCP client as an {header} header against {endpoint}. Every token starts {prefix}.",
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
		cookieCustodyUnavailable: "Watch parties are unavailable under cookie sign-in.",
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
		metadataUpdated: "Updated metadata for “{name}”.",
		scanIdle: "Idle",
		scanQueued: "Queued",
		scanRunning: "Running",
		scanCompleted: "Completed",
		scanFailed: "Failed",
		scanStatusUnavailable: "Status unavailable",
		typeMovie: "Movie",
		typeSeries: "Series",
		typeMusic: "Music",
		typePhoto: "Photo",
		typeVideo: "Video",
		typeBook: "Book",
		typeAudiobook: "Audiobook"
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
		artistsTotal: "{total} artist | {total} artists",
		albumsTotal: "{total} album | {total} albums",
		tracksTotal: "{total} track | {total} tracks",
		tracksOnPage: "{total} track on this page | {total} tracks on this page",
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
		missingBookId: "No book was selected. Choose one from your library.",
		notFound: "Book not found"
	},
	photos: {
		undated: "Undated",
		slideshowNoLibrary: "Open the slideshow from an album."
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
	history: {
		title: "Watch history",
		minutesWatched: "{minutes} min | {minutes} min"
	},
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
		retry: "Retry",
		eyebrow: "Profile controls",
		unidentifiedProfile: "Unidentified profile #{id}",
		sectionsAriaLabel: "Parental control sections",
		deleteSchedule: "Delete schedule",
		removeTag: "Remove tag",
		updateStreamLimits: "Update stream limits",
		nameRequired: "Name is required.",
		nameTooLong: "Name must be 100 characters or less.",
		startTimeInvalid: "Invalid start time. Use HH:MM (24-hour).",
		endTimeInvalid: "Invalid end time. Use HH:MM (24-hour).",
		daysRequired: "At least one day is required.",
		tagNameRequired: "Tag name is required.",
		tagTooLong: "Tag must be 100 characters or less.",
		maxStreamsMin: "Max concurrent streams must be at least 1."
	},
	admin: {
		"transcoding.title": "Transcoding",
		"transcoding.preferredAccelerator": "Preferred accelerator",
		"transcoding.hdrOutput": "HDR output",
		"transcoding.toneMapMode": "Tone map mode",
		"transcoding.help": "Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup.",
		"transcoding.accelHelp": "Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback.",
		"transcoding.readonlyHelp": "Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only.",
		"transcoding.hdrHelp": "Control HDR-to-SDR tone mapping for displays that cannot handle native HDR.",
		"transcoding.noAccelerators": "No accelerators detected.",
		"transcoding.software": "Software",
		"transcoding.hardware": "Hardware",
		"transcoding.ffmpegVersion": "FFmpeg {version}",
		"transcoding.unknownVersion": "unknown",
		"transcoding.toneNone": "None — passthrough, no tone mapping",
		"transcoding.toneZscale": "Zscale — lightweight filmic tone mapping",
		"transcoding.toneLibplacebo": "Libplacebo — high-quality HDR → SDR mapping",
		"transcoding.saveButton": "Save transcoding settings",
		"transcoding.saved": "Transcoding settings saved.",
		"transcoding.saveError": "Couldn’t save transcoding settings.",
		"transcoding.loadErrorTitle": "Couldn’t load transcoding settings",
		settingsRejected: "The server rejected these settings — nothing was saved.",
		settingsRejectAllMethods: "At least one sign-in method must stay enabled. Keep at least one turned on and save again.",
		settingsRejectAdminLockout: "This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.",
		settingsForbidden: "You no longer have permission to change server settings. Sign in again as an administrator and try again.",
		settingsConflict: "The server could not apply those settings in its current state. Reload the settings and try again.",
		fixBeforeSaving: "Fix {keys} before saving.",
		settingsSaved: "Settings saved.",
		settingsRejectedDetail: "The server rejected these settings — nothing was saved. ({detail})",
		settingsInvalidJsonAt: "Invalid JSON at position {position}.",
		settingsInvalidJson: "Invalid JSON — it could not be parsed.",
		signupRejected: "Signup request from {name} rejected.",
		rejectSignupConfirm: "Reject the signup request from {name}?",
		"metrics.inMbps": "In (Mbps)",
		"metrics.outMbps": "Out (Mbps)",
		"metrics.requests": "Requests",
		"metrics.errors": "Errors",
		"logs.filterLabel": "Filter (client-side)",
		"logs.filterPlaceholder": "Search the lines on screen",
		"logs.levelsLabel": "Levels",
		"logs.levelChip": "Show only {level} lines",
		"logs.clearFilters": "Clear filters",
		"logs.noMatchesTitle": "No log lines match this filter",
		"logs.noMatchesHint": "Nothing in the fetched tail matches the active text or level filter. Clear it to see every line again.",
		"logs.filteredCount": "Showing {shown} of {total} lines"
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
		noFiles: "No files",
		filesLoadFailed: "Couldn’t load files."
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
}, fi = /\{(\w+)\}/g;
function pi(e) {
	let t = {};
	for (let n of Object.keys(di)) {
		let r = di[n], i = e?.[n];
		t[n] = i && typeof i == "object" ? {
			...r,
			...i
		} : { ...r };
	}
	return t;
}
function mi(e) {
	let t = pi(e);
	return (e, n) => {
		let r = e.indexOf("."), i = r === -1 ? "" : e.slice(0, r), a = r === -1 ? "" : e.slice(r + 1), o = t[i], s = o ? o[a] : void 0;
		return typeof s == "string" ? function(e, t) {
			return t ? e.replace(fi, (e, n) => {
				let r = t[n];
				return r == null ? e : String(r);
			}) : e;
		}(hi(s, n), n) : e;
	};
}
function hi(e, t) {
	if (!e.includes("|")) return e;
	let n = t?.count, r = typeof n == "number" ? n : Number(n);
	if (!Number.isFinite(r)) {
		let t = e.split("|");
		return t[t.length - 1].trim();
	}
	return ui(e, r);
}
// src/api/tokenStore.ts
var gi = "access_token", _i = "refresh_token", vi = "user";
function yi(e) {
	return e.mode === "cookie" ? "cookie" : "bearer";
}
function bi() {
	if (typeof window > "u") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
var xi = class {
	constructor(e = bi()) {
		nn(this, "storage", void 0), nn(this, "memory", {}), this.storage = e;
	}
	getAccessToken() {
		return this.read(gi);
	}
	setAccessToken(e) {
		this.write(gi, e);
	}
	getRefreshToken() {
		return this.read(_i);
	}
	setRefreshToken(e) {
		this.write(_i, e);
	}
	getUser() {
		let e = this.read(vi);
		if (e === null) return null;
		try {
			return JSON.parse(e);
		} catch {
			return null;
		}
	}
	setUser(e) {
		this.write(vi, JSON.stringify(e));
	}
	clear() {
		this.erase(gi), this.erase(_i), this.erase(vi);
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
				gi,
				_i,
				vi
			]) try {
				let n = e.getItem(t);
				n !== null && this.memory[t] === void 0 && (this.memory[t] = n);
			} catch {}
		}
	}
}, Si = null, Ci = null;
function wi() {
	return Si === null ? (Ci === null && (Ci = typeof window > "u" ? {
		getAccessToken: () => null,
		setAccessToken: () => {},
		getRefreshToken: () => null,
		setRefreshToken: () => {},
		getUser: () => null,
		setUser: () => {},
		clear: () => {}
	} : new xi()), Ci) : Si;
}
function Ti(e) {
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function Ei(e, t) {
	return yi(e) === "cookie" && Ti(t) ? "include" : "same-origin";
}
var ea = 15e3, ta = {};
function na(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r && (t[n] = r);
	return t;
}
function ra(e) {
	return e === !0 || e === 1 || e === "1" || e === "true";
}
function q(e) {
	return typeof e == "string" ? e : typeof e == "number" && !Number.isNaN(e) ? String(e) : null;
}
function ia(e) {
	return typeof e == "number" && !Number.isNaN(e) ? e : typeof e == "string" && e.trim() !== "" && !Number.isNaN(Number(e)) ? Number(e) : null;
}
function aa(e) {
	let t = e && typeof e == "object" ? e : {}, n = q(t.name) ?? "Unknown Artist", r = ia(t.album_count), i = ia(t.track_count);
	return {
		id: n,
		name: n,
		imageUrl: q(t.image_url),
		albumCount: r ?? void 0,
		trackCount: i ?? void 0
	};
}
function oa(e) {
	let t = e && typeof e == "object" ? e : {}, n = t.metadata && typeof t.metadata == "object" ? t.metadata : {}, r = q(n.title) ?? q(t.name) ?? q(t.title) ?? "Unknown Track";
	return {
		id: q(t.id) ?? "",
		title: r,
		durationSecs: ia(n.duration_secs) ?? ia(t.duration_secs) ?? 0,
		trackNumber: ia(n.track_number) ?? ia(t.track_number),
		streamUrl: q(t.stream_url)
	};
}
function sa(e) {
	let t = e && typeof e == "object" ? e : {}, n = q(t.name) ?? q(t.title) ?? "Unknown Album", r = Array.isArray(t.tracks) ? t.tracks : [], i = ia(t.track_count) ?? r.length;
	return {
		id: n,
		title: n,
		artist: q(t.artist),
		albumArtUrl: q(t.album_art_url),
		year: ia(t.year),
		totalTracks: i,
		tracks: r.map(oa),
		tracksTruncated: ra(t.tracks_truncated)
	};
}
function ca(e, t, n) {
	return {
		total: ia(e.total) ?? t,
		limit: ia(e.limit) ?? n.limit ?? 100,
		offset: ia(e.offset) ?? n.offset ?? 0
	};
}
function la(e) {
	let t = {};
	return e.limit !== void 0 && (t.limit = String(e.limit)), e.offset !== void 0 && (t.offset = String(e.offset)), t;
}
function ua(e) {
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
function da(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		type: typeof t.type == "string" ? t.type : "movie"
	}];
}
function fa(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => typeof e == "string" ? e : "", r = (e) => typeof e == "number" && Number.isFinite(e) ? Math.trunc(e) : 0;
	return {
		id: n(t.id),
		media_item_id: n(t.media_item_id),
		title: n(t.title),
		source: t.source === "tmdb" ? "tmdb" : "local",
		url: n(t.url),
		duration: r(t.duration),
		quality: r(t.quality),
		is_local: t.is_local === !0,
		file_path: n(t.file_path)
	};
}
function pa(e) {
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
		hearingImpaired: ra(t.hearingImpaired ?? t.hearing_impaired),
		fps: a
	};
}
var ma = /^(?:[a-z][a-z0-9_]*_[a-z0-9_]*|[A-Z][A-Z0-9_]*_[A-Z0-9_]*|[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)$/;
function ha(e) {
	return ma.test(e);
}
function ga(e) {
	if (e !== null && ni(e)) {
		let t = ri.en[e];
		if (typeof t == "string" && t !== "") return t;
	}
	return null;
}
var _a = /* @__PURE__ */ new WeakMap(), va = /* @__PURE__ */ new Map(), ya = 16;
function ba(e, t) {
	if (va.size >= ya) {
		let t = va.keys().next();
		!t.done && t.value !== e && va.delete(t.value);
	}
	va.set(e, t);
}
var xa = /* @__PURE__ */ new Set();
function Sa(e) {
	if (xa.size >= ya && !xa.has(e)) {
		let e = xa.values().next();
		e.done || xa.delete(e.value);
	}
	xa.add(e);
}
function Ca() {
	va.clear(), xa.clear();
}
function wa(e) {
	return e === 429 || e >= 500;
}
function Ta(e) {
	return e instanceof TypeError && /fetch|network|Failed to fetch/i.test(e.message) || typeof navigator < "u" && navigator.onLine === !1;
}
var Ea = class {
	constructor(e = {}) {
		nn(this, "baseUrl", void 0), nn(this, "explicitTokenStore", void 0), nn(this, "doFetch", void 0), nn(this, "timeoutMs", void 0), nn(this, "instanceHeaders", void 0), nn(this, "loginPath", void 0), this.baseUrl = e.baseUrl ?? (typeof window < "u" ? window.location.origin : ""), this.explicitTokenStore = e.tokenStore ?? null, this.doFetch = e.fetchImpl ?? globalThis.fetch.bind(globalThis), this.timeoutMs = e.timeoutMs ?? ea, this.instanceHeaders = na(e.headers ?? {}), this.loginPath = e.loginPath ?? "/login";
	}
	get tokens() {
		return this.explicitTokenStore ?? wi();
	}
	setBaseUrl(e) {
		this.baseUrl = e;
	}
	resolveUrl(e) {
		return this.baseUrl !== "" && e.startsWith(this.baseUrl) ? e : `${this.baseUrl}${e}`;
	}
	async request(e, t, n = null, r) {
		let i = this.resolveUrl(t), a = (t) => {
			let r = {
				...ta,
				...this.instanceHeaders,
				"Content-Type": "application/json"
			}, a = this.tokens.getAccessToken();
			a && (r.Authorization = `Bearer ${a}`);
			let o = {
				method: e,
				headers: r,
				credentials: Ei(this.tokens, i),
				signal: t
			};
			return n !== null && (e === "POST" || e === "PUT" || e === "PATCH") && (o.body = JSON.stringify(n)), o;
		}, o = !1, s = null, c = () => {
			o = !0, s?.abort();
		};
		r && (r.aborted ? o = !0 : r.addEventListener("abort", c, { once: !0 }));
		let l = async () => {
			let e = new AbortController(), t = !1, n = setTimeout(() => {
				t = !0, e.abort();
			}, this.timeoutMs);
			s = e, o && e.abort();
			try {
				return await this.doFetch(i, a(e.signal));
			} catch (e) {
				throw t ? new an() : e;
			} finally {
				clearTimeout(n), s === e && (s = null);
			}
		};
		try {
			let e = await l();
			return e.ok && yi(this.tokens) === "cookie" && i === this.probeTarget() && xa.delete(i), e.status === 401 && this.hasSessionArtifact() && await this.refreshToken() && (e = await l()), await this.handleResponse(e);
		} catch (e) {
			throw e instanceof an || r?.aborted || e instanceof G ? e : Ta(e) ? new rn() : e;
		} finally {
			r && r.removeEventListener("abort", c);
		}
	}
	probeTarget() {
		return `${this.baseUrl}/api/v1/auth/me`;
	}
	hasSessionArtifact() {
		return yi(this.tokens) === "cookie" ? !xa.has(this.probeTarget()) : this.tokens.getAccessToken() !== null || this.tokens.getRefreshToken() !== null;
	}
	async handleResponse(e) {
		if (e.status === 204 || e.status === 205) return;
		let t = (e.headers.get("content-type") ?? "").includes("application/json"), n;
		if (t) try {
			n = await e.json();
		} catch {
			throw new G("Invalid JSON in response body", e.status, null);
		}
		else n = await e.text();
		if (!e.ok) throw new G(this.extractError(n), e.status, n);
		return n;
	}
	extractError(e) {
		if (e && typeof e == "object") {
			let t = e, n = typeof t.error == "string" && t.error !== "" ? t.error : null, r = typeof t.message == "string" && t.message !== "" ? t.message : null, i = typeof t.code == "string" ? t.code : null;
			if (n !== null && ha(n)) {
				let e = ga(i) ?? ga(n);
				return e === null ? r ?? n : e;
			}
			if (r !== null) return r;
			if (n !== null) return n;
			let a = ga(i);
			if (a !== null) return a;
		}
		return di.errors.requestFailed;
	}
	expireSession() {
		this.tokens.clear(), typeof window < "u" && typeof CustomEvent < "u" && window.dispatchEvent(new CustomEvent("phlix:auth-expired"));
	}
	expireSessionUnlessRotated(e) {
		let t = this.tokens.getRefreshToken();
		(t === null || t === e) && this.expireSession();
	}
	async refreshToken() {
		let e = this.tokens, t = _a.get(e);
		if (t !== void 0) return t;
		let n = this.performRefresh(e).finally(() => {
			_a.delete(e);
		});
		return _a.set(e, n), n;
	}
	async performRefresh(e) {
		return yi(e) === "cookie" ? this.performCookieRefresh(e) : this.performBearerRefresh(e);
	}
	async performCookieRefresh(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs), r = `${this.baseUrl}/api/v1/auth/refresh`;
		try {
			let n = await this.doFetch(r, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: Ei(e, r),
				body: "{}",
				signal: t.signal
			});
			return n.ok ? (xa.delete(this.probeTarget()), !0) : (wa(n.status) || this.expireSession(), !1);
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
				credentials: Ei(e, i),
				body: JSON.stringify({ refresh_token: t }),
				signal: n.signal
			});
			if (!r.ok) return wa(r.status) || this.expireSessionUnlessRotated(t), !1;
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
			throw r ? new an() : Ta(e) ? new rn() : e;
		} finally {
			clearTimeout(i);
		}
	}
	async postFormData(e, t) {
		let n = `${this.baseUrl}${e}`, r = await this.fetchWithRefreshRetry(n, (e) => {
			let r = {
				...ta,
				...this.instanceHeaders
			}, i = this.tokens.getAccessToken();
			return i && (r.Authorization = `Bearer ${i}`), {
				method: "POST",
				headers: r,
				credentials: Ei(this.tokens, n),
				body: t,
				signal: e
			};
		});
		return this.handleResponse(r);
	}
	async uploadAvatar(e) {
		let t = new FormData();
		t.append("avatar", e);
		let n = await this.postFormData("/api/v1/users/me/avatar", t), r = n && typeof n == "object" ? n : {}, i = q(r.avatar_url);
		if (i === null) throw new G("Malformed avatar upload response: missing avatar_url", 200, n);
		return {
			...r,
			avatar_url: i
		};
	}
	async deleteAvatar() {
		let e = `${this.baseUrl}/api/v1/users/me/avatar`, t = await this.fetchWithRefreshRetry(e, (t) => {
			let n = {
				...ta,
				...this.instanceHeaders
			}, r = this.tokens.getAccessToken();
			return r && (n.Authorization = `Bearer ${r}`), {
				method: "DELETE",
				headers: n,
				credentials: Ei(this.tokens, e),
				signal: t
			};
		});
		await this.handleResponse(t);
	}
	async probeCookieSession() {
		if (yi(this.tokens) !== "cookie") return "none";
		let e = `${this.baseUrl}/api/v1/auth/me`, t = va.get(e);
		if (t !== void 0) return t;
		let n = this.performCookieProbe(e).then((t) => (t === "unreachable" ? va.delete(e) : t === "none" ? Sa(e) : xa.delete(e), t));
		return ba(e, n), n;
	}
	async performCookieProbe(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs);
		try {
			let n = await this.doFetch(e, {
				method: "GET",
				headers: {
					...ta,
					...this.instanceHeaders
				},
				credentials: Ei(this.tokens, e),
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
		if (!t || typeof t != "object") throw new G("Malformed /auth/me response: missing user object", 200, e);
		let n = t, r = q(n.id);
		if (r === null) throw new G("Malformed /auth/me response: user.id is not a string", 200, e);
		return {
			...n,
			id: r,
			email: q(n.email) ?? void 0,
			username: q(n.username) ?? void 0,
			name: q(n.name) ?? void 0,
			avatar_url: q(n.avatar_url),
			is_admin: ra(n.is_admin)
		};
	}
	async searchByMarker(e, t, n = 30, r = 20, i) {
		let a = {
			type: e,
			position: String(t),
			around: String(n),
			limit: String(r)
		}, o = await this.get("/api/v1/media/search/by-marker", a, i), s = o && typeof o == "object" ? o : {}, c = q(s.marker_type), l = ia(s.around), u = ia(s.position);
		if (!Array.isArray(s.items) || c === null || l === null || u === null) throw new G("Malformed /media/search/by-marker response: expected { items, marker_type, around, position }", 200, o);
		return {
			items: s.items,
			marker_type: c,
			around: l,
			position: u
		};
	}
	async getTrickplay(e, t) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/trickplay`, void 0, t);
	}
	async getTrailers(e, t) {
		let n = await this.get(`/api/v1/media/${encodeURIComponent(e)}/trailers`, void 0, t), r = Array.isArray(n?.trailers) ? n.trailers : [];
		return {
			trailers: r.map((e) => fa(e)),
			count: typeof n?.count == "number" ? n.count : r.length
		};
	}
	async createPlaylist(e, t) {
		let n = await this.post("/api/v1/playlists", {
			name: e,
			library_id: t
		}), r = n?.collection;
		if (!r || typeof r != "object") throw new G("Malformed /api/v1/playlists response: missing collection object", 200, n);
		let i = r;
		if (typeof i.id != "string" || i.id === "") throw new G("Malformed /api/v1/playlists response: collection has no usable id", 200, n);
		return {
			id: i.id,
			name: typeof i.name == "string" ? i.name : e
		};
	}
	addToPlaylist(e, t) {
		return this.post(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	getPlaylists(e) {
		return this.get("/api/v1/collections", void 0, e).then((e) => (Array.isArray(e?.collections) ? e.collections : []).flatMap(ua));
	}
	getPlaylist(e, t) {
		return this.get(`/api/v1/collections/${encodeURIComponent(e)}`, void 0, t).then((e) => {
			let t = ua(e?.collection)[0];
			if (!t) throw new G("Malformed /api/v1/collections/{id} response: missing collection object", 200, e);
			let n = Array.isArray(e?.items) ? e.items.flatMap(da) : [];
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
		return Array.isArray(a.candidates) ? a.candidates.map(pa) : [];
	}
	downloadSubtitle(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/subtitles/download`, t);
	}
	async listArtists(e = {}, t) {
		let n = la(e), r = await this.get("/api/v1/music/artists", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.artists) ? r.artists : [];
		return {
			artists: i.map(aa),
			...ca(r, i.length, e)
		};
	}
	async getArtist(e, t) {
		return aa((await this.get(`/api/v1/music/artist?name=${encodeURIComponent(e)}`, void 0, t)).artist);
	}
	async listAlbums(e = {}, t) {
		let n = la(e);
		e.artist !== void 0 && e.artist !== "" && (n.artist = e.artist);
		let r = await this.get("/api/v1/music/albums", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.albums) ? r.albums : [];
		return {
			albums: i.map(sa),
			...ca(r, i.length, e),
			artist: q(r.artist)
		};
	}
	async getAlbum(e, t, n) {
		let r = t !== void 0 && t !== "" ? `&artist=${encodeURIComponent(t)}` : "";
		return sa((await this.get(`/api/v1/music/album?name=${encodeURIComponent(e)}${r}`, void 0, n)).album);
	}
	async listTracks(e = {}, t) {
		let n = la(e), r = await this.get("/api/v1/music/tracks", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.tracks) ? r.tracks : [];
		return {
			tracks: i.map(oa),
			...ca(r, i.length, e)
		};
	}
	async getTrack(e, t) {
		return oa((await this.get(`/api/v1/music/tracks/${encodeURIComponent(e)}`, void 0, t)).track);
	}
	logout(e = !0) {
		return Ca(), this.tokens.clear(), yi(this.tokens) === "cookie" ? this.postLogoutClear().then(() => {
			e && typeof window < "u" && (window.location.href = this.loginPath);
		}) : (e && typeof window < "u" && (window.location.href = this.loginPath), Promise.resolve());
	}
	async postLogoutClear() {
		let e = new AbortController(), t = setTimeout(() => e.abort(), this.timeoutMs), n = `${this.baseUrl}/api/v1/auth/logout`;
		try {
			await this.doFetch(n, {
				method: "POST",
				headers: {
					...ta,
					...this.instanceHeaders
				},
				credentials: Ei(this.tokens, n),
				redirect: "manual",
				signal: e.signal
			});
		} catch (e) {
			console.error("[phlix-ui] logout: the server-side session-clear POST did not land — the local teardown is complete and the redirect still fires, but the HttpOnly cookie session may still be active on a too-old or unreachable server until its own TTL expires.", e);
		} finally {
			clearTimeout(t);
		}
	}
};
new Ea();
var eo = V("phlix-toast", () => {
	let e = C([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = 0;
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
	function o(t) {
		let n = ++r, o = {
			tone: "neutral",
			duration: 5e3,
			...t,
			id: n
		};
		for (o.duration = t.duration ?? 5e3, e.value.push(o), o.duration > 0 && o.action === void 0 && a(n, o.duration); e.value.length > 5;) i(e.value[0].id);
		return n;
	}
	function s(e, t, n) {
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
		show: o,
		dismiss: i,
		clear: function() {
			t.forEach((e) => {
				e.handle !== null && clearTimeout(e.handle);
			}), t.clear(), n.clear(), e.value = [];
		},
		hold: function(e, r) {
			let i = n.get(e) ?? /* @__PURE__ */ new Set();
			if (n.set(e, i), i.has(r) || (i.add(r), i.size > 1)) return;
			let a = t.get(e);
			if (!a || a.handle === null) return;
			clearTimeout(a.handle);
			let o = Math.max(0, Date.now() - (a.startedAt ?? Date.now()));
			a.handle = null, a.startedAt = null, a.remaining = Math.max(0, a.remaining - o);
		},
		release: function(e, r) {
			let i = n.get(e);
			if (!i || !i.has(r) || (i.delete(r), i.size > 0)) return;
			let o = t.get(e);
			o && o.handle === null && a(e, o.remaining);
		},
		success: (e, t) => o(s(e, t, { tone: "success" })),
		error: (e, t) => o(s(e, t, {
			tone: "error",
			duration: 8e3
		})),
		warning: (e, t) => o(s(e, t, { tone: "warning" })),
		info: (e, t) => o(s(e, t, { tone: "info" }))
	};
});
// src/api/admin/users.ts
function to(e) {
	return {
		...e,
		is_admin: ra(e.is_admin)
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
function no(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function ro(e) {
	return {
		user_id: typeof e.user_id == "string" ? e.user_id : String(e.user_id ?? ""),
		bytes_in: no(e.bytes_in),
		bytes_out: no(e.bytes_out),
		quota_bytes_in: no(e.quota_bytes_in),
		quota_bytes_out: no(e.quota_bytes_out),
		max_concurrent_streams: no(e.max_concurrent_streams),
		throttle_bps: no(e.throttle_bps)
	};
}
var io = [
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
], ao = {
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
io.length - 1, io.map((e) => ({
	value: e,
	label: ao[e]
}));
function oo(e) {
	let t = io.indexOf(e);
	if (t === -1) throw Error(`Unknown content rating "${String(e)}" — expected one of: ${io.join(", ")}`);
	return t;
}
function so(e) {
	return {
		...e,
		is_active: ra(e.is_active),
		is_admin: ra(e.is_admin)
	};
}
function co(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e.stream_limits;
	return typeof t != "object" || !t || Array.isArray(t) ? null : t;
}
function lo(e, t) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.floor(e) : t;
	if (typeof e == "string" && e.trim() !== "") {
		let n = Number(e);
		return Number.isFinite(n) && n >= 0 ? Math.floor(n) : t;
	}
	return t;
}
var uo = class {
	constructor(e) {
		nn(this, "client", void 0), this.client = e;
	}
	async list(e) {
		let t = e?.status ? `?status=${encodeURIComponent(e.status)}` : "", { users: n } = await this.client.get(`/api/v1/admin/users${t}`);
		return Array.isArray(n) ? n.map(to) : [];
	}
	async listPage(e) {
		let t = [];
		e.status && t.push(`status=${encodeURIComponent(e.status)}`), t.push(`limit=${e.limit}`, `offset=${e.offset}`);
		let n = await this.client.get(`/api/v1/admin/users?${t.join("&")}`), r = Array.isArray(n.users) ? n.users.map(to) : [];
		return {
			users: r,
			pagination: {
				limit: lo(n.pagination?.limit, e.limit),
				offset: lo(n.pagination?.offset, e.offset),
				total: lo(n.pagination?.total, e.offset + r.length),
				count: lo(n.pagination?.count, r.length)
			}
		};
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
		return to(t);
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
		return ro(await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/bandwidth`) ?? {});
	}
	async setThrottle(e, t) {
		return ro(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/throttle`, { throttle_bps: t }) ?? {});
	}
	async setQuota(e, t) {
		return ro(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/quota`, t) ?? {});
	}
	async listProfiles(e) {
		let { profiles: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`);
		return Array.isArray(t) ? t : [];
	}
	createProfile(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`, {
			name: t.name,
			rating: oo(t.rating)
		});
	}
	async getProfile(e) {
		let { profile: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
		return t;
	}
	updateProfile(e, t) {
		let n = {};
		return t.name !== void 0 && (n.name = t.name), t.rating !== void 0 && (n.rating = oo(t.rating)), this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}`, n);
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
		return Array.isArray(e) ? e.map(so) : [];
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
		return co(await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`));
	}
	async updateProfileStreamLimits(e, t, n) {
		let r = await this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`, {
			max_concurrent_streams: t,
			max_total_bandwidth_kbps: n
		}), i = typeof r == "object" && r && typeof r.message == "string" ? r.message : "";
		return {
			stream_limits: co(r),
			message: i
		};
	}
}, fo = class {
	constructor(e) {
		nn(this, "client", void 0), this.client = e;
	}
	verifyPin(e, t) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/pin/verify`, { pin: t });
	}
};
// src/composables/useApiBase.ts
function po(e) {
	return typeof e == "string" ? e : e?.value ?? "";
}
function mo() {
	let e = f("apiBase", "");
	return r(() => po(e));
}
function ho() {
	let e = f("mediaApiBase", void 0), t = f("apiBase", "");
	return r(() => po(e) || po(t));
}
// src/composables/useMessages.ts
var go = [
	"en",
	"es",
	"fr",
	"de",
	"it",
	"pt_BR",
	"ja"
], _o = [
	"ar",
	"he",
	"fa",
	"ur"
];
function vo(e) {
	let t = (typeof e == "string" && go.includes(e) ? e : "en").replace(/_/g, "-");
	return {
		lang: t,
		dir: function(e) {
			let t = e.split(/[-_]/)[0].toLowerCase();
			return _o.includes(t) ? "rtl" : "ltr";
		}(t)
	};
}
function yo(e) {
	if (typeof document > "u" || typeof document.documentElement?.setAttribute != "function") return;
	let t = document.documentElement, { lang: n, dir: r } = vo(e);
	t.getAttribute("lang") !== n && t.setAttribute("lang", n), t.getAttribute("dir") !== r && t.setAttribute("dir", r);
}
function J() {
	let e = f("phlixConfig", null);
	return yo(e?.locale), { t: mi(e?.messages) };
}
// src/utils/wireErrors.ts
function bo(e) {
	if (e instanceof G) {
		let t = e.body;
		if (typeof t == "object" && t && typeof t.code == "string") return t.code;
	}
	return null;
}
function xo(e, t, n) {
	return e instanceof G ? ai(bo(e), n, t) : on(e, t);
}
function So(e) {
	return !(e instanceof G) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
function Co(e) {
	return e === 429 || e >= 500;
}
var wo = null, To = V("auth", () => {
	let e = wi(), t = mo(), { t: n } = J(), i = f("loginPath", "/login"), a = r(() => {
		var e = i;
		return typeof e == "string" ? e : e?.value ?? "/login";
	}), o = new Ea({
		tokenStore: e,
		baseUrl: t.value,
		loginPath: a.value
	});
	I(t, (e) => o.setBaseUrl(e));
	let s = C(null), c = C(!1), l = C(null), u = C(null), d = C(e.getAccessToken()), p = C(!1), m = null, h = C(0);
	function g() {
		h.value += 1;
	}
	let _ = r(() => d.value !== null), v = r(() => s.value?.is_admin === !0);
	if (typeof window < "u") {
		wo && window.removeEventListener("phlix:auth-expired", wo);
		let e = () => {
			d.value = null, s.value = null, g();
		};
		window.addEventListener("phlix:auth-expired", e), wo = e, x(() => {
			window.removeEventListener("phlix:auth-expired", e), wo === e && (wo = null);
		});
	}
	function y(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), d.value = yi(e) === "cookie" || t, Ca();
	}
	async function b() {
		if (!_.value) return "skipped";
		u.value = null;
		try {
			return s.value = await o.getCurrentUser(), "valid";
		} catch (t) {
			return u.value = So(t), s.value = null, t instanceof G && !Co(t.status) ? (e.clear(), d.value !== null && (typeof window < "u" && typeof CustomEvent < "u" ? window.dispatchEvent(new CustomEvent("phlix:auth-expired")) : (d.value = null, g())), "invalid") : t instanceof G ? (l.value = t.message || n("auth.serverUnreachable"), "unreachable") : (l.value = t instanceof Error ? t.message : n("auth.serverUnreachable"), "unreachable");
		}
	}
	async function S() {
		if (d.value === null && yi(e) === "cookie") {
			let e = await o.probeCookieSession();
			if (e === "session") d.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return b();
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
		login: async function(e, t) {
			if (c.value) return !1;
			c.value = !0, l.value = null, u.value = null;
			try {
				let n = {
					username: e,
					password: t
				};
				e.includes("@") && (n.email = e);
				let r = await o.post("/api/v1/auth/login", n);
				return y(r.access_token, r.refresh_token), await b(), _.value && g(), _.value;
			} catch (e) {
				return l.value = e instanceof Error ? e.message : n("auth.signInFailed"), u.value = So(e), !1;
			} finally {
				c.value = !1;
			}
		},
		signup: async function(e, t, r) {
			if (c.value) return !1;
			c.value = !0, l.value = null, u.value = null;
			try {
				let n = await o.post("/api/v1/auth/register", {
					email: e,
					username: t,
					password: r
				});
				return y(n.access_token, n.refresh_token), await b(), _.value && g(), _.value;
			} catch (e) {
				return l.value = e instanceof Error ? e.message : n("auth.signupFailed"), u.value = So(e), !1;
			} finally {
				c.value = !1;
			}
		},
		setTokens: y,
		fetchUser: b,
		init: async function() {
			if (!p.value) return m === null && (m = S().then((e) => {
				e === "unreachable" ? m = null : p.value = !0;
			}, (e) => {
				throw m = null, e;
			})), m;
		},
		logout: async function() {
			d.value = null, s.value = null, g(), await o.logout(!1), typeof window < "u" && (window.location.href = a.value);
		},
		resetAllForAccount: g,
		uploadAvatar: async function(e) {
			c.value = !0, l.value = null, u.value = null;
			try {
				let t = await o.uploadAvatar(e);
				s.value && (s.value.avatar_url = t.avatar_url);
			} catch (e) {
				throw l.value = e instanceof Error ? e.message : "Avatar upload failed", u.value = So(e), e;
			} finally {
				c.value = !1;
			}
		},
		deleteAvatar: async function() {
			c.value = !0, l.value = null, u.value = null;
			try {
				await o.deleteAvatar(), s.value && (s.value.avatar_url = null);
			} catch (e) {
				throw l.value = e instanceof Error ? e.message : "Avatar deletion failed", u.value = So(e), e;
			} finally {
				c.value = !1;
			}
		}
	};
}), Eo = "phlix.active_profile", es = Eo;
function ts(e) {
	return `${Eo}.${e}`;
}
function ns(e) {
	if (typeof localStorage > "u" || e === null) return null;
	let t = localStorage.getItem(ts(e));
	return typeof t == "string" && t !== "" ? t : null;
}
function rs(e, t) {
	if (typeof localStorage > "u" || e === null) return;
	let n = ts(e);
	t === null ? localStorage.removeItem(n) : localStorage.setItem(n, t);
}
var is = V("profile", () => {
	let e = To(), t = mo();
	function n() {
		let t = e.user?.id;
		return typeof t == "string" && t !== "" ? t : null;
	}
	let i = n();
	typeof localStorage < "u" && localStorage.removeItem(es);
	let a = C([]), o = C(!1), s = C(!1), c = C(null), l = C(null), u = C(ns(i)), d = C(null), f = C(!1), p = C(!1), m = C(0), h = null;
	function g(e) {
		return h ? h.setBaseUrl(e) : h = new Ea({ baseUrl: e }), h;
	}
	function _(e) {
		return new uo(g(e));
	}
	let { t: v } = J();
	function y(e, t) {
		let n = bo(e);
		if (n !== null && ni(n)) return n;
		let r = e instanceof G ? e.body : null, i = r && typeof r == "object" ? r.error : void 0;
		return typeof i == "string" && ni(i) ? i : t;
	}
	function b(e, t) {
		c.value = on(t, v(e)), l.value = y(t, e);
	}
	let x = r(() => a.value.length > 1), S = r(() => a.value.find((e) => e.id === u.value) ?? null), w = r(() => s.value && a.value.length > 1 && !f.value), T = r(() => u.value ?? "account"), E = null;
	async function D(e = !1) {
		if (E) return E;
		if (!s.value || e) return o.value = !0, c.value = null, l.value = null, E = (async () => {
			try {
				let e = await _(t.value).listOwnProfiles();
				a.value = e, s.value = !0;
				let n = e.find((e) => e.is_active)?.id ?? null;
				n !== null && n !== u.value && (u.value = n, rs(i, n));
			} catch (e) {
				b("profiles.loadError", e);
			} finally {
				o.value = !1, E = null;
			}
		})();
	}
	function O() {
		return s.value = !1, D();
	}
	function k() {
		a.value = [], o.value = !1, E = null, s.value = !1, c.value = null, l.value = null, d.value = null, f.value = !1, p.value = !1, u.value = null, rs(i, null);
	}
	return I(u, (e, t) => {
		t !== null && e !== t && (m.value += 1);
	}), I(() => e.isLoggedIn, (e) => {
		e || k();
	}), I(n, (e, t) => {
		e !== null && e !== t && (i = e, u.value === null && (u.value = ns(e)));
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
		activeProfile: S,
		gateOpen: w,
		scopeKey: T,
		load: D,
		retry: O,
		switchTo: async function(n) {
			if (n === "") return b("profiles.unknownProfileError"), !1;
			if (n === u.value) return f.value = !0, p.value = !1, !0;
			d.value = n, c.value = null, l.value = null;
			try {
				let r = await _(t.value).switchProfile(n);
				return e.setTokens(r.access_token, r.refresh_token), r.user && typeof r.user == "object" && (e.user = r.user), u.value = r.profile_id ?? n, rs(i, u.value), f.value = !0, p.value = !1, a.value = a.value.map((e) => ({
					...e,
					is_active: e.id === u.value
				})), !0;
			} catch (e) {
				return b("profiles.switchError", e), !1;
			} finally {
				d.value = null;
			}
		},
		verifyPin: async function(e, n) {
			try {
				return await new fo(g(t.value)).verifyPin(e, n), { kind: "ok" };
			} catch (e) {
				if (e instanceof G) {
					if (e.status === 403) return {
						kind: "mismatch",
						message: on(e, "That PIN is not correct.")
					};
					if (e.status === 409) return { kind: "no-pin" };
					if (e.status === 429) return {
						kind: "throttled",
						message: on(e, "Too many PIN attempts.")
					};
				}
				return {
					kind: "error",
					message: on(e, "Could not verify the PIN.")
				};
			}
		},
		createProfile: async function(e) {
			c.value = null, l.value = null;
			try {
				return await _(t.value).createOwnProfile({ name: e }), await D(!0), !0;
			} catch (e) {
				return b("profiles.createError", e), !1;
			}
		},
		rename: async function(e, n) {
			c.value = null, l.value = null;
			try {
				return await _(t.value).updateOwnProfile(e, { name: n }), await D(!0), !0;
			} catch (e) {
				return b("profiles.renameError", e), !1;
			}
		},
		removeProfile: async function(e) {
			c.value = null, l.value = null;
			try {
				await _(t.value).removeOwnProfile(e);
				let n = e === u.value;
				return n && (u.value = null, rs(i, null)), await D(!0), n && u.value !== null && (m.value += 1), !0;
			} catch (e) {
				return b("profiles.deleteError", e), !1;
			}
		},
		acknowledgeChoice: function() {
			f.value = !0, p.value = !1;
		},
		openGate: function() {
			f.value = !1, p.value = !0, !s.value && !o.value && O();
		},
		reset: k
	};
}), as = /* @__PURE__ */ new Map(), os = null, ss = null;
function cs() {
	if (te() == null) return;
	let e = is();
	e !== os && (ss?.(), os = e, ss = I(() => e.epoch, () => {
		as.clear();
	}));
}
// src/stores/useUserItemDataStore.ts
var ls = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
});
function us() {
	return D(/* @__PURE__ */ new Map());
}
var ds = V("user-item-data", () => {
	let e = O(us()), t = is();
	I(() => t.epoch, () => {
		e.value = us(), u.clear();
	});
	let n = To();
	I(() => n.accountEpoch, () => {
		e.value = us(), u.clear(), a = null, cs(), as.clear();
	});
	let { t: r } = J();
	function i(e) {
		return e instanceof rn ? r("errors.network") : e instanceof an ? r("errors.timeout") : e instanceof G && e.message === di.errors.requestFailed ? r("errors.requestFailed") : on(e, r("errors.requestFailed"));
	}
	let a = null;
	function o(e) {
		return a ? a.setBaseUrl(e) : a = new Ea({ baseUrl: e }), a;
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
	let u = /* @__PURE__ */ new Map();
	function d(e, t) {
		let n = u.get(e) ?? { ...ls };
		u.set(e, {
			...n,
			...t
		});
	}
	function f(t, n) {
		e.value.set(t, n);
		let r = e.value;
		for (; r.size > 500;) {
			let e = r.keys().next().value;
			if (e === void 0) break;
			r.delete(e);
		}
	}
	function p(t, n) {
		f(t, {
			...e.value.get(t) ?? { ...ls },
			...n
		});
	}
	return {
		entries: e,
		isFavorite: s,
		likeLevel: c,
		isWatched: l,
		get: function(t) {
			return e.value.get(t) ?? ls;
		},
		hydrate: function(e) {
			if (!e || typeof e.id != "string") return;
			let t = e.user_data, n = {
				favorite: t?.favorite ?? !1,
				rating: t?.rating ?? null,
				like_level: t?.like_level ?? 0,
				watched: t?.watched ?? !1
			};
			f(e.id, n), u.set(e.id, { ...n });
		},
		toggleFavorite: async function(e, a) {
			let c = s(e), l = !c;
			p(e, { favorite: l });
			let f = n.accountEpoch, m = t.epoch;
			try {
				let r = o(a);
				l ? await r.addFavorite(e) : await r.removeFavorite(e), n.accountEpoch === f && t.epoch === m && d(e, { favorite: l });
			} catch (a) {
				if (n.accountEpoch === f && t.epoch === m) {
					let t = u.get(e);
					p(e, { favorite: t ? t.favorite : c });
				}
				let o = r(l ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
				eo().error(`${o}: ${i(a)}`);
			}
		},
		toggleWatched: async function(e, t) {
			let n = l(e), a = !n;
			p(e, { watched: a });
			try {
				let n = o(t);
				a ? await n.markWatched(e) : await n.markUnwatched(e), d(e, { watched: a });
			} catch (t) {
				let o = u.get(e);
				p(e, { watched: o ? o.watched : n });
				let s = r(a ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
				eo().error(`${s}: ${i(t)}`);
			}
		},
		setLike: async function(e, t, n) {
			let a = Math.trunc(Number(t));
			Number.isFinite(a) || (a = 0), a < -2 && (a = -2), a > 2 && (a = 2);
			let s = c(e);
			p(e, { like_level: a });
			try {
				await o(n).setLikeLevel(e, a), d(e, { like_level: a });
			} catch (t) {
				let n = u.get(e);
				p(e, { like_level: n ? n.like_level : s }), eo().error(`${r("itemActions.ratingSaveError")}: ${i(t)}`);
			}
		},
		reset: function() {
			e.value = us(), u.clear(), a = null;
		}
	};
}), fs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ps = p({
	name: "lucide-play",
	render: function(e, t) {
		return S(), o("svg", fs, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
		}, null, -1)]]);
	}
}), ms = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hs = p({
	name: "lucide-pause",
	render: function(e, t) {
		return S(), o("svg", ms, [...t[0] ||= [s("g", {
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
}), gs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _s = p({
	name: "lucide-skip-back",
	render: function(e, t) {
		return S(), o("svg", gs, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
		}, null, -1)]]);
	}
}), vs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ys = p({
	name: "lucide-skip-forward",
	render: function(e, t) {
		return S(), o("svg", vs, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
		}, null, -1)]]);
	}
}), bs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xs = p({
	name: "lucide-rotate-ccw",
	render: function(e, t) {
		return S(), o("svg", bs, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), s("path", { d: "M3 3v5h5" })], -1)]]);
	}
}), Ss = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cs = p({
	name: "lucide-rotate-cw",
	render: function(e, t) {
		return S(), o("svg", Ss, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), s("path", { d: "M21 3v5h-5" })], -1)]]);
	}
}), ws = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Ts = p({
	name: "lucide-volume-2",
	render: function(e, t) {
		return S(), o("svg", ws, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
		}, null, -1)]]);
	}
}), Es = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ec = p({
	name: "lucide-volume-1",
	render: function(e, t) {
		return S(), o("svg", Es, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
		}, null, -1)]]);
	}
}), tc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nc = p({
	name: "lucide-volume-x",
	render: function(e, t) {
		return S(), o("svg", tc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
		}, null, -1)]]);
	}
}), rc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ic = p({
	name: "lucide-shuffle",
	render: function(e, t) {
		return S(), o("svg", rc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), s("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
	}
}), ac = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oc = p({
	name: "lucide-repeat",
	render: function(e, t) {
		return S(), o("svg", ac, [...t[0] ||= [s("g", {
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
}), sc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cc = p({
	name: "lucide-repeat-1",
	render: function(e, t) {
		return S(), o("svg", sc, [...t[0] ||= [s("g", {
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
}), lc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uc = p({
	name: "lucide-list-music",
	render: function(e, t) {
		return S(), o("svg", lc, [...t[0] ||= [s("g", {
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
}), dc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, fc = p({
	name: "lucide-captions",
	render: function(e, t) {
		return S(), o("svg", dc, [...t[0] ||= [s("g", {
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
}), pc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, mc = p({
	name: "lucide-captions-off",
	render: function(e, t) {
		return S(), o("svg", pc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
		}, null, -1)]]);
	}
}), hc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, gc = p({
	name: "lucide-picture-in-picture-2",
	render: function(e, t) {
		return S(), o("svg", hc, [...t[0] ||= [s("g", {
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
}), _c = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, vc = p({
	name: "lucide-rectangle-horizontal",
	render: function(e, t) {
		return S(), o("svg", _c, [...t[0] ||= [s("rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "5",
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			rx: "2"
		}, null, -1)]]);
	}
}), yc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, bc = p({
	name: "lucide-maximize",
	render: function(e, t) {
		return S(), o("svg", yc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
		}, null, -1)]]);
	}
}), xc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Sc = p({
	name: "lucide-minimize",
	render: function(e, t) {
		return S(), o("svg", xc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), Cc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, wc = p({
	name: "lucide-maximize-2",
	render: function(e, t) {
		return S(), o("svg", Cc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
		}, null, -1)]]);
	}
}), Tc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Ec = p({
	name: "lucide-cast",
	render: function(e, t) {
		return S(), o("svg", Tc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
		}, null, -1)]]);
	}
}), el = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tl = p({
	name: "lucide-settings",
	render: function(e, t) {
		return S(), o("svg", el, [...t[0] ||= [s("g", {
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
}), nl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rl = p({
	name: "lucide-gauge",
	render: function(e, t) {
		return S(), o("svg", nl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
		}, null, -1)]]);
	}
}), il = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, al = p({
	name: "lucide-film",
	render: function(e, t) {
		return S(), o("svg", il, [...t[0] ||= [s("g", {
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
}), ol = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sl = p({
	name: "lucide-image",
	render: function(e, t) {
		return S(), o("svg", ol, [...t[0] ||= [s("g", {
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
}), cl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ll = p({
	name: "lucide-music",
	render: function(e, t) {
		return S(), o("svg", cl, [...t[0] ||= [s("g", {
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
}), ul = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dl = p({
	name: "lucide-tv",
	render: function(e, t) {
		return S(), o("svg", ul, [...t[0] ||= [s("g", {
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
}), fl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pl = p({
	name: "lucide-book",
	render: function(e, t) {
		return S(), o("svg", fl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
		}, null, -1)]]);
	}
}), ml = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hl = p({
	name: "lucide-headphones",
	render: function(e, t) {
		return S(), o("svg", ml, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), gl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _l = p({
	name: "lucide-disc-3",
	render: function(e, t) {
		return S(), o("svg", gl, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
	}
}), vl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yl = p({
	name: "lucide-mic-2",
	render: function(e, t) {
		return S(), o("svg", vl, [...t[0] ||= [s("g", {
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
}), bl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xl = p({
	name: "lucide-video",
	render: function(e, t) {
		return S(), o("svg", bl, [...t[0] ||= [s("g", {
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
}), Sl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cl = p({
	name: "lucide-search",
	render: function(e, t) {
		return S(), o("svg", Sl, [...t[0] ||= [s("g", {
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
}), wl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Tl = p({
	name: "lucide-sliders-horizontal",
	render: function(e, t) {
		return S(), o("svg", wl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
		}, null, -1)]]);
	}
}), El = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, eu = p({
	name: "lucide-calendar",
	render: function(e, t) {
		return S(), o("svg", El, [...t[0] ||= [s("g", {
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
}), tu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nu = p({
	name: "lucide-arrow-up-down",
	render: function(e, t) {
		return S(), o("svg", tu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
		}, null, -1)]]);
	}
}), ru = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, iu = p({
	name: "lucide-star",
	render: function(e, t) {
		return S(), o("svg", ru, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
		}, null, -1)]]);
	}
}), au = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ou = p({
	name: "lucide-list",
	render: function(e, t) {
		return S(), o("svg", au, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
		}, null, -1)]]);
	}
}), su = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cu = p({
	name: "lucide-layout-grid",
	render: function(e, t) {
		return S(), o("svg", su, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
	}
}), lu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uu = p({
	name: "lucide-gallery-horizontal",
	render: function(e, t) {
		return S(), o("svg", lu, [...t[0] ||= [s("g", {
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
}), du = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, fu = p({
	name: "lucide-table",
	render: function(e, t) {
		return S(), o("svg", du, [...t[0] ||= [s("g", {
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
}), pu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, mu = p({
	name: "lucide-plus",
	render: function(e, t) {
		return S(), o("svg", pu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7v14"
		}, null, -1)]]);
	}
}), hu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, gu = p({
	name: "lucide-info",
	render: function(e, t) {
		return S(), o("svg", hu, [...t[0] ||= [s("g", {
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
}), _u = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, vu = p({
	name: "lucide-x",
	render: function(e, t) {
		return S(), o("svg", _u, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M18 6L6 18M6 6l12 12"
		}, null, -1)]]);
	}
}), yu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, bu = p({
	name: "lucide-check",
	render: function(e, t) {
		return S(), o("svg", yu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20 6L9 17l-5-5"
		}, null, -1)]]);
	}
}), xu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Su = p({
	name: "lucide-lock",
	render: function(e, t) {
		return S(), o("svg", xu, [...t[0] ||= [s("g", {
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
}), Cu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, wu = p({
	name: "lucide-bookmark",
	render: function(e, t) {
		return S(), o("svg", Cu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), Tu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Eu = p({
	name: "lucide-bookmark-plus",
	render: function(e, t) {
		return S(), o("svg", Tu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), ed = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, td = p({
	name: "lucide-heart",
	render: function(e, t) {
		return S(), o("svg", ed, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
		}, null, -1)]]);
	}
}), nd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rd = p({
	name: "lucide-thumbs-up",
	render: function(e, t) {
		return S(), o("svg", nd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
		}, null, -1)]]);
	}
}), id = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ad = p({
	name: "lucide-thumbs-down",
	render: function(e, t) {
		return S(), o("svg", id, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
		}, null, -1)]]);
	}
}), od = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sd = p({
	name: "lucide-user",
	render: function(e, t) {
		return S(), o("svg", od, [...t[0] ||= [s("g", {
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
}), cd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ld = p({
	name: "lucide-users",
	render: function(e, t) {
		return S(), o("svg", cd, [...t[0] ||= [s("g", {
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
}), ud = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dd = p({
	name: "lucide-log-out",
	render: function(e, t) {
		return S(), o("svg", ud, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
		}, null, -1)]]);
	}
}), fd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pd = p({
	name: "lucide-menu",
	render: function(e, t) {
		return S(), o("svg", fd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 5h16M4 12h16M4 19h16"
		}, null, -1)]]);
	}
}), md = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hd = p({
	name: "lucide-more-horizontal",
	render: function(e, t) {
		return S(), o("svg", md, [...t[0] ||= [s("g", {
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
}), gd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _d = p({
	name: "lucide-eye",
	render: function(e, t) {
		return S(), o("svg", gd, [...t[0] ||= [s("g", {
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
}), vd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yd = p({
	name: "lucide-eye-off",
	render: function(e, t) {
		return S(), o("svg", vd, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), s("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
	}
}), bd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xd = p({
	name: "lucide-key",
	render: function(e, t) {
		return S(), o("svg", bd, [...t[0] ||= [s("g", {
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
}), Sd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cd = p({
	name: "lucide-trash",
	render: function(e, t) {
		return S(), o("svg", Sd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
		}, null, -1)]]);
	}
}), wd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Td = p({
	name: "lucide-arrow-left",
	render: function(e, t) {
		return S(), o("svg", wd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 19l-7-7l7-7m7 7H5"
		}, null, -1)]]);
	}
}), Ed = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ef = p({
	name: "lucide-arrow-right",
	render: function(e, t) {
		return S(), o("svg", Ed, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7l7 7l-7 7"
		}, null, -1)]]);
	}
}), tf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nf = p({
	name: "lucide-arrow-up",
	render: function(e, t) {
		return S(), o("svg", tf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m5 12l7-7l7 7m-7 7V5"
		}, null, -1)]]);
	}
}), rf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, af = p({
	name: "lucide-arrow-down",
	render: function(e, t) {
		return S(), o("svg", rf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 5v14m7-7l-7 7l-7-7"
		}, null, -1)]]);
	}
}), of = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sf = p({
	name: "lucide-chevron-down",
	render: function(e, t) {
		return S(), o("svg", of, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 9l6 6l6-6"
		}, null, -1)]]);
	}
}), cf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lf = p({
	name: "lucide-chevron-up",
	render: function(e, t) {
		return S(), o("svg", cf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m18 15l-6-6l-6 6"
		}, null, -1)]]);
	}
}), uf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, df = p({
	name: "lucide-chevron-left",
	render: function(e, t) {
		return S(), o("svg", uf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m15 18l-6-6l6-6"
		}, null, -1)]]);
	}
}), ff = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pf = p({
	name: "lucide-chevron-right",
	render: function(e, t) {
		return S(), o("svg", ff, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m9 18l6-6l-6-6"
		}, null, -1)]]);
	}
}), mf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hf = p({
	name: "lucide-chevrons-left",
	render: function(e, t) {
		return S(), o("svg", mf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
		}, null, -1)]]);
	}
}), gf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _f = p({
	name: "lucide-chevrons-right",
	render: function(e, t) {
		return S(), o("svg", gf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
		}, null, -1)]]);
	}
}), vf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yf = p({
	name: "lucide-loader-circle",
	render: function(e, t) {
		return S(), o("svg", vf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 12a9 9 0 1 1-6.219-8.56"
		}, null, -1)]]);
	}
}), bf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xf = p({
	name: "lucide-circle-alert",
	render: function(e, t) {
		return S(), o("svg", bf, [...t[0] ||= [s("g", {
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
}), Sf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cf = p({
	name: "lucide-circle-check",
	render: function(e, t) {
		return S(), o("svg", Sf, [...t[0] ||= [s("g", {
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
}), wf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Tf = p({
	name: "lucide-circle-x",
	render: function(e, t) {
		return S(), o("svg", wf, [...t[0] ||= [s("g", {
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
}), Ef = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ep = p({
	name: "lucide-sun",
	render: function(e, t) {
		return S(), o("svg", Ef, [...t[0] ||= [s("g", {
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
}), tp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, np = p({
	name: "lucide-moon",
	render: function(e, t) {
		return S(), o("svg", tp, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
		}, null, -1)]]);
	}
}), rp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ip = p({
	name: "lucide-monitor",
	render: function(e, t) {
		return S(), o("svg", rp, [...t[0] ||= [s("g", {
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
}), ap = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, op = {
	play: ps,
	pause: hs,
	"skip-back": _s,
	"skip-forward": ys,
	rewind: xs,
	forward: Cs,
	volume: Ts,
	"volume-low": ec,
	mute: nc,
	shuffle: ic,
	repeat: oc,
	"repeat-1": cc,
	"list-music": uc,
	captions: fc,
	"captions-off": mc,
	pip: gc,
	theater: vc,
	fullscreen: bc,
	"fullscreen-exit": Sc,
	expand: wc,
	cast: Ec,
	settings: tl,
	speed: rl,
	film: al,
	image: sl,
	music: ll,
	tv: dl,
	book: pl,
	headphones: hl,
	disc: _l,
	mic: yl,
	video: xl,
	search: Cl,
	filter: Tl,
	calendar: eu,
	sort: nu,
	star: iu,
	list: ou,
	grid: cu,
	backdrop: uu,
	table: fu,
	plus: mu,
	info: gu,
	x: vu,
	check: bu,
	lock: Su,
	bookmark: wu,
	"bookmark-plus": Eu,
	heart: td,
	"thumbs-up": rd,
	"thumbs-down": ad,
	user: sd,
	users: ld,
	"log-out": dd,
	menu: pd,
	more: hd,
	eye: _d,
	"eye-off": yd,
	refresh: Cs,
	key: xd,
	trash: Cd,
	"arrow-left": Td,
	"arrow-right": ef,
	"arrow-up": nf,
	"arrow-down": af,
	"chevron-down": sf,
	"chevron-up": lf,
	"chevron-left": df,
	"chevron-right": pf,
	"chevrons-left": hf,
	"chevrons-right": _f,
	spinner: yf,
	alert: xf,
	"alert-circle": xf,
	success: Cf,
	error: Tf,
	sun: ep,
	moon: np,
	monitor: ip,
	"external-link": p({
		name: "lucide-external-link",
		render: function(e, t) {
			return S(), o("svg", ap, [...t[0] ||= [s("path", {
				fill: "none",
				stroke: "currentColor",
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
				"stroke-width": "2",
				d: "M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
			}, null, -1)]]);
		}
	})
};
Object.keys(op);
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
		let t = e, n = r(() => op[t.name]), a = r(() => t.size === void 0 ? void 0 : typeof t.size == "number" ? `${t.size}px` : t.size);
		return (t, r) => (S(), i(E(n.value), {
			class: "phlix-icon",
			style: v(a.value ? { fontSize: a.value } : void 0),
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
}), sp = ["id"], cp = 8, lp = /*@__PURE__*/ d({
	__name: "Tooltip",
	props: {
		text: {},
		placement: { default: "top" },
		delay: { default: 300 },
		disabled: {
			type: Boolean,
			default: !1
		},
		variant: { default: "inline" }
	},
	setup(e) {
		let t = e, r = M(), i = C(!1), s = C(null), c = C(null), d;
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
		function h() {
			let e = s.value, n = c.value;
			if (!e || !n || (m(n), t.placement === "left" || t.placement === "right")) return;
			let r = p(e);
			if (!r) return;
			let i = r.getBoundingClientRect();
			if (i.width <= 0) return;
			n.style.maxWidth = `${Math.max(0, i.width - 16)}px`, n.style.whiteSpace = "normal";
			let a = n.getBoundingClientRect(), o = a.right - (i.right - cp), l = i.left + cp - a.left, u = 0;
			o > 0 ? u = -o : l > 0 && (u = l), u !== 0 && n.style.setProperty("--phlix-tooltip-shift", `${u}px`);
		}
		function v() {
			t.disabled || (clearTimeout(d), d = setTimeout(() => {
				i.value = !0, f()?.setAttribute("aria-describedby", r), g(h);
			}, t.delay));
		}
		function b() {
			clearTimeout(d), m(c.value), i.value = !1, f()?.removeAttribute("aria-describedby");
		}
		return y(() => clearTimeout(d)), (t, d) => (S(), o("span", {
			ref_key: "wrapEl",
			ref: s,
			class: "phlix-tooltip-wrap",
			onMouseenter: v,
			onMouseleave: b,
			onFocusin: v,
			onFocusout: b,
			onKeydown: z(b, ["esc"])
		}, [T(t.$slots, "default", {}, void 0, !0), u(n, { name: "phlix-tooltip" }, {
			default: L(() => [i.value && (e.text || t.$slots.content) ? (S(), o("span", {
				key: 0,
				id: j(r),
				ref_key: "tipEl",
				ref: c,
				role: "tooltip",
				class: _(["phlix-tooltip", [`phlix-tooltip--${e.placement}`, `phlix-tooltip--${e.variant}`]])
			}, [T(t.$slots, "content", {}, () => [l(k(e.text), 1)], !0)], 10, sp)) : a("", !0)]),
			_: 3
		})], 544));
	}
}), X = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, up = /*#__PURE__*/ X(lp, [["__scopeId", "data-v-3be664c7"]]), dp = ["data-level"], fp = [
	"disabled",
	"aria-label",
	"aria-pressed"
], pp = [
	"disabled",
	"aria-label",
	"aria-pressed"
], mp = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}), f = r(() => d.value >= 0), p = r(() => d.value <= 0), m = r(() => d.value >= 1), h = r(() => d.value === 2), g = r(() => d.value <= -1), v = r(() => d.value === -2);
		function y() {
			if (c.disabled) return;
			let e = d.value <= 0 ? 1 : d.value === 1 ? 2 : 0;
			l("cycle", e), l("update:level", e);
		}
		function b() {
			if (c.disabled) return;
			let e = d.value >= 0 ? -1 : d.value === -1 ? -2 : 0;
			l("cycle", e), l("update:level", e);
		}
		return (t, r) => (S(), o("div", {
			class: "thumb-rating",
			"data-level": d.value
		}, [f.value ? (S(), i(up, {
			key: 0,
			text: j(n)("itemActions.like")
		}, {
			default: L(() => [s("button", {
				type: "button",
				class: _(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": m.value,
					"is-blue": h.value
				}]),
				disabled: e.disabled,
				"aria-label": j(n)("itemActions.like"),
				"aria-pressed": m.value ? "true" : "false",
				onClick: y
			}, [u(Y, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, fp)]),
			_: 1
		}, 8, ["text"])) : a("", !0), p.value ? (S(), i(up, {
			key: 1,
			text: j(n)("itemActions.dislike")
		}, {
			default: L(() => [s("button", {
				type: "button",
				class: _(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": g.value,
					"is-blue": v.value
				}]),
				disabled: e.disabled,
				"aria-label": j(n)("itemActions.dislike"),
				"aria-pressed": g.value ? "true" : "false",
				onClick: b
			}, [u(Y, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, pp)]),
			_: 1
		}, 8, ["text"])) : a("", !0)], 8, dp));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
// src/components/player/format-time.ts
function hp(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function gp(e) {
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
function _p(e) {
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
function vp(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function yp(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function bp(e) {
	let t = C(null), n = C(!1), r = C(null), i = /* @__PURE__ */ new Map();
	function a() {
		return new Ea({ baseUrl: e.apiBase() });
	}
	return {
		data: t,
		loading: n,
		error: r,
		thumbnailAt: function(e) {
			let n = t.value;
			return !n || n.sprite_url === null || n.timeline.length === 0 ? null : function(e, t, n) {
				let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
				return {
					url: e,
					x: r / 5 * 100,
					y: a > 1 ? i / (a - 1) * 100 : 0
				};
			}(n.sprite_url, vp(n.timeline, e), n.timeline.length);
		},
		fetch: async function(o, s) {
			if (i.has(o)) {
				t.value = i.get(o) ?? null;
				return;
			}
			let c = function(e, t) {
				return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
			}(s, e.signal);
			if (!c?.aborted) {
				n.value = !0, r.value = null;
				try {
					let e = a(), n = gp(await e.getTrickplay(o, c));
					if (n.spriteUrl === null || n.timelineUrl === null) {
						let e = {
							sprite_url: null,
							timeline: []
						};
						i.set(o, e), t.value = e;
						return;
					}
					let r = _p(await e.get(n.timelineUrl, void 0, c)), s = {
						sprite_url: n.spriteUrl,
						timeline: r
					};
					i.set(o, s), t.value = s;
				} catch (e) {
					if (yp(e)) return;
					i.set(o, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
				} finally {
					n.value = !1;
				}
			}
		},
		reset: function() {
			t.value = null, n.value = !1, r.value = null, i.clear();
		}
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var xp = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], Sp = { class: "scrubber__track" }, Cp = ["title"], wp = { class: "scrubber__time numeric" }, Tp = 1600, Ep = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let { t: c } = J(), l = t, u = i, d = C(null), f = C(!1), p = C(!1), m = C(0), h = C(0), g = C(null), b = null, x = (e) => Math.min(1, Math.max(0, e));
		function T() {
			b !== null && (clearTimeout(b), b = null), g.value = null;
		}
		y(T);
		let E = r(() => f.value ? m.value : l.duration > 0 ? x(l.position / l.duration) : 0), D = r(() => l.duration > 0 ? x(l.buffered / l.duration) : 0), O = r(() => (f.value || p.value || g.value !== null) && l.duration > 0), A = r(() => f.value ? m.value : p.value ? h.value : g.value ?? 0), M = r(() => A.value * l.duration), N = r(() => O.value ? l.thumbnailAt?.(M.value) ?? null : null), P = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, F = r(() => {
			let e = N.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: P(e) } : {
				backgroundImage: P(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), I = r(() => `${Math.min(96, Math.max(4, A.value * 100))}%`), L = r(() => l.duration > 0 ? l.chapters.filter((e) => e.start > 0 && e.start < l.duration).map((e) => ({
			...e,
			ratio: e.start / l.duration
		})) : []);
		function R(e) {
			let t = d.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : x((e.clientX - n.left) / n.width);
		}
		function z(e) {
			if (l.duration <= 0) return;
			T(), f.value = !0;
			try {
				d.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = R(e);
			m.value = t, u("scrub-start"), e.preventDefault();
		}
		function B(e) {
			let t = R(e);
			h.value = t, f.value && (m.value = t);
		}
		function ee(e) {
			if (f.value) {
				f.value = !1;
				try {
					d.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				u("seek", m.value * l.duration), u("scrub-end");
			}
		}
		function V() {
			T(), p.value = !0;
		}
		function te() {
			p.value = !1;
		}
		function H(e) {
			let t = l.duration, n;
			if (!(t <= 0)) {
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
				u("seek", n), function(e) {
					g.value = x(e), b !== null && clearTimeout(b), b = setTimeout(() => {
						b = null, g.value = null;
					}, Tp);
				}(n / t), e.preventDefault();
			}
		}
		return n({
			playedRatio: E,
			previewActive: O
		}), (n, r) => (S(), o("div", {
			ref_key: "trackEl",
			ref: d,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(t.duration),
			"aria-valuenow": Math.round(t.position),
			"aria-valuetext": j(hp)(t.position),
			"aria-label": j(c)("player.seek"),
			onPointerdown: z,
			onPointermove: B,
			onPointerup: ee,
			onPointercancel: ee,
			onPointerenter: V,
			onPointerleave: te,
			onKeydown: H
		}, [s("div", Sp, [
			s("div", {
				class: "scrubber__buffered",
				style: v({ transform: `scaleX(${D.value})` })
			}, null, 4),
			s("div", {
				class: "scrubber__played",
				style: v({ transform: `scaleX(${E.value})` })
			}, null, 4),
			(S(!0), o(e, null, w(L.value, (e, t) => (S(), o("span", {
				key: t,
				class: "scrubber__tick",
				style: v({ left: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, Cp))), 128)),
			s("div", {
				class: _(["scrubber__head", { "is-dragging": f.value }]),
				style: v({ left: `${E.value * 100}%` })
			}, null, 6)
		]), O.value ? (S(), o("div", {
			key: 0,
			class: "scrubber__preview",
			style: v({ left: I.value }),
			"aria-hidden": "true"
		}, [N.value ? (S(), o("div", {
			key: 0,
			class: "scrubber__thumb",
			style: v(F.value)
		}, null, 4)) : a("", !0), s("span", wp, k(j(hp)(M.value)), 1)], 4)) : a("", !0)], 40, xp));
	}
}), [["__scopeId", "data-v-8a2e1bc6"]]), em = "phlix-bandwidth-estimate";
function tm(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function nm() {
	try {
		let e = localStorage.getItem(em);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? tm(t) : 0;
	} catch {
		return 0;
	}
}
function rm(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(em, String(e));
	} catch {}
}
function im(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function am(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var om = /* @__PURE__ */ new Set();
async function sm(e, t, n = {}) {
	if (typeof MediaSource > "u" && im(e)) {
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
		let i = nm(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: function() {
				try {
					return st().audioQualityMinAutoBitrate();
				} catch {
					return ye(void 0);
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
		}), o = {
			hls: a,
			interval: null
		};
		om.add(o), o.interval = setInterval(() => function(e) {
			om.has(e) && rm(e.hls.bandwidthEstimate);
		}(o), 3e4);
		function s() {
			om.has(o) && (u(), rm(a.bandwidthEstimate), om.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return c ||= a.levels.map((e, t) => ({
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
				return l ||= (a.audioTracks ?? []).map((e, t) => ({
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
				return d.push(e), () => {
					let t = d.indexOf(e);
					t >= 0 && d.splice(t, 1);
				};
			},
			hasAudio() {
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => am(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/components/player/transcode.ts
var cm = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function lm(e, t) {
	return typeof e == "string" && cm.has(e) ? e : t;
}
var um = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function dm(e, t = "") {
	return typeof e == "string" ? e : t;
}
function fm(e) {
	return e === !0 || e === "true" || e === 1;
}
function pm(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function mm(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = dm(e.url ?? e.src);
		r !== "" && t.push({
			index: pm(e.index),
			language: dm(e.language ?? e.lang ?? e.srclang),
			label: dm(e.label),
			default: fm(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function hm(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = pm(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: dm(e.id),
			label: dm(e.label),
			height: r,
			width: pm(e.width),
			bitrate: pm(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function gm(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var _m = .7, vm = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], ym = 1e7, bm = "mobile-low";
function xm(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * _m;
	}(e);
	if (t === void 0 || t >= ym) return;
	let n = bm;
	for (let [e, r] of vm) r <= t && (n = e);
	return n;
}
function Sm(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function Cm(e) {
	let t = e ?? {};
	return {
		jobId: dm(t.job_id ?? t.jobId),
		masterUrl: dm(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: lm(t.status, "running"),
		reused: fm(t.reused),
		subtitles: mm(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: hm(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function wm(e) {
	let t = e ?? {};
	return {
		jobId: dm(t.job_id ?? t.jobId),
		status: lm(t.status, "running"),
		playlistReady: fm(t.playlist_ready ?? t.playlistReady),
		progress: pm(t.progress),
		masterUrl: dm(t.master_url ?? t.masterUrl),
		subtitles: mm(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: hm(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function Tm(e) {
	return e.playlistReady || e.status === "completed";
}
function Em(e) {
	return um.has(e);
}
function eh(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var th = "_master.m3u8", nh = 5e3;
function rh(e) {
	let t = C("idle"), n = C(0), r = C([]), i = C([]), a = C(-1), o = C(!0), s = C(null), c = C(null), l = C([]), u = C(-1), d = C(!1), f = C(null), p = C(null);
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
			...e.url ? { url: eh(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: eh(n, e.playlistUrl) } : {}
		}));
		I = r, c.value = r;
	}
	function b(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: eh(n, e.url)
		}));
	}
	let x = e.attach ?? sm, S = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, S))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? ih, A = e.probeRungPlaylist ?? ((e, t) => oh(e, k, t)), j = null, M = null, N = null, P = null, F = !1, I = [], L = 0, R = null, z = null, B = 0;
	function ee() {
		return e.client ?? new Ea({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function V() {
		if (F = !0, L++, R) {
			try {
				R.abort();
			} catch {}
			R = null;
		}
		if (z &&= (z.abort(), null), M) {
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
		setLevel: function(e) {
			j && (j.setCurrentLevel(e === "auto" ? -1 : e), m());
		},
		setNextLevel: function(e) {
			j && (j.setNextLevel(e === "auto" ? -1 : e), m());
		},
		setAudioTrack: function(e) {
			j && (j.setAudioTrack(e), g());
		},
		jobId: f,
		masterUrl: p,
		loadVariantPlaylist: function(e) {
			if (!j || !p.value) return;
			let t = I.find((t) => t.id === e), n = t?.playlistUrl ?? function(e, t) {
				let [n, r] = ah(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${th}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = ah(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
			}(p.value, e), l = ++L;
			if (R) try {
				R.abort();
			} catch {}
			let u = new AbortController();
			R = u;
			let d = !1, f, m = new Promise((e) => {
				f = setTimeout(() => {
					d = !0;
					try {
						u.abort();
					} catch {}
					e(null);
				}, nh);
			});
			(async () => {
				let t;
				try {
					let e = await Promise.race([A(n, u.signal), m]);
					t = e === null ? "unknown" : e;
				} catch {
					t = "unknown";
				} finally {
					f !== void 0 && clearTimeout(f);
				}
				if (F || l !== L || !j) return;
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${nh} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
				let p = i.value, g = a.value, _ = o.value, v = s.value, y = c.value;
				try {
					t === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h();
				} catch (l) {
					console.error(`[phlix-ui] pinned-quality switch to rung "${e}" failed to load (${t === "absent" ? r : n}): ${String(l)} — the previous stream keeps playing and its quality state is restored.`), i.value = p, a.value = g, o.value = _, s.value = v, c.value = y;
				}
			})();
		},
		start: async function(i, a, o, s) {
			V(), F = !1;
			let c = ++B, l = () => F || c !== B;
			z = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h(), v();
			try {
				let r = ee(), c = Cm(await r.post(gm(a, o), void 0, z.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				b(c.subtitles), y(c.variants), f.value = c.jobId, p.value = eh(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					let e;
					try {
						e = await r.get(Sm(c.jobId), void 0, z.signal);
					} catch {
						if (l()) return;
						if ((d += 1) >= D) throw Error(`transcode status poll failed ${d} times in a row`);
						if (await T(O * 2 ** (d - 1)), l()) return;
						continue;
					}
					if (l()) return;
					let t = wm(e);
					if (d = 0, n.value = t.progress, b(t.subtitles), y(t.variants), Em(t.status)) throw Error(`transcode ${t.status}`);
					if (Tm(t)) {
						u = !0;
						break;
					}
					if (await T(S), l()) return;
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
					let e = xt();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch {
				l() || (t.value = "error");
			}
		},
		cleanup: V,
		reset: function() {
			V(), t.value = "idle", n.value = 0, r.value = [], h(), v();
			try {
				xt().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function ih() {
	try {
		return wi().getAccessToken();
	} catch {
		return null;
	}
}
function ah(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function oh(e, t, n) {
	try {
		let r = t(), i = await fetch(e, {
			method: "HEAD",
			headers: r ? { Authorization: `Bearer ${r}` } : void 0,
			signal: n
		});
		return i.status === 404 ? "absent" : i.ok ? "available" : "unknown";
	} catch {
		return "unknown";
	}
}
// src/components/ui/IconButton.vue?vue&type=script&setup=true&lang.ts
var sh = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], ch = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let t = e, n = C(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function i(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let a = null;
		return b(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", i, !0), a = e);
		}), y(() => {
			a?.removeEventListener("submit", i, !0), a = null;
		}), (t, i) => (S(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: _(["phlix-iconbtn", [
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
			class: _({ "phlix-iconbtn__spin": e.loading })
		}, null, 8, ["name", "class"])], 10, sh));
	}
}), [["__scopeId", "data-v-ff7a9a38"]]), lh = function() {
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
}(), uh = /* @__PURE__ */ new Set(), dh = "data-focus-trap", fh = "data-phlix-overlay-close", ph = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", mh = 0, hh = "";
function gh() {
	mh !== 0 && --mh === 0 && (document.body.style.overflow = hh);
}
var _h = lh;
function vh() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = yh();
	return t && document.contains(t) ? t : null;
}
function yh() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return 1e400;
		let n = Number(t);
		return Number.isFinite(n) ? n : 1e400;
	}, t = Array.from(uh).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function bh(e, t) {
	let n = getComputedStyle(e);
	if (n.visibility === "hidden" || n.visibility === "collapse") return !0;
	let r = t.get(e);
	if (r !== void 0) return r;
	if (n.display === "none") return t.set(e, !0), !0;
	let i = !1, a = [];
	for (let n = e.parentElement; n !== null; n = n.parentElement) {
		let e = t.get(n);
		if (e !== void 0) {
			i = e;
			break;
		}
		if (a.push(n), getComputedStyle(n).display === "none") {
			i = !0;
			break;
		}
	}
	for (let e of a) t.set(e, i);
	return t.set(e, i), i;
}
function xh(e) {
	let t = /* @__PURE__ */ new Map();
	return Array.from(e.querySelectorAll(ph)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !bh(e, t));
}
function Sh(e, t) {
	let n = typeof t == "function" ? t() : t;
	if (n == null) return null;
	if (typeof n == "string") {
		let t = n.trim(), r;
		if (t === "") return null;
		try {
			r = e.querySelector(t);
		} catch {
			return null;
		}
		return r && e.contains(r) ? r : null;
	}
	return e.contains(n) ? n : null;
}
var Ch = /* @__PURE__ */ new Set();
function wh() {
	let e = null;
	for (let t of Ch) e = t;
	return e;
}
function Th(e) {
	let t = [];
	for (; _h.depth() > 0;) {
		let n = _h.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) _h.push(t[e]);
}
function Eh(e, t, n = {}) {
	let r = n.lockScroll ?? !0, i = null, a = null, o = !1, s = !1;
	function c() {
		s && (s = !1, a !== null && Ch.delete(a), Th(a));
	}
	function l(r) {
		if (!t.value || !e.value || _h.depth() > 0 && !(a !== null && _h.isTop(a))) return;
		if (r.key === "Escape") {
			n.onEscape?.() && r.preventDefault();
			return;
		}
		if (r.key !== "Tab") return;
		let i = function() {
			let t = e.value;
			return t ? xh(t) : [];
		}();
		if (i.length === 0) {
			r.preventDefault(), e.value.focus();
			return;
		}
		let o = i[0], s = i[i.length - 1], c = document.activeElement;
		e.value.contains(c) ? r.shiftKey && c === o ? (r.preventDefault(), s.focus()) : !r.shiftKey && c === s && (r.preventDefault(), o.focus()) : (r.preventDefault(), o.focus());
	}
	function u() {
		s ||= (i = document.activeElement, a = {
			opener: i,
			container: e
		}, _h.push(a), Ch.add(a), !0), e.value?.setAttribute(dh, ""), r && (mh === 0 && (hh = document.body.style.overflow, document.body.style.overflow = "hidden"), mh++, o = !0), document.addEventListener("keydown", l, !0), g(() => {
			e.value?.setAttribute(dh, "");
			let t = e.value;
			t && (function(e, t) {
				var n;
				let r = Sh(e, t), i = r ?? (n = xh(e)).find((e) => !e.hasAttribute("data-phlix-overlay-close")) ?? n[0] ?? null;
				return r && !r.matches(ph) && r.setAttribute("tabindex", "-1"), i;
			}(t, n.initialFocus?.()) ?? t).focus();
		});
	}
	function d() {
		e.value?.removeAttribute(dh), document.removeEventListener("keydown", l, !0), o &&= (gh(), !1);
		let t = s, n = t && a !== null && _h.isTop(a);
		if (c(), a = null, !t) {
			i = null;
			return;
		}
		let r = document.activeElement;
		if (!n && _h.depth() > 0) {
			let e = wh()?.container.value ?? null;
			e && !e.contains(r) && (xh(e)[0] ?? e).focus?.();
		} else if (i && i !== document.body && document.contains(i)) i.focus?.();
		else if (_h.depth() === 0) {
			let e = i !== null && !document.contains(i), t = !r || r === document.body || r === document.documentElement;
			(e || t) && vh()?.focus?.();
		}
		i = null;
	}
	I(t, (e) => e ? u() : d(), { immediate: !0 }), y(() => {
		e.value?.removeAttribute(dh), document.removeEventListener("keydown", l, !0), o &&= (gh(), !1), c();
	});
}
function eg(e, t) {
	let n = null, r = null;
	function i() {
		if (n !== null) return;
		n = {
			opener: document.activeElement,
			container: e
		}, _h.push(n), Ch.add(n);
		let t = e.value;
		t && (r = t, t.setAttribute(dh, "")), g(() => {
			if (n === null) return;
			let t = e.value ?? r;
			t && (r = t, t.setAttribute(dh, ""));
		});
	}
	function a() {
		(r ?? e.value)?.removeAttribute(dh), r = null, n !== null && Ch.delete(n), Th(n), n = null;
	}
	I(t, (e) => e ? i() : a(), { immediate: !0 }), y(a);
}
// src/components/player/shortcuts.ts
var tg = [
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
], ng = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Enter"
];
function rg() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches;
}
function ig(e = tg, t = rg()) {
	if (t) return e;
	let n = [];
	for (let t of e) {
		let e = t.keys.filter((e) => ng.includes(e));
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
var ag = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, og = {
	ArrowLeft: "player.arrowLeft",
	ArrowRight: "player.arrowRight",
	ArrowUp: "player.arrowUp",
	ArrowDown: "player.arrowDown"
}, sg = mi();
function cg(e, t) {
	let n = og[e];
	return n ? (t ?? sg)(n) : e;
}
var lg = {
	get ArrowLeft() {
		return cg("ArrowLeft");
	},
	get ArrowRight() {
		return cg("ArrowRight");
	},
	get ArrowUp() {
		return cg("ArrowUp");
	},
	get ArrowDown() {
		return cg("ArrowDown");
	}
};
function ug(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
}
function dg(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	if (n === "input" || n === "textarea" || n === "select" || t.isContentEditable) return !0;
	let r = t.getAttribute?.("role");
	return r === "textbox" || r === "searchbox";
}
function fg(e) {
	return e.ctrlKey || e.metaKey || e.altKey || dg(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function pg(e, t) {
	switch (e.key) {
		case " ":
		case "Enter": return !ug(e.target) && (t.playPause(), !0);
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
function mg(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || dg(n.target) || pg(n, e) && n.preventDefault();
	}
	b(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), y(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var hg = ["aria-label"], gg = { class: "shortcuts__head" }, _g = { class: "shortcuts__title" }, vg = { class: "shortcuts__grid" }, yg = { class: "shortcuts__keys" }, bg = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, xg = {
	key: 1,
	class: "shortcuts__key"
}, Sg = { class: "shortcuts__label" }, Cg = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => tg }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let r = t, c = n, { t: d } = J(), f = C(null);
		return Eh(f, A(r, "open"), {
			lockScroll: !1,
			onEscape: () => (c("close"), !0)
		}), (n, r) => t.open ? (S(), o("div", {
			key: 0,
			class: "shortcuts",
			onClick: r[1] ||= B((e) => c("close"), ["self"])
		}, [s("div", {
			ref_key: "panelEl",
			ref: f,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": j(d)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [s("div", gg, [s("h3", _g, k(j(d)("player.keyboard")), 1), u(ch, {
			name: "x",
			label: j(d)("common.close"),
			size: "sm",
			onClick: r[0] ||= (e) => c("close")
		}, null, 8, ["label"])]), s("ul", vg, [(S(!0), o(e, null, w(t.shortcuts, (t) => (S(), o("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [s("span", yg, [(S(!0), o(e, null, w(t.keys, (t, n) => (S(), o(e, { key: n }, [t === "–" ? (S(), o("span", bg, "–")) : (S(), o("kbd", xg, [j(ag)[t] ? (S(), i(Y, {
			key: 0,
			name: j(ag)[t],
			label: j(lg)[t] ?? t
		}, null, 8, ["name", "label"])) : (S(), o(e, { key: 1 }, [l(k(t), 1)], 64))]))], 64))), 128))]), s("span", Sg, k(t.label), 1)]))), 128))])], 8, hg)])) : a("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), wg = [
	"tabindex",
	"aria-label",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], Tg = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let n = e, i = t, a = C(null), c = C(!1), l = r(() => {
			let e = n.max - n.min || 1;
			return Math.min(100, Math.max(0, (n.modelValue - n.min) / e * 100));
		}), u = r(() => n.formatValue ? n.formatValue(n.modelValue) : String(n.modelValue));
		function d(e, t = !1) {
			let r = function(e) {
				let t = Math.min(n.max, Math.max(n.min, e)), r = Math.round((t - n.min) / n.step), i = n.min + r * n.step;
				return Math.round(i * 1e6) / 1e6;
			}(e);
			return r !== n.modelValue && (i("update:modelValue", r), t && i("change", r), !0);
		}
		function f(e) {
			let t = a.value;
			if (!t) return n.modelValue;
			let r = t.getBoundingClientRect(), i = r.width ? (e - r.left) / r.width : 0;
			return n.min + i * (n.max - n.min);
		}
		function p(e) {
			if (n.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), c.value = !0, d(f(e.clientX));
		}
		function m(e) {
			c.value && d(f(e.clientX));
		}
		function h(e) {
			if (!c.value) return;
			c.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			i("change", n.modelValue);
		}
		function g(e) {
			if (n.disabled) return;
			let t = (n.max - n.min) / 10, r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					r = d(n.modelValue + n.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					r = d(n.modelValue - n.step, !0);
					break;
				case "PageUp":
					r = d(n.modelValue + t, !0);
					break;
				case "PageDown":
					r = d(n.modelValue - t, !0);
					break;
				case "Home":
					r = d(n.min, !0);
					break;
				case "End":
					r = d(n.max, !0);
					break;
				default: r = !1;
			}
			r && e.preventDefault();
		}
		return (t, n) => (S(), o("div", {
			class: _(["phlix-slider", { "is-disabled": e.disabled }]),
			role: "slider",
			tabindex: e.disabled ? -1 : 0,
			"aria-label": e.label,
			"aria-valuemin": e.min,
			"aria-valuemax": e.max,
			"aria-valuenow": e.modelValue,
			"aria-valuetext": u.value,
			"aria-disabled": e.disabled || void 0,
			"aria-orientation": "horizontal",
			onKeydown: g
		}, [s("div", {
			ref_key: "trackEl",
			ref: a,
			class: "phlix-slider__track",
			onPointerdown: p,
			onPointermove: m,
			onPointerup: h,
			onPointercancel: h
		}, [s("div", {
			class: "phlix-slider__fill",
			style: v({ width: l.value + "%" })
		}, null, 4), s("div", {
			class: "phlix-slider__thumb",
			style: v({ left: l.value + "%" })
		}, null, 4)], 544)], 42, wg));
	}
}), [["__scopeId", "data-v-95fe5f1c"]]), Eg = { class: "volume" }, e_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "VolumeControl",
	setup(e) {
		let t = xt(), n = st(), { t: i } = J(), a = r(() => t.muted ? 0 : t.volume), s = r(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function c(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return I(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (S(), o("div", Eg, [u(ch, {
			name: s.value,
			label: j(t).muted ? j(i)("player.unmute") : j(i)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => j(t).toggleMute()
		}, null, 8, ["name", "label"]), u(Tg, {
			class: "volume__slider",
			"model-value": a.value,
			min: 0,
			max: 1,
			step: .05,
			label: j(i)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": c
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]);
function t_(e, t, n) {
	let r = e.length;
	if (r === 0) return -1;
	let i = t;
	for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
	return t;
}
function n_(e, t) {
	if (t === "first") return t_(e, -1, 1);
	for (let t = e.length - 1; t >= 0; t--) if (!e[t]?.disabled) return t;
	return -1;
}
// src/components/ui/useAnchoredPlacement.ts
var r_ = 8;
function i_(e, t, n, r, i, a) {
	let o = i - e.bottom, s = o < n + a && e.top > o, c = e.left;
	c + t > r - r_ && (c = r - t - r_), c < r_ && (c = r_);
	let l = s ? Math.max(r_, e.top - n - a) : e.bottom + a;
	return {
		left: Math.round(c),
		top: Math.round(l),
		flipped: s
	};
}
function a_(e, t, n, r) {
	let i = C(!1), a = C({});
	function o() {
		if (!e.value) return;
		let r = i_(e.value.getBoundingClientRect(), t.value?.offsetWidth ?? n.fallbackWidth, t.value?.offsetHeight ?? n.fallbackHeight, window.innerWidth, window.innerHeight, n.gap);
		i.value = r.flipped, a.value = {
			left: `${r.left}px`,
			top: `${r.top}px`
		};
	}
	let s = !1;
	function c() {
		s && (s = !1, window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o));
	}
	return I(r, (e) => e ? (s || (s = !0, window.addEventListener("scroll", o, !0), window.addEventListener("resize", o)), void 0) : c(), { immediate: !0 }), y(c), {
		flipped: i,
		style: a,
		updatePosition: o
	};
}
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var o_ = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], s_ = ["id", "aria-label"], c_ = {
	key: 0,
	class: "phlix-select__empty",
	role: "presentation"
}, l_ = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], u_ = { class: "phlix-select__check" }, d_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let f = n, { t: p } = J(), m = d, h = r(() => f.options.map((e) => typeof e == "object" ? e : {
			value: e,
			label: String(e)
		})), b = M(), x = C(!1), T = C(-1), E = C(null), D = C(null), O = C(null), A = "", P, F = N(n, "open"), L = r(() => h.value.findIndex((e) => e.value === f.modelValue));
		I(F, (e) => {
			e && !x.value ? ne() : !e && x.value && re();
		}, { immediate: !0 });
		let R = r(() => h.value[L.value]?.label ?? ""), z = r(() => T.value >= 0 ? `${b}-opt-${T.value}` : void 0), { flipped: B, style: ee, updatePosition: V } = a_(D, O, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, x);
		c({
			toggleMenu: function() {
				x.value ? re() : ne();
			},
			flipped: B
		});
		let te = C(""), H = r(() => te.value ? {
			...ee.value,
			minWidth: te.value
		} : ee.value);
		eg(O, x);
		function ne() {
			f.disabled || x.value || (x.value = !0, F.value = !0, T.value = L.value >= 0 ? L.value : n_(h.value, "first"), g(() => {
				let e = D.value?.getBoundingClientRect();
				e && (te.value = `${e.width}px`), V(), oe();
			}));
		}
		function re() {
			x.value = !1, F.value = !1;
		}
		function ie(e) {
			let t = h.value[e];
			t && !t.disabled && (t.value !== f.modelValue && (m("update:modelValue", t.value), m("change", t.value)), re(), D.value?.focus());
		}
		function ae(e) {
			T.value = t_(h.value, T.value, e), g(oe);
		}
		function oe() {
			(O.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function se(e) {
			if (!f.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!x.value) {
						e.preventDefault(), ne();
						break;
					}
					let t = e.key === "ArrowDown";
					if (h.value.length === 0 || T.value < 0 || T.value === n_(h.value, t ? "last" : "first")) {
						re();
						break;
					}
					e.preventDefault(), ae(t ? 1 : -1);
					break;
				}
				case "Home":
					x.value && (e.preventDefault(), T.value = n_(h.value, "first"), g(oe));
					break;
				case "End":
					x.value && (e.preventDefault(), T.value = n_(h.value, "last"), g(oe));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), x.value && T.value >= 0 ? ie(T.value) : ne();
					break;
				case "Escape":
					x.value ? (e.preventDefault(), re()) : (e.preventDefault(), D.value?.focus());
					break;
				case "Tab":
					re();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || ce(e.key);
			}
		}
		function ce(e) {
			x.value || ne(), A += e.toLowerCase(), clearTimeout(P), P = setTimeout(() => A = "", 600);
			let t = h.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(A));
			t < 0 ? A = "" : (T.value = t, g(oe));
		}
		function le(e) {
			if (!x.value) return;
			let t = e.target instanceof Node ? e.target : null;
			E.value?.contains(t) || O.value?.contains(t) || re();
		}
		return I(x, (e) => {
			e ? document.addEventListener("pointerdown", le, !0) : document.removeEventListener("pointerdown", le, !0);
		}), y(() => {
			document.removeEventListener("pointerdown", le, !0), clearTimeout(P);
		}), (r, c) => (S(), o("div", {
			ref_key: "rootEl",
			ref: E,
			class: _(["phlix-select", {
				"is-open": x.value,
				"is-disabled": n.disabled,
				"is-glass": n.tone === "glass"
			}])
		}, [s("button", {
			ref_key: "triggerEl",
			ref: D,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": x.value,
			"aria-controls": x.value ? `${j(b)}-list` : void 0,
			"aria-activedescendant": x.value ? z.value : void 0,
			"aria-label": n.label,
			disabled: n.disabled,
			onClick: c[0] ||= (e) => x.value ? re() : ne(),
			onKeydown: se
		}, [s("span", { class: _(["phlix-select__value", { "is-placeholder": L.value < 0 }]) }, k(L.value >= 0 ? R.value : n.placeholder ?? j(p)("common.selectPlaceholder")), 3), u(Y, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, o_), (S(), i(t, { to: "body" }, [x.value ? (S(), o("ul", {
			key: 0,
			id: `${j(b)}-list`,
			ref_key: "listEl",
			ref: O,
			class: _(["phlix-select__list", {
				"is-flipped": j(B),
				"is-glass": n.tone === "glass"
			}]),
			style: v(H.value),
			role: "listbox",
			"aria-label": n.label
		}, [h.value.length === 0 ? (S(), o("li", c_, k(j(p)("common.noOptions")), 1)) : a("", !0), (S(!0), o(e, null, w(h.value, (e, t) => (S(), o("li", {
			id: `${j(b)}-opt-${t}`,
			key: e.value,
			class: _(["phlix-select__option", {
				"is-active": t === T.value,
				"is-disabled": e.disabled
			}]),
			role: "option",
			"aria-selected": e.value === n.modelValue,
			"aria-disabled": e.disabled || void 0,
			onClick: (e) => ie(t),
			onPointermove: (n) => !e.disabled && (T.value = t)
		}, [s("span", u_, [e.value === n.modelValue ? (S(), i(Y, {
			key: 0,
			name: "check"
		})) : a("", !0)]), l(" " + k(e.label), 1)], 42, l_))), 128))], 14, s_)) : a("", !0)]))], 2));
	}
}), [["__scopeId", "data-v-9896706b"]]), f_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		], n = xt(), { t: a } = J(), o = r(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (S(), i(d_, {
			class: "speed-menu",
			tone: "glass",
			"model-value": j(n).rate,
			options: o.value,
			label: j(a)("player.playbackSpeed"),
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), p_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let o = e, s = N(e, "open"), c = C(null), l = n, u = xt(), d = st(), { t: f } = J(), p = r(() => pe(o.levels)), m = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = de(r.height);
				e.has(i) || n && me(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: fe(r.height)
				}));
			}
			return t;
		}), h = r(() => p.value.length >= 2 ? p.value : m.value), g = r(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = r(() => he(o.levels, g.value)), v = r(() => g.value && _.value >= 0 ? {
			value: ue,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = r(() => h.value.length >= 2), b = r(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: fe(o.activeHeight) })), x = r(() => [
			{
				value: le,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), w = r(() => o.autoEnabled ? le : v.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? ue : _e(o.levels, o.currentLevel));
		function T(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : me(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => y.value || s.value ? (S(), i(d_, {
			key: 0,
			ref_key: "selectRef",
			ref: c,
			class: "quality-menu",
			tone: "glass",
			"model-value": w.value,
			options: x.value,
			label: j(f)("player.quality"),
			open: s.value,
			"onUpdate:open": t[0] ||= (e) => s.value = e,
			"onUpdate:modelValue": T
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]);
// src/components/player/captions.ts
function m_(e) {
	if (!e) return [];
	let t = typeof e.length == "number" ? e.length : 0, n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r];
		t != null && n.push(t);
	}
	return n;
}
function h_(e) {
	return e.kind === "subtitles" || e.kind === "captions";
}
function g_(e) {
	return e.uid ?? e.language;
}
function __(e, t, n) {
	let r = n(e[t], t), i = 0;
	for (let a = 0; a <= t; a++) n(e[a], a) === r && (i += 1);
	return i > 1 ? `${r}#${i}` : r;
}
function v_(e, t) {
	return __(e, t, (e, t) => e.language || e.id || e.label || `track-${t}`);
}
function y_(e, t) {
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
function b_(e) {
	if (!e) return [];
	let t = m_(e.textTracks).filter(h_);
	return t.map((e, n) => {
		let r = v_(t, n);
		return {
			index: n,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || y_(e.language) || `Track ${n + 1}`,
			kind: e.kind,
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function x_(e) {
	let t = e?.audioTracks;
	if (!t) return [];
	let n = m_(t);
	return n.map((e, t) => {
		let r = function(e, t) {
			return __(e, t, (e, t) => e.language || e.id || `audio-${t}`);
		}(n, t);
		return {
			index: t,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || y_(e.language) || `Audio ${t + 1}`,
			kind: "audio",
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function S_(e, t) {
	if (!e || t == null) return null;
	let n = m_(e.textTracks).filter(h_);
	return n.find((e, r) => v_(n, r) === t) ?? null;
}
function C_(e, t) {
	return S_(e, t) != null;
}
function w_(e, t) {
	if (!e) return;
	let n = m_(e.textTracks).filter(h_);
	n.forEach((e, r) => {
		try {
			e.mode = v_(n, r) === t ? "hidden" : "disabled";
		} catch {}
	});
}
function T_(e, t) {
	m_(e?.audioTracks).forEach((e, n) => {
		try {
			e.enabled = n === t;
		} catch {}
	});
}
function E_(e) {
	return m_(e?.audioTracks).findIndex((e) => e.enabled);
}
var e1 = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0",
	lrm: "‎",
	rlm: "‏"
};
function t1(e) {
	return e.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (e, t) => {
		if (t[0] === "#") {
			let n = t[1]?.toLowerCase() === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
			return Number.isFinite(n) && function(e) {
				try {
					return e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
				} catch {
					return "";
				}
			}(n) || e;
		}
		let n = t.toLowerCase();
		return Object.prototype.hasOwnProperty.call(e1, n) ? e1[n] : e;
	});
}
function n1(e) {
	return e ? e.replace(/<[^>]*>/g, "").split(/\r?\n/).map((e) => t1(e).trim()).filter((e) => e.length > 0) : [];
}
function r1(e) {
	if (!e) return [];
	let t = m_(e.activeCues), n = [];
	for (let e of t) n.push(...n1(e.text));
	return n;
}
function i1(e, t) {
	if (!e || !Number.isFinite(t)) return [];
	let n = m_(e.cues), r = [];
	for (let e of n) {
		let { start: n, end: i } = e;
		typeof n == "number" && typeof i == "number" && n <= t && t < i && r.push(...n1(e.text));
	}
	return r;
}
var a1 = {
	sm: .75,
	md: 1,
	lg: 1.35,
	xl: 1.75
};
function o1(e, t) {
	return {
		value: e,
		label: di.player[t],
		key: `player.${t}`
	};
}
var s1 = [
	o1("sm", "captionSizeSmall"),
	o1("md", "captionSizeMedium"),
	o1("lg", "captionSizeLarge"),
	o1("xl", "captionSizeExtraLarge")
], c1 = [
	o1("#ffffff", "captionColorWhite"),
	o1("#ffd400", "captionColorYellow"),
	o1("#66e0ff", "captionColorCyan"),
	o1("#7cff7c", "captionColorGreen")
], l1 = [
	{
		value: "none",
		label: di.player.off,
		key: "player.off"
	},
	o1("semi", "captionBackgroundSemi"),
	o1("solid", "captionBackgroundSolid")
], u1 = [
	o1("none", "captionEdgeNone"),
	o1("drop-shadow", "captionEdgeDropShadow"),
	o1("outline", "captionEdgeOutline"),
	o1("raised", "captionEdgeRaised")
];
function d1(e, t) {
	return e.map((e) => ({
		value: e.value,
		label: t(e.key)
	}));
}
function f1(e, t, n) {
	if (e.labelKind === "generated") return t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	if (e.labelKind === "language") {
		let r = e.trackLanguage ?? e.language;
		return e.language === r ? y_(r, n) || e.label : t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	}
	return e.label;
}
function p1(e) {
	switch (e) {
		case "semi": return "rgba(0, 0, 0, 0.6)";
		case "solid": return "#000000";
		default: return "transparent";
	}
}
function m1(e) {
	switch (e) {
		case "drop-shadow": return "0 2px 6px rgba(0, 0, 0, 0.85)";
		case "outline": return "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 3px rgba(0, 0, 0, 0.9)";
		case "raised": return "1px 1px 0 rgba(0, 0, 0, 0.9), 2px 2px 3px rgba(0, 0, 0, 0.6)";
		default: return "none";
	}
}
function h1(e) {
	return {
		"--cap-scale": String(a1[e.size] ?? 1),
		"--cap-color": typeof e.textColor == "string" && ce(e.textColor) ? e.textColor : be.textColor,
		"--cap-bg": p1(e.background),
		"--cap-pad": e.background === "none" ? "0" : "0.12em 0.42em",
		"--cap-shadow": m1(e.edge)
	};
}
// src/components/player/CaptionOverlay.vue
var g1 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: n }) {
		let i = t, s = xt(), c = r(() => s.subtitleOffset + s.audioOffset), l = C([]), u = C(0), d = r(() => i.lifted ? u.value : 0), f = r(() => ({
			...h1(i.styleConfig),
			"--phlix-sub-offset": `${d.value}px`
		})), p = null;
		function m() {
			let e = i.controlsRoot;
			u.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function h() {
			p?.disconnect(), p = null;
		}
		I(() => i.controlsRoot, function() {
			h(), m();
			let e = i.controlsRoot;
			e && typeof ResizeObserver < "u" && (p = new ResizeObserver(() => m()), p.observe(e));
		}, { immediate: !0 }), y(h);
		let g = null, b = null, x = null;
		function T() {
			if (!g) return [];
			if (c.value === 0) return r1(g);
			let e = g.cues;
			if (!e || typeof e.length != "number") return r1(g);
			let t = i.video && typeof i.video.currentTime == "number" ? i.video.currentTime : 0;
			return i1(g, function(e, t) {
				return e - (Number.isFinite(t) ? t : 0);
			}(t, c.value));
		}
		let E = null;
		function D() {
			l.value = T();
		}
		function O() {
			E?.removeEventListener?.("timeupdate", D), E = null;
		}
		function A() {
			let e = i.video, t = c.value !== 0 && !!g && !!e && typeof e.addEventListener == "function";
			t && e && E !== e ? (O(), e.addEventListener("timeupdate", D), E = e) : !t && E && O(), l.value = T();
		}
		function j() {
			l.value = T();
		}
		function M() {
			x != null && (clearTimeout(x), x = null);
		}
		function N() {
			M(), x = setTimeout(() => {
				if (x = null, !g) return;
				w_(i.video, i.language);
				let e = T();
				e.length && (l.value = e);
			}, 0);
		}
		function P() {
			M(), O(), g?.removeEventListener("cuechange", j), b?.removeEventListener("load", j), g = null, b = null;
		}
		function F(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		return I(() => [i.video, i.language], function() {
			P(), w_(i.video, i.language);
			let e = S_(i.video, i.language);
			if (e) {
				if (g = e, e.addEventListener("cuechange", j), l.value = T(), !l.value.length) {
					let t = F(i.video, e);
					t && t.readyState !== 2 && (b = t, t.addEventListener("load", j));
				}
				N(), A();
			} else l.value = [];
		}, { immediate: !0 }), I(c, A), y(P), n({ lines: l }), (n, r) => l.value.length ? (S(), o("div", {
			key: 0,
			class: _(["player__captions", { "is-lifted": t.lifted }]),
			style: v(f.value)
		}, [(S(!0), o(e, null, w(l.value, (e, t) => (S(), o("p", {
			key: t,
			class: "player__caption-line"
		}, k(e), 1))), 128))], 6)) : a("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), _1 = ["aria-label", "aria-expanded"], v1 = ["aria-label"], y1 = { class: "capmenu__head" }, b1 = { class: "capmenu__title" }, x1 = ["aria-label"], S1 = ["aria-checked", "tabindex"], C1 = { class: "capmenu__check" }, w1 = { class: "capmenu__optlabel" }, T1 = [
	"aria-checked",
	"tabindex",
	"onClick"
], E1 = { class: "capmenu__check" }, e0 = { class: "capmenu__optlabel" }, t0 = { class: "capmenu__check" }, n0 = { class: "capmenu__optlabel" }, r0 = { class: "capmenu__title capmenu__title--sub" }, i0 = ["aria-label"], a0 = [
	"aria-checked",
	"tabindex",
	"onClick"
], o0 = { class: "capmenu__check" }, s0 = { class: "capmenu__optlabel" }, c0 = { class: "capmenu__field" }, l0 = { class: "capmenu__fieldlabel" }, u0 = ["aria-label"], d0 = ["aria-label"], f0 = { class: "capmenu__stepvalue" }, p0 = ["aria-label"], m0 = ["aria-label", "disabled"], h0 = { class: "capmenu__field" }, g0 = { class: "capmenu__fieldlabel" }, _0 = ["aria-label"], v0 = ["aria-label"], y0 = { class: "capmenu__stepvalue" }, b0 = ["aria-label"], x0 = ["aria-label", "disabled"], S0 = { class: "capmenu__title capmenu__title--sub" }, C0 = { class: "capmenu__style" }, w0 = { class: "capmenu__field" }, T0 = { class: "capmenu__fieldlabel" }, E0 = { class: "capmenu__field" }, ev = { class: "capmenu__fieldlabel" }, tv = { class: "capmenu__field" }, nv = { class: "capmenu__fieldlabel" }, rv = { class: "capmenu__field" }, iv = { class: "capmenu__fieldlabel" }, av = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let c = t, l = n, d = xt(), p = st(), { t: m } = J(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), v = r(() => d1(s1, m)), b = r(() => d1(c1, m)), x = r(() => d1(l1, m)), T = r(() => d1(u1, m)), E = C(null), D = C(null), O = r(() => d.subtitleLang), M = r(() => c.tracks.some((e) => g_(e) === O.value)), N = r(() => M.value ? "captions" : "captions-off"), P = r(() => M.value ? c.tracks.findIndex((e) => g_(e) === O.value) + 1 : 0), F = r(() => c.activeAudio >= 0 ? c.activeAudio : 0);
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
		function ee() {
			l("add-subtitles"), R();
		}
		function V(e, t, n) {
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
		function te(e) {
			let t = V(e, c.tracks.length + 1, P.value);
			t !== null && z(t === 0 ? null : g_(c.tracks[t - 1]));
		}
		function H(e) {
			let t = V(e, c.audioTracks.length, F.value);
			t !== null && B(c.audioTracks[t].index);
		}
		function ne(e) {
			p.captionStyle = {
				...p.captionStyle,
				size: e
			};
		}
		function re(e) {
			p.captionStyle = {
				...p.captionStyle,
				textColor: String(e)
			};
		}
		function ie(e) {
			p.captionStyle = {
				...p.captionStyle,
				background: e
			};
		}
		function ae(e) {
			p.captionStyle = {
				...p.captionStyle,
				edge: e
			};
		}
		function oe(e) {
			d.setSubtitleOffset(d.subtitleOffset + e * yt);
		}
		function se(e) {
			d.setAudioOffset(d.audioOffset + e * yt);
		}
		function ce(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		Eh(D, A(c, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function le(e) {
			E.value && !E.value.contains(e.target) && R();
		}
		return I(() => c.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", le, !0) : document.removeEventListener("pointerdown", le, !0));
		}, { immediate: !0 }), y(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", le, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: E,
			class: "capmenu"
		}, [s("button", {
			type: "button",
			class: _(["capmenu__btn", { "is-active": M.value }]),
			"aria-label": M.value ? j(m)("player.captionsOn") : j(m)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => L(!t.open)
		}, [u(Y, { name: N.value }, null, 8, ["name"])], 10, _1), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: D,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": j(m)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			s("div", y1, [s("h3", b1, k(j(m)("player.subtitles")), 1), u(ch, {
				name: "x",
				label: j(m)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": j(m)("player.subtitleTrack"),
				onKeydown: te
			}, [s("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !M.value,
				tabindex: P.value === 0 ? 0 : -1,
				onClick: r[1] ||= (e) => z(null)
			}, [s("span", C1, [M.value ? a("", !0) : (S(), i(Y, {
				key: 0,
				name: "check"
			}))]), s("span", w1, k(j(m)("player.off")), 1)], 8, S1), (S(!0), o(e, null, w(t.tracks, (e, t) => (S(), o("button", {
				key: j(g_)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": O.value === j(g_)(e),
				tabindex: P.value === t + 1 ? 0 : -1,
				onClick: (t) => z(j(g_)(e))
			}, [s("span", E1, [O.value === j(g_)(e) ? (S(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", e0, k(j(f1)(e, j(m), g.value)), 1)], 8, T1))), 128))], 40, x1),
			s("button", {
				type: "button",
				class: "capmenu__add",
				onClick: ee
			}, [s("span", t0, [u(Y, { name: "plus" })]), s("span", n0, k(j(m)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (S(), o(e, { key: 0 }, [s("h3", r0, k(j(m)("player.audio")), 1), s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": j(m)("player.audioTrack"),
				onKeydown: H
			}, [(S(!0), o(e, null, w(t.audioTracks, (e) => (S(), o("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: F.value === e.index ? 0 : -1,
				onClick: (t) => B(e.index)
			}, [s("span", o0, [t.activeAudio === e.index ? (S(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", s0, k(j(f1)(e, j(m), g.value)), 1)], 8, a0))), 128))], 40, i0)], 64)) : a("", !0),
			s("div", c0, [s("span", l0, k(j(m)("player.subtitleDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": j(m)("player.subtitleDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": j(m)("player.delayDecrease"),
					onClick: r[2] ||= (e) => oe(-1)
				}, "−", 8, d0),
				s("span", f0, k(j(m)("player.delayValue", { offset: ce(j(d).subtitleOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": j(m)("player.delayIncrease"),
					onClick: r[3] ||= (e) => oe(1)
				}, "+", 8, p0),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": j(m)("player.delayReset"),
					disabled: j(d).subtitleOffset === 0,
					onClick: r[4] ||= (e) => (d.setSubtitleOffset(0), void 0)
				}, "↺", 8, m0)
			], 8, u0)]),
			s("div", h0, [s("span", g0, k(j(m)("player.audioDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": j(m)("player.audioDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": j(m)("player.delayDecrease"),
					onClick: r[5] ||= (e) => se(-1)
				}, "−", 8, v0),
				s("span", y0, k(j(m)("player.delayValue", { offset: ce(j(d).audioOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": j(m)("player.delayIncrease"),
					onClick: r[6] ||= (e) => se(1)
				}, "+", 8, b0),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": j(m)("player.delayReset"),
					disabled: j(d).audioOffset === 0,
					onClick: r[7] ||= (e) => (d.setAudioOffset(0), void 0)
				}, "↺", 8, x0)
			], 8, _0)]),
			s("h3", S0, k(j(m)("player.captionStyle")), 1),
			s("div", C0, [
				s("div", w0, [s("span", T0, k(j(m)("player.size")), 1), u(d_, {
					"model-value": j(p).captionStyle.size,
					options: v.value,
					label: j(m)("player.captionSize"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", E0, [s("span", ev, k(j(m)("player.color")), 1), u(d_, {
					"model-value": j(p).captionStyle.textColor,
					options: b.value,
					label: j(m)("player.captionColor"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", tv, [s("span", nv, k(j(m)("player.background")), 1), u(d_, {
					"model-value": j(p).captionStyle.background,
					options: x.value,
					label: j(m)("player.captionBackground"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", rv, [s("span", iv, k(j(m)("player.edge")), 1), u(d_, {
					"model-value": j(p).captionStyle.edge,
					options: T.value,
					label: j(m)("player.captionEdge"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, v1)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), ov = ["aria-labelledby"], sv = {
	key: 0,
	class: "phlix-modal__header"
}, cv = ["id"], lv = { class: "phlix-modal__body" }, uv = {
	key: 1,
	class: "phlix-modal__footer"
}, dv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		size: { default: "md" },
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	},
	emits: ["update:modelValue", "close"],
	setup(e, { emit: c }) {
		let { t: l } = J(), d = e, f = c, p = r(() => d.modelValue), m = C(null), g = M();
		function v() {
			f("update:modelValue", !1), f("close");
		}
		function y() {
			d.dismissible && v();
		}
		return Eh(m, p, {
			onEscape: () => d.dismissible ? (v(), !0) : !1,
			initialFocus: () => d.initialFocus
		}), (r, c) => (S(), i(t, { to: "body" }, [u(n, { name: "phlix-modal" }, {
			default: L(() => [e.modelValue ? (S(), o("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: B(y, ["self"])
			}, [s("div", {
				ref_key: "panelEl",
				ref: m,
				class: _(["phlix-modal__panel", `phlix-modal__panel--${e.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? j(g) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (S(), o("header", sv, [e.title ? (S(), o("h2", {
					key: 0,
					id: j(g),
					class: "phlix-modal__title"
				}, k(e.title), 9, cv)) : a("", !0), e.hideClose ? a("", !0) : (S(), i(ch, h({
					key: 1,
					name: "x",
					label: j(l)("common.close"),
					size: "sm",
					class: "phlix-modal__close"
				}, { [j(fh)]: "" }, { onClick: v }), null, 16, ["label"]))])) : a("", !0),
				s("div", lv, [T(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (S(), o("footer", uv, [T(r.$slots, "footer", {}, void 0, !0)])) : a("", !0)
			], 10, ov)], 32)) : a("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-6038742f"]]), fv = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], pv = {
	key: 0,
	class: "phlix-btn__spinner"
}, mv = { class: "phlix-btn__label" }, hv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let t = e, n = C(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function c(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let l = null;
		return b(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", c, !0), l = e);
		}), y(() => {
			l?.removeEventListener("submit", c, !0), l = null;
		}), (t, c) => (S(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: _(["phlix-btn", [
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
			e.loading ? (S(), o("span", pv, [u(Y, { name: "spinner" })])) : a("", !0),
			e.leftIcon && !e.loading ? (S(), i(Y, {
				key: 1,
				name: e.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0),
			s("span", mv, [T(t.$slots, "default", {}, void 0, !0)]),
			e.rightIcon ? (S(), i(Y, {
				key: 2,
				name: e.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0)
		], 10, fv));
	}
}), [["__scopeId", "data-v-9ec53fd1"]]), gv = [
	"disabled",
	"aria-label",
	"aria-pressed"
], _v = { class: "phlix-chip__label" }, vv = ["disabled", "aria-label"], yv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		return (t, r) => (S(), o("span", { class: _(["phlix-chip", [`phlix-chip--${e.size}`, {
			"is-selected": e.selected,
			"is-disabled": e.disabled
		}]]) }, [s("button", {
			type: "button",
			class: "phlix-chip__main",
			disabled: e.disabled,
			"aria-label": e.ariaLabel,
			"aria-pressed": e.selected === void 0 ? void 0 : e.selected,
			onClick: l
		}, [e.icon ? (S(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-chip__icon"
		}, null, 8, ["name"])) : a("", !0), s("span", _v, [T(t.$slots, "default", {}, void 0, !0)])], 8, gv), e.removable ? (S(), o("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: e.disabled,
			"aria-label": e.removeLabel ?? j(n)("itemActions.remove"),
			onClick: r[0] ||= (e) => c("remove")
		}, [u(Y, { name: "x" })], 8, vv)) : a("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]), bv = ["aria-label"], xv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, n = e, { t: i } = J(), a = r(() => n.size === void 0 ? void 0 : typeof n.size == "number" ? `${n.size}px` : function(e) {
			return Object.prototype.hasOwnProperty.call(t, e);
		}(n.size) ? t[n.size] : n.size);
		return (t, n) => (S(), o("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": e.label ?? j(i)("common.loading"),
			style: v(a.value ? { fontSize: a.value } : void 0)
		}, [u(Y, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, bv));
	}
}), [["__scopeId", "data-v-cff964ac"]]), Sv = ["role", "aria-label"], Cv = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		return (t, n) => (S(), o("span", {
			class: _(["phlix-badge", [
				`phlix-badge--${e.tone}`,
				`phlix-badge--${e.size}`,
				{ "phlix-badge--mono": e.mono }
			]]),
			role: e.label ? "img" : void 0,
			"aria-label": e.label
		}, [e.icon ? (S(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-badge__icon"
		}, null, 8, ["name"])) : a("", !0), T(t.$slots, "default", {}, void 0, !0)], 10, Sv));
	}
}), [["__scopeId", "data-v-1e0d86a2"]]), wv = ["role"], Tv = { class: "phlix-empty__icon" }, Ev = { class: "phlix-empty__title" }, ey = {
	key: 0,
	class: "phlix-empty__desc"
}, ty = {
	key: 1,
	class: "phlix-empty__actions"
}, ny = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {},
		role: { default: "status" }
	},
	setup(e) {
		return (t, n) => (S(), o("div", {
			class: "phlix-empty",
			role: e.role
		}, [
			s("span", Tv, [u(Y, { name: e.icon }, null, 8, ["name"])]),
			s("h3", Ev, k(e.title), 1),
			e.description || t.$slots.default ? (S(), o("p", ey, [T(t.$slots, "default", {}, () => [l(k(e.description), 1)], !0)])) : a("", !0),
			t.$slots.actions ? (S(), o("div", ty, [T(t.$slots, "actions", {}, void 0, !0)])) : a("", !0)
		], 8, wv));
	}
}), [["__scopeId", "data-v-2f67f260"]]), ry = { class: "subsearch" }, iy = { class: "subsearch__langs" }, ay = { class: "subsearch__legend" }, oy = { class: "subsearch__chips" }, sy = { class: "subsearch__actions" }, cy = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, ly = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, uy = { class: "subsearch__error-text" }, dy = {
	key: 3,
	class: "subsearch__prompt"
}, fy = {
	key: 4,
	class: "subsearch__list"
}, py = { class: "subsearch__meta" }, my = { class: "subsearch__release" }, hy = { class: "subsearch__signals" }, gy = { class: "subsearch__provider" }, _y = ["aria-label"], vy = {
	key: 2,
	class: "subsearch__stat"
}, yy = {
	key: 3,
	class: "subsearch__stat"
}, by = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let c = t, d = n, { t: p } = J(), m = eo(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), _ = [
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
		}), y = C(/* @__PURE__ */ new Set());
		function b() {
			let e = /* @__PURE__ */ new Set();
			for (let t of c.preferredLangs) {
				let n = (t || "").toLowerCase();
				n && e.add(n);
			}
			e.size === 0 && e.add("en"), y.value = e;
		}
		let x = C(!1), T = C(!1), E = C(!1), D = C([]), O = 0, A = C(/* @__PURE__ */ new Set()), M = C(/* @__PURE__ */ new Set());
		function N(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let P = r(() => [...D.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), F = r(() => y.value.size > 0 && !x.value);
		function R() {
			return c.client ?? new Ea({ baseUrl: c.apiBase ?? "" });
		}
		async function z() {
			if (!F.value) return;
			let e = ++O, t = c.mediaId, n = () => e === O && t === c.mediaId;
			x.value = !0, T.value = !0, E.value = !1;
			try {
				let e = await R().searchSubtitles(t, [...y.value]);
				if (!n()) return;
				D.value = e;
			} catch {
				if (!n()) return;
				D.value = [], E.value = !0, m.error(p("player.subtitleSearchError"));
			} finally {
				n() && (x.value = !1);
			}
		}
		function B() {
			d("update:open", !1);
		}
		function ee(e) {
			if (e instanceof G) {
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
		async function te(e) {
			let t = N(e);
			if (A.value.has(t) || M.value.has(t)) return;
			let n = new Set(A.value);
			n.add(t), A.value = n;
			try {
				let n = mm([(await R().downloadSubtitle(c.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(M.value);
				r.add(t), M.value = r;
				let i = y_(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && d("added", n);
			} catch (e) {
				ee(e);
			} finally {
				let e = new Set(A.value);
				e.delete(t), A.value = e;
			}
		}
		function H() {
			O++, b(), D.value = [], T.value = !1, E.value = !1, x.value = !1, A.value = /* @__PURE__ */ new Set(), M.value = /* @__PURE__ */ new Set();
		}
		return I(() => c.open, (e) => {
			e && H();
		}, { immediate: !0 }), I(() => c.mediaId, H), (n, r) => (S(), i(dv, {
			"model-value": t.open,
			title: j(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": r[0] ||= (e) => d("update:open", e)
		}, {
			footer: L(() => [u(hv, {
				variant: "ghost",
				onClick: B
			}, {
				default: L(() => [l(k(j(p)("common.close")), 1)]),
				_: 1
			})]),
			default: L(() => [s("div", ry, [
				s("fieldset", iy, [s("legend", ay, k(j(p)("player.subtitleSearchLanguages")), 1), s("div", oy, [(S(!0), o(e, null, w(v.value, (e) => (S(), i(yv, {
					key: e,
					selected: y.value.has(e),
					size: "md",
					"aria-label": j(y_)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(y.value);
						t.has(e) ? t.delete(e) : t.add(e), y.value = t;
					}(e)
				}, {
					default: L(() => [l(k(j(y_)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				s("div", sy, [u(hv, {
					variant: "solid",
					"left-icon": "search",
					loading: x.value,
					disabled: !F.value,
					onClick: z
				}, {
					default: L(() => [l(k(j(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				x.value ? (S(), o("div", cy, [u(xv, { label: j(p)("player.subtitleSearching") }, null, 8, ["label"]), s("span", null, k(j(p)("player.subtitleSearching")), 1)])) : E.value ? (S(), o("div", ly, [
					u(Y, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					s("span", uy, k(j(p)("player.subtitleSearchError")), 1),
					u(hv, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: z
					}, {
						default: L(() => [l(k(j(p)("common.retry")), 1)]),
						_: 1
					})
				])) : T.value && P.value.length === 0 ? (S(), i(ny, {
					key: 2,
					icon: "captions",
					title: j(p)("player.subtitleSearchEmpty"),
					description: j(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : T.value ? (S(), o("ul", fy, [(S(!0), o(e, null, w(P.value, (e) => (S(), o("li", {
					key: N(e),
					class: "subsearch__item"
				}, [s("div", py, [s("p", my, k(e.releaseName || e.provider), 1), s("div", hy, [
					u(Cv, {
						tone: "neutral",
						size: "sm"
					}, {
						default: L(() => [l(k(j(y_)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (S(), i(Cv, {
						key: 0,
						tone: "info",
						size: "sm",
						label: j(p)("player.subtitleHearingImpairedFull")
					}, {
						default: L(() => [l(k(j(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : a("", !0),
					s("span", gy, k(e.provider), 1),
					e.rating > 0 ? (S(), o("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": j(p)("player.subtitleRating", { rating: e.rating })
					}, [u(Y, { name: "star" }), l(" " + k(e.rating), 1)], 8, _y)) : a("", !0),
					e.downloadCount > 0 ? (S(), o("span", vy, k(j(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : a("", !0),
					e.fps ? (S(), o("span", yy, k(j(p)("player.subtitleFps", { fps: e.fps })), 1)) : a("", !0)
				])]), u(hv, {
					variant: "outline",
					size: "sm",
					"left-icon": M.value.has(N(e)) ? "check" : "plus",
					loading: A.value.has(N(e)),
					disabled: A.value.has(N(e)) || M.value.has(N(e)),
					"aria-label": j(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => te(e)
				}, {
					default: L(() => [l(k(A.value.has(N(e)) ? j(p)("player.subtitleAdding") : j(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (S(), o("p", dy, k(j(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), xy = 32, Sy = 18, Cy = 250, wy = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function Ty(e, t, n, r, i, a, o) {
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
		r: wy(d / m),
		g: wy(f / m),
		b: wy(p / m)
	};
}
function Ey(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: Ty(e, t, n, 0, 0, r, n),
		right: Ty(e, t, n, t - r, 0, t, n),
		center: Ty(e, t, n, 0, 0, t, n)
	};
}
function e2({ r: e, g: t, b: n }) {
	return `rgb(${e}, ${t}, ${n})`;
}
function t2({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var n2 = (e) => `${Math.round(e * 1e3) / 10}%`;
function r2(e, t = 1) {
	return i2(e, t).map((e) => `radial-gradient(${n2(e.rx)} ${n2(e.ry)} at ${n2(e.cx)} ${n2(e.cy)}, ${t2(e.color, e.alpha)}, transparent ${n2(e.stop)})`).join(", ");
}
function i2(e, t = 1) {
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
function a2(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, t2(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function o2(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function s2(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var c2 = ["width", "height"], l2 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		intensity: { default: 1 },
		tvOptIn: {
			type: Boolean,
			default: !1
		}
	},
	setup(e, { expose: t }) {
		let n = e, i = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true", a = C(!1), c = null;
		function l() {
			a.value = s2(c);
		}
		let u = r(() => n.enabled && !n.reducedMotion && !a.value && (!i || n.tvOptIn)), d = r(() => Math.min(1, .85 * Math.max(0, n.intensity))), f = C(null), p = C(!1), m = C(null), h = null, g = null, x = !1;
		function w(e) {
			if (x || typeof document > "u") return !1;
			try {
				if (!g && (h = document.createElement("canvas"), h.width = 112, h.height = 72, !(g = h.getContext("2d")))) throw Error("no 2d context");
				a2(g, i2(e));
				let t = h;
				if (!t) throw Error("glow canvas missing");
				let n = m.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return o2(t, r), !0;
			} catch {
				return x = !0, g = null, h = null, !1;
			}
		}
		let T = null, E = null, D = !1, O = !1;
		function k() {
			if (D) return E;
			if (O || typeof document > "u") return O = !0, null;
			T = document.createElement("canvas"), T.width = 32, T.height = 18;
			try {
				E = T.getContext("2d", { willReadFrequently: !0 });
			} catch {
				E = null;
			}
			return E ? (D = !0, E) : (O = !0, null);
		}
		function A() {
			let e = n.video;
			if (!u.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = k();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = Ey(n, 32, 18);
				w(r) ? (p.value = !0, f.value = null) : (p.value = !1, f.value = r2(r));
			} catch {
				O = !0, f.value = null, p.value = !1;
			}
		}
		function M(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let N = null, P = null, F = null, L = !1, R = 0, z = !1;
		function B(e) {
			P = e, N = e.requestVideoFrameCallback(ee);
		}
		function ee(e) {
			if (!z) return;
			e - R >= 250 && (R = e, A());
			let t = n.video;
			M(t) && B(t);
		}
		function V() {
			F ??= setInterval(A, 250);
		}
		function te() {
			F != null && (clearInterval(F), F = null);
		}
		function H() {
			document.hidden ? te() : z && L && F == null && u.value && n.playing && n.video && (A(), O || V());
		}
		function ne() {
			if (z || !u.value || !n.video) return;
			let e = n.video;
			M(e) ? (z = !0, R = 0, B(e)) : document.hidden ? (z = !0, L = !0) : (A(), O || (z = !0, L = !0, V()));
		}
		function re() {
			z = !1, L = !1, N != null && P && P.cancelVideoFrameCallback(N), N = null, P = null, te();
		}
		I(() => [
			u.value,
			n.playing,
			n.video
		], ([e, t]) => {
			re(), e && t && ne();
		}, { immediate: !0 });
		let ie = !1;
		b(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", H);
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				ie || (c = e, l(), c.addEventListener?.("chargingchange", l), c.addEventListener?.("levelchange", l));
			}).catch(() => {});
		}), y(() => {
			ie = !0, re(), typeof document < "u" && document.removeEventListener("visibilitychange", H), c?.removeEventListener?.("chargingchange", l), c?.removeEventListener?.("levelchange", l);
		});
		let ae = r(() => {
			let e = { opacity: String(d.value) };
			return !p.value && f.value && (e.background = f.value), e;
		});
		return t({ sampleNow: A }), (e, t) => (S(), o("div", {
			class: _(["player__ambient", {
				"is-active": u.value,
				"is-bitmap": u.value && p.value
			}]),
			style: v(u.value ? ae.value : void 0),
			"aria-hidden": "true"
		}, [s("canvas", {
			ref_key: "overlayRef",
			ref: m,
			class: "player__ambient-overlay",
			width: j(112),
			height: j(72),
			"aria-hidden": "true"
		}, null, 8, c2)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), u2 = ["aria-label"], d2 = { class: "resume__label" }, f2 = { class: "resume__time numeric" }, p2 = { class: "resume__actions" }, m2 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: i } = J(), a = r(() => i("player.resumeFrom").split("{time}"));
		return (t, r) => (S(), o("div", {
			class: "resume",
			role: "region",
			"aria-label": j(i)("player.resumePlayback")
		}, [s("p", d2, [
			l(k(a.value[0]), 1),
			s("span", f2, k(j(hp)(e.seconds)), 1),
			l(k(a.value[1]), 1)
		]), s("div", p2, [s("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: r[0] ||= (e) => n("resume")
		}, [u(Y, { name: "play" }), s("span", null, k(j(i)("player.resume")), 1)]), s("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: r[1] ||= (e) => n("restart")
		}, [u(Y, { name: "rewind" }), s("span", null, k(j(i)("player.startOver")), 1)])])], 8, u2));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), h2 = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], g2 = [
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
], _2 = new Set(g2);
function v2(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function y2(...e) {
	return e.some((e) => _2.has(v2(e)));
}
function b2(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
var x2 = 3e4;
function S2(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && t4.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
var C2 = 8, w2 = 15, T2 = 2 * Math.PI * 15;
function E2(e, t, n = T2) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var e4 = /* @__PURE__ */ new Map([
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
]), t4 = /* @__PURE__ */ new Map([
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
]), n4 = /* @__PURE__ */ new Set(["h264"]), r4 = /* @__PURE__ */ new Map([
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
function i4(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = t4.get(t);
	return n === void 0 ? "transcode" : n4.has(n) ? "direct" : "probe";
}
function a4(e) {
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
var o4 = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function s4(e, t = "video/mp4") {
	let n = e4.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function c4(e, t = "video/mp4") {
	if (!e) return !0;
	let n = s4(e, t);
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
async function l4(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = t4.get(n), i = r === void 0 ? void 0 : r4.get(r);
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
async function u4(e, t, n = "") {
	if (y2(...e)) return !0;
	let r = e.map((e) => v2(e)).find((e) => h2.includes(e)) ?? "";
	if (!h2.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return o4.get(t) ?? "video/mp4";
	}(r), a = i4(n);
	if (a === "transcode" || a === "probe" && !await l4(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await c4(e.codec, i)) return !0;
	}
	return !1;
}
function d4(e, t) {
	if (typeof t != "string" || t === "" || !(t.length > 1 && t[0] === "/" && t[1] !== "/" && t[1] !== "\\")) return t;
	let n = e.replace(/\/+$/, "");
	return n === "" ? t : n + t;
}
function f4(e, t) {
	if (typeof t != "string" || t.trim() === "") return t;
	let n = [];
	for (let r of t.split(",")) {
		let t = r.trim();
		if (t === "") continue;
		let i = t.search(/\s/), a = i === -1 ? t : t.slice(0, i), o = i === -1 ? "" : t.slice(i);
		n.push(String(d4(e, a)) + o);
	}
	return n.length > 0 ? n.join(", ") : t;
}
// src/composables/useImageSrc.ts
function p4() {
	let e = ho();
	return {
		imgSrc: (t) => d4(e.value, t),
		imgSrcset: (t) => f4(e.value, t)
	};
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var m4 = ["aria-label"], h4 = ["src"], g4 = { class: "upnext__body" }, _4 = { class: "upnext__eyebrow" }, v4 = { class: "upnext__title" }, y4 = {
	key: 0,
	class: "upnext__cd numeric"
}, b4 = { class: "upnext__actions" }, x4 = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, S4 = ["r"], C4 = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], w4 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let { t: n } = J(), { imgSrc: i } = p4(), c = e, l = t, d = r(() => c.posterUrl ?? c.media.poster_url ?? null), f = r(() => E2(c.remaining, c.total));
		return (t, r) => (S(), o("aside", {
			class: "upnext",
			role: "region",
			"aria-label": j(n)("player.upNext")
		}, [
			d.value ? (S(), o("img", {
				key: 0,
				class: "upnext__thumb",
				src: j(i)(d.value),
				alt: "",
				loading: "lazy"
			}, null, 8, h4)) : a("", !0),
			s("div", g4, [
				s("p", _4, k(j(n)("player.upNext")), 1),
				s("h4", v4, k(e.media.name), 1),
				e.counting ? (S(), o("p", y4, k(e.remaining > 0 ? j(n)("player.startsIn", { count: e.remaining }) : j(n)("player.startingNow")), 1)) : a("", !0),
				s("div", b4, [s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: r[0] ||= (e) => l("play-now")
				}, [u(Y, { name: "play" }), s("span", null, k(j(n)("player.playNow")), 1)]), s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: r[1] ||= (e) => l("cancel")
				}, k(j(n)("player.cancel")), 1)])
			]),
			e.counting ? (S(), o("svg", x4, [s("circle", {
				cx: "18",
				cy: "18",
				r: j(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, S4), s("circle", {
				cx: "18",
				cy: "18",
				r: j(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": j(T2),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, C4)])) : a("", !0)
		], 8, m4));
	}
}), [["__scopeId", "data-v-356d9735"]]), T4 = {
	class: "transcode",
	role: "alert"
}, E4 = { class: "transcode__card" }, e3 = { class: "transcode__heading" }, t3 = { class: "transcode__body" }, n3 = { class: "transcode__actions" }, r3 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = J();
		return (t, i) => (S(), o("div", T4, [s("div", E4, [
			u(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			s("h3", e3, k(j(r)("player.transcodeHeading")), 1),
			s("p", t3, k(e.title ? j(r)("player.transcodeBodyTitled", { title: e.title }) : j(r)("player.transcodeBodyUntitled")), 1),
			s("div", n3, [s("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [u(Y, { name: "refresh" }), s("span", null, k(j(r)("common.retry")), 1)]), s("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, k(j(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), i3 = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, a3 = { class: "prep__card" }, o3 = { class: "prep__heading" }, s3 = { class: "prep__body" }, c3 = ["aria-label", "aria-valuenow"], l3 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = J(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (S(), o("div", i3, [s("div", a3, [
			u(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			s("h3", o3, k(j(n)("player.transcodePreparingHeading")), 1),
			s("p", s3, k(e.title ? j(n)("player.transcodePreparingTitled", { title: e.title }) : j(n)("player.transcodePreparingUntitled")), 1),
			s("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": j(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [s("div", {
				class: "prep__bar-fill",
				style: v({ width: r() + "%" })
			}, null, 4)], 8, c3),
			s("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, k(j(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), u3 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		return (e, t) => (S(), i(n, { name: "skip" }, {
			default: L(() => [p.value ? (S(), o("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: B(m, ["stop"])
			}, [s("span", null, k(p.value.label), 1), u(Y, { name: "skip-forward" })])) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6363ccc6"]]), d3 = ["aria-label"], f3 = ["onClick"], p3 = { class: "skip-controls__label" }, m3 = 5, h3 = 30, g3 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			if (function(e, t) {
				return t >= d(e.endMs);
			}(e, t)) return !1;
			let n = d(e.startMs), r = n - m3, i = n + h3;
			return t >= r && t < i;
		}
		let p = [
			"intro",
			"outro",
			"credits"
		];
		function m(e) {
			return function(e) {
				return p.includes(e);
			}(e.type);
		}
		function h(e) {
			switch (e) {
				case "intro": return l("player.skipIntro");
				case "outro": return l("player.skipOutro");
				case "credits": return l("player.skipLabelSkipCredits");
			}
		}
		let g = r(() => Math.floor(i.position)), _ = r(() => !i.markers || i.markers.length === 0 ? [] : i.markers.filter(m).sort((e, t) => e.startMs - t.startMs)), v = r(() => _.value.filter((e) => f(e, g.value)));
		return (t, n) => v.value.length > 0 ? (S(), o("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": j(l)("player.skipControls")
		}, [(S(!0), o(e, null, w(v.value, (e) => (S(), o("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: B((t) => function(e) {
				c("skip", d(e.startMs));
			}(e), ["stop"])
		}, [s("span", p3, k(h(e.type)), 1), u(Y, { name: "skip-forward" })], 8, f3))), 128))], 8, d3)) : a("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), _3 = ["aria-label", "aria-expanded"], v3 = ["aria-label"], y3 = { class: "chapterlist__head" }, b3 = { class: "chapterlist__title" }, x3 = ["aria-label"], S3 = ["onClick"], C3 = { class: "chapterlist__index" }, w3 = { class: "chapterlist__name" }, T3 = { class: "chapterlist__meta" }, E3 = { class: "chapterlist__time" }, e6 = {
	key: 0,
	class: "chapterlist__duration"
}, t6 = {
	key: 1,
	class: "chapterlist__empty"
}, n6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = hp(e.start), a;
			return e.end != null && e.end > e.start && (a = hp(e.end - e.start)), {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), m = C(null), h = C(null);
		Eh(h, A(i, "open"), {
			lockScroll: !1,
			onEscape: () => (d(), !0)
		});
		function g(e) {
			m.value && !m.value.contains(e.target) && d();
		}
		return I(() => i.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", g, !0) : document.removeEventListener("pointerdown", g, !0));
		}), y(() => {
			document.removeEventListener("pointerdown", g, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: m,
			class: "chapterlist"
		}, [s("button", {
			type: "button",
			class: _(["chapterlist__btn player__iconbtn", { "is-active": t.open }]),
			"aria-label": j(l)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: f
		}, [u(Y, { name: "list" })], 10, _3), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": j(l)("player.chapterList"),
			tabindex: "-1"
		}, [s("div", y3, [s("h3", b3, k(j(l)("player.chapters")), 1), u(ch, {
			name: "x",
			label: j(l)("common.close"),
			size: "sm",
			onClick: d
		}, null, 8, ["label"])]), p.value.length > 0 ? (S(), o("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": j(l)("player.chapterList")
		}, [(S(!0), o(e, null, w(p.value, (e) => (S(), o("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [s("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => function(e) {
				c("seek", e.start), d();
			}(e.chapter)
		}, [
			s("span", C3, k(e.index), 1),
			s("span", w3, k(e.label), 1),
			s("span", T3, [s("span", E3, k(e.startLabel), 1), e.durationLabel ? (S(), o("span", e6, "· " + k(e.durationLabel), 1)) : a("", !0)])
		], 8, S3)]))), 128))], 8, x3)) : (S(), o("p", t6, k(j(l)("player.noChapters")), 1))], 8, v3)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), r6 = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, i6 = { class: "marker-timeline__ticks" }, a6 = [
	"title",
	"aria-label",
	"onClick"
], o6 = { class: "marker-timeline__tooltip" }, s6 = { class: "marker-timeline__tooltip-label" }, c6 = { class: "marker-timeline__tooltip-time numeric" }, l6 = ["onClick"], u6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}, p = r(() => i.duration <= 0 || !i.markers || i.markers.length === 0 ? [] : i.markers.filter((e) => {
			let t = d(e.startMs);
			return t > 0 && t < i.duration;
		}).map((e) => ({
			...e,
			startSec: d(e.startMs),
			endSec: d(e.endMs),
			ratio: d(e.startMs) / i.duration,
			color: function(e) {
				return f[e];
			}(e.type),
			isAd: e.type === "ad"
		}))), m = r(() => i.markers ? i.markers.find((e) => e.type === "ad" && i.position >= d(e.startMs) && i.position <= d(e.endMs)) ?? null : null), h = r(() => m.value !== null), g = r(() => m.value?.label ?? "Ad");
		return (t, n) => p.value.length > 0 ? (S(), o("div", {
			key: 0,
			class: _(["marker-timeline", { "is-ad-active": h.value }]),
			"aria-label": "Marker timeline"
		}, [h.value ? (S(), o("div", r6, [n[0] ||= s("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [s("polygon", { points: "5,3 19,12 5,21" })], -1), l(" " + k(g.value), 1)])) : a("", !0), s("div", i6, [(S(!0), o(e, null, w(p.value, (e) => (S(), o("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: v({ left: `${e.ratio * 100}%` })
		}, [s("button", {
			type: "button",
			class: _(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: v({ "--tick-color": e.color }),
			title: `${e.label} — ${j(hp)(e.startSec)}`,
			"aria-label": `${e.label} at ${j(hp)(e.startSec)}`,
			onClick: B((t) => function(e) {
				c("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, a6), s("span", o6, [
			s("span", s6, k(e.label), 1),
			s("span", c6, k(j(hp)(e.startSec)), 1),
			s("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: B((t) => function(e) {
					c("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, k(j(u)("player.findSimilar")), 9, l6)
		])], 4))), 128))])], 2)) : a("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), d6 = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], f6 = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, p6 = ["aria-label"], m6 = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], h6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		}))]), p = C(0), m = C(0), h = r(() => m.value > 0), v;
		function b() {
			v &&= (clearInterval(v), void 0);
		}
		function x(e) {
			p.value = e, e === 0 ? (b(), m.value = 0) : function(e) {
				b(), m.value = e, e <= 0 || (v = setInterval(() => {
					--m.value, m.value <= 0 && (b(), m.value = 0, c.onExpire());
				}, 1e3));
			}(e);
		}
		function T(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let E = C(!1), D = C(null), O = C(null), A = C(null), M = C(0);
		function N() {
			h.value ? (x(0), E.value = !1) : E.value = !E.value;
		}
		function P() {
			return Array.from(A.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function F(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function R() {
			let e = f.value.findIndex((e) => e.value === p.value);
			M.value = e >= 0 ? e : 0, E.value = !0;
		}
		function ee(e) {
			E.value = !1, e && g(() => O.value?.focus());
		}
		function V(e, t = !0) {
			x(e), E.value = !1, t && g(() => O.value?.focus());
		}
		function te(e) {
			let t = P();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), F(t, M.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), F(t, M.value - 1);
					break;
				case "Home":
					e.preventDefault(), F(t, 0);
					break;
				case "End":
					e.preventDefault(), F(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), V(f.value[M.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), ee(!0);
					break;
				case "Tab": ee(!1);
			}
		}
		function H(e) {
			D.value && e.target instanceof Node && !D.value.contains(e.target) && ee(!1);
		}
		return I(E, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", H, !0), g(() => F(P(), M.value))) : document.removeEventListener("pointerdown", H, !0));
		}), y(() => {
			b(), typeof document < "u" && document.removeEventListener("pointerdown", H, !0);
		}), i({ toggleOpen: N }), (t, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: D,
			class: _(["sleep-timer", { "is-active": h.value }])
		}, [s("button", {
			ref_key: "triggerEl",
			ref: O,
			type: "button",
			class: _(["sleep-timer__trigger", { "is-active": h.value }]),
			"aria-label": h.value ? j(l)("player.sleepTimerRemaining", { time: T(m.value) }) : j(l)("player.sleepTimer"),
			"aria-expanded": E.value,
			"aria-haspopup": "listbox",
			"aria-controls": E.value ? "sleep-timer-menu" : void 0,
			onClick: N,
			onKeydown: [z(B(R, ["prevent"]), ["down"]), z(B(R, ["prevent"]), ["up"])]
		}, [u(Y, { name: "moon" }), h.value ? (S(), o("span", f6, k(T(m.value)), 1)) : a("", !0)], 42, d6), u(n, { name: "dropdown" }, {
			default: L(() => [E.value ? (S(), o("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: A,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": j(l)("player.sleepTimer"),
				onKeydown: te
			}, [(S(!0), o(e, null, w(f.value, (e, t) => (S(), o("li", {
				key: e.value,
				class: _(["sleep-timer__option", { "is-selected": p.value === e.value }]),
				role: "option",
				"aria-selected": p.value === e.value,
				tabindex: M.value === t ? 0 : -1,
				onFocus: (e) => function(e) {
					M.value = e;
				}(t),
				onClick: (t) => V(e.value)
			}, k(e.label), 43, m6))), 128))], 40, p6)) : a("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), g6 = "/api/v1/cast/devices", _6 = "/api/v1/roku/devices", v6 = "/api/v1/airplay/devices", y6 = "/api/v1/dlna/renderers", b6 = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function x6(e) {
	return new Ea({ baseUrl: e });
}
function S6(e) {
	return "/" + encodeURIComponent(e);
}
function C6(e, t, n) {
	if (Array.isArray(e)) return e;
	let r = e?.[t];
	if (!Array.isArray(r)) throw new b6(n);
	return r;
}
function w6(e) {
	return typeof e == "string" && e !== "";
}
function T6(e, t) {
	return C6(e, "devices", t).filter((e) => {
		let t = e;
		return !!t && w6(t.device_id) && w6(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), typeof e.address == "string" && (t.address = e.address), t;
	});
}
async function E6(e, t) {
	return T6(await x6(e).get(g6, void 0, t), g6);
}
async function eb(e, t) {
	return T6(await x6(e).get(_6, void 0, t), _6);
}
async function tb(e, t) {
	return C6(await x6(e).get(v6, void 0, t), "devices", v6).filter((e) => {
		let t = e;
		return !!t && w6(t.device_id) && w6(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), t;
	});
}
async function nb(e, t) {
	return C6(await x6(e).get(y6, void 0, t), "renderers", y6).filter((e) => {
		let t = e;
		return !!t && w6(t.udn) && w6(t.friendly_name);
	}).map((e) => {
		let t = {
			id: e.udn,
			name: e.friendly_name,
			has_active_session: e.has_active_session === !0
		};
		return typeof e.session_state == "string" && (t.session_state = e.session_state), typeof e.session_position == "number" && (t.session_position = e.session_position), t;
	});
}
async function rb(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), ub(await x6(e).post(`${g6}${S6(t)}/cast`, i, r));
}
async function ib(e, t) {
	await x6(e).post(`${g6}${S6(t)}/stop`, {}, void 0);
}
async function ab(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), ub(await x6(e).post(`${_6}${S6(t)}/send`, i, r));
}
async function ob(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), ub(await x6(e).post(`${v6}${S6(t)}/stream`, i, r));
}
async function sb(e, t) {
	await x6(e).post(`${v6}${S6(t)}/stop`, {}, void 0);
}
async function cb(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), ub(await x6(e).post(`${y6}${S6(t)}/play`, i, r));
}
async function lb(e, t) {
	await x6(e).post(`${y6}${S6(t)}/stop`, {}, void 0);
}
function ub(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
// src/components/player/CastMenu.vue?vue&type=script&setup=true&lang.ts
var db = ["aria-label", "aria-expanded"], fb = ["aria-label"], pb = { class: "castmenu__head" }, mb = { class: "castmenu__title" }, hb = {
	key: 0,
	class: "castmenu__state"
}, gb = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, _b = {
	key: 2,
	class: "castmenu__state"
}, vb = {
	key: 0,
	class: "castmenu__section"
}, yb = { class: "castmenu__title castmenu__title--sub" }, bb = { class: "castmenu__group" }, xb = { class: "castmenu__name" }, Sb = [
	"disabled",
	"aria-label",
	"onClick"
], Cb = {
	key: 1,
	class: "castmenu__section"
}, wb = { class: "castmenu__title castmenu__title--sub" }, Tb = { class: "castmenu__group" }, Eb = { class: "castmenu__name" }, e8 = [
	"disabled",
	"aria-label",
	"onClick"
], t8 = {
	key: 2,
	class: "castmenu__section"
}, n8 = { class: "castmenu__title castmenu__title--sub" }, r8 = { class: "castmenu__group" }, i8 = { class: "castmenu__name" }, a8 = [
	"disabled",
	"aria-label",
	"onClick"
], o8 = {
	key: 3,
	class: "castmenu__section"
}, s8 = { class: "castmenu__title castmenu__title--sub" }, c8 = { class: "castmenu__group" }, l8 = { class: "castmenu__name" }, u8 = {
	key: 0,
	class: "castmenu__badge"
}, d8 = [
	"disabled",
	"aria-label",
	"onClick"
], f8 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CastMenu",
	props: {
		apiBase: { default: "" },
		mediaUrl: {},
		mediaItemId: {},
		title: { default: "" },
		durationSeconds: { default: 0 },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J(), d = eo(), p = f("phlixConfig", null), m = C(null), h = C(null), g = C(!1), v = C(!1), b = C(!1), x = C([]), T = C([]), E = C([]), D = C([]), O = C([]), M = C(null), N = r(() => x.value.length + T.value.length + E.value.length + D.value.length), P = (e, t) => `${e}:${t}`;
		function F(e, t) {
			return O.value.includes(P(e, t)) ? !0 : e === "dlna" && D.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			g.value = !0, b.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				E6(i.apiBase),
				eb(i.apiBase),
				tb(i.apiBase),
				nb(i.apiBase)
			]);
			x.value = e.status === "fulfilled" ? e.value : [], T.value = t.status === "fulfilled" ? t.value : [], E.value = n.status === "fulfilled" ? n.value : [], D.value = r.status === "fulfilled" ? r.value : [], b.value = [
				e,
				t,
				n,
				r
			].every((e) => e.status === "rejected"), g.value = !1, v.value = !0;
		}
		I(() => i.open, (e) => {
			e && !g.value && (b.value || !v.value) && L();
		}, { immediate: !0 });
		function R(e) {
			c("update:open", e);
		}
		function z() {
			R(!1);
		}
		async function B(e, t, n) {
			if (M.value !== null) return;
			let r = P(e, t), a = F(e, t);
			M.value = r;
			try {
				if (a) {
					if (e === "cast") await ib(i.apiBase, t);
					else if (e === "airplay") await sb(i.apiBase, t);
					else {
						await lb(i.apiBase, t);
						let e = D.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					O.value = O.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await rb(i.apiBase, t, {
						mediaUrl: i.mediaUrl,
						title: i.title,
						durationSeconds: i.durationSeconds > 0 ? i.durationSeconds : void 0
					});
					else if (e === "roku") await ab(i.apiBase, t, {
						mediaUrl: i.mediaUrl,
						title: i.title
					});
					else if (e === "airplay") await ob(i.apiBase, t, {
						audioUrl: i.mediaUrl,
						durationSeconds: i.durationSeconds > 0 ? i.durationSeconds : void 0
					});
					else {
						await cb(i.apiBase, t, {
							mediaItemId: i.mediaItemId,
							uri: i.mediaUrl
						});
						let e = D.value.find((e) => e.id === t);
						e && (e.has_active_session = !0);
					}
					e !== "roku" && !O.value.includes(r) && (O.value = [...O.value, r]), d.show({
						message: l("player.castStarted", { device: n }),
						tone: "info",
						duration: 3e3
					});
				}
			} catch (e) {
				d.error(xo(e, l(a ? "player.castStopFailed" : "player.castStartFailed"), p?.locale ?? null));
			} finally {
				M.value = null;
			}
		}
		Eh(h, A(i, "open"), {
			lockScroll: !1,
			onEscape: () => (z(), !0)
		});
		function ee(e) {
			m.value && !m.value.contains(e.target) && z();
		}
		return I(() => i.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ee, !0) : document.removeEventListener("pointerdown", ee, !0));
		}, { immediate: !0 }), y(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ee, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: m,
			class: "castmenu"
		}, [s("button", {
			type: "button",
			class: _(["castmenu__btn", { "is-active": O.value.length > 0 }]),
			"aria-label": j(l)("player.castButton"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => R(!t.open)
		}, [u(Y, { name: "cast" })], 10, db), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": j(l)("player.castMenuTitle"),
			tabindex: "-1"
		}, [s("div", pb, [s("h3", mb, k(j(l)("player.castMenuTitle")), 1), u(ch, {
			name: "x",
			label: j(l)("common.close"),
			size: "sm",
			onClick: z
		}, null, 8, ["label"])]), g.value ? (S(), o("p", hb, k(j(l)("player.castSearching")), 1)) : b.value ? (S(), o("p", gb, k(j(l)("player.castLoadFailed")), 1)) : v.value && N.value === 0 ? (S(), o("p", _b, k(j(l)("player.castNoneFound")), 1)) : v.value ? (S(), o(e, { key: 3 }, [
			x.value.length ? (S(), o("section", vb, [s("h4", yb, k(j(l)("player.castFamilyChromecast")), 1), s("div", bb, [(S(!0), o(e, null, w(x.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", xb, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: M.value !== null,
				"aria-label": `${F("cast", e.device_id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("cast", e.device_id, e.name)
			}, k(F("cast", e.device_id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")), 9, Sb)]))), 128))])])) : a("", !0),
			E.value.length ? (S(), o("section", Cb, [s("h4", wb, k(j(l)("player.castFamilyAirplay")), 1), s("div", Tb, [(S(!0), o(e, null, w(E.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", Eb, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: M.value !== null,
				"aria-label": `${F("airplay", e.device_id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("airplay", e.device_id, e.name)
			}, k(F("airplay", e.device_id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")), 9, e8)]))), 128))])])) : a("", !0),
			T.value.length ? (S(), o("section", t8, [s("h4", n8, k(j(l)("player.castFamilyRoku")), 1), s("div", r8, [(S(!0), o(e, null, w(T.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", i8, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: M.value !== null,
				"aria-label": `${j(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("roku", e.device_id, e.name)
			}, k(j(l)("player.castTakeOver")), 9, a8)]))), 128))])])) : a("", !0),
			D.value.length ? (S(), o("section", o8, [s("h4", s8, k(j(l)("player.castFamilyDlna")), 1), s("div", c8, [(S(!0), o(e, null, w(D.value, (e) => (S(), o("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				s("span", l8, k(e.name), 1),
				F("dlna", e.id) ? (S(), o("span", u8, k(j(l)("player.castActiveSession")), 1)) : a("", !0),
				s("button", {
					type: "button",
					class: "castmenu__action",
					disabled: M.value !== null,
					"aria-label": `${F("dlna", e.id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => B("dlna", e.id, e.name)
				}, k(F("dlna", e.id) ? j(l)("player.castSendBack") : j(l)("player.castTakeOver")), 9, d8)
			]))), 128))])])) : a("", !0)
		], 64)) : a("", !0)], 8, fb)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), p8 = {
	wsUrl: null,
	wsPath: null
}, m8 = /^wss?:\/\/[^/?#@]+$/i, h8 = /^\/[^?#]*$/;
function g8(e) {
	if (typeof e != "object" || !e) return p8;
	let t = e;
	if (typeof t.wsUrl != "string" || !m8.test(t.wsUrl)) return p8;
	let n = typeof t.wsPath == "string" && h8.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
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
}, _8 = Object.freeze([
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
function v8(e) {
	"@babel/helpers - typeof";
	return v8 = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, v8(e);
}
function y8(e, t) {
	if (v8(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (v8(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Q(e, t, n) {
	return (t = function(e) {
		var t = y8(e, "string");
		return v8(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function b8(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function x8(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? b8(Object(n), !0).forEach(function(t) {
			Q(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : b8(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function S8(e, t, n) {
	return x8(x8({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function C8(e) {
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
		return x8(x8({}, r), e);
	})() : n;
	return w8(i), i;
}
function w8(e) {
	return typeof e.type == "string" && function(e) {
		return _8.includes(e);
	}(e.type);
}
var T8 = .1, E8 = .99, ex = 1.01, tx = class {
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
		this.driftRate = 1 + T8 * i / 1e3, this.driftRate = Math.min(ex, Math.max(E8, this.driftRate));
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
}, nx = 3e4;
function rx(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
function ix(e) {
	let { schedule: t, cancel: n, ping: r, now: i } = e;
	if (typeof t != "function" || typeof n != "function" || typeof r != "function" || typeof i != "function") throw TypeError("startPinger requires schedule, cancel, ping and now functions");
	let a = e.intervalMs ?? nx;
	if (!Number.isInteger(a) || a < 1) throw RangeError(`startPinger intervalMs must be an integer >= 1, got ${String(a)}`);
	let o = !1, s = null, c = null, l = () => {
		if (o) return;
		let e = Math.trunc(i());
		rx(c, e) && (c = e, r()), o || (s = t(l, a));
	};
	return l(), { stop() {
		if (o) return;
		o = !0;
		let e = s;
		s = null, e !== null && n(e);
	} };
}
var ax = 250, ox = 2e3, sx = class e {
	constructor(t) {
		Q(this, "send", void 0), Q(this, "now", void 0), Q(this, "memberId", void 0), Q(this, "memberName", void 0), Q(this, "options", void 0), Q(this, "timeSync", void 0), Q(this, "seekThrottleMs", void 0), Q(this, "seekWindowOpen", !1), Q(this, "pendingSeek", null), Q(this, "seekFlushTimer", null), Q(this, "group", null), Q(this, "stateFoldStamp", null), Q(this, "intendsMembership", !0), Q(this, "destroyed", !1), Q(this, "lastPingSendTime", null), Q(this, "connectionEpoch", 0), Q(this, "pingEpoch", 0), Q(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new tx(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return ax;
		if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 0x7fffffff) throw TypeError(`SyncPlayClient: seekThrottleMs must be a finite number in [0, 2147483647] (0 disables the seek coalescing throttle), got ${String(e)}`);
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
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PLAY, x8({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PAUSE, x8({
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
		this.group !== null && this.dispatch(Z.PLAYBACK_SEEK, x8({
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
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_SYNC, x8({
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
		rx(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(Z.TIME_PING, { client_time: e }));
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
		let t = C8(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!w8(t)) {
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
		return (Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => x8(x8({}, t), {}, { id: e })) : []).map((e) => ({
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
		return e.freezeGroup(x8(x8({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => x8(x8({}, e), {}, { is_host: e.id === n }))
		}));
	}
	static serverTimeToMs(e) {
		return e < 1e12 ? e * 1e3 : e;
	}
	static saneServerStamp(t) {
		if (!(typeof t != "number" || !Number.isFinite(t) || t < 1e3)) return t >= 1e12 || t >= 1e9 && t < 4e9 ? e.serverTimeToMs(t) : void 0;
	}
	static serverTimeOrNow(t, n) {
		return e.saneServerStamp(t) ?? n();
	}
	static pongServerTimeOrReject(t, n) {
		if (t >= 1e12 || t >= 1e9 && t < 4e9) {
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
		if (g !== void 0 && this.stateFoldStamp !== null && this.stateFoldStamp.groupId === m && this.stateFoldStamp.stampMs - g > ox) {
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
				if (n = x8(x8({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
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
		} else this.group = e.freezeGroup(x8(x8({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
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
		this.send(S8(e, t, this.now));
	}
};
// src/api/syncplay.ts
function cx(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function lx(e) {
	return e / 1e3;
}
function ux(e) {
	let t = cx(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function dx(e) {
	return e.group_id ?? e.id ?? "";
}
function fx(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: e.name ?? "Unknown",
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: ux(e.joined_at)
	})) : [];
}
function px(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function mx(e) {
	let t = e ?? {}, n = dx(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: cx(t.member_count, fx(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: ux(t.created_at)
	};
}
function hx(e) {
	let t = e ?? {}, n = dx(t), r = px(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: ux(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: lx(cx(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: cx(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: ux(t.last_activity_at),
		activeUsers: fx(t),
		roles: Object.fromEntries(fx(t).map((e) => [e.id, e.role]))
	};
}
var gx = class {
	constructor(e) {
		nn(this, "client", void 0), this.client = new Ea({ baseUrl: e });
	}
	async createRoom(e) {
		return mx((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: mx(i.group),
			session: hx(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return hx((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return fx((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(mx) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function _x(e) {
	if (!(e instanceof G) || e.status !== 400) return !1;
	let t = e.body;
	return typeof t == "object" && !!t && t.error === "Invalid password";
}
var vx = null, yx = null;
function bx(e) {
	return vx && yx === e || (vx = new gx(e), yx = e), vx;
}
var xx = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, Sx = null;
function Cx(e) {
	Sx = e;
}
var wx = null;
function Tx(e) {
	wx = e;
}
var Ex = null, e5 = null, t5 = 0, n5 = 5, r5 = 1e3, i5 = null;
function a5() {
	i5 !== null && (clearTimeout(i5), i5 = null);
}
var o5 = 0, s5 = !1, c5 = !1, l5 = null, u5 = null, d5 = !1;
function f5(e) {
	e !== d5 && (d5 = e, e && console.error("[phlix-ui] SyncPlay: watch group unavailable under cookie custody — the bearer subprotocol carrier can never exist while the session lives only in an HttpOnly cookie, so the :8097 dial goes out credential-free and a secret-configured server refuses it pre-101. Follow-on (needs server + contracts work): a short-lived WS ticket mint."), u5?.(e));
}
var p5 = () => {
	c5 && (xx.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), v5());
}, m5 = () => {
	typeof document < "u" && document.visibilityState === "visible" && p5();
}, h5 = !1;
function g5(e) {
	h5 !== e && (typeof window < "u" && (e ? (window.addEventListener("online", p5), document.addEventListener("visibilitychange", m5)) : (window.removeEventListener("online", p5), document.removeEventListener("visibilitychange", m5))), h5 = e);
}
function _5(e) {
	c5 !== e && (c5 = e, g5(e), l5?.(e));
}
function v5() {
	if (!c5 || !e5) return !1;
	_5(!1), t5 = 0;
	try {
		r7(e5);
	} catch (e) {
		return xx.error("[SyncPlay] Wake retry refused by enforceSecureSockets — staying parked", e), _5(!0), !1;
	}
	return !0;
}
var $ = null, y5 = null, b5 = null, x5 = null, S5 = null;
function C5() {
	S5?.stop(), S5 = null;
}
var w5 = null;
function T5(e) {
	let t = typeof window > "u" ? p8 : g8(window.__PHLIX__);
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function E5() {
	let e = function() {
		try {
			return wi().getAccessToken();
		} catch {
			return null;
		}
	}();
	return e ? ["bearer", e] : void 0;
}
var e7 = class extends Error {
	constructor(e, t) {
		super(e, t), this.name = "InsecureSocketError";
	}
};
function t7(e) {
	if ($) try {
		let t = JSON.parse(e.data);
		$.handleIncoming(t);
	} catch {
		o5++, s5 || (s5 = !0, xx.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function n7(e) {
	if (!(e && e.target !== Ex) && !c5) {
		if (Ex = null, C5(), $ && $.onDisconnect(), e5 && i5 === null && t5 < n5) {
			let e = r5 * 2 ** t5;
			t5++;
			let t = e5;
			xx.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${t5})`), i5 = setTimeout(() => {
				if (i5 = null, !c5 && e5 === t) try {
					r7(t);
				} catch (e) {
					xx.error("[SyncPlay] Reconnect dial refused by enforceSecureSockets — parking the ladder", e), t5 = 0, $ = null, _5(!0);
				}
			}, e);
		} else t5 >= n5 && (xx.warn("[SyncPlay] Max reconnect attempts reached, giving up"), t5 = 0, $ = null, a5(), _5(!0));
	}
}
function r7(e, t, n, r) {
	let i = T5(e);
	if (function(e, t) {
		if (/^ws:/i.test(e) && typeof window < "u" && window.__PHLIX__?.enforceSecureSockets === !0) throw new e7(`[phlix-ui] ${t}: refusing the plaintext ws:// dial to ${e} — enforceSecureSockets is ON. To keep the guard AND the socket: serve the page over https: (the same-origin derivation then dials wss://), or pin a TLS endpoint with __PHLIX__.wsUrl='wss://host[:port]' (the R12-02 operator seam). To allow plaintext LAN dials again, set enforceSecureSockets: false (the default).`);
	}(i, "SyncPlay :8097 dial"), t && (w5 = t), Ex && e5 !== e) {
		let e = Ex;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), $ = e5 = Ex = null, C5();
	}
	if (Ex && e5 === e) return;
	e5 = e;
	let a = n ?? y5 ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, o = r ?? b5 ?? "Anonymous";
	y5 = a, b5 = o, $ = new sx({
		send: (e) => {
			Ex && Ex.readyState === WebSocket.OPEN && Ex.send(function(e) {
				return JSON.stringify(e);
			}(e));
		},
		now: () => Date.now(),
		memberId: a,
		memberName: o,
		onPlaybackCommand: (e) => {
			w5 && w5({
				type: e.type,
				position: lx(e.position),
				roomId: e5 ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r, i) => {
			w5 && w5({
				type: n ? "play" : "pause",
				position: lx(t),
				roomId: e5 ?? void 0,
				serverTimeMs: r,
				...i?.suggested_rate === void 0 ? {} : { rate: i.suggested_rate }
			});
		},
		onNudge: (e, t) => {
			xx.log(`[SyncPlay] Server nudge for ${e}: rate=${t.suggested_rate ?? "n/a"} drift=${t.drift_ms ?? "n/a"}ms direction=${t.direction ?? "n/a"}`);
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			xx.error(`[SyncPlay] Error: ${e} - ${t}`), Sx?.(e, t), wx?.(e, t);
		},
		onInfo: (e) => {
			xx.log(`[SyncPlay] Info: ${e}`);
		}
	}), xx.log(`[SyncPlay] Opening WebSocket to ${i}`);
	let s = E5(), c;
	!s && yi(wi()) === "cookie" ? f5(!0) : d5 && f5(!1);
	try {
		c = new WebSocket(i, s);
	} catch (e) {
		xx.error("[SyncPlay] WebSocket constructor refused the handshake", e), n7();
		return;
	}
	Ex = c, c.onopen = () => {
		xx.log("[SyncPlay] WebSocket connected"), t5 = 0, $ && e5 && ($.joinGroup(e5, x5 ?? void 0), function(e) {
			C5(), S5 = ix({
				ping: () => e.pingTime(),
				now: () => Date.now(),
				schedule: (e, t) => setTimeout(e, t),
				cancel: (e) => clearTimeout(e),
				intervalMs: nx
			});
		}($));
	}, c.onmessage = t7, c.onclose = n7, c.onerror = (e) => {
		xx.error("[SyncPlay] WebSocket error", e);
	};
}
function i7() {
	if ($) {
		try {
			$.leaveGroup();
		} catch {}
		$.onDisconnect(), $ = null;
	}
	if (C5(), Ex) {
		let e = Ex;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), Ex = null;
	}
	e5 = null, t5 = 0, a5(), _5(!1), f5(!1), x5 = null;
}
function a7(e) {
	if (!$ || !Ex || Ex.readyState !== WebSocket.OPEN) return !1;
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
var o7 = !1, s7 = [
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
];
function c7(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function l7(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function u7(e) {
	let t = l7(e), n = t.length * 8;
	for (t.push(128); t.length % 64 != 56;) t.push(0);
	let r = Math.floor(n / 4294967296), i = n % 4294967296;
	t.push(r >>> 24 & 255, r >>> 16 & 255, r >>> 8 & 255, r & 255, i >>> 24 & 255, i >>> 16 & 255, i >>> 8 & 255, i & 255);
	let a = 0x6a09e667, o = 0xbb67ae85, s = 0x3c6ef372, c = 0xa54ff53a, l = 0x510e527f, u = 0x9b05688c, d = 528734635, f = 0x5be0cd19, p = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let n = 0; n < 16; n += 1) {
			let r = e + n * 4;
			p[n] = (t[r] << 24 | t[r + 1] << 16 | t[r + 2] << 8 | t[r + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e += 1) {
			let t = (c7(p[e - 15], 7) ^ c7(p[e - 15], 18) ^ p[e - 15] >>> 3) >>> 0, n = (c7(p[e - 2], 17) ^ c7(p[e - 2], 19) ^ p[e - 2] >>> 10) >>> 0;
			p[e] = p[e - 16] + t + p[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, h = l, g = u, _ = d, v = f;
		for (let e = 0; e < 64; e += 1) {
			let t = (c7(h, 6) ^ c7(h, 11) ^ c7(h, 25)) >>> 0, a = (h & g ^ ~h & _) >>> 0, o = v + t + a + s7[e] + p[e] >>> 0, s = ((c7(n, 2) ^ c7(n, 13) ^ c7(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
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
function d7(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return u7(e);
}
function f7(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function p7(e, t, n) {
	if (e instanceof G) {
		let n = f7(e.body, "code");
		if (n !== null && ni(n)) return ai(n, t);
	}
	return e instanceof Error && e.message !== "" && console.error("[phlix-ui] unlocalized error detail:", e.message), n;
}
var m7 = .25;
function h7(e, t) {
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
var g7 = .5;
function _7(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > g7;
		default: return !1;
	}
}
var v7 = 5e3;
function y7() {
	let e = To().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var b7 = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), nn(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, x7 = V("phlix-syncplay", () => {
	let { t: e } = J(), t = f("phlixConfig", null), n = C(null), i = C(null), a = C(null), o = C([]), s = C(null), c = C(!1), l = C(!1);
	(function(e) {
		l5 = e;
	})((e) => {
		l.value = e;
	});
	let u = C(d5);
	(function(e) {
		u5 = e;
	})((e) => {
		u.value = e;
	});
	let d = C(o7), p = C(0), m = 0, h = C(null), g = null, _ = null;
	function v() {
		return Date.now() + (h.value ?? 0);
	}
	function y() {
		m = v();
	}
	function b(e) {
		if (e === void 0 || !Number.isFinite(e)) return;
		let t = e - Date.now(), n = h.value;
		if (n === null) {
			h.value = t;
			return;
		}
		let r = t - n;
		Math.abs(r) <= 500 ? h.value = n + r * m7 : h.value = t;
	}
	let x = r(() => i.value !== null), S = r(() => i.value ? i.value.state === "playing" || i.value.state === "paused" : !1), w = r(() => o.value.filter((e) => e.isOnline)), T = r(() => {
		let e = i.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		let t = (v() - m) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return p.value - n;
	});
	function E() {
		let e = i.value;
		e ? e.state === "playing" && function(e) {
			$ && Ex && Ex.readyState === WebSocket.OPEN && $.reportPosition(e.playbackPosition, e.playbackRate > 0);
		}({
			sessionId: e.id,
			playbackPosition: p.value * 1e3,
			playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
			serverTime: e.serverTime,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		}) : D();
	}
	function D() {
		g !== null && (clearInterval(g), g = null);
	}
	function O(e, t, r, a, s) {
		let { room: c, session: l } = r;
		i.value = l, h.value = null, y(), n.value = {
			...n.value ?? {},
			...c,
			currentSession: l
		}, o.value = l.activeUsers, function(e, t, n, r, i) {
			t5 = 0, _5(!1), x5 = i ?? null, a5(), o5 = 0, s5 = !1, r7(e, t, n, r);
		}(t, (e) => {
			k(e);
		}, void 0, a, s), _ = e, Tx(() => function() {
			let e = _;
			i.value && e && j(e).catch(() => {});
		}()), D(), g = setInterval(E, v7);
	}
	function k(e) {
		if (!i.value) return;
		b("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = h7(i.value, e);
		t.reanchor && y(), i.value = t.session;
	}
	function A(t, n, r) {
		if (i.value) {
			if (!a7({
				type: n,
				position: r?.position === void 0 ? void 0 : r.position * 1e3,
				rate: r?.rate,
				issuedBy: i.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw s.value = e("syncplay.commandNotDelivered"), new b7(n);
			if (i.value) {
				let e = h7(i.value, {
					type: n,
					position: r?.position,
					rate: r?.rate
				});
				e.reanchor && y(), i.value = e.session;
			}
		}
	}
	async function j(n) {
		if (i.value) try {
			let e = await bx(n).getState(i.value.id);
			i.value = e, y();
		} catch (n) {
			throw s.value = p7(n, t?.locale, e("syncplay.errorRefreshState")), n;
		}
	}
	return {
		currentRoom: n,
		currentSession: i,
		members: o,
		error: s,
		isLoading: c,
		reconnectExhausted: l,
		syncPlayCustodyStarved: u,
		hubRelayCustodyStarved: d,
		localPlaybackPosition: p,
		pendingPlayMedia: a,
		isInRoom: x,
		isSynced: S,
		onlineMembers: w,
		syncStatus: r(() => i.value ? i.value.state === "waiting" ? "re-syncing" : Math.abs(T.value) > 2 ? "outOfSync" : "synced" : "outOfSync"),
		driftAmount: T,
		serverClockOffsetMs: h,
		createAndJoinRoom: async function(r, i) {
			c.value = !0, s.value = null;
			let a = null;
			try {
				let e = bx(r), t = y7(), o = i.password !== void 0 && i.password.trim() !== "" ? i.password : void 0, s = o === void 0 ? void 0 : d7(o), c = await e.createRoom({
					name: i.name,
					...o === void 0 ? {} : { password: o },
					memberName: t
				});
				a = c.id;
				let l = await e.joinRoom(c.id, t, o);
				n.value = c, O(r, c.id, l, t, s);
			} catch (n) {
				if (s.value = p7(n, t?.locale, e("syncplay.errorCreate")), a !== null) try {
					await bx(r).leaveRoom(a);
				} catch {}
				throw n;
			} finally {
				c.value = !1;
			}
		},
		joinRoom: async function(n, r, i) {
			c.value = !0, s.value = null;
			try {
				let e = bx(n), t = y7(), a = i !== void 0 && i !== "" ? i : void 0, o = a === void 0 ? void 0 : d7(a);
				O(n, r, await e.joinRoom(r, t, a), t, o);
			} catch (n) {
				throw s.value = p7(n, t?.locale, e("syncplay.errorJoin")), n;
			} finally {
				c.value = !1;
			}
		},
		leaveRoom: async function(r) {
			if (n.value) {
				c.value = !0, s.value = null;
				try {
					let i = bx(r);
					try {
						await i.leaveRoom(n.value.id);
					} catch (n) {
						s.value = p7(n, t?.locale, e("syncplay.errorLeave"));
					}
				} finally {
					D(), i7(), n.value = null, i.value = null, o.value = [], p.value = 0, h.value = null, Tx(null), _ = null, a.value = null, c.value = !1;
				}
			}
		},
		onRemoteStateUpdate: k,
		sendCommand: A,
		notifyTransportCommand: function(e, t, n) {
			let r = i.value;
			if (r && _7(r, t, n?.position)) try {
				A(e, t, n);
			} catch {}
		},
		refreshState: j,
		refreshMembers: async function(r) {
			if (n.value) try {
				let e = await bx(r).getMembers(n.value.id);
				o.value = e;
			} catch (n) {
				throw s.value = p7(n, t?.locale, e("syncplay.errorRefreshMembers")), n;
			}
		},
		clearError: function() {
			s.value = null;
		},
		retryRealtimeConnection: function() {
			return v5();
		},
		updateLocalPosition: function(e) {
			Object.is(p.value, e) || (p.value = e);
		},
		applyPendingPlayMedia: function(e) {
			a.value = e, i.value &&= {
				...i.value,
				currentMediaId: e.mediaId
			};
		},
		consumePendingPlayMedia: function() {
			a.value = null;
		}
	};
}), S7 = {
	key: 0,
	class: "syncplay-overlay"
}, C7 = { class: "syncplay-overlay__badge" }, w7 = { class: "syncplay-overlay__label" }, T7 = { class: "syncplay-overlay__status-label" }, E7 = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, e9 = { class: "syncplay-overlay__reconnect-label" }, t9 = { class: "syncplay-overlay__members" }, n9 = { class: "syncplay-overlay__member-count" }, r9 = { class: "syncplay-overlay__member-list" }, i9 = { class: "syncplay-overlay__member-name" }, a9 = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, o9 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let n = t, { t: i } = J(), c = x7(), d = ho(), f = r(() => n.apiBase ?? d.value), p = r(() => c.currentRoom?.name ?? "SyncPlay"), m = r(() => c.onlineMembers.length), h = r(() => c.syncStatus), g = r(() => {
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
		return (t, n) => j(c).isInRoom ? (S(), o("div", S7, [
			s("div", C7, [u(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), s("span", w7, "SyncPlay: " + k(p.value), 1)]),
			s("div", { class: _(["syncplay-overlay__status", `syncplay-overlay__status--${h.value}`]) }, [u(Y, {
				name: v.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), s("span", T7, k(g.value), 1)], 2),
			j(c).reconnectExhausted ? (S(), o("div", E7, [
				u(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				s("span", e9, k(j(i)("syncplay.reconnectExhausted")), 1),
				u(hv, {
					variant: "ghost",
					size: "sm",
					onClick: b
				}, {
					default: L(() => [l(k(j(i)("common.retry")), 1)]),
					_: 1
				})
			])) : a("", !0),
			s("div", t9, [s("span", n9, [u(Y, { name: "user" }), l(" " + k(j(i)("syncplay.members", { count: m.value })), 1)]), s("ul", r9, [(S(!0), o(e, null, w(j(c).onlineMembers.slice(0, 5), (e) => (S(), o("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= s("span", { class: "syncplay-overlay__member-dot" }, null, -1), s("span", i9, k(e.name), 1)]))), 128)), j(c).onlineMembers.length > 5 ? (S(), o("li", a9, k(j(i)("syncplay.moreMembers", { count: j(c).onlineMembers.length - 5 })), 1)) : a("", !0)])]),
			u(hv, {
				variant: "ghost",
				size: "sm",
				onClick: y
			}, {
				default: L(() => [l(k(j(i)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]), s9 = ["aria-label"], c9 = ["aria-checked", "tabindex"], l9 = ["aria-checked", "tabindex"], u9 = {
	key: 0,
	class: "syncplay-modal__fields"
}, d9 = { class: "syncplay-modal__field" }, f9 = {
	class: "syncplay-modal__label",
	for: "room-name"
}, p9 = ["placeholder"], m9 = { class: "syncplay-modal__field" }, h9 = {
	class: "syncplay-modal__label",
	for: "room-password"
}, g9 = { class: "syncplay-modal__pw-wrap" }, _9 = ["type"], v9 = ["aria-label", "aria-pressed"], y9 = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, b9 = {
	key: 1,
	class: "syncplay-modal__fields"
}, x9 = { class: "syncplay-modal__field" }, S9 = {
	class: "syncplay-modal__label",
	for: "room-id"
}, C9 = ["placeholder"], w9 = { class: "syncplay-modal__field" }, T9 = {
	class: "syncplay-modal__label",
	for: "room-password"
}, E9 = { class: "syncplay-modal__pw-wrap" }, eS = [
	"type",
	"required",
	"aria-describedby"
], tS = ["aria-label", "aria-pressed"], nS = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, rS = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, iS = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, aS = {
	key: 4,
	class: "syncplay-modal__rooms"
}, oS = { class: "syncplay-modal__rooms-title" }, sS = { class: "syncplay-modal__rooms-list" }, cS = ["onClick"], lS = { class: "syncplay-modal__room-name" }, uS = { class: "syncplay-modal__room-count" }, dS = {
	key: 5,
	class: "syncplay-modal__loading",
	role: "status"
}, fS = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = x7(), h = ho(), v = r(() => c.apiBase ?? h.value), y = C("create"), b = C(null), x = C(null);
		function T(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), y.value = "create", b.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), y.value = "join", x.value?.focus();
			}
		}
		let E = C(""), D = C(""), O = C(""), A = C(!1), M = C(!1), N = C(null), z = f("phlixConfig", null), ee = C(!1), V = C(null), te = C(!1), H = C([]), ne = C(!1), re = r(() => E.value.trim().length > 0), ie = r(() => D.value.trim().length > 0 && (!M.value || O.value !== "")), ae = r(() => (y.value === "create" ? re.value : ie.value) && !ee.value);
		I(() => c.modelValue, async (e) => {
			e && (V.value = null, te.value = !1, E.value = "", O.value = "", A.value = !1, M.value = !1, c.prefilledRoomId ? (D.value = c.prefilledRoomId, y.value = "join") : (D.value = "", y.value = "create"), await oe());
		});
		async function oe() {
			ne.value = !0, te.value = !1;
			try {
				let e = new gx(v.value);
				H.value = await e.listGroups();
			} catch (e) {
				H.value = [], te.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				ne.value = !1;
			}
		}
		async function se() {
			if (ae.value) {
				ee.value = !0, V.value = null;
				try {
					y.value === "create" ? await m.createAndJoinRoom(v.value, {
						name: E.value.trim(),
						password: O.value
					}) : await m.joinRoom(v.value, D.value.trim(), O.value), m.currentRoom && d("joined", m.currentRoom), d("update:modelValue", !1);
				} catch (e) {
					y.value === "join" && _x(e) ? (M.value = !0, V.value = ai("syncplay.invalid_password", z?.locale, null), g(() => N.value?.focus())) : V.value = p7(e, z?.locale, y.value === "create" ? p("syncplay.errorCreate") : p("syncplay.errorJoin"));
				} finally {
					ee.value = !1;
				}
			}
		}
		function ce() {
			d("update:modelValue", !1);
		}
		return (n, r) => (S(), i(dv, {
			"model-value": t.modelValue,
			title: j(p)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": r[8] ||= (e) => d("update:modelValue", e),
			onClose: ce
		}, {
			footer: L(() => [u(hv, {
				variant: "ghost",
				type: "button",
				onClick: ce
			}, {
				default: L(() => [l(k(j(p)("common.close")), 1)]),
				_: 1
			}), u(hv, {
				variant: "solid",
				type: "button",
				loading: ee.value,
				disabled: !ae.value,
				onClick: se
			}, {
				default: L(() => [l(k(y.value === "create" ? j(p)("syncplay.createRoom") : j(p)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: L(() => [s("form", {
				class: "syncplay-modal",
				onSubmit: B(se, ["prevent"])
			}, [
				s("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": j(p)("syncplay.modeSelect"),
					onKeydown: T
				}, [s("button", {
					ref_key: "createOptionEl",
					ref: b,
					type: "button",
					role: "radio",
					class: _(["syncplay-modal__tab", { "is-active": y.value === "create" }]),
					"aria-checked": y.value === "create",
					tabindex: y.value === "create" ? 0 : -1,
					onClick: r[0] ||= (e) => y.value = "create"
				}, k(j(p)("syncplay.createRoom")), 11, c9), s("button", {
					ref_key: "joinOptionEl",
					ref: x,
					type: "button",
					role: "radio",
					class: _(["syncplay-modal__tab", { "is-active": y.value === "join" }]),
					"aria-checked": y.value === "join",
					tabindex: y.value === "join" ? 0 : -1,
					onClick: r[1] ||= (e) => y.value = "join"
				}, k(j(p)("syncplay.joinRoom")), 11, l9)], 40, s9),
				y.value === "create" ? (S(), o("div", u9, [s("div", d9, [s("label", f9, k(j(p)("syncplay.roomName")), 1), R(s("input", {
					id: "room-name",
					"onUpdate:modelValue": r[2] ||= (e) => E.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: j(p)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, p9), [[F, E.value]])]), s("div", m9, [
					s("label", h9, k(j(p)("syncplay.roomPassword")), 1),
					s("div", g9, [R(s("input", {
						id: "room-password",
						"onUpdate:modelValue": r[3] ||= (e) => O.value = e,
						type: A.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, _9), [[P, O.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": A.value ? j(p)("auth.hidePassword") : j(p)("auth.showPassword"),
						"aria-pressed": A.value,
						onClick: r[4] ||= (e) => A.value = !A.value
					}, [u(Y, { name: A.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, v9)]),
					s("p", y9, k(j(p)("syncplay.passwordOptional")), 1)
				])])) : (S(), o("div", b9, [s("div", x9, [s("label", S9, k(j(p)("syncplay.roomId")), 1), R(s("input", {
					id: "room-id",
					"onUpdate:modelValue": r[5] ||= (e) => D.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: j(p)("syncplay.roomIdPlaceholder"),
					autocomplete: "off"
				}, null, 8, C9), [[F, D.value]])]), s("div", w9, [
					s("label", T9, k(j(p)("syncplay.roomPassword")), 1),
					s("div", E9, [R(s("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: N,
						"onUpdate:modelValue": r[6] ||= (e) => O.value = e,
						type: A.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: M.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": M.value ? "room-password-hint" : void 0
					}, null, 8, eS), [[P, O.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": A.value ? j(p)("auth.hidePassword") : j(p)("auth.showPassword"),
						"aria-pressed": A.value,
						onClick: r[7] ||= (e) => A.value = !A.value
					}, [u(Y, { name: A.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, tS)]),
					M.value ? (S(), o("p", nS, k(j(p)("syncplay.lockedRoomHint")), 1)) : a("", !0)
				])])),
				V.value ? (S(), o("p", rS, k(V.value), 1)) : a("", !0),
				y.value === "join" && te.value ? (S(), o("div", iS, [s("span", null, k(j(p)("syncplay.errorLoadRooms")), 1), s("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: oe
				}, k(j(p)("common.retry")), 1)])) : a("", !0),
				y.value === "join" && H.value.length > 0 ? (S(), o("div", aS, [s("h3", oS, k(j(p)("syncplay.availableRooms")), 1), s("ul", sS, [(S(!0), o(e, null, w(H.value, (e) => (S(), o("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [s("button", {
					type: "button",
					class: "syncplay-modal__room-btn",
					onClick: (t) => function(e) {
						y.value = "join", D.value = e.id, E.value = e.name, M.value = !e.isPublic;
					}(e)
				}, [
					u(Y, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					s("span", lS, k(e.name), 1),
					e.isPublic ? a("", !0) : (S(), i(Y, {
						key: 0,
						name: "lock",
						label: j(p)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					s("span", uS, k(j(p)("syncplay.members", { count: e.memberCount })), 1)
				], 8, cS)]))), 128))])])) : a("", !0),
				ne.value ? (S(), o("div", dS, [u(Y, { name: "spinner" }), s("span", null, k(j(p)("common.loading")), 1)])) : a("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-4564f3ca"]]), pS = {
	key: 0,
	class: "syncplay-controls"
}, mS = ["aria-label"], hS = { class: "syncplay-controls__wait-label" }, gS = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, _S = { class: "syncplay-controls__reconnect-label" }, vS = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, yS = { class: "syncplay-controls__reconnect-label" }, bS = { class: "syncplay-controls__transport" }, xS = ["aria-label"], SS = ["aria-label"], CS = ["aria-label"], wS = { class: "syncplay-controls__status-label" }, TS = 10, ES = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let n = e, i = t, { t: c } = J(), l = x7(), d = eo(), p = f("phlixConfig", null), m = ho(), h = r(() => n.apiBase ?? m.value);
		Cx((e) => {
			d.error(ai(e, p?.locale, c("syncplay.commandRejected")));
		}), x(() => Cx(null));
		let g = C(!1), v = r(() => g.value || l.syncStatus === "re-syncing");
		function y() {
			l.retryRealtimeConnection();
		}
		async function b() {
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
			n.isPlaying ? await w() : await b();
		}
		async function E(e) {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "seek", { position: e }), i("seek", e);
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function D() {
			await E(Math.max(0, n.position - TS));
		}
		async function O() {
			await E(Math.min(n.duration, n.position + TS));
		}
		return I(() => l.syncStatus, (e) => {
			e === "re-syncing" ? g.value = !0 : g.value = !1;
		}), (t, n) => j(l).isInRoom ? (S(), o("div", pS, [
			v.value ? (S(), o("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": j(c)("syncplay.waitingForMembers")
			}, [u(Y, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), s("span", hS, k(j(c)("syncplay.waitingForMembers")), 1)], 8, mS)) : a("", !0),
			j(l).reconnectExhausted ? (S(), o("div", gS, [
				u(Y, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				s("span", _S, k(j(c)("syncplay.reconnectExhausted")), 1),
				s("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: y
				}, k(j(c)("common.retry")), 1)
			])) : a("", !0),
			j(l).syncPlayCustodyStarved || j(l).hubRelayCustodyStarved ? (S(), o("div", vS, [u(Y, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), s("span", yS, k(j(c)("syncplay.cookieCustodyUnavailable")), 1)])) : a("", !0),
			s("div", bS, [
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": j(c)("syncplay.rewind"),
					onClick: D
				}, [u(Y, { name: "rewind" })], 8, xS),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? j(c)("syncplay.pauseAll") : j(c)("syncplay.playAll"),
					onClick: T
				}, [u(Y, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, SS),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": j(c)("syncplay.fastForward"),
					onClick: O
				}, [u(Y, { name: "forward" })], 8, CS)
			]),
			s("div", { class: _(["syncplay-controls__status", `syncplay-controls__status--${j(l).syncStatus}`]) }, [u(Y, {
				name: j(l).syncStatus === "synced" ? "check" : j(l).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), s("span", wS, k(j(l).syncStatus === "synced" ? j(c)("syncplay.synced") : j(l).syncStatus === "outOfSync" ? j(c)("syncplay.outOfSync") : j(c)("syncplay.reSyncing")), 1)], 2)
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]);
function eC(e, t) {
	let n = !1, r = t.map((t) => {
		let r = function(e, t) {
			return String(d4(e, t));
		}(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var tC = { class: "player__stage" }, nC = ["src", "poster"], rC = [
	"src",
	"srclang",
	"label"
], iC = {
	key: 0,
	class: "player__buffering"
}, aC = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, oC = { class: "player__meta" }, sC = ["aria-label"], cC = { class: "player__meta-text" }, lC = { class: "player__eyebrow" }, uC = { class: "player__title" }, dC = { class: "player__sub numeric" }, fC = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, pC = {
	key: 1,
	class: "player__center"
}, mC = ["aria-label"], hC = ["aria-label"], gC = ["aria-label"], _C = { class: "player__btnrow" }, vC = ["aria-label"], yC = ["aria-label"], bC = ["aria-label"], xC = { class: "player__time numeric" }, SC = ["aria-label", "aria-pressed"], CC = ["title"], wC = ["aria-label"], TC = ["aria-label"], EC = ["aria-label", "aria-pressed"], ew = ["aria-label", "aria-pressed"], tw = ["aria-label"], nw = { class: "similar-modal" }, rw = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, iw = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, aw = { class: "similar-modal__state-title" }, ow = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, sw = { class: "similar-modal__state-title" }, cw = { class: "similar-modal__state-hint" }, lw = {
	key: 3,
	class: "similar-modal__results"
}, uw = ["onClick"], dw = { class: "similar-modal__poster" }, fw = ["src", "alt"], pw = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, mw = { class: "similar-modal__result-body" }, hw = { class: "similar-modal__result-title" }, gw = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, _w = { key: 0 }, vw = /*#__PURE__*/ X(/* @__PURE__ */ d({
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
		let { imgSrc: c } = p4(), d = t, p = n, m = xt(), h = st(), { t: v } = J(), x = x7(), T = ds(), E = r(() => T.isFavorite(d.media.id)), D = r(() => T.likeLevel(d.media.id));
		function O() {
			T.toggleFavorite(d.media.id, nt());
		}
		function A(e) {
			T.setLike(d.media.id, e, nt());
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
		], N = C(null), P = C(null), F = C(null), R = C(!0), z = r(() => Math.floor(m.position)), V = C(!1), te = C(!1), H = C(!1), ne = C(!1), re = ig(), ie = C(!1), ae = C(!1), oe = C(!1), se = C(!1), ce = C(null), de = C(null), fe = C(!1), pe = C(!1), _e = r(() => Math.floor(m.duration || 0)), ve = eo(), ye = C(!1);
		function be(e) {
			ve.success(v("syncplay.joinedRoom", { name: e.name }));
		}
		let xe = r(() => ie.value ? 1.35 : 1), U = C(y2(d.streamUrl, d.media.path)), Se = r(() => a4(d.media.streams)), Ce = 0;
		async function we() {
			let e = ++Ce;
			if (U.value) return;
			let t = await u4([d.streamUrl, d.media.path], d.playbackAudioTracks ?? [], Se.value);
			if (e !== Ce || !t || U.value) return;
			U.value = !0;
			let n = N.value?.currentTime ?? 0;
			ft(n > 0 ? n : vt.value);
		}
		I([() => d.playbackAudioTracks, Se], () => {
			we();
		}, { immediate: !0 });
		let Te = f("phlixConfig", null), Ee = ho(), et = f("resumeReporter", null), tt = !1;
		function nt() {
			return Ee.value;
		}
		let W = rh({
			apiBase: () => d.apiBase ?? "",
			hlsConfig: Te?.playerHlsConfig
		}), rt = bp({ apiBase: () => d.apiBase ?? "" }), it = null;
		function at(e) {
			it !== null && clearTimeout(it), it = setTimeout(() => {
				it = null, rt.fetch(e);
			}, 0);
		}
		let ot = r(() => d.thumbnailAt ?? rt.thumbnailAt), ct = r(() => U.value ? void 0 : d.streamUrl), lt = r(() => U.value && W.state.value !== "ready"), ut = r(() => U.value && (W.state.value === "preparing" || W.state.value === "idle")), dt = r(() => U.value && W.state.value === "error");
		function ft(e = 0) {
			let t = N.value, n = xm(navigator.connection?.downlinkMax);
			t && W.start(t, d.media.id, n, e);
		}
		function pt() {
			let e = N.value?.currentTime ?? 0;
			ft(e > 0 ? e : vt.value);
		}
		function mt(e) {
			m.quality === "original" && e !== "auto" ? W.loadVariantPlaylist(ue) : typeof e == "string" && e !== "auto" ? W.loadVariantPlaylist(e) : W.setLevel(e);
		}
		let ht = !1;
		function gt() {
			h.defaultQuality = le;
		}
		function _t() {
			let e = W.levels.value;
			if (e.length === 0) return !1;
			let t = h.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = W.variants.value;
				if (!t || t.length === 0) return !1;
				if (function(e, t) {
					let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
					return !!n && he(e, n) >= 0;
				}(e, t)) W.loadVariantPlaylist(ue);
				else {
					let t = ge(e);
					t >= 0 && W.setNextLevel(t), gt();
				}
				return !0;
			}
			let n = me(e, t);
			return n >= 0 ? W.setNextLevel(n) : gt(), !0;
		}
		I(() => W.levels.value, (e) => {
			ht || e.length === 0 || _t() && (ht = !0);
		}), I(() => W.variants.value, (e) => {
			!ht && e?.length && g(() => {
				ht || _t() && (ht = !0);
			});
		}, { deep: !0 });
		let vt = C(m.resumePositionFor(d.media.id) ?? 0), yt = C(!U.value && vt.value > 0), bt = null, St = C(!1), Ct = C(8), wt, Tt = C(null), en = C(0), tn = C(!1), nn = C([]), G = C(!1), rn = C(null);
		function an(e, t) {
			Tt.value = e, en.value = t, nn.value = [], rn.value = null, tn.value = !0, K(e, t);
		}
		let on = null, sn = null, cn = null;
		function ln() {
			let e = d.apiBase ?? "";
			return (sn === null || cn !== e) && (sn = new Ea({ baseUrl: e }), cn = e), sn;
		}
		async function K(e, t) {
			on?.abort();
			let n = on = new AbortController();
			G.value = !0, rn.value = null;
			try {
				let r = await ln().searchByMarker(e, t, 30, 20, n.signal);
				nn.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				rn.value = v("player.similarFailed"), nn.value = [];
			} finally {
				on === n && (G.value = !1);
			}
		}
		function un() {
			on?.abort(), tn.value = !1, nn.value = [], rn.value = null, Tt.value = null;
		}
		function dn() {
			Tt.value !== null && K(Tt.value, en.value);
		}
		let fn = f(ee, null), pn = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, mn = r(() => Tt.value ? v(pn[Tt.value]) : v("player.similarMedia")), hn = r(() => m.upNext);
		function gn() {
			U.value = y2(d.streamUrl, d.media.path), we(), vt.value = m.resumePositionFor(d.media.id) ?? 0, yt.value = !U.value && vt.value > 0, bt = null, ci = !1, wr = !1, xr.value = [], br.value = !1, Tr = !1, fr.value = -1, ri = null, ht = !1, tt = !1, ir(), Tn = !1, tr = 0, er = 0, bn(), St.value = !1, W.reset(), N.value && (N.value.currentTime = 0), U.value && ft(vt.value), at(d.media.id);
		}
		function _n(e) {
			let t = N.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : bt = n, x.notifyTransportCommand("", "seek", { position: n });
		}
		function vn() {
			_n(vt.value), yt.value = !1, N.value?.play()?.catch(() => {});
		}
		function yn() {
			bt = null, _n(0), m.clearResume(d.media.id), yt.value = !1, N.value?.play()?.catch(() => {});
		}
		function bn() {
			wt &&= (clearInterval(wt), void 0);
		}
		function xn() {
			tt || (tt = !0, et?.finish()), fa(), R.value = !0, m.upNext && (St.value = !0, h.autoplay && (Ct.value = 8, bn(), wt = setInterval(() => {
				--Ct.value, Ct.value <= 0 && (bn(), Sn());
			}, 1e3)));
		}
		function Sn() {
			bn(), St.value = !1;
			let e = m.next(d.streamUrlFor);
			e && p("play-next", e);
		}
		function Cn() {
			bn(), St.value = !1;
		}
		function wn() {
			if (U.value) return;
			let e = N.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(b2(e) || t) && (nr(), ir(), U.value = !0, ft(e?.currentTime ?? 0));
		}
		let Tn = !1, En = null, er = 0, tr = 0;
		function nr() {
			if (Tn) return;
			Tn = !0;
			let e = d.media?.id;
			e != null && e !== "" && ln().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, S2({ videoCodec: Se.value })).catch(() => {});
		}
		function rr() {
			if (En !== null || Tn || U.value) return;
			let e = N.value;
			e && (er = Date.now(), tr = e.currentTime, En = setTimeout(() => {
				En = null;
				let e = N.value;
				e && !U.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), er, e.currentTime, tr) && (nr(), U.value = !0, ft(e.currentTime));
			}, x2));
		}
		function ir() {
			En !== null && (clearTimeout(En), En = null);
		}
		let ar = C([]), or = C([]), sr = C(-1), cr = C(!1), lr = r(() => W.state.value === "ready" && W.audioTracks.value.length > 0), ur = r(() => W.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), dr = r(() => (d.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), fr = C(-1), pr = r(() => !lr.value && !U.value && or.value.length === 0 && dr.value.length > 1), mr = r(() => or.value.length > 0 ? !1 : W.state.value === "ready" ? !lr.value && W.hasAudio.value : !U.value && !pr.value && dr.value.length === 1), hr = r(() => lr.value ? ur.value : pr.value ? dr.value : or.value.length > 0 ? or.value : mr.value ? [{
			index: 0,
			language: "",
			label: v("player.audioOriginal"),
			kind: "audio"
		}] : or.value), gr = r(() => {
			if (lr.value) return W.currentAudioTrack.value;
			if (pr.value) {
				if (fr.value >= 0) return fr.value;
				let e = (d.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : d.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return or.value.length === 0 && mr.value ? 0 : sr.value;
		}), _r = C(!1), vr = m.subtitleLang, yr = r(() => {
			let e = d.apiBase ?? "", t = U.value ? W.subtitleTracks.value : eC(e, d.playbackSubtitleTracks ?? []);
			if (xr.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = eC(e, xr.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), br = C(!1), xr = C([]), Sr = r(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(h.defaultSubtitleLang), t(h.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function Cr(e) {
			let t = e.url.split("?")[0];
			xr.value.some((e) => e.url.split("?")[0] === t) || (xr.value = [...xr.value, e]);
		}
		let wr = !1, Tr = !1;
		function Er() {
			if (wr) return;
			if (h.subtitlePreferenceSet) {
				wr = !0;
				return;
			}
			let e = yr.value.find((e) => e.default);
			if (!e) return;
			let t = ar.value.find((t) => t.language === (e.language || e.label));
			t && (m.setSubtitle(t.language), vr = t.language, wr = !0);
		}
		function ei() {
			if (Tr) return;
			let e = h.defaultAudioLang;
			if (!e) return;
			let t = hr.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = gr.value;
			r >= 0 && r < t.length || (ii(n), Tr = !0);
		}
		let ti = r(() => ar.value.some((e) => e.language === m.subtitleLang));
		function ni() {
			let e = N.value;
			ar.value = b_(e), or.value = x_(e), sr.value = E_(e), Er(), ei();
		}
		let ri = null;
		function ii(e) {
			if (!mr.value) {
				if (lr.value) W.setAudioTrack(e);
				else if (pr.value) {
					if (e === gr.value) return;
					fr.value = e, ri = e, U.value = !0, ft(N.value?.currentTime ?? 0);
				} else T_(N.value, e), sr.value = e;
			}
		}
		I(lr, (e) => {
			if (!e || ri === null) return;
			let t = ri;
			ri = null, t >= 0 && t < W.audioTracks.value.length && W.setAudioTrack(t);
		}), I(yr, () => {
			g(() => ni());
		}, { deep: !0 });
		let ai = null, oi, si = r(() => {
			let e = [];
			d.media.year && e.push({ text: String(d.media.year) }), d.media.rating && e.push({
				text: d.media.rating,
				cert: !0
			}), d.media.runtime && e.push({ text: `${d.media.runtime}m` });
			let t = d.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), ci = !1;
		function li() {
			if (!d.autoplay || ci || yt.value || lt.value) return;
			let e = N.value;
			if (!e || !e.paused) return;
			ci = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (m.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function ui() {
			li();
		}
		function di() {
			d.prevEpisode && p("play-episode", d.prevEpisode);
		}
		function fi() {
			d.nextEpisode && p("play-episode", d.nextEpisode);
		}
		function pi() {
			let e = N.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), nr());
			}) : e.pause());
		}
		function mi(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function hi() {
			if (ra !== null && (clearInterval(ra), ra = null), q) {
				q = !1;
				let e = N.value;
				e && Math.abs(e.volume - m.volume) > .001 && (e.volume = m.volume);
			}
			m.play(), m.setMediaPositionState(), rr(), x.notifyTransportCommand("", "play");
		}
		function gi() {
			m.pause(), m.setMediaPositionState(), V.value = !1, x.notifyTransportCommand("", "pause");
		}
		function _i() {
			V.value = !0, fa(), R.value = !0;
		}
		function vi() {
			V.value = !1, ga();
		}
		function yi() {
			let e = N.value;
			e && (En !== null && e.currentTime > tr && ir(), m.updateProgress(e.currentTime, e.duration, mi(e)), x.isInRoom && x.updateLocalPosition(e.currentTime));
		}
		function bi() {
			let e = N.value;
			e && (e.volume = m.volume, e.muted = m.muted, e.playbackRate = m.rate, bt !== null && (e.currentTime = e.duration ? Math.min(e.duration, bt) : bt, bt = null), m.updateProgress(e.currentTime, e.duration, mi(e)), m.setMediaPositionState(), ni());
		}
		function xi() {
			let e = N.value;
			e && m.updateProgress(e.currentTime, e.duration, mi(e));
		}
		function Si() {
			let e = N.value;
			e && (!q && Math.abs(e.volume - m.volume) > .001 && m.setVolume(e.volume), e.muted !== m.muted && m.toggleMute());
		}
		function Ci() {
			let e = N.value;
			e && e.playbackRate !== m.rate && m.setRate(e.playbackRate), m.setMediaPositionState();
		}
		function wi() {
			m.setMediaPositionState();
		}
		function Ti() {
			m.setMediaPositionState();
		}
		function Ei(e) {
			let t = N.value;
			if (t && m.duration > 0) {
				let n = Math.min(m.duration, Math.max(0, e));
				t.currentTime = n, x.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function ea(e) {
			Ei(m.position + e);
		}
		function ta() {
			H.value = !0, ga();
		}
		function na() {
			H.value = !1, ga();
		}
		let ra = null, q = !1;
		function ia() {
			let e = N.value;
			if (!e) {
				m.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), m.pause();
				return;
			}
			ra !== null && (clearInterval(ra), ra = null), q = !0;
			let t = .05;
			ra = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(ra), ra = null, e.volume = 0, e.pause(), m.pause());
			}, 50);
		}
		mg({
			playPause: pi,
			seekBy: ea,
			frameStep: (e) => {
				m.playing || Ei(m.position + e / 30);
			},
			volumeBy: (e) => m.setVolume(m.volume + e),
			toggleMute: function() {
				m.toggleMute();
			},
			toggleFullscreen: oa,
			toggleCaptions: function() {
				if (ti.value) vr = m.subtitleLang, m.setSubtitle(null);
				else {
					let e = vr && ar.value.some((e) => e.language === vr) ? vr : ar.value[0]?.language ?? null;
					m.setSubtitle(e);
				}
				p("captions");
			},
			toggleTheater: aa,
			togglePip: ca,
			skipIntro: function() {
				if (!d.markers) return;
				let e = m.position, t = d.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Ei(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!d.markers) return;
				let e = m.position, t = d.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Ei(t.startMs / 1e3);
			},
			sleepTimer: function() {
				ce.value?.toggleOpen();
			},
			seekToPercent: (e) => Ei(e * m.duration),
			speedStep: function(e) {
				let t = M.reduce((e, t, n) => Math.abs(t - m.rate) < Math.abs(M[e] - m.rate) ? n : e, 0), n = M[Math.min(M.length - 1, Math.max(0, t + e))];
				m.setRate(n);
			},
			toggleHelp: () => {
				ne.value = !ne.value;
			},
			toggleQuality: () => {
				U.value ? (fe.value = !fe.value, de.value?.toggleMenu?.()) : ve.show({
					message: v("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ne.value && !cr.value && !_r.value && !ye.value && !br.value && !tn.value && !pe.value });
		function aa() {
			ie.value = !ie.value, p("theater", ie.value);
		}
		I(() => m.muted, (e) => {
			let t = N.value;
			t && t.muted !== e && (t.muted = e);
		}), I(() => m.volume, (e) => {
			let t = N.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), I(() => m.rate, (e) => {
			let t = N.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), I(() => m.lastCommand, (e) => {
			e && (e.type === "seekTo" ? _n(e.value) : e.type === "seekBy" && _n(m.position + e.value));
		});
		function oa() {
			if (typeof document > "u") return;
			if (!se.value) {
				aa();
				return;
			}
			let e = P.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function sa() {
			te.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function ca() {
			let e = N.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			p("pip");
		}
		function la() {
			ae.value = !0;
		}
		function ua() {
			ae.value = !1;
		}
		let da = 0;
		function fa() {
			oi &&= (clearTimeout(oi), void 0);
		}
		function pa(e) {
			oi = setTimeout(ma, e);
		}
		function ma() {
			if (oi = void 0, !m.playing || H.value || V.value) return;
			let e = d.idleTimeout ?? 3e3, t = Date.now() - da;
			t < e ? pa(e - t) : R.value = !1;
		}
		function ha() {
			fa(), !m.playing || H.value || V.value || pa(d.idleTimeout ?? 3e3);
		}
		function ga() {
			da = Date.now(), R.value = !0, ha();
		}
		function _a() {
			da = Date.now(), R.value && oi !== void 0 || ga();
		}
		function va(e) {
			fg(e) && ga();
		}
		let ya = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", ba = "data-phlix-prev-tabindex", xa = "__phlix_no_tabindex__";
		function Sa(e) {
			let t = P.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(ya) ? [n] : Array.from(n.querySelectorAll(ya));
				for (let n of t) if (e) {
					let e = n.getAttribute(ba);
					e === null || e === xa ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(ba);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(ba, n.getAttribute("tabindex") ?? xa), n.setAttribute("tabindex", "-1"));
			}
		}
		I(R, (e) => {
			typeof document < "u" && (Sa(e), !e && document.activeElement instanceof HTMLElement && P.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), I(() => m.playing, (e) => {
			e ? (yt.value = !1, Cn(), ha()) : (fa(), V.value = !1, R.value = !0);
		}), Et(N);
		let Ca = null;
		b(() => {
			m.setCurrent(d.media, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), T.hydrate(d.media), typeof document < "u" && (document.addEventListener("fullscreenchange", sa), document.addEventListener("keydown", va), oe.value = document.pictureInPictureEnabled === !0, se.value = document.fullscreenEnabled === !0), Ca = m.bindMediaSession({
				onPlay: () => void N.value?.play()?.catch(() => {}),
				onPause: () => N.value?.pause(),
				onSeek: (e) => Ei(e),
				onNext: () => Sn(),
				onPrevious: () => di()
			}), ai = N.value?.textTracks ?? null, ai?.addEventListener?.("addtrack", ni), ai?.addEventListener?.("removetrack", ni), ni(), U.value && ft(vt.value), at(d.media.id);
		}), I(() => d.media, (e) => {
			m.setCurrent(e, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), gn();
		}), I(() => d.media?.id, () => {
			T.hydrate(d.media);
		}), I(() => x.currentSession, (e) => {
			e && (e.state === "playing" ? (N.value?.play()?.catch(() => {}), m.play()) : e.state === "paused" && (N.value?.pause(), m.pause()), x.updateLocalPosition(m.position), Math.abs(x.driftAmount) > 2 && _n(e.playbackPosition));
		});
		let wa = null;
		return I(() => x.pendingPlayMedia, async (e) => {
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
				if (x.pendingPlayMedia !== e) return;
			}
			if (t) {
				m.setCurrent(t, {
					resetPosition: !0,
					streamUrl: d.streamUrlFor?.(t) ?? ""
				}), N.value?.play()?.catch(() => {}), m.play(), x.consumePendingPlayMedia(), wa = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			wa !== n && (wa = n, p("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), y(() => {
			et?.reportFinal?.(), fa(), bn(), W.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", sa), document.removeEventListener("keydown", va)), Ca?.(), ai?.removeEventListener?.("addtrack", ni), ai?.removeEventListener?.("removetrack", ni), ra !== null && (clearInterval(ra), ra = null), it !== null && (clearTimeout(it), it = null), ir(), on?.abort();
		}), (n, r) => (S(), o("div", {
			ref_key: "containerRef",
			ref: P,
			class: _(["player", {
				"is-chrome-hidden": !R.value,
				"is-theater": ie.value
			}]),
			"data-player-surface": "",
			onPointermove: _a,
			onPointerdown: ga,
			onFocusin: ga
		}, [u(l2, {
			video: N.value,
			enabled: j(h).atmosphere,
			"tv-opt-in": j(h).atmosphere,
			playing: j(m).playing,
			"reduced-motion": j(h).effectiveReducedMotion,
			intensity: xe.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), s("div", tC, [
			s("video", {
				ref_key: "videoRef",
				ref: N,
				class: "player__video",
				src: ct.value,
				poster: j(c)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: hi,
				onPause: gi,
				onTimeupdate: yi,
				onLoadedmetadata: bi,
				onCanplay: ui,
				onWaiting: _i,
				onStalled: _i,
				onPlaying: vi,
				onProgress: xi,
				onVolumechange: Si,
				onRatechange: Ci,
				onSeeked: wi,
				onDurationchange: Ti,
				onEnded: xn,
				onError: wn,
				onEnterpictureinpicture: la,
				onLeavepictureinpicture: ua,
				onClick: pi
			}, [(S(!0), o(e, null, w(yr.value, (e) => (S(), o("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, rC))), 128))], 40, nC),
			r[21] ||= s("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			r[22] ||= s("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			V.value ? (S(), o("div", iC, [u(xv, {
				size: 38,
				label: j(v)("player.buffering")
			}, null, 8, ["label"]), s("span", aC, k(j(v)("player.buffering")), 1)])) : a("", !0),
			s("div", oC, [s("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": j(v)("player.back"),
				onClick: r[0] ||= B((e) => p("back"), ["stop"])
			}, [u(Y, { name: "arrow-left" })], 8, sC), s("div", cC, [
				s("p", lC, k(j(v)("player.nowPlaying")), 1),
				s("h2", uC, k(t.media.name), 1),
				s("div", dC, [(S(!0), o(e, null, w(si.value, (t, n) => (S(), o(e, { key: n }, [n > 0 && !t.cert ? (S(), o("span", fC, "·")) : a("", !0), s("span", { class: _({ player__cert: t.cert }) }, k(t.text), 3)], 64))), 128))])
			])]),
			lt.value ? a("", !0) : (S(), o("div", pC, [
				R.value ? (S(), o("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": j(v)("player.seekBackward"),
					onClick: r[1] ||= B((e) => ea(-10), ["stop"])
				}, [u(Y, { name: "rewind" }), s("span", { class: "player__center-skip-count" }, k(10))], 8, mC)) : a("", !0),
				s("button", {
					type: "button",
					class: _(["player__bigplay", { "is-playing": j(m).playing }]),
					"aria-label": j(m).playing ? j(v)("player.pause") : j(v)("player.play"),
					onClick: B(pi, ["stop"])
				}, [u(Y, { name: j(m).playing ? "pause" : "play" }, null, 8, ["name"])], 10, hC),
				R.value ? (S(), o("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": j(v)("player.seekForward"),
					onClick: r[2] ||= B((e) => ea(10), ["stop"])
				}, [u(Y, { name: "forward" }), s("span", { class: "player__center-skip-count" }, k(10))], 8, gC)) : a("", !0)
			])),
			u(g1, {
				video: N.value,
				language: j(m).subtitleLang,
				"style-config": j(h).captionStyle,
				lifted: R.value,
				"controls-root": F.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			lt.value ? a("", !0) : (S(), o("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: F,
				class: "player__controls",
				onClick: r[10] ||= B(() => {}, ["stop"])
			}, [
				u(Ep, {
					position: z.value,
					duration: j(m).duration,
					buffered: j(m).buffered,
					chapters: t.chapters,
					"thumbnail-at": ot.value,
					onSeek: Ei,
					onScrubStart: ta,
					onScrubEnd: na
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				j(h).showMarkerTimeline && t.markers && t.markers.length > 0 ? (S(), i(u6, {
					key: 0,
					position: z.value,
					duration: j(m).duration,
					markers: t.markers,
					onSeek: Ei,
					onSimilar: an
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : a("", !0),
				s("div", _C, [
					t.prevEpisode ? (S(), o("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": j(v)("player.previousEpisode"),
						onClick: di
					}, [u(Y, { name: "skip-back" })], 8, vC)) : a("", !0),
					s("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": j(m).playing ? j(v)("player.pause") : j(v)("player.play"),
						onClick: pi
					}, [u(Y, { name: j(m).playing ? "pause" : "play" }, null, 8, ["name"])], 8, yC),
					t.nextEpisode ? (S(), o("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": j(v)("player.nextEpisode"),
						onClick: fi
					}, [u(Y, { name: "skip-forward" })], 8, bC)) : a("", !0),
					s("span", xC, [
						l(k(j(hp)(z.value)), 1),
						r[19] ||= s("span", { class: "player__sep" }, " / ", -1),
						l(k(j(hp)(j(m).duration)), 1)
					]),
					r[20] ||= s("span", { class: "player__grow" }, null, -1),
					s("button", {
						type: "button",
						class: _(["player__iconbtn player__favorite", { "is-on": E.value }]),
						"aria-label": E.value ? j(v)("itemActions.removeFavorite") : j(v)("itemActions.addFavorite"),
						"aria-pressed": E.value ? "true" : "false",
						onClick: O
					}, [u(Y, { name: E.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, SC),
					u(mp, {
						level: D.value,
						onCycle: A
					}, null, 8, ["level"]),
					u(e_),
					u(f_),
					u(p_, {
						ref_key: "qualityMenuRef",
						ref: de,
						open: fe.value,
						"onUpdate:open": r[3] ||= (e) => fe.value = e,
						levels: j(W).levels.value,
						variants: j(W).variants.value,
						"current-level": j(W).currentLevel.value,
						"auto-enabled": j(W).autoEnabled.value,
						"active-height": j(W).activeLevelHeight.value,
						onSelect: mt
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					U.value ? a("", !0) : (S(), o("span", {
						key: 2,
						class: "player__direct-badge",
						title: j(v)("player.qualityDirectStream")
					}, k(j(v)("player.directStream")), 9, CC)),
					u(av, {
						open: cr.value,
						"onUpdate:open": r[4] ||= (e) => cr.value = e,
						tracks: ar.value,
						"audio-tracks": hr.value,
						"active-audio": gr.value,
						onSelectAudio: ii,
						onAddSubtitles: r[5] ||= (e) => br.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					u(n6, {
						open: _r.value,
						"onUpdate:open": r[6] ||= (e) => _r.value = e,
						chapters: t.chapters ?? [],
						onSeek: Ei
					}, null, 8, ["open", "chapters"]),
					u(h6, {
						ref_key: "sleepTimerRef",
						ref: ce,
						"on-expire": ia
					}, null, 512),
					u(f8, {
						open: pe.value,
						"onUpdate:open": r[7] ||= (e) => pe.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": _e.value
					}, null, 8, [
						"open",
						"api-base",
						"media-url",
						"media-item-id",
						"title",
						"duration-seconds"
					]),
					s("button", {
						type: "button",
						class: _(["player__iconbtn player__syncplay", { "is-on": j(x).isInRoom }]),
						"aria-label": j(x).isInRoom ? j(v)("syncplay.inRoom") : j(v)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: r[8] ||= (e) => ye.value = !0
					}, [u(Y, { name: "user" })], 10, wC),
					s("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": j(v)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: r[9] ||= (e) => ne.value = !0
					}, [u(Y, { name: "info" })], 8, TC),
					oe.value ? (S(), o("button", {
						key: 3,
						type: "button",
						class: _(["player__iconbtn", { "is-on": ae.value }]),
						"aria-label": ae.value ? j(v)("player.exitPip") : j(v)("player.pip"),
						"aria-pressed": ae.value,
						onClick: ca
					}, [u(Y, { name: "pip" })], 10, EC)) : a("", !0),
					s("button", {
						type: "button",
						class: _(["player__iconbtn", { "is-on": ie.value }]),
						"aria-label": ie.value ? j(v)("player.exitTheater") : j(v)("player.theater"),
						"aria-pressed": ie.value,
						onClick: aa
					}, [u(Y, { name: "theater" })], 10, ew),
					se.value ? (S(), o("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": te.value ? j(v)("player.exitFullscreen") : j(v)("player.fullscreen"),
						onClick: oa
					}, [u(Y, { name: te.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, tw)) : a("", !0)
				])
			], 512)),
			lt.value ? a("", !0) : (S(), i(u3, {
				key: 3,
				position: z.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: Ei
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			lt.value ? a("", !0) : (S(), i(g3, {
				key: 4,
				position: z.value,
				markers: t.markers,
				onSkip: Ei
			}, null, 8, ["position", "markers"])),
			yt.value && !lt.value ? (S(), i(m2, {
				key: 5,
				seconds: vt.value,
				onResume: vn,
				onRestart: yn
			}, null, 8, ["seconds"])) : a("", !0),
			St.value && hn.value && !lt.value ? (S(), i(w4, {
				key: 6,
				media: hn.value,
				remaining: Ct.value,
				total: j(8),
				counting: j(h).autoplay,
				onPlayNow: Sn,
				onCancel: Cn
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : a("", !0),
			u(dv, {
				modelValue: tn.value,
				"onUpdate:modelValue": r[11] ||= (e) => tn.value = e,
				title: mn.value,
				size: "lg",
				onClose: un
			}, {
				default: L(() => [s("div", nw, [G.value ? (S(), o("div", rw, [u(xv, { label: j(v)("player.similarSearching") }, null, 8, ["label"])])) : rn.value ? (S(), o("div", iw, [
					u(Y, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					s("p", aw, k(rn.value), 1),
					s("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: dn
					}, k(j(v)("common.retry")), 1)
				])) : !G.value && nn.value.length === 0 ? (S(), o("div", ow, [
					u(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					s("p", sw, k(j(v)("player.similarEmpty")), 1),
					s("p", cw, k(j(v)("player.similarEmptyHint")), 1)
				])) : (S(), o("ul", lw, [(S(!0), o(e, null, w(nn.value, (e) => (S(), o("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [s("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						un(), fn?.hasRoute("player") && fn.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [s("span", dw, [e.poster_url ? (S(), o("img", {
					key: 0,
					src: j(c)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, fw)) : (S(), o("span", pw, [u(Y, { name: "film" })]))]), s("span", mw, [s("span", hw, k(e.name), 1), e.year ? (S(), o("span", gw, [l(k(e.year) + " ", 1), e.runtime ? (S(), o("span", _w, " · " + k(e.runtime) + "m", 1)) : a("", !0)])) : a("", !0)])], 8, uw)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			ut.value ? (S(), i(l3, {
				key: 7,
				title: t.media.name,
				progress: j(W).progress.value,
				onBack: r[12] ||= (e) => p("back")
			}, null, 8, ["title", "progress"])) : a("", !0),
			dt.value ? (S(), i(r3, {
				key: 8,
				title: t.media.name,
				onBack: r[13] ||= (e) => p("back"),
				onRetry: pt
			}, null, 8, ["title"])) : a("", !0),
			j(x).isInRoom ? (S(), i(ES, {
				key: 9,
				position: z.value,
				duration: j(m).duration,
				"is-playing": j(m).playing,
				onSeek: Ei,
				onPlay: r[14] ||= (e) => void N.value?.play()?.catch(() => {}),
				onPause: r[15] ||= (e) => void N.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : a("", !0),
			j(x).isInRoom ? (S(), i(o9, { key: 10 })) : a("", !0),
			u(fS, {
				modelValue: ye.value,
				"onUpdate:modelValue": r[16] ||= (e) => ye.value = e,
				onJoined: be
			}, null, 8, ["modelValue"]),
			u(Cg, {
				open: ne.value,
				shortcuts: j(re),
				onClose: r[17] ||= (e) => ne.value = !1
			}, null, 8, ["open", "shortcuts"]),
			u(by, {
				open: br.value,
				"onUpdate:open": r[18] ||= (e) => br.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": Sr.value,
				onAdded: Cr
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-a4b25e71"]]), yw = "1.1.2", bw = ["aria-label"], xw = ["src", "poster"], Sw = { class: "mini__body" }, Cw = { class: "mini__title" }, ww = { class: "mini__controls" }, Tw = ["aria-label"], Ew = ["aria-label", "aria-pressed"], eT = ["aria-label"], tT = ["aria-label"], nT = {
	class: "mini__progress",
	"aria-hidden": "true"
}, rT = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: c } = p4(), l = t, d = xt(), p = x7(), { t: m } = J(), h = C(null), g = C(null), x = f("resumeReporter", null), w = !1, T = ds(), E = ho(), D = r(() => d.current ? T.isFavorite(d.current.id) : !1);
		function O() {
			let e = d.current?.id;
			e && T.toggleFavorite(e, E.value);
		}
		let A = r(() => d.miniPlayer && !!d.current && (!!d.streamUrl || !!d.hlsMasterUrl)), M = r(() => d.current?.name ?? ""), N = r(() => Math.max(0, Math.min(1, d.progress)));
		I(() => p.currentSession, (e) => {
			if (!A.value || !e) return;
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
		function F() {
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
			w || (w = !0, x?.finish());
		}
		function ee() {
			let e = h.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function V() {
			d.current && l("expand", d.current.id);
		}
		function te() {
			x?.reportFinal?.(), d.closePlayer();
		}
		let H = 0;
		async function ne() {
			let e = h.value;
			if (!e || !d.hlsMasterUrl) return;
			let t = ++H, n = d.hlsMasterUrl;
			g.value?.destroy(), g.value = null;
			try {
				let r = await sm(e, n, {
					startPosition: d.position,
					onReady: () => {
						let e = h.value;
						e && (e.volume = d.volume, e.muted = d.muted, e.playbackRate = d.rate, d.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== H || !A.value || d.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				g.value = r;
			} catch {}
		}
		return I(() => [A.value, d.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (g.value?.destroy(), g.value = null) : await ne();
		}, { flush: "post" }), b(async () => {
			A.value && d.hlsMasterUrl && await ne();
		}), I(() => d.current?.id, () => {
			w = !1;
		}), I(() => d.playing, (e) => {
			let t = h.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), I(() => d.lastCommand, (e) => {
			let t = h.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : d.position + e.value, r = t.duration && t.duration > 0 ? t.duration : d.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, d.updateProgress(i, t.duration || void 0), p.notifyTransportCommand("", "seek", { position: i });
		}), y(() => {
			x?.reportFinal?.(), H++, g.value?.destroy(), g.value = null, h.value?.pause?.();
		}), (e, t) => (S(), i(n, { name: "mini" }, {
			default: L(() => [A.value ? (S(), o("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": j(m)("player.miniPlayer")
			}, [
				s("video", {
					ref_key: "videoRef",
					ref: h,
					class: "mini__video",
					src: j(d).streamUrl,
					poster: j(c)(j(d).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: P,
					onPlay: F,
					onPause: R,
					onTimeupdate: z,
					onEnded: B,
					onClick: V
				}, null, 40, xw),
				s("div", Sw, [s("p", Cw, k(M.value), 1), s("div", ww, [
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": j(d).playing ? j(m)("player.pause") : j(m)("player.play"),
						onClick: ee
					}, [u(Y, { name: j(d).playing ? "pause" : "play" }, null, 8, ["name"])], 8, Tw),
					j(d).current ? (S(), o("button", {
						key: 0,
						type: "button",
						class: _(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? j(m)("itemActions.removeFavorite") : j(m)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [u(Y, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Ew)) : a("", !0),
					s("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": j(m)("player.expand"),
						onClick: V
					}, [u(Y, { name: "expand" })], 8, eT),
					s("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": j(m)("player.closePlayer"),
						onClick: te
					}, [u(Y, { name: "x" })], 8, tT)
				])]),
				s("div", nT, [s("div", {
					class: "mini__progress-fill",
					style: v({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, bw)) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]);
export { Sy as AMBIENT_SAMPLE_H, Cy as AMBIENT_SAMPLE_INTERVAL_MS, xy as AMBIENT_SAMPLE_W, ag as ARROW_ICONS, lg as ARROW_LABELS, l2 as AmbientCanvas, l1 as CAPTION_BACKGROUND_OPTIONS, c1 as CAPTION_COLOR_OPTIONS, u1 as CAPTION_EDGE_OPTIONS, s1 as CAPTION_SIZE_OPTIONS, a1 as CAPTION_SIZE_SCALE, g1 as CaptionOverlay, av as CaptionsMenu, h2 as DIRECT_PLAY_EXTENSIONS, rT as MiniPlayer, tg as PLAYER_SHORTCUTS, vw as Player, p_ as QualityMenu, lt as RESUME_MAX_RATIO, ct as RESUME_MIN_SECONDS, m2 as ResumePrompt, Ep as Scrubber, Cg as ShortcutsHelp, u3 as SkipButton, f_ as SpeedMenu, by as SubtitleSearch, g2 as TRANSCODE_EXTENSIONS, r3 as TranscodeNotice, l3 as TranscodePreparing, C2 as UPNEXT_COUNTDOWN_SECONDS, T2 as UPNEXT_RING_CIRCUMFERENCE, w2 as UPNEXT_RING_RADIUS, w4 as UpNext, e_ as VolumeControl, E_ as activeAudioIndex, r2 as ambientGradient, T_ as applyAudioTrack, w_ as applyTrackModes, sm as attachHls, Ty as averageRegion, h1 as captionStyleVars, n1 as cleanCueText, m1 as edgeShadow, v2 as extensionOf, hp as formatTime, pg as handleShortcut, C_ as hasActiveCaptions, s2 as isBatterySaving, Em as isFailedStatus, b2 as isFatalMediaError, im as isNativeHlsSupported, Tm as isPlayable, dg as isTypingTarget, x_ as listAudioTracks, b_ as listSubtitleTracks, y2 as needsTranscode, mm as parseSubtitleTracks, Cm as parseTranscodeStart, wm as parseTranscodeStatus, yw as phlixUiVersion, r1 as readActiveCueLines, eh as resolveStreamUrl, S_ as resolveTextTrack, e2 as rgbString, t2 as rgbaString, E2 as ringDashoffset, Ey as sampleAmbient, gm as transcodeStartPath, Sm as transcodeStatusPath, rh as useHlsTranscode, mg as useKeyboardShortcuts, xt as usePlayerStore };

//# sourceMappingURL=player.js.map