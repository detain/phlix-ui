import { defineStore as e } from "pinia";
import { computed as t, ref as n } from "vue";
import { a as r } from "./usePreferencesStore-mpfVu2sR.js";
// src/stores/usePlayerStore.ts
var i = 30, a = .95, o = 5e3, s = "phlix.resume", c = "phlix.resume.touched", l = 1e7;
function u() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(s), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function d() {
	if (typeof localStorage > "u") return {};
	try {
		let e = localStorage.getItem(c), t = e ? JSON.parse(e) : null;
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function f(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function p(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function m(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${f(n).toString(36)}-${p(n).toString(36)}`;
}
function h(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
var g = .1;
function _(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var v = e("phlix-player", () => {
	let e = r(), i = n(null), a = n(""), l = n([]), f = n(!1), p = n(0), g = n(0), v = n(0), y = n(e.defaultVolume), b = n(!1), x = n(!1), S = n(1), C = n(e.defaultQuality), w = n(e.defaultSubtitleLang), T = n(_(e.subtitleOffsetSeconds) ?? 0), E = n(_(e.audioOffsetSeconds) ?? 0), D = n(""), O = n(!1), k = n(u()), A = n(d()), j = n(null), M = 0, N = t(() => g.value > 0 ? p.value / g.value : 0), P = t(() => l.value[0] ?? null);
	function F(e) {
		A.value[e] = Date.now();
	}
	function I(e) {
		let t = Object.keys(k.value), n = !1;
		for (let e of Object.keys(A.value)) e in k.value || (delete A.value[e], n = !0);
		if (t.length <= e) return n;
		t.sort((e, t) => (A.value[e] ?? 0) - (A.value[t] ?? 0));
		let r = t.length - e;
		for (let e = 0; e < r; e++) {
			let n = t[e];
			delete k.value[n], delete A.value[n];
		}
		return !0;
	}
	let L, R = 0;
	function z(e = !1) {
		if (typeof localStorage > "u") return;
		let t = () => {
			R = Date.now();
			let e = () => {
				localStorage.setItem(s, JSON.stringify(k.value)), localStorage.setItem(c, JSON.stringify(A.value));
			};
			try {
				e();
			} catch {
				try {
					I(Math.floor(Object.keys(k.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - R;
		e || n >= o ? (clearTimeout(L), L = void 0, t()) : L === void 0 && (L = setTimeout(() => {
			L = void 0, t();
		}, o - n));
	}
	function B(e, t) {
		return t > 0 && e > 30 && e < t * .95;
	}
	function V(e, t, n) {
		if (B(t, n)) {
			let n = !(e in k.value);
			k.value[e] = Math.floor(t), F(e), n && I(200);
		} else delete k.value[e], delete A.value[e];
		z();
	}
	function H(e, t = {}) {
		x.value && (x.value = !1, b.value = !1), i.value && i.value.id !== e.id && (a.value = "", D.value = ""), i.value = e, t.streamUrl !== void 0 && (a.value = t.streamUrl), t.resetPosition !== !1 && (p.value = 0, g.value = typeof e.duration == "number" && isFinite(e.duration) && e.duration > 0 ? e.duration : 0, v.value = 0), U(e);
	}
	function U(e) {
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
		current: i,
		streamUrl: a,
		queue: l,
		playing: f,
		position: p,
		duration: g,
		buffered: v,
		volume: y,
		muted: b,
		autoplayMuted: x,
		rate: S,
		quality: C,
		subtitleLang: w,
		subtitleOffset: T,
		audioOffset: E,
		hlsMasterUrl: D,
		miniPlayer: O,
		resumeMap: k,
		lastCommand: j,
		progress: N,
		upNext: P,
		inResumeBand: B,
		saveResume: V,
		resumePositionFor: function(e) {
			return e ? k.value[e] ?? null : null;
		},
		clearResume: function(e) {
			delete k.value[e], delete A.value[e], z(!0);
		},
		mergeServerResume: function(e) {
			let t = !1;
			for (let [n, r] of Object.entries(e)) n && !(n in k.value) && r > 0 && (k.value[n] = Math.floor(r), F(n), t = !0);
			t && (I(200), z(!0));
		},
		setCurrent: H,
		updateProgress: function(e, t, n, r = !1) {
			p.value = e, t !== void 0 && (r && isFinite(t) && t > 0 ? g.value = t : g.value > 0 ? isFinite(t) && t > g.value && (g.value = t) : g.value = t), n !== void 0 && (v.value = n);
			let a = i.value;
			if (!a) return;
			let o = Math.floor(e), s = a.id in k.value;
			(B(e, g.value) ? s && k.value[a.id] === o : !s) || V(a.id, e, g.value);
		},
		seekTo: function(e) {
			j.value = {
				type: "seekTo",
				value: e,
				seq: ++M
			};
		},
		seekBy: function(e) {
			j.value = {
				type: "seekBy",
				value: e,
				seq: ++M
			};
		},
		playLocalFile: function(e, t = {}) {
			let n = e.split(/[?#]/)[0].split("/").pop() ?? "", r = n;
			try {
				r = decodeURIComponent(n);
			} catch {}
			H({
				id: m(e),
				name: r || e,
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
			}), l.value = [];
		},
		play: function() {
			f.value = !0, typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "playing");
		},
		pause: function() {
			f.value = !1, i.value && V(i.value.id, p.value, g.value), z(!0), typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "paused");
		},
		setVolume: function(e) {
			let t = h(e);
			t !== null && (y.value = t, t > 0 && (b.value = !1, x.value = !1));
		},
		toggleMute: function() {
			b.value = !b.value, x.value = !1;
		},
		muteForAutoplay: function() {
			b.value || (b.value = !0, x.value = !0);
		},
		setRate: function(e) {
			let t = typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
			t !== null && (S.value = t);
		},
		setQuality: function(e) {
			C.value = e;
		},
		setSubtitle: function(e) {
			w.value = e;
		},
		setSubtitleOffset: function(t) {
			let n = _(t);
			n !== null && (T.value = n, e.subtitleOffsetSeconds = n);
		},
		setAudioOffset: function(t) {
			let n = _(t);
			n !== null && (E.value = n, e.audioOffsetSeconds = n);
		},
		setQueue: function(e) {
			l.value = [...e];
		},
		enqueue: function(e) {
			l.value.push(e);
		},
		next: function(e) {
			let t = l.value.shift() ?? null;
			return t && H(t, { streamUrl: e?.(t) ?? "" }), t;
		},
		showMiniPlayer: function() {
			O.value = !0;
		},
		hideMiniPlayer: function() {
			O.value = !1;
		},
		closePlayer: function() {
			i.value && V(i.value.id, p.value, g.value), z(!0), f.value = !1, O.value = !1, i.value = null, a.value = "", D.value = "", j.value = null, typeof navigator < "u" && "mediaSession" in navigator && (navigator.mediaSession.metadata = null);
		},
		setMediaSessionMetadata: U,
		setMediaPositionState: function() {
			if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
			let e = navigator.mediaSession;
			if (typeof e.setPositionState == "function" && g.value > 0 && Number.isFinite(g.value)) try {
				e.setPositionState({
					duration: g.value,
					position: Math.min(Math.max(0, p.value), g.value),
					playbackRate: S.value || 1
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
			if (e.onPlay && n("play", e.onPlay), e.onPause && n("pause", e.onPause), e.onNext && n("nexttrack", e.onNext), e.onPrevious && n("previoustrack", e.onPrevious), e.onSeek) {
				let t = (e) => {
					let t = Math.max(0, e);
					return g.value > 0 && Number.isFinite(g.value) ? Math.min(t, g.value) : t;
				};
				n("seekto", (n) => {
					typeof n.seekTime == "number" ? e.onSeek?.(n.seekTime) : typeof n.seekDelta == "number" && e.onSeek?.(t(p.value + n.seekDelta));
				});
				let r = (n) => (r) => e.onSeek?.(t(p.value + (typeof r.seekOffset == "number" ? r.seekOffset : n)));
				n("seekbackward", r(-10)), n("seekforward", r(10));
			}
			return () => {
				for (let e of [
					"play",
					"pause",
					"nexttrack",
					"previoustrack",
					"seekto",
					"seekbackward",
					"seekforward"
				]) n(e, null);
			};
		},
		seedFromPreferences: function() {
			let t = h(e.defaultVolume);
			t !== null && (y.value = t), C.value = e.defaultQuality, w.value = e.defaultSubtitleLang;
			let n = _(e.subtitleOffsetSeconds);
			n !== null && (T.value = n);
			let r = _(e.audioOffsetSeconds);
			r !== null && (E.value = r);
		}
	};
});
export { v as a, l as i, a as n, i as r, g as t };

//# sourceMappingURL=usePlayerStore-zA96KnK1.js.map