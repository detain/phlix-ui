import { defineStore as e } from "pinia";
import { computed as t, ref as n, watch as r } from "vue";
import { a as i } from "./usePreferencesStore-D5Y4DAKX.js";
import { r as a } from "./useAuthStore-DePrAjea.js";
// src/stores/usePlayerStore.ts
var o = 30, s = .95, c = 5e3, l = "phlix.resume", u = "phlix.resume.touched", d = "#", f = "?", p = 1e7;
function m(e, t) {
	return e ? typeof t == "string" ? t : f : "";
}
function h(e) {
	if (!e || typeof localStorage > "u") return {};
	try {
		let t = localStorage.getItem(e), n = t ? JSON.parse(t) : null;
		return n && typeof n == "object" && !Array.isArray(n) ? n : {};
	} catch {
		return {};
	}
}
function g(e) {
	if (!e || typeof localStorage > "u") return {};
	try {
		let t = localStorage.getItem(e), n = t ? JSON.parse(t) : null;
		return n && typeof n == "object" && !Array.isArray(n) ? n : {};
	} catch {
		return {};
	}
}
function _(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function v(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function y(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${_(n).toString(36)}-${v(n).toString(36)}`;
}
function b(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
var x = .1;
function S(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var C = e("phlix-player", () => {
	let e = i(), o = a(), s = n(null), p = n(""), _ = n([]), v = n(!1), x = n(0), C = n(0), w = n(0), T = n(e.defaultVolume), E = n(!1), D = n(!1), O = n(1), k = n(e.defaultQuality), A = n(e.defaultSubtitleLang), j = n(S(e.subtitleOffsetSeconds) ?? 0), M = n(S(e.audioOffsetSeconds) ?? 0), N = n(""), P = n(!1), F = t(() => m(o.isLoggedIn, o.user?.id)), I = t(() => {
		let e = F.value;
		if (e === f) return null;
		let t = e === "" ? "" : `${d}${e}`;
		return {
			map: l + t,
			touched: u + t
		};
	}), L = n(h(I.value?.map ?? null)), R = n(g(I.value?.touched ?? null)), z = n(null), B = 0, V = t(() => C.value > 0 ? x.value / C.value : 0), H = t(() => _.value[0] ?? null);
	function U(e) {
		R.value[e] = Date.now();
	}
	function W(e) {
		let t = Object.keys(L.value), n = !1;
		for (let e of Object.keys(R.value)) e in L.value || (delete R.value[e], n = !0);
		if (t.length <= e) return n;
		t.sort((e, t) => (R.value[e] ?? 0) - (R.value[t] ?? 0));
		let r = t.length - e;
		for (let e = 0; e < r; e++) {
			let n = t[e];
			delete L.value[n], delete R.value[n];
		}
		return !0;
	}
	let G, K = 0;
	function q(e = !1) {
		if (typeof localStorage > "u") return;
		let t = () => {
			K = Date.now();
			let e = () => {
				let e = I.value;
				e && (localStorage.setItem(e.map, JSON.stringify(L.value)), localStorage.setItem(e.touched, JSON.stringify(R.value)));
			};
			try {
				e();
			} catch {
				try {
					W(Math.floor(Object.keys(L.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - K;
		e || n >= c ? (clearTimeout(G), G = void 0, t()) : G === void 0 && (G = setTimeout(() => {
			G = void 0, t();
		}, c - n));
	}
	r(F, (e) => {
		clearTimeout(G), G = void 0;
		let t = I.value;
		e === "" && t ? (L.value = {}, R.value = {}, q(!0)) : (L.value = h(t?.map ?? null), R.value = g(t?.touched ?? null));
	}, { flush: "sync" });
	function J(e, t) {
		return t > 0 && e > 30 && e < t * .95;
	}
	function Y(e, t, n) {
		if (J(t, n)) {
			let n = !(e in L.value);
			L.value[e] = Math.floor(t), U(e), n && W(200);
		} else delete L.value[e], delete R.value[e];
		q();
	}
	function X(e, t = {}) {
		D.value && (D.value = !1, E.value = !1), s.value && s.value.id !== e.id && (p.value = "", N.value = ""), s.value = e, t.streamUrl !== void 0 && (p.value = t.streamUrl), t.resetPosition !== !1 && (x.value = 0, C.value = typeof e.duration == "number" && isFinite(e.duration) && e.duration > 0 ? e.duration : 0, w.value = 0), Z(e);
	}
	function Z(e) {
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
		current: s,
		streamUrl: p,
		queue: _,
		playing: v,
		position: x,
		duration: C,
		buffered: w,
		volume: T,
		muted: E,
		autoplayMuted: D,
		rate: O,
		quality: k,
		subtitleLang: A,
		subtitleOffset: j,
		audioOffset: M,
		hlsMasterUrl: N,
		miniPlayer: P,
		resumeMap: L,
		resumeScope: F,
		lastCommand: z,
		progress: V,
		upNext: H,
		inResumeBand: J,
		saveResume: Y,
		persistResume: q,
		resumePositionFor: function(e) {
			return e ? L.value[e] ?? null : null;
		},
		clearResume: function(e) {
			delete L.value[e], delete R.value[e], q(!0);
		},
		mergeServerResume: function(e, t) {
			let n = Date.now(), r = !1;
			for (let [i, a] of Object.entries(e)) if (i && a > 0) {
				if (i in L.value) {
					let e = R.value[i];
					if (typeof e == "number" && n - e < 6e5) continue;
					let r = t?.[i], a = typeof r == "number" && Number.isFinite(r) ? r : null;
					if (a === null || typeof e == "number" && a <= e) continue;
				}
				L.value[i] = Math.floor(a), U(i), r = !0;
			}
			r && (W(200), q(!0));
		},
		setCurrent: X,
		updateProgress: function(e, t, n, r = !1) {
			x.value = e, t !== void 0 && (r && isFinite(t) && t > 0 ? C.value = t : C.value > 0 ? isFinite(t) && t > C.value && (C.value = t) : C.value = t), n !== void 0 && (w.value = n);
			let i = s.value;
			if (!i) return;
			let a = Math.floor(e), o = i.id in L.value;
			(J(e, C.value) ? o && L.value[i.id] === a : !o) || Y(i.id, e, C.value);
		},
		seekTo: function(e) {
			z.value = {
				type: "seekTo",
				value: e,
				seq: ++B
			};
		},
		seekBy: function(e) {
			z.value = {
				type: "seekBy",
				value: e,
				seq: ++B
			};
		},
		playLocalFile: function(e, t = {}) {
			let n = e.split(/[?#]/)[0].split("/").pop() ?? "", r = n;
			try {
				r = decodeURIComponent(n);
			} catch {}
			X({
				id: y(e),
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
			}), _.value = [];
		},
		play: function() {
			v.value = !0, typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "playing");
		},
		pause: function() {
			v.value = !1, s.value && Y(s.value.id, x.value, C.value), q(!0), typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "paused");
		},
		setVolume: function(e) {
			let t = b(e);
			t !== null && (T.value = t, t > 0 && (E.value = !1, D.value = !1));
		},
		toggleMute: function() {
			E.value = !E.value, D.value = !1;
		},
		muteForAutoplay: function() {
			E.value || (E.value = !0, D.value = !0);
		},
		setRate: function(e) {
			let t = typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
			t !== null && (O.value = t);
		},
		setQuality: function(e) {
			k.value = e;
		},
		setSubtitle: function(e) {
			A.value = e;
		},
		setSubtitleOffset: function(t) {
			let n = S(t);
			n !== null && (j.value = n, e.subtitleOffsetSeconds = n);
		},
		setAudioOffset: function(t) {
			let n = S(t);
			n !== null && (M.value = n, e.audioOffsetSeconds = n);
		},
		setQueue: function(e) {
			_.value = [...e];
		},
		enqueue: function(e) {
			_.value.push(e);
		},
		next: function(e) {
			let t = _.value.shift() ?? null;
			return t && X(t, { streamUrl: e?.(t) ?? "" }), t;
		},
		showMiniPlayer: function() {
			P.value = !0;
		},
		hideMiniPlayer: function() {
			P.value = !1;
		},
		closePlayer: function() {
			s.value && Y(s.value.id, x.value, C.value), q(!0), v.value = !1, P.value = !1, s.value = null, p.value = "", N.value = "", z.value = null, typeof navigator < "u" && "mediaSession" in navigator && (navigator.mediaSession.metadata = null);
		},
		setMediaSessionMetadata: Z,
		setMediaPositionState: function() {
			if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
			let e = navigator.mediaSession;
			if (typeof e.setPositionState == "function" && C.value > 0 && Number.isFinite(C.value)) try {
				e.setPositionState({
					duration: C.value,
					position: Math.min(Math.max(0, x.value), C.value),
					playbackRate: O.value || 1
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
					return C.value > 0 && Number.isFinite(C.value) ? Math.min(t, C.value) : t;
				};
				n("seekto", (n) => {
					typeof n.seekTime == "number" ? e.onSeek?.(n.seekTime) : typeof n.seekDelta == "number" && e.onSeek?.(t(x.value + n.seekDelta));
				});
				let r = (n) => (r) => e.onSeek?.(t(x.value + (typeof r.seekOffset == "number" ? r.seekOffset : n)));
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
			let t = b(e.defaultVolume);
			t !== null && (T.value = t), k.value = e.defaultQuality, A.value = e.defaultSubtitleLang;
			let n = S(e.subtitleOffsetSeconds);
			n !== null && (j.value = n);
			let r = S(e.audioOffsetSeconds);
			r !== null && (M.value = r);
		}
	};
});
export { m as a, p as i, s as n, C as o, o as r, x as t };

//# sourceMappingURL=usePlayerStore-C6VYyGem.js.map