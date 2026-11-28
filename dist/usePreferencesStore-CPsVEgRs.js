import { computed as e, onScopeDispose as t, ref as n, watch as r } from "vue";
import { defineStore as i } from "pinia";
// src/stores/usePreferencesStore.ts
var a = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, o = {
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
	captionStyle: { ...a },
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
	audioOffsetSeconds: 0
};
function s(e) {
	return e.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "preset";
}
var c = "phlix.prefs";
function l() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function u() {
	return typeof window > "u" ? !1 : window.__PHLIX__?.defaultTv === !0;
}
function d() {
	return !(l() || u());
}
function f() {
	return {
		...o,
		atmosphere: d()
	};
}
function p() {
	let e = f();
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(c);
		if (!t) return e;
		let n = JSON.parse(t);
		return {
			...e,
			...n
		};
	} catch {
		return e;
	}
}
function m() {
	if (typeof localStorage > "u") return !1;
	try {
		return localStorage.getItem(c) !== null;
	} catch {
		return !1;
	}
}
var h = i("phlix-prefs", () => {
	let i = p(), u = n(i.theme), f = n(i.accent), m = n(i.density), h = n(i.cardSize), g = n(i.gridDensity), _ = n(i.viewMode), v = n(i.reducedMotion), y = n(i.autoplay), b = n(i.defaultVolume), x = n(i.defaultQuality), S = n(i.defaultSubtitleLang), C = n(i.defaultAudioLang), w = n(i.subtitlePreferenceSet), T = n({
		...a,
		...i.captionStyle
	}), E = n(i.atmosphere), D = n(i.tv), O = n(i.filterPresets ? [...i.filterPresets] : []), k = n(i.showMarkerTimeline), A = n(i.crossfadeDuration), j = n(i.crossfadeFadeIn), M = n(i.crossfadeFadeOut), N = n(i.gaplessEnabled), P = n(i.preferredAudioQuality), F = n(i.subtitleOffsetSeconds), I = n(i.audioOffsetSeconds), L = n(l());
	typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", (e) => L.value = e.matches);
	let R = e(() => v.value === "on" || v.value !== "off" && L.value);
	function z() {
		return {
			theme: u.value,
			accent: f.value,
			density: m.value,
			cardSize: h.value,
			gridDensity: g.value,
			viewMode: _.value,
			reducedMotion: v.value,
			autoplay: y.value,
			defaultVolume: b.value,
			defaultQuality: x.value,
			defaultSubtitleLang: S.value,
			defaultAudioLang: C.value,
			subtitlePreferenceSet: w.value,
			captionStyle: T.value,
			atmosphere: E.value,
			tv: D.value,
			filterPresets: O.value,
			showMarkerTimeline: k.value,
			crossfadeDuration: A.value,
			crossfadeFadeIn: j.value,
			crossfadeFadeOut: M.value,
			gaplessEnabled: N.value,
			preferredAudioQuality: P.value,
			subtitleOffsetSeconds: F.value,
			audioOffsetSeconds: I.value
		};
	}
	function B(e, t) {
		let n = {
			id: s(e),
			name: e.trim(),
			query: t
		}, r = O.value.findIndex((e) => e.id === n.id);
		return r >= 0 ? O.value.splice(r, 1, n) : O.value.push(n), n;
	}
	function V(e) {
		O.value = O.value.filter((t) => t.id !== e);
	}
	let H = null;
	function U() {
		H !== null && (clearTimeout(H), H = null);
		let e = z();
		if (typeof localStorage < "u") try {
			localStorage.setItem(c, JSON.stringify(e));
		} catch {}
	}
	r(z, (e) => {
		H !== null && clearTimeout(H), H = setTimeout(() => {
			H = null;
			try {
				localStorage.setItem(c, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", U), t(() => {
		H !== null && (clearTimeout(H), H = null), typeof window < "u" && window.removeEventListener("pagehide", U);
	});
	function W() {
		let e = o;
		u.value = e.theme, f.value = e.accent, m.value = e.density, h.value = e.cardSize, g.value = e.gridDensity, _.value = e.viewMode, v.value = e.reducedMotion, y.value = e.autoplay, b.value = e.defaultVolume, x.value = e.defaultQuality, S.value = e.defaultSubtitleLang, C.value = e.defaultAudioLang, w.value = e.subtitlePreferenceSet, T.value = { ...a }, E.value = d(), D.value = e.tv, O.value = [...e.filterPresets], k.value = e.showMarkerTimeline, A.value = e.crossfadeDuration, j.value = e.crossfadeFadeIn, M.value = e.crossfadeFadeOut, N.value = e.gaplessEnabled, P.value = e.preferredAudioQuality, F.value = e.subtitleOffsetSeconds, I.value = e.audioOffsetSeconds;
	}
	return {
		theme: u,
		accent: f,
		density: m,
		cardSize: h,
		gridDensity: g,
		viewMode: _,
		reducedMotion: v,
		autoplay: y,
		defaultVolume: b,
		defaultQuality: x,
		defaultSubtitleLang: S,
		defaultAudioLang: C,
		subtitlePreferenceSet: w,
		captionStyle: T,
		atmosphere: E,
		tv: D,
		filterPresets: O,
		showMarkerTimeline: k,
		crossfadeDuration: A,
		crossfadeFadeIn: j,
		crossfadeFadeOut: M,
		gaplessEnabled: N,
		preferredAudioQuality: P,
		subtitleOffsetSeconds: F,
		audioOffsetSeconds: I,
		systemReduced: L,
		effectiveReducedMotion: R,
		snapshot: z,
		saveFilterPreset: B,
		removeFilterPreset: V,
		reset: W
	};
});
export { h as a, p as i, o as n, m as r, a as t };

//# sourceMappingURL=usePreferencesStore-CPsVEgRs.js.map