import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { N as P, o as F, t as I } from "./client-atArSQuh.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-DSwvWYMl.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { o as U, t as W } from "./usePlayerStore-BK5Rhqez.js";
import { a as G, o as ee, r as K, t as te } from "./useUserItemDataStore-CldFPUtH.js";
import { t as ne } from "./usePlayerUiStore-DhKUwoxd.js";
import { n as re, r as ie } from "./playerErrors-5rmOzdi4.js";
import { _ as ae, a as oe, c as se, f as ce, g as le, h as q, l as ue, m as de, o as fe, p as pe, s as me, u as he } from "./usePreferencesStore-C7JiIWty.js";
import { t as ge } from "./useToastStore-C-q9iRWV.js";
import { t as J } from "./Icon-CW9FfPUX.js";
import { t as _e } from "./ThumbRating-DNu-F5JS.js";
import { i as et, n as tt, r as nt, t as rt } from "./VolumeControl-CPMDR7n0.js";
import { t as it } from "./hls-playback-Cl-wV0VX.js";
import { t as at } from "./IconButton-8aotsTxz.js";
import { s as ot } from "./useFocusTrap-Bhq5su6N.js";
import { i as st, n as ct, o as lt, r as ut, s as dt, t as ft } from "./shortcuts-CQr6H13e.js";
import { t as Y } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as pt } from "./Select-Bfmbiw96.js";
import { _ as mt, a as ht, c as X, d as gt, f as _t, g as en, h as tn, i as nn, l as rn, m as an, n as on, o as sn, p as cn, r as ln, s as Z, t as un, u as dn, v as fn } from "./captions-Czz8xNw1.js";
import { t as pn } from "./Modal-A9ByWEK8.js";
import { t as mn } from "./Button-CvISsL1K.js";
import { t as hn } from "./Chip-USdmCT8Q.js";
import { t as gn } from "./Spinner-Bfhgdlnf.js";
import { t as _n } from "./Badge-CU4oiu5A.js";
import { t as er } from "./EmptyState-C6OX1yXY.js";
import { _ as tr, a as nr, b as rr, g as ir, h as ar, i as or, m as sr, n as cr, p as lr, r as ur, v as dr, y as fr } from "./cast-BvUceHTl.js";
import { a as pr, i as mr, n as hr, o as gr, r as _r, t as ei } from "./ambient-C0lwrtXy.js";
import { r as ti } from "./wireErrors-C8rdHvcP.js";
import { t as ni } from "./useSyncPlayStore-C7j6UMMI.js";
import { t as ri } from "./SyncPlayModal-DbApSjcQ.js";
import { n as ii, o as ai, r as oi, t as si } from "./episode-order-DnHnQpR4.js";
import { t as ci } from "./Skeleton-BYvmo4Wh.js";
import { i as li } from "./usePageTitle-B0s_b3Ed.js";
// src/composables/useLoudnessNormalization.ts
var ui = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function di(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function fi() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function pi(e, t, n) {
	let r = n ?? fi();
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
function mi(e) {
	let t = oe(), n = x("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!di(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...ui
				};
				if (t === null) return;
				if ((r = pi(e, t)) === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return E([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), _(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// src/components/player/transcode.ts
var hi = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function gi(e, t) {
	return typeof e == "string" && hi.has(e) ? e : t;
}
var _i = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function ea(e, t = "") {
	return typeof e == "string" ? e : t;
}
function ta(e) {
	return e === !0 || e === "true" || e === 1;
}
function na(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function ra(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = ea(e.url ?? e.src);
		r !== "" && t.push({
			index: na(e.index),
			language: ea(e.language ?? e.lang ?? e.srclang),
			label: ea(e.label),
			default: ta(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function ia(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = na(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: ea(e.id),
			label: ea(e.label),
			height: r,
			width: na(e.width),
			bitrate: na(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function aa(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var oa = .7, sa = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], ca = 1e7, la = "mobile-low";
function ua(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * oa;
	}(e);
	if (t === void 0 || t >= ca) return;
	let n = la;
	for (let [e, r] of sa) r <= t && (n = e);
	return n;
}
function da(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function fa(e) {
	let t = e ?? {};
	return {
		jobId: ea(t.job_id ?? t.jobId),
		masterUrl: ea(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: gi(t.status, "running"),
		reused: ta(t.reused),
		subtitles: ra(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: ia(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function pa(e) {
	let t = e ?? {};
	return {
		jobId: ea(t.job_id ?? t.jobId),
		status: gi(t.status, "running"),
		playlistReady: ta(t.playlist_ready ?? t.playlistReady),
		progress: na(t.progress),
		masterUrl: ea(t.master_url ?? t.masterUrl),
		subtitles: ra(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: ia(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ma(e) {
	return e.playlistReady || e.status === "completed";
}
function ha(e) {
	return _i.has(e);
}
function ga(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var _a = "_master.m3u8", eo = 5e3;
function to(e) {
	let t = y("idle"), n = y(0), r = y([]), i = y([]), a = y(-1), o = y(!0), s = y(null), c = y(null), l = y([]), u = y(-1), d = y(!1), f = y(null), p = y(null);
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
	function b(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: ga(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: ga(n, e.playlistUrl) } : {}
		}));
		L = r, c.value = r;
	}
	function x(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: ga(n, e.url)
		}));
	}
	let S = e.attach ?? it, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? no, A = e.probeRungPlaylist ?? ((e, t) => io(e, k, t)), j = null, M = null, N = null, P = null, F = !1, L = [], R = 0, z = null, B = null, V = 0, H = null, W = null;
	function G() {
		return typeof document > "u" || !document.hidden ? Promise.resolve() : new Promise((e) => {
			let t = () => {
				H &&= (document.removeEventListener("visibilitychange", H), null), W = null, e();
			};
			H = () => {
				document.hidden || t();
			}, W = t, document.addEventListener("visibilitychange", H);
		});
	}
	function ee() {
		if (W) {
			let e = W;
			W = null, e();
		} else H &&= (document.removeEventListener("visibilitychange", H), null);
	}
	function K() {
		return e.client ?? new I({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function te() {
		if (F = !0, ee(), R++, z) {
			try {
				z.abort();
			} catch {}
			z = null;
		}
		if (B &&= (B.abort(), null), M) {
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
		L = [], f.value = null, p.value = null;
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
			let t = L.find((t) => t.id === e), n = t?.playlistUrl ?? function(e, t) {
				let [n, r] = ro(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${_a}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = ro(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
			}(p.value, e), l = ++R;
			if (z) try {
				z.abort();
			} catch {}
			let u = new AbortController();
			z = u;
			let d = !1, f, m = new Promise((e) => {
				f = setTimeout(() => {
					d = !0;
					try {
						u.abort();
					} catch {}
					e(null);
				}, eo);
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
				if (F || l !== R || !j) return;
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${eo} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
				let p = i.value, g = a.value, _ = o.value, v = s.value, y = c.value;
				try {
					t === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h();
				} catch (l) {
					console.error(`[phlix-ui] pinned-quality switch to rung "${e}" failed to load (${t === "absent" ? r : n}): ${String(l)} — the previous stream keeps playing and its quality state is restored.`), i.value = p, a.value = g, o.value = _, s.value = v, c.value = y;
				}
			})();
		},
		start: async function(i, a, o, s) {
			te(), F = !1;
			let c = ++V, l = () => F || c !== V;
			B = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h(), v();
			try {
				let r = K(), c = fa(await r.post(aa(a, o), void 0, B.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				x(c.subtitles), b(c.variants), f.value = c.jobId, p.value = ga(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					if (await G(), l()) return;
					let e;
					try {
						e = await r.get(da(c.jobId), void 0, B.signal);
					} catch {
						if (l()) return;
						if ((d += 1) >= D) throw Error(`transcode status poll failed ${d} times in a row`);
						if (await T(O * 2 ** (d - 1)), l()) return;
						continue;
					}
					if (l()) return;
					let t = pa(e);
					if (d = 0, n.value = t.progress, x(t.subtitles), b(t.variants), ha(t.status)) throw Error(`transcode ${t.status}`);
					if (ma(t)) {
						u = !0;
						break;
					}
					if (await T(C), l()) return;
				}
				if (!u) throw Error("transcode timed out");
				let h = await S(i, p.value, {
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
					let e = U();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch {
				l() || (t.value = "error");
			}
		},
		cleanup: te,
		reset: function() {
			te(), t.value = "idle", n.value = 0, r.value = [], h(), v();
			try {
				U().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function no() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
function ro(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function io(e, t, n) {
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
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var ao = ["aria-label"], oo = { class: "shortcuts__head" }, so = { class: "shortcuts__title" }, co = { class: "shortcuts__grid" }, lo = { class: "shortcuts__keys" }, uo = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, fo = {
	key: 1,
	class: "shortcuts__key"
}, po = { class: "shortcuts__label" }, mo = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => ut }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return ot(f, C(l, "open"), {
			lockScroll: !1,
			onEscape: () => (u("close"), !0)
		}), (n, l) => t.open ? (v(), a("div", {
			key: 0,
			class: "shortcuts",
			onClick: l[1] ||= k((e) => u("close"), ["self"])
		}, [o("div", {
			ref_key: "panelEl",
			ref: f,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [o("div", oo, [o("h3", so, S(w(d)("player.keyboard")), 1), c(at, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", co, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", lo, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", uo, "–")) : (v(), a("kbd", fo, [w(ft)[t] ? (v(), r(J, {
			key: 0,
			name: w(ft)[t],
			label: w(ct)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", po, S(t.label), 1)]))), 128))])], 8, ao)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), ho = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		], i = U(), { t: a } = z(), o = n(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			i.setRate(Number(e));
		}
		return (e, t) => (v(), r(pt, {
			class: "speed-menu",
			tone: "glass",
			"model-value": w(i).rate,
			options: o.value,
			label: w(a)("player.playbackSpeed"),
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), go = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "QualityMenu",
	props: /*@__PURE__*/ d({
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
	emits: /*@__PURE__*/ d(["select"], ["update:open"]),
	setup(e, { expose: t, emit: a }) {
		let o = e, s = T(e, "open"), c = y(null), l = a, u = U(), d = oe(), { t: f } = z(), p = n(() => le(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = de(r.height);
				e.has(i) || n && ue(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: q(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => he(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: me,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: q(o.activeHeight) })), C = n(() => [
			{
				value: fe,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? fe : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? me : pe(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : ue(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(pt, {
			key: 0,
			ref_key: "selectRef",
			ref: c,
			class: "quality-menu",
			tone: "glass",
			"model-value": E.value,
			options: C.value,
			label: w(f)("player.quality"),
			open: s.value,
			"onUpdate:open": t[0] ||= (e) => s.value = e,
			"onUpdate:modelValue": D
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : i("", !0);
	}
}), [["__scopeId", "data-v-9e09f6bb"]]), _o = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: r }) {
		let o = t, s = U(), c = n(() => s.subtitleOffset + s.audioOffset), l = y([]);
		function u(e) {
			return `${e.length} ${e.join("\0")}`;
		}
		let d = u(l.value);
		function f(e) {
			let t = u(e);
			t !== d && (d = t, l.value = e);
		}
		let g = y(0), _ = n(() => o.lifted ? g.value : 0), x = n(() => ({
			...rn(o.styleConfig),
			"--phlix-sub-offset": `${_.value}px`
		})), C = null;
		function w() {
			let e = o.controlsRoot;
			g.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function T() {
			C?.disconnect(), C = null;
		}
		E(() => o.controlsRoot, function() {
			T(), w();
			let e = o.controlsRoot;
			e && typeof ResizeObserver < "u" && (C = new ResizeObserver(() => w()), C.observe(e));
		}, { immediate: !0 }), h(T);
		let D = null, O = null, k = null;
		function A() {
			if (!D) return [];
			if (c.value === 0) return an(D);
			let e = D.cues;
			if (!e || typeof e.length != "number") return an(D);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return tn(D, X(t, c.value));
		}
		let j = null;
		function M() {
			f(A());
		}
		function N() {
			j?.removeEventListener?.("timeupdate", M), j = null;
		}
		function P() {
			let e = o.video, t = c.value !== 0 && !!D && !!e && typeof e.addEventListener == "function";
			t && e && j !== e ? (N(), e.addEventListener("timeupdate", M), j = e) : !t && j && N(), f(A());
		}
		function F() {
			f(A());
		}
		function I() {
			k != null && (clearTimeout(k), k = null);
		}
		function L() {
			I(), k = setTimeout(() => {
				if (k = null, !D) return;
				Z(o.video, o.language);
				let e = A();
				e.length && f(e);
			}, 0);
		}
		function R() {
			I(), N(), D?.removeEventListener("cuechange", F), O?.removeEventListener("load", F), D = null, O = null;
		}
		function z(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		return E(() => [o.video, o.language], function() {
			R(), Z(o.video, o.language);
			let e = en(o.video, o.language);
			if (e) {
				if (D = e, e.addEventListener("cuechange", F), f(A()), !l.value.length) {
					let t = z(o.video, e);
					t && t.readyState !== 2 && (O = t, t.addEventListener("load", F));
				}
				L(), P();
			} else f([]);
		}, { immediate: !0 }), E(c, P), h(R), r({ lines: l }), (n, r) => l.value.length ? (v(), a("div", {
			key: 0,
			class: p(["player__captions", { "is-lifted": t.lifted }]),
			style: m(x.value)
		}, [(v(!0), a(e, null, b(l.value, (e, t) => (v(), a("p", {
			key: t,
			class: "player__caption-line"
		}, S(e), 1))), 128))], 6)) : i("", !0);
	}
}), [["__scopeId", "data-v-a87f67c3"]]), es = ["aria-label", "aria-expanded"], ts = ["aria-label"], ns = { class: "capmenu__head" }, rs = { class: "capmenu__title" }, is = ["aria-label"], as = ["aria-checked", "tabindex"], os = { class: "capmenu__check" }, ss = { class: "capmenu__optlabel" }, cs = [
	"aria-checked",
	"tabindex",
	"onClick"
], ls = { class: "capmenu__check" }, us = { class: "capmenu__optlabel" }, ds = { class: "capmenu__check" }, fs = { class: "capmenu__optlabel" }, ps = { class: "capmenu__title capmenu__title--sub" }, ms = ["aria-label"], hs = [
	"aria-checked",
	"tabindex",
	"onClick"
], gs = { class: "capmenu__check" }, _s = { class: "capmenu__optlabel" }, ec = { class: "capmenu__field" }, tc = { class: "capmenu__fieldlabel" }, nc = ["aria-label"], rc = ["aria-label"], ic = { class: "capmenu__stepvalue" }, ac = ["aria-label"], oc = ["aria-label", "disabled"], sc = { class: "capmenu__field" }, cc = { class: "capmenu__fieldlabel" }, lc = ["aria-label"], uc = ["aria-label"], dc = { class: "capmenu__stepvalue" }, fc = ["aria-label"], pc = ["aria-label", "disabled"], mc = { class: "capmenu__title capmenu__title--sub" }, hc = { class: "capmenu__style" }, gc = { class: "capmenu__field" }, Q = { class: "capmenu__fieldlabel" }, _c = { class: "capmenu__field" }, el = { class: "capmenu__fieldlabel" }, tl = { class: "capmenu__field" }, $ = { class: "capmenu__fieldlabel" }, nl = { class: "capmenu__field" }, rl = { class: "capmenu__fieldlabel" }, il = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
	setup(t, { emit: s }) {
		let l = t, d = s, f = U(), m = oe(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => cn(nn, g)), D = n(() => cn(on, g)), O = n(() => cn(un, g)), k = n(() => cn(ln, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => fn(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => fn(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
		function L(e) {
			d("update:open", e);
		}
		function R() {
			L(!1);
		}
		function B(e) {
			f.setSubtitle(e), m.defaultSubtitleLang = e, m.subtitlePreferenceSet = !0;
		}
		function V(e) {
			d("select-audio", e);
		}
		function H() {
			d("add-subtitles"), R();
		}
		function G(e, t, n) {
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
			let t = G(e, l.tracks.length + 1, F.value);
			t !== null && B(t === 0 ? null : fn(l.tracks[t - 1]));
		}
		function K(e) {
			let t = G(e, l.audioTracks.length, I.value);
			t !== null && V(l.audioTracks[t].index);
		}
		function te(e) {
			m.captionStyle = {
				...m.captionStyle,
				size: e
			};
		}
		function ne(e) {
			m.captionStyle = {
				...m.captionStyle,
				textColor: String(e)
			};
		}
		function re(e) {
			m.captionStyle = {
				...m.captionStyle,
				background: e
			};
		}
		function ie(e) {
			m.captionStyle = {
				...m.captionStyle,
				edge: e
			};
		}
		function ae(e) {
			f.setSubtitleOffset(f.subtitleOffset + e * W);
		}
		function se(e) {
			f.setAudioOffset(f.audioOffset + e * W);
		}
		function ce(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		ot(j, C(l, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function le(e) {
			A.value && !A.value.contains(e.target) && R();
		}
		return E(() => l.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", le, !0) : document.removeEventListener("pointerdown", le, !0));
		}, { immediate: !0 }), h(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", le, !0);
		}), (n, s) => (v(), a("div", {
			ref_key: "rootEl",
			ref: A,
			class: "capmenu"
		}, [o("button", {
			type: "button",
			class: p(["capmenu__btn", { "is-active": N.value }]),
			"aria-label": N.value ? w(g)("player.captionsOn") : w(g)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: s[0] ||= (e) => L(!t.open)
		}, [c(J, { name: P.value }, null, 8, ["name"])], 10, es), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", ns, [o("h3", rs, S(w(g)("player.subtitles")), 1), c(at, {
				name: "x",
				label: w(g)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.subtitleTrack"),
				onKeydown: ee
			}, [o("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !N.value,
				tabindex: F.value === 0 ? 0 : -1,
				onClick: s[1] ||= (e) => B(null)
			}, [o("span", os, [N.value ? i("", !0) : (v(), r(J, {
				key: 0,
				name: "check"
			}))]), o("span", ss, S(w(g)("player.off")), 1)], 8, as), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(fn)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(fn)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(fn)(e))
			}, [o("span", ls, [M.value === w(fn)(e) ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", us, S(w(mt)(e, w(g), x.value)), 1)], 8, cs))), 128))], 40, is),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", ds, [c(J, { name: "plus" })]), o("span", fs, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", ps, S(w(g)("player.audio")), 1), o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.audioTrack"),
				onKeydown: K
			}, [(v(!0), a(e, null, b(t.audioTracks, (e) => (v(), a("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: I.value === e.index ? 0 : -1,
				onClick: (t) => V(e.index)
			}, [o("span", gs, [t.activeAudio === e.index ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", _s, S(w(mt)(e, w(g), x.value)), 1)], 8, hs))), 128))], 40, ms)], 64)) : i("", !0),
			o("div", ec, [o("span", tc, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => ae(-1)
				}, "−", 8, rc),
				o("span", ic, S(w(g)("player.delayValue", { offset: ce(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => ae(1)
				}, "+", 8, ac),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, oc)
			], 8, nc)]),
			o("div", sc, [o("span", cc, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => se(-1)
				}, "−", 8, uc),
				o("span", dc, S(w(g)("player.delayValue", { offset: ce(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => se(1)
				}, "+", 8, fc),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, pc)
			], 8, lc)]),
			o("h3", mc, S(w(g)("player.captionStyle")), 1),
			o("div", hc, [
				o("div", gc, [o("span", Q, S(w(g)("player.size")), 1), c(pt, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", _c, [o("span", el, S(w(g)("player.color")), 1), c(pt, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", tl, [o("span", $, S(w(g)("player.background")), 1), c(pt, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", nl, [o("span", rl, S(w(g)("player.edge")), 1), c(pt, {
					"model-value": w(m).captionStyle.edge,
					options: k.value,
					label: w(g)("player.captionEdge"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, ts)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-b2c6263c"]]), al = { class: "subsearch" }, ol = { class: "subsearch__langs" }, sl = { class: "subsearch__legend" }, cl = { class: "subsearch__chips" }, ll = { class: "subsearch__actions" }, ul = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, dl = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, fl = { class: "subsearch__error-text" }, pl = {
	key: 3,
	class: "subsearch__prompt"
}, ml = {
	key: 4,
	class: "subsearch__list"
}, hl = { class: "subsearch__meta" }, gl = { class: "subsearch__release" }, _l = { class: "subsearch__signals" }, eu = { class: "subsearch__provider" }, tu = ["aria-label"], nu = {
	key: 2,
	class: "subsearch__stat"
}, ru = {
	key: 3,
	class: "subsearch__stat"
}, iu = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
	setup(t, { emit: l }) {
		let d = t, f = l, { t: p } = z(), m = ge(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
		], x = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of [...d.preferredLangs, ..._]) {
				let r = (n || "").toLowerCase();
				r && !e.has(r) && (e.add(r), t.push(r));
			}
			return t;
		}), C = y(/* @__PURE__ */ new Set());
		function T() {
			let e = /* @__PURE__ */ new Set();
			for (let t of d.preferredLangs) {
				let n = (t || "").toLowerCase();
				n && e.add(n);
			}
			e.size === 0 && e.add("en"), C.value = e;
		}
		let O = y(!1), k = y(!1), A = y(!1), j = y([]), M = 0, N = y(/* @__PURE__ */ new Set()), F = y(/* @__PURE__ */ new Set());
		function L(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let R = n(() => [...j.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), B = n(() => C.value.size > 0 && !O.value);
		function V() {
			return d.client ?? new I({ baseUrl: d.apiBase ?? "" });
		}
		async function H() {
			if (!B.value) return;
			let e = ++M, t = d.mediaId, n = () => e === M && t === d.mediaId;
			O.value = !0, k.value = !0, A.value = !1;
			try {
				let e = await V().searchSubtitles(t, [...C.value]);
				if (!n()) return;
				j.value = e;
			} catch {
				if (!n()) return;
				j.value = [], A.value = !0, m.error(p("player.subtitleSearchError"));
			} finally {
				n() && (O.value = !1);
			}
		}
		function U() {
			f("update:open", !1);
		}
		function W(e) {
			if (e instanceof P) {
				if (e.status === 429) {
					let t = e.body && typeof e.body == "object" ? e.body : {}, n = typeof t.downloadsRemaining == "number" ? t.downloadsRemaining : null, r = typeof t.resetTimeUtc == "string" ? t.resetTimeUtc : null;
					r ? m.warning(p("player.subtitleQuotaReset", { time: G(r) })) : n === null ? m.warning(p("player.subtitleQuota")) : m.warning(p("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (e.status === 404) {
					m.error(p("player.subtitleAddNotFound"));
					return;
				}
			}
			m.error(p("player.subtitleAddError"));
		}
		function G(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function ee(e) {
			let t = L(e);
			if (N.value.has(t) || F.value.has(t)) return;
			let n = new Set(N.value);
			n.add(t), N.value = n;
			try {
				let n = ra([(await V().downloadSubtitle(d.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(F.value);
				r.add(t), F.value = r;
				let i = dn(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && f("added", n);
			} catch (e) {
				W(e);
			} finally {
				let e = new Set(N.value);
				e.delete(t), N.value = e;
			}
		}
		function K() {
			M++, T(), j.value = [], k.value = !1, A.value = !1, O.value = !1, N.value = /* @__PURE__ */ new Set(), F.value = /* @__PURE__ */ new Set();
		}
		return E(() => d.open, (e) => {
			e && K();
		}, { immediate: !0 }), E(() => d.mediaId, K), (n, l) => (v(), r(pn, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(mn, {
				variant: "ghost",
				onClick: U
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", al, [
				o("fieldset", ol, [o("legend", sl, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", cl, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(hn, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(dn)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(dn)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", ll, [c(mn, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !B.value,
					onClick: H
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", ul, [c(gn, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : A.value ? (v(), a("div", dl, [
					c(J, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					o("span", fl, S(w(p)("player.subtitleSearchError")), 1),
					c(mn, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: H
					}, {
						default: D(() => [s(S(w(p)("common.retry")), 1)]),
						_: 1
					})
				])) : k.value && R.value.length === 0 ? (v(), r(er, {
					key: 2,
					icon: "captions",
					title: w(p)("player.subtitleSearchEmpty"),
					description: w(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", ml, [(v(!0), a(e, null, b(R.value, (e) => (v(), a("li", {
					key: L(e),
					class: "subsearch__item"
				}, [o("div", hl, [o("p", gl, S(e.releaseName || e.provider), 1), o("div", _l, [
					c(_n, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(dn)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (v(), r(_n, {
						key: 0,
						tone: "info",
						size: "sm",
						label: w(p)("player.subtitleHearingImpairedFull")
					}, {
						default: D(() => [s(S(w(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : i("", !0),
					o("span", eu, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(J, { name: "star" }), s(" " + S(e.rating), 1)], 8, tu)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", nu, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", ru, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(mn, {
					variant: "outline",
					size: "sm",
					"left-icon": F.value.has(L(e)) ? "check" : "plus",
					loading: N.value.has(L(e)),
					disabled: N.value.has(L(e)) || F.value.has(L(e)),
					"aria-label": w(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => ee(e)
				}, {
					default: D(() => [s(S(N.value.has(L(e)) ? w(p)("player.subtitleAdding") : w(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (v(), a("p", pl, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), au = ["width", "height"], ou = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let r = e, i = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true", s = y(!1), c = null;
		function l() {
			s.value = mr(c);
		}
		let u = n(() => r.enabled && !r.reducedMotion && !s.value && (!i || r.tvOptIn)), d = n(() => Math.min(1, .85 * Math.max(0, r.intensity))), f = y(null), _ = y(!1), b = y(null), x = null, S = null, C = !1;
		function T(e) {
			if (C || typeof document > "u") return !1;
			try {
				if (!S && (x = document.createElement("canvas"), x.width = 112, x.height = 72, !(S = x.getContext("2d")))) throw Error("no 2d context");
				pr(S, ei(e));
				let t = x;
				if (!t) throw Error("glow canvas missing");
				let n = b.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return _r(t, r), !0;
			} catch {
				return C = !0, S = null, x = null, !1;
			}
		}
		let D = null, O = null, k = !1, A = !1;
		function j() {
			if (k) return O;
			if (A || typeof document > "u") return A = !0, null;
			D = document.createElement("canvas"), D.width = 32, D.height = 18;
			try {
				O = D.getContext("2d", { willReadFrequently: !0 });
			} catch {
				O = null;
			}
			return O ? (k = !0, O) : (A = !0, null);
		}
		function M() {
			let e = r.video;
			if (!u.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = j();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = gr(n, 32, 18);
				T(r) ? (_.value = !0, f.value = null) : (_.value = !1, f.value = hr(r));
			} catch {
				A = !0, f.value = null, _.value = !1;
			}
		}
		function N(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let P = null, F = null, I = null, L = !1, R = 0, z = !1;
		function B(e) {
			F = e, P = e.requestVideoFrameCallback(V);
		}
		function V(e) {
			if (!z) return;
			e - R >= 250 && (R = e, M());
			let t = r.video;
			N(t) && B(t);
		}
		function H() {
			I ??= setInterval(M, 250);
		}
		function U() {
			I != null && (clearInterval(I), I = null);
		}
		function W() {
			document.hidden ? U() : z && L && I == null && u.value && r.playing && r.video && (M(), A || H());
		}
		function G() {
			if (z || !u.value || !r.video) return;
			let e = r.video;
			N(e) ? (z = !0, R = 0, B(e)) : document.hidden ? (z = !0, L = !0) : (M(), A || (z = !0, L = !0, H()));
		}
		function ee() {
			z = !1, L = !1, P != null && F && F.cancelVideoFrameCallback(P), P = null, F = null, U();
		}
		E(() => [
			u.value,
			r.playing,
			r.video
		], ([e, t]) => {
			ee(), e && t && G();
		}, { immediate: !0 });
		let K = !1;
		g(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", W);
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				K || (c = e, l(), c.addEventListener?.("chargingchange", l), c.addEventListener?.("levelchange", l));
			}).catch(() => {});
		}), h(() => {
			K = !0, ee(), typeof document < "u" && document.removeEventListener("visibilitychange", W), c?.removeEventListener?.("chargingchange", l), c?.removeEventListener?.("levelchange", l);
		});
		let te = n(() => {
			let e = { opacity: String(d.value) };
			return !_.value && f.value && (e.background = f.value), e;
		});
		return t({ sampleNow: M }), (e, t) => (v(), a("div", {
			class: p(["player__ambient", {
				"is-active": u.value,
				"is-bitmap": u.value && _.value
			}]),
			style: m(u.value ? te.value : void 0),
			"aria-hidden": "true"
		}, [o("canvas", {
			ref_key: "overlayRef",
			ref: b,
			class: "player__ambient-overlay",
			width: w(112),
			height: w(72),
			"aria-hidden": "true"
		}, null, 8, au)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), su = ["aria-label"], cu = { class: "resume__label" }, lu = { class: "resume__time numeric" }, uu = { class: "resume__actions" }, du = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", cu, [
			s(S(l.value[0]), 1),
			o("span", lu, S(w(et)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", uu, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(J, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(J, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, su));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), fu = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], pu = /* @__PURE__ */ new Set([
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
]);
function mu(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function hu(...e) {
	return e.some((e) => pu.has(mu(e)));
}
var gu = 3e4;
function _u(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && id.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function ed(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = typeof e.index == "number" && Number.isInteger(e.index) && e.index >= 0 ? e.index : t.length, i = typeof e.language == "string" ? e.language : "", a = typeof e.title == "string" ? e.title : "", o = e.stream_index ?? e.streamIndex, s = typeof e.codec == "string" ? e.codec : "";
		t.push({
			index: r,
			streamIndex: typeof o == "number" ? o : r,
			language: i,
			label: a || i || `Audio ${r + 1}`,
			labelKind: a ? "title" : i ? void 0 : "generated",
			default: e.default === !0,
			codec: s
		});
	}
	return t;
}
var td = 2 * Math.PI * 15;
function nd(e, t, n = td) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var rd = /* @__PURE__ */ new Map([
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
]), id = /* @__PURE__ */ new Map([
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
]), ad = /* @__PURE__ */ new Set(["h264"]), od = /* @__PURE__ */ new Map([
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
function sd(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = id.get(t);
	return n === void 0 ? "transcode" : ad.has(n) ? "direct" : "probe";
}
function cd(e) {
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
var ld = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function ud(e, t = "video/mp4") {
	let n = rd.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function dd(e, t = "video/mp4") {
	if (!e) return !0;
	let n = ud(e, t);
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
async function fd(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = id.get(n), i = r === void 0 ? void 0 : od.get(r);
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
async function pd(e, t, n = "") {
	if (hu(...e)) return !0;
	let r = e.map((e) => mu(e)).find((e) => fu.includes(e)) ?? "";
	if (!fu.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return ld.get(t) ?? "video/mp4";
	}(r), a = sd(n);
	if (a === "transcode" || a === "probe" && !await fd(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await dd(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var md = ["aria-label"], hd = ["src"], gd = { class: "upnext__body" }, _d = { class: "upnext__eyebrow" }, ef = { class: "upnext__title" }, tf = {
	key: 0,
	class: "upnext__cd numeric"
}, nf = { class: "upnext__actions" }, rf = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, af = ["r"], of = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], sf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => nd(l.remaining, l.total));
		return (t, n) => (v(), a("aside", {
			class: "upnext",
			role: "region",
			"aria-label": w(r)("player.upNext")
		}, [
			d.value ? (v(), a("img", {
				key: 0,
				class: "upnext__thumb",
				src: w(s)(d.value),
				alt: "",
				loading: "lazy"
			}, null, 8, hd)) : i("", !0),
			o("div", gd, [
				o("p", _d, S(w(r)("player.upNext")), 1),
				o("h4", ef, S(e.media.name), 1),
				e.counting ? (v(), a("p", tf, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", nf, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(J, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", rf, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, af), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(td),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, of)])) : i("", !0)
		], 8, md));
	}
}), [["__scopeId", "data-v-356d9735"]]), cf = {
	class: "transcode",
	role: "alert"
}, lf = { class: "transcode__card" }, uf = { class: "transcode__heading" }, df = { class: "transcode__body" }, ff = { class: "transcode__actions" }, pf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = z();
		return (t, i) => (v(), a("div", cf, [o("div", lf, [
			c(J, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", uf, S(w(r)("player.transcodeHeading")), 1),
			o("p", df, S(e.title ? w(r)("player.transcodeBodyTitled", { title: e.title }) : w(r)("player.transcodeBodyUntitled")), 1),
			o("div", ff, [o("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [c(J, { name: "refresh" }), o("span", null, S(w(r)("common.retry")), 1)]), o("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [c(J, { name: "arrow-left" }), o("span", null, S(w(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), mf = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, hf = { class: "prep__card" }, gf = { class: "prep__heading" }, _f = { class: "prep__body" }, ep = ["aria-label", "aria-valuenow"], tp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", mf, [o("div", hf, [
			c(J, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", gf, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", _f, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
			o("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": w(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [o("div", {
				class: "prep__bar-fill",
				style: m({ width: r() + "%" })
			}, null, 4)], 8, ep),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(J, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), np = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SkipButton",
	props: {
		position: {},
		introMarker: {},
		outroMarker: {}
	},
	emits: ["skip"],
	setup(e, { emit: s }) {
		let l = e, u = s, { t: d } = z();
		function f(e, t) {
			return !!t && t.end > t.start && e >= t.start && e < t.end;
		}
		let p = n(() => f(l.position, l.introMarker) ? {
			label: d("player.skipIntro"),
			target: l.introMarker.end
		} : f(l.position, l.outroMarker) ? {
			label: d("player.skipOutro"),
			target: l.outroMarker.end
		} : null);
		function m() {
			p.value && u("skip", p.value.target);
		}
		return (e, n) => (v(), r(t, { name: "skip" }, {
			default: D(() => [p.value ? (v(), a("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: k(m, ["stop"])
			}, [o("span", null, S(p.value.label), 1), c(J, { name: "skip-forward" })])) : i("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6363ccc6"]]), rp = ["aria-label"], ip = ["onClick"], ap = { class: "skip-controls__label" }, op = 5, sp = 30, cp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SkipControls",
	props: {
		position: {},
		markers: {}
	},
	emits: ["skip"],
	setup(t, { emit: r }) {
		let s = t, l = r, { t: u } = z();
		function d(e) {
			return e / 1e3;
		}
		function f(e, t) {
			if (function(e, t) {
				return t >= d(e.endMs);
			}(e, t)) return !1;
			let n = d(e.startMs), r = n - op, i = n + sp;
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
				case "intro": return u("player.skipIntro");
				case "outro": return u("player.skipOutro");
				case "credits": return u("player.skipLabelSkipCredits");
			}
		}
		let g = n(() => Math.floor(s.position)), _ = n(() => !s.markers || s.markers.length === 0 ? [] : s.markers.filter(m).sort((e, t) => e.startMs - t.startMs)), y = n(() => _.value.filter((e) => f(e, g.value)));
		return (t, n) => y.value.length > 0 ? (v(), a("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": w(u)("player.skipControls")
		}, [(v(!0), a(e, null, b(y.value, (e) => (v(), a("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: k((t) => function(e) {
				l("skip", d(e.startMs));
			}(e), ["stop"])
		}, [o("span", ap, S(h(e.type)), 1), c(J, { name: "skip-forward" })], 8, ip))), 128))], 8, rp)) : i("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), lp = ["aria-label", "aria-expanded"], up = ["aria-label"], dp = { class: "chapterlist__head" }, fp = { class: "chapterlist__title" }, pp = ["aria-label"], mp = ["onClick"], hp = { class: "chapterlist__index" }, gp = { class: "chapterlist__name" }, _p = { class: "chapterlist__meta" }, em = { class: "chapterlist__time" }, tm = {
	key: 0,
	class: "chapterlist__duration"
}, nm = {
	key: 1,
	class: "chapterlist__empty"
}, rm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ChapterList",
	props: {
		chapters: { default: () => [] },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "seek"],
	setup(t, { emit: r }) {
		let s = t, l = r, { t: u } = z();
		function d() {
			l("update:open", !1);
		}
		function f() {
			l("update:open", !s.open);
		}
		let m = n(() => s.chapters.map((e, t) => {
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = et(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = et(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		ot(_, C(s, "open"), {
			lockScroll: !1,
			onEscape: () => (d(), !0)
		});
		function x(e) {
			g.value && !g.value.contains(e.target) && d();
		}
		return E(() => s.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", x, !0) : document.removeEventListener("pointerdown", x, !0));
		}), h(() => {
			document.removeEventListener("pointerdown", x, !0);
		}), (n, r) => (v(), a("div", {
			ref_key: "rootEl",
			ref: g,
			class: "chapterlist"
		}, [o("button", {
			type: "button",
			class: p(["chapterlist__btn player__iconbtn", { "is-active": t.open }]),
			"aria-label": w(u)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: f
		}, [c(J, { name: "list" })], 10, lp), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", dp, [o("h3", fp, S(w(u)("player.chapters")), 1), c(at, {
			name: "x",
			label: w(u)("common.close"),
			size: "sm",
			onClick: d
		}, null, 8, ["label"])]), m.value.length > 0 ? (v(), a("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": w(u)("player.chapterList")
		}, [(v(!0), a(e, null, b(m.value, (e) => (v(), a("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [o("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => function(e) {
				l("seek", e.start), d();
			}(e.chapter)
		}, [
			o("span", hp, S(e.index), 1),
			o("span", gp, S(e.label), 1),
			o("span", _p, [o("span", em, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", tm, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, mp)]))), 128))], 8, pp)) : (v(), a("p", nm, S(w(u)("player.noChapters")), 1))], 8, up)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-7c82401b"]]), im = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, am = { class: "marker-timeline__ticks" }, om = [
	"title",
	"aria-label",
	"onClick"
], sm = { class: "marker-timeline__tooltip" }, cm = { class: "marker-timeline__tooltip-label" }, lm = { class: "marker-timeline__tooltip-time numeric" }, um = ["onClick"], dm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "MarkerTimeline",
	props: {
		position: {},
		duration: {},
		markers: {}
	},
	emits: ["seek", "similar"],
	setup(t, { emit: r }) {
		let c = t, l = r, { t: u } = z();
		function d(e) {
			return e / 1e3;
		}
		let f = {
			intro: "var(--marker-intro, #3b82f6)",
			outro: "var(--marker-outro, #f97316)",
			credits: "var(--marker-credits, #a855f7)",
			ad: "var(--marker-ad, #ef4444)"
		}, h = n(() => c.duration <= 0 || !c.markers || c.markers.length === 0 ? [] : c.markers.filter((e) => {
			let t = d(e.startMs);
			return t > 0 && t < c.duration;
		}).map((e) => ({
			...e,
			startSec: d(e.startMs),
			endSec: d(e.endMs),
			ratio: d(e.startMs) / c.duration,
			color: function(e) {
				return f[e];
			}(e.type),
			isAd: e.type === "ad"
		}))), g = n(() => c.markers ? c.markers.find((e) => e.type === "ad" && c.position >= d(e.startMs) && c.position <= d(e.endMs)) ?? null : null), _ = n(() => g.value !== null), y = n(() => g.value?.label ?? "Ad");
		return (t, n) => h.value.length > 0 ? (v(), a("div", {
			key: 0,
			class: p(["marker-timeline", { "is-ad-active": _.value }]),
			"aria-label": "Marker timeline"
		}, [_.value ? (v(), a("div", im, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", am, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ insetInlineStart: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(et)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(et)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, om), o("span", sm, [
			o("span", cm, S(e.label), 1),
			o("span", lm, S(w(et)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, um)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), fm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], pm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, mm = ["aria-label"], hm = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], gm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SleepTimer",
	props: { onExpire: { type: Function } },
	setup(r, { expose: s }) {
		let l = r, { t: u } = z(), d = [
			5,
			15,
			30,
			45,
			60,
			90
		], m = n(() => [{
			value: 0,
			label: u("player.off")
		}, ...d.map((e) => ({
			value: e * 60,
			label: u("media.runtimeMinutes", { minutes: e })
		}))]), g = y(0), _ = y(0), x = n(() => _.value > 0), C;
		function T() {
			C &&= (clearInterval(C), void 0);
		}
		function A(e) {
			g.value = e, e === 0 ? (T(), _.value = 0) : function(e) {
				T(), _.value = e, e <= 0 || (C = setInterval(() => {
					--_.value, _.value <= 0 && (T(), _.value = 0, l.onExpire());
				}, 1e3));
			}(e);
		}
		function j(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let M = y(!1), N = y(null), P = y(null), F = y(null), I = y(0);
		function L() {
			x.value ? (A(0), M.value = !1) : M.value = !M.value;
		}
		function R() {
			return Array.from(F.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function B(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function V() {
			let e = m.value.findIndex((e) => e.value === g.value);
			I.value = e >= 0 ? e : 0, M.value = !0;
		}
		function H(e) {
			M.value = !1, e && f(() => P.value?.focus());
		}
		function U(e, t = !0) {
			A(e), M.value = !1, t && f(() => P.value?.focus());
		}
		function W(e) {
			let t = R();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), B(t, I.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), B(t, I.value - 1);
					break;
				case "Home":
					e.preventDefault(), B(t, 0);
					break;
				case "End":
					e.preventDefault(), B(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), U(m.value[I.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), H(!0);
					break;
				case "Tab": H(!1);
			}
		}
		function G(e) {
			N.value && e.target instanceof Node && !N.value.contains(e.target) && H(!1);
		}
		return E(M, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", G, !0), f(() => B(R(), I.value))) : document.removeEventListener("pointerdown", G, !0));
		}), h(() => {
			T(), typeof document < "u" && document.removeEventListener("pointerdown", G, !0);
		}), s({ toggleOpen: L }), (n, r) => (v(), a("div", {
			ref_key: "rootEl",
			ref: N,
			class: p(["sleep-timer", { "is-active": x.value }])
		}, [o("button", {
			ref_key: "triggerEl",
			ref: P,
			type: "button",
			class: p(["sleep-timer__trigger", { "is-active": x.value }]),
			"aria-label": x.value ? w(u)("player.sleepTimerRemaining", { time: j(_.value) }) : w(u)("player.sleepTimer"),
			"aria-expanded": M.value,
			"aria-haspopup": "listbox",
			"aria-controls": M.value ? "sleep-timer-menu" : void 0,
			onClick: L,
			onKeydown: [O(k(V, ["prevent"]), ["down"]), O(k(V, ["prevent"]), ["up"])]
		}, [c(J, { name: "moon" }), x.value ? (v(), a("span", pm, S(j(_.value)), 1)) : i("", !0)], 42, fm), c(t, { name: "dropdown" }, {
			default: D(() => [M.value ? (v(), a("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: F,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": w(u)("player.sleepTimer"),
				onKeydown: W
			}, [(v(!0), a(e, null, b(m.value, (e, t) => (v(), a("li", {
				key: e.value,
				class: p(["sleep-timer__option", { "is-selected": g.value === e.value }]),
				role: "option",
				"aria-selected": g.value === e.value,
				tabindex: I.value === t ? 0 : -1,
				onFocus: (e) => function(e) {
					I.value = e;
				}(t),
				onClick: (t) => U(e.value)
			}, S(e.label), 43, hm))), 128))], 40, mm)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), _m = ["aria-label", "aria-expanded"], eh = ["aria-label"], th = { class: "castmenu__head" }, nh = { class: "castmenu__title" }, rh = {
	key: 0,
	class: "castmenu__state"
}, ih = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, ah = {
	key: 2,
	class: "castmenu__state"
}, oh = {
	key: 0,
	class: "castmenu__section"
}, sh = { class: "castmenu__title castmenu__title--sub" }, ch = { class: "castmenu__group" }, lh = { class: "castmenu__name" }, uh = [
	"disabled",
	"aria-label",
	"onClick"
], dh = {
	key: 1,
	class: "castmenu__section"
}, fh = { class: "castmenu__title castmenu__title--sub" }, ph = { class: "castmenu__group" }, mh = { class: "castmenu__name" }, hh = [
	"disabled",
	"aria-label",
	"onClick"
], gh = {
	key: 2,
	class: "castmenu__section"
}, _h = { class: "castmenu__title castmenu__title--sub" }, eg = { class: "castmenu__group" }, tg = { class: "castmenu__name" }, ng = [
	"disabled",
	"aria-label",
	"onClick"
], rg = {
	key: 3,
	class: "castmenu__section"
}, ig = { class: "castmenu__title castmenu__title--sub" }, ag = { class: "castmenu__group" }, og = { class: "castmenu__name" }, sg = {
	key: 0,
	class: "castmenu__badge"
}, cg = [
	"disabled",
	"aria-label",
	"onClick"
], lg = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
	setup(t, { emit: r }) {
		let s = t, l = r, { t: d } = z(), f = ge(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
		function I(e, t) {
			return M.value.includes(F(e, t)) ? !0 : e === "dlna" && j.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			x.value = !0, D.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				ur(s.apiBase),
				nr(s.apiBase),
				cr(s.apiBase),
				or(s.apiBase)
			]);
			O.value = e.status === "fulfilled" ? e.value : [], k.value = t.status === "fulfilled" ? t.value : [], A.value = n.status === "fulfilled" ? n.value : [], j.value = r.status === "fulfilled" ? r.value : [], D.value = [
				e,
				t,
				n,
				r
			].every((e) => e.status === "rejected"), x.value = !1, T.value = !0;
		}
		E(() => s.open, (e) => {
			e && !x.value && (D.value || !T.value) && L();
		}, { immediate: !0 });
		function R(e) {
			l("update:open", e);
		}
		function B() {
			R(!1);
		}
		async function V(e, t, n) {
			if (N.value !== null) return;
			let r = F(e, t), i = I(e, t);
			N.value = r;
			try {
				if (i) {
					if (e === "cast") await tr(s.apiBase, t);
					else if (e === "airplay") await ir(s.apiBase, t);
					else {
						await dr(s.apiBase, t);
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					M.value = M.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await fr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else if (e === "roku") await lr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title
					});
					else if (e === "airplay") await sr(s.apiBase, t, {
						audioUrl: s.mediaUrl,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else {
						await ar(s.apiBase, t, {
							mediaItemId: s.mediaItemId,
							uri: s.mediaUrl
						});
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !0);
					}
					e !== "roku" && !M.value.includes(r) && (M.value = [...M.value, r]), f.show({
						message: d("player.castStarted", { device: n }),
						tone: "info",
						duration: 3e3
					});
				}
			} catch (e) {
				f.error(ti(e, d(i ? "player.castStopFailed" : "player.castStartFailed"), m?.locale ?? null));
			} finally {
				N.value = null;
			}
		}
		ot(_, C(s, "open"), {
			lockScroll: !1,
			onEscape: () => (B(), !0)
		});
		function H(e) {
			g.value && !g.value.contains(e.target) && B();
		}
		return E(() => s.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", H, !0) : document.removeEventListener("pointerdown", H, !0));
		}, { immediate: !0 }), h(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", H, !0);
		}), (n, r) => (v(), a("div", {
			ref_key: "rootEl",
			ref: g,
			class: "castmenu"
		}, [o("button", {
			type: "button",
			class: p(["castmenu__btn", { "is-active": M.value.length > 0 }]),
			"aria-label": w(d)("player.castButton"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => R(!t.open)
		}, [c(J, { name: "cast" })], 10, _m), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", th, [o("h3", nh, S(w(d)("player.castMenuTitle")), 1), c(at, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", rh, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", ih, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", ah, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", oh, [o("h4", sh, S(w(d)("player.castFamilyChromecast")), 1), o("div", ch, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", lh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, uh)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", dh, [o("h4", fh, S(w(d)("player.castFamilyAirplay")), 1), o("div", ph, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", mh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, hh)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", gh, [o("h4", _h, S(w(d)("player.castFamilyRoku")), 1), o("div", eg, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", tg, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, ng)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", rg, [o("h4", ig, S(w(d)("player.castFamilyDlna")), 1), o("div", ag, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", og, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", sg, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, cg)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, eh)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), ug = {
	key: 0,
	class: "syncplay-overlay"
}, dg = { class: "syncplay-overlay__badge" }, fg = { class: "syncplay-overlay__label" }, pg = { class: "syncplay-overlay__status-label" }, mg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, hg = { class: "syncplay-overlay__reconnect-label" }, gg = { class: "syncplay-overlay__members" }, _g = { class: "syncplay-overlay__member-count" }, e_ = { class: "syncplay-overlay__member-list" }, t_ = { class: "syncplay-overlay__member-name" }, n_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, r_ = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let r = t, { t: l } = z(), u = ni(), d = L(), f = n(() => r.apiBase ?? d.value), m = n(() => u.currentRoom?.name ?? "SyncPlay"), h = n(() => u.onlineMembers.length), g = n(() => u.syncStatus), _ = n(() => {
			switch (g.value) {
				case "synced": return l("syncplay.synced");
				case "re-syncing": return l("syncplay.reSyncing");
				default: return l("syncplay.outOfSync");
			}
		}), y = n(() => {
			switch (g.value) {
				case "synced": return "check";
				case "re-syncing": return "spinner";
				default: return "alert";
			}
		});
		async function x() {
			await u.leaveRoom(f.value);
		}
		function C() {
			u.retryRealtimeConnection();
		}
		return (t, n) => w(u).isInRoom ? (v(), a("div", ug, [
			o("div", dg, [c(J, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", fg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(J, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", pg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", mg, [
				c(J, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", hg, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(mn, {
					variant: "ghost",
					size: "sm",
					onClick: C
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			o("div", gg, [o("span", _g, [c(J, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", e_, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", t_, S(e.name ?? l("syncplay.unknownMember")), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", n_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(mn, {
				variant: "ghost",
				size: "sm",
				onClick: x
			}, {
				default: D(() => [s(S(w(l)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : i("", !0);
	}
}), [["__scopeId", "data-v-a740c0ac"]]);
function i_(e, t) {
	let n = !1, r = t.map((t) => {
		let r = function(e, t) {
			return B(e, t);
		}(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var a_ = { class: "player__stage" }, o_ = ["src", "poster"], s_ = [
	"src",
	"srclang",
	"label"
], c_ = {
	key: 0,
	class: "player__buffering"
}, l_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, u_ = { class: "player__meta" }, d_ = ["aria-label"], f_ = { class: "player__meta-text" }, p_ = { class: "player__eyebrow" }, m_ = { class: "player__title" }, h_ = { class: "player__sub numeric" }, g_ = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, __ = {
	key: 1,
	class: "player__center"
}, e1 = ["aria-label"], t1 = ["aria-label"], n1 = ["aria-label"], r1 = { class: "player__btnrow" }, i1 = ["aria-label"], a1 = ["aria-label"], o1 = ["aria-label"], s1 = { class: "player__time numeric" }, c1 = ["aria-label", "aria-pressed"], l1 = ["title"], u1 = ["aria-label"], d1 = ["aria-label"], f1 = ["aria-label", "aria-pressed"], p1 = ["aria-label", "aria-pressed"], m1 = ["aria-label"], h1 = { class: "similar-modal" }, g1 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, _1 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, e0 = { class: "similar-modal__state-title" }, t0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, n0 = { class: "similar-modal__state-title" }, r0 = { class: "similar-modal__state-hint" }, i0 = {
	key: 3,
	class: "similar-modal__results"
}, a0 = ["onClick"], o0 = { class: "similar-modal__poster" }, s0 = ["src", "alt"], c0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, l0 = { class: "similar-modal__result-body" }, u0 = { class: "similar-modal__result-title" }, d0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, f0 = { key: 0 }, p0 = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
	setup(t, { emit: l }) {
		let { imgSrc: d } = V(), m = t, _ = l, x = U(), C = oe(), { t: T } = z(), O = ni(), A = te(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
		function P() {
			A.toggleFavorite(m.media.id, ln());
		}
		function F(e) {
			A.setLike(m.media.id, e, ln());
		}
		let R = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], B = y(null), H = y(null), W = y(null), G = y(!0), ee = n(() => Math.floor(x.position)), K = y(!1), ne = y(!1), re = y(!1), ie = y(!1), le = lt(), q = y(!1), de = y(!1), pe = y(!1), he = y(!1), it = y(null), at = y(null), ot = y(!1), ct = y(!1), ut = n(() => Math.floor(x.duration || 0)), ft = ge(), Y = y(!1);
		function pt(e) {
			ft.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let mt = n(() => q.value ? 1.35 : 1), X = y(hu(m.streamUrl, m.media.path)), en = n(() => cd(m.media.streams)), tn = 0;
		async function nn() {
			let e = ++tn;
			if (X.value) return;
			let t = await pd([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], en.value);
			if (e !== tn || !t || X.value) return;
			X.value = !0;
			let n = B.value?.currentTime ?? 0;
			nr(n > 0 ? n : lr.value);
		}
		E([() => m.playbackAudioTracks, en], () => {
			nn();
		}, { immediate: !0 });
		let rn = u("phlixConfig", null), an = L(), on = u("resumeReporter", null), cn = !1;
		function ln() {
			return an.value;
		}
		let Z = to({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: rn?.playerHlsConfig
		}), un = nt({ apiBase: () => m.apiBase ?? "" }), dn = null;
		function fn(e) {
			dn !== null && clearTimeout(dn), dn = setTimeout(() => {
				dn = null, un.fetch(e);
			}, 0);
		}
		let mn = n(() => m.thumbnailAt ?? un.thumbnailAt), hn = n(() => X.value ? void 0 : m.streamUrl), _n = n(() => X.value && Z.state.value !== "ready"), er = n(() => X.value && (Z.state.value === "preparing" || Z.state.value === "idle")), tr = n(() => X.value && Z.state.value === "error");
		function nr(e = 0) {
			let t = B.value, n = ua(navigator.connection?.downlinkMax);
			t && Z.start(t, m.media.id, n, e);
		}
		function ir() {
			let e = B.value?.currentTime ?? 0;
			nr(e > 0 ? e : lr.value);
		}
		function ar(e) {
			x.quality === "original" && e !== "auto" ? Z.loadVariantPlaylist(me) : se(e) ? Z.setLevel(e) : Z.loadVariantPlaylist(e);
		}
		let or = !1;
		function sr() {
			C.defaultQuality = fe;
		}
		function cr() {
			let e = Z.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = Z.variants.value;
				if (!t || t.length === 0) return !1;
				if (ce(e, t)) Z.loadVariantPlaylist(me);
				else {
					let t = ae(e);
					t >= 0 && Z.setNextLevel(t), sr();
				}
				return !0;
			}
			let n = ue(e, t);
			return n >= 0 ? Z.setNextLevel(n) : sr(), !0;
		}
		E(() => Z.levels.value, (e) => {
			or || e.length === 0 || cr() && (or = !0);
		}), E(() => Z.variants.value, (e) => {
			!or && e?.length && f(() => {
				or || cr() && (or = !0);
			});
		}, { deep: !0 });
		let lr = y(x.resumePositionFor(m.media.id) ?? 0), ur = y(!X.value && lr.value > 0), dr = null, fr = y(!1), pr = y(8), mr, hr = y(null), gr = y(0), _r = y(!1), ei = y([]), ti = y(!1), ii = y(null);
		function ai(e, t) {
			hr.value = e, gr.value = t, ei.value = [], ii.value = null, _r.value = !0, ui(e, t);
		}
		let oi = null, si = null, ci = null;
		function li() {
			let e = m.apiBase ?? "";
			return (si === null || ci !== e) && (si = new I({ baseUrl: e }), ci = e), si;
		}
		async function ui(e, t) {
			oi?.abort();
			let n = oi = new AbortController();
			ti.value = !0, ii.value = null;
			try {
				let r = await li().searchByMarker(e, t, 30, 20, n.signal);
				ei.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ii.value = T("player.similarFailed"), ei.value = [];
			} finally {
				oi === n && (ti.value = !1);
			}
		}
		function di() {
			oi?.abort(), _r.value = !1, ei.value = [], ii.value = null, hr.value = null;
		}
		function fi() {
			hr.value !== null && ui(hr.value, gr.value);
		}
		let pi = u(j, null), hi = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, gi = n(() => hr.value ? T(hi[hr.value]) : T("player.similarMedia")), _i = n(() => x.upNext);
		function ea() {
			X.value = hu(m.streamUrl, m.media.path), nn(), lr.value = x.resumePositionFor(m.media.id) ?? 0, ur.value = !X.value && lr.value > 0, dr = null, _s = !1, os = !1, rs.value = [], ns.value = !1, ss = !1, so.value = -1, fs = null, or = !1, cn = !1, ga(), la = !1, pa = 0, fa = 0, ia(), fr.value = !1, Z.reset(), B.value && (B.value.currentTime = 0), X.value && nr(lr.value), fn(m.media.id);
		}
		function ta(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : dr = n, O.notifyTransportCommand("", "seek", { position: n });
		}
		function na() {
			ta(lr.value), ur.value = !1, B.value?.play()?.catch(() => {});
		}
		function ra() {
			dr = null, ta(0), x.clearResume(m.media.id), ur.value = !1, B.value?.play()?.catch(() => {});
		}
		function ia() {
			mr &&= (clearInterval(mr), void 0);
		}
		function aa() {
			cn || (cn = !0, on?.finish()), fl(), G.value = !0, x.upNext && (fr.value = !0, C.autoplay && (pr.value = 8, ia(), mr = setInterval(() => {
				--pr.value, pr.value <= 0 && (ia(), oa());
			}, 1e3)));
		}
		function oa() {
			ia(), fr.value = !1;
			let e = x.next(m.streamUrlFor);
			e && _("play-next", e);
		}
		function sa() {
			ia(), fr.value = !1;
		}
		function ca() {
			if (X.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) && (ma(), ga(), X.value = !0, nr(e?.currentTime ?? 0));
		}
		let la = !1, da = null, fa = 0, pa = 0;
		function ma() {
			if (la) return;
			la = !0;
			let e = m.media?.id;
			e != null && e !== "" && li().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, _u({ videoCodec: en.value })).catch(() => {});
		}
		function ha() {
			if (da !== null || la || X.value) return;
			let e = B.value;
			e && (fa = Date.now(), pa = e.currentTime, da = setTimeout(() => {
				da = null;
				let e = B.value;
				e && !X.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), fa, e.currentTime, pa) && (ma(), X.value = !0, nr(e.currentTime));
			}, gu));
		}
		function ga() {
			da !== null && (clearTimeout(da), da = null);
		}
		let _a = y([]), eo = y([]), no = y(-1), ro = y(!1), io = n(() => Z.state.value === "ready" && Z.audioTracks.value.length > 0), ao = n(() => Z.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), oo = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), so = y(-1), co = n(() => !io.value && !X.value && eo.value.length === 0 && oo.value.length > 1), lo = n(() => eo.value.length > 0 ? !1 : Z.state.value === "ready" ? !io.value && Z.hasAudio.value : !X.value && !co.value && oo.value.length === 1), uo = n(() => io.value ? ao.value : co.value ? oo.value : eo.value.length > 0 ? eo.value : lo.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : eo.value), fo = n(() => {
			if (io.value) return Z.currentAudioTrack.value;
			if (co.value) {
				if (so.value >= 0) return so.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return eo.value.length === 0 && lo.value ? 0 : no.value;
		}), po = y(!1), es = x.subtitleLang, ts = n(() => {
			let e = m.apiBase ?? "", t = X.value ? Z.subtitleTracks.value : i_(e, m.playbackSubtitleTracks ?? []);
			if (rs.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = i_(e, rs.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), ns = y(!1), rs = y([]), is = n(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(C.defaultSubtitleLang), t(C.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function as(e) {
			let t = e.url.split("?")[0];
			rs.value.some((e) => e.url.split("?")[0] === t) || (rs.value = [...rs.value, e]);
		}
		let os = !1, ss = !1;
		function cs() {
			if (os) return;
			if (C.subtitlePreferenceSet) {
				os = !0;
				return;
			}
			let e = ts.value.find((e) => e.default);
			if (!e) return;
			let t = _a.value.find((t) => t.language === (e.language || e.label));
			t && (x.setSubtitle(t.language), es = t.language, os = !0);
		}
		function ls() {
			if (ss) return;
			let e = C.defaultAudioLang;
			if (!e || co.value) return;
			let t = uo.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			n < 0 || (ps(n), ss = !0);
		}
		let us = n(() => _a.value.some((e) => e.language === x.subtitleLang));
		function ds() {
			let e = B.value;
			_a.value = _t(e), eo.value = gt(e), no.value = ht(e), cs(), ls();
		}
		let fs = null;
		function ps(e) {
			if (!lo.value) {
				if (ss = !0, io.value) Z.setAudioTrack(e);
				else if (co.value) {
					if (e === fo.value) return;
					so.value = e, fs = e, X.value = !0, nr(B.value?.currentTime ?? 0);
				} else sn(B.value, e), no.value = e;
			}
		}
		E(io, (e) => {
			if (!e || fs === null) return;
			let t = fs;
			fs = null, t >= 0 && t < Z.audioTracks.value.length && Z.setAudioTrack(t);
		}), E(ts, () => {
			f(() => ds());
		}, { deep: !0 });
		let ms = null, hs, gs = n(() => {
			let e = [];
			m.media.year && e.push({ text: String(m.media.year) }), m.media.rating && e.push({
				text: m.media.rating,
				cert: !0
			}), m.media.runtime && e.push({ text: `${m.media.runtime}m` });
			let t = m.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), _s = !1;
		function ec() {
			if (!m.autoplay || _s || ur.value || _n.value) return;
			let e = B.value;
			if (!e || !e.paused) return;
			_s = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (x.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function tc() {
			ec();
		}
		function nc() {
			m.prevEpisode && _("play-episode", m.prevEpisode);
		}
		function rc() {
			m.nextEpisode && _("play-episode", m.nextEpisode);
		}
		function ic() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), ma());
			}) : e.pause());
		}
		function ac(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function oc() {
			if ($ !== null && (clearInterval($), $ = null), nl) {
				nl = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), ha(), O.notifyTransportCommand("", "play");
		}
		function sc() {
			x.pause(), x.setMediaPositionState(), K.value = !1, O.notifyTransportCommand("", "pause");
		}
		function cc() {
			K.value = !0, fl(), G.value = !0;
			let e = B.value;
			e && e.currentTime > 0 && ha();
		}
		function lc() {
			K.value = !1, gl();
		}
		function uc() {
			let e = B.value;
			e && (da !== null && e.currentTime > pa && ga(), x.updateProgress(e.currentTime, e.duration, ac(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function dc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, dr !== null && (e.currentTime = e.duration ? Math.min(e.duration, dr) : dr, dr = null), x.updateProgress(e.currentTime, e.duration, ac(e), !0), x.setMediaPositionState(), ds());
		}
		function fc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, ac(e));
		}
		function pc() {
			let e = B.value;
			e && (!nl && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
		}
		function mc() {
			let e = B.value;
			e && e.playbackRate !== x.rate && x.setRate(e.playbackRate), x.setMediaPositionState();
		}
		function hc() {
			x.setMediaPositionState();
		}
		function gc() {
			x.setMediaPositionState();
		}
		function Q(e) {
			let t = B.value;
			if (t && x.duration > 0) {
				let n = Math.min(x.duration, Math.max(0, e));
				t.currentTime = n, O.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function _c(e) {
			Q(x.position + e);
		}
		function el() {
			re.value = !0, gl();
		}
		function tl() {
			re.value = !1, gl();
		}
		let $ = null, nl = !1;
		function rl() {
			let e = B.value;
			if (!e) {
				x.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), x.pause();
				return;
			}
			$ !== null && (clearInterval($), $ = null), nl = !0;
			let t = .05;
			$ = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : ($ !== null && clearInterval($), $ = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		dt({
			playPause: ic,
			seekBy: _c,
			frameStep: (e) => {
				x.playing || Q(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: ol,
			toggleCaptions: function() {
				if (us.value) es = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = es && _a.value.some((e) => e.language === es) ? es : _a.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: al,
			togglePip: cl,
			skipIntro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Q(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Q(t.startMs / 1e3);
			},
			sleepTimer: function() {
				it.value?.toggleOpen();
			},
			seekToPercent: (e) => Q(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				ie.value = !ie.value;
			},
			toggleQuality: () => {
				X.value ? (ot.value = !ot.value, at.value?.toggleMenu?.()) : ft.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ie.value && !ro.value && !po.value && !Y.value && !ns.value && !_r.value && !ct.value });
		function al() {
			q.value = !q.value, _("theater", q.value);
		}
		E(() => x.muted, (e) => {
			let t = B.value;
			t && t.muted !== e && (t.muted = e);
		}), E(() => x.volume, (e) => {
			let t = B.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), E(() => x.rate, (e) => {
			let t = B.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), E(() => x.lastCommand, (e) => {
			e && (e.type === "seekTo" ? ta(e.value) : e.type === "seekBy" && ta(x.position + e.value));
		});
		function ol() {
			if (typeof document > "u") return;
			if (!he.value) {
				al();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function sl() {
			ne.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function cl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function ll() {
			de.value = !0;
		}
		function ul() {
			de.value = !1;
		}
		let dl = 0;
		function fl() {
			hs &&= (clearTimeout(hs), void 0);
		}
		function pl(e) {
			hs = setTimeout(ml, e);
		}
		function ml() {
			if (hs = void 0, !x.playing || re.value || K.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - dl;
			t < e ? pl(e - t) : G.value = !1;
		}
		function hl() {
			fl(), !x.playing || re.value || K.value || pl(m.idleTimeout ?? 3e3);
		}
		function gl() {
			dl = Date.now(), G.value = !0, hl();
		}
		function _l() {
			dl = Date.now(), G.value && hs !== void 0 || gl();
		}
		function eu(e) {
			st(e) && gl();
		}
		let tu = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", nu = "data-phlix-prev-tabindex", ru = "__phlix_no_tabindex__";
		function au(e) {
			let t = H.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(tu) ? [n] : Array.from(n.querySelectorAll(tu));
				for (let n of t) if (e) {
					let e = n.getAttribute(nu);
					e === null || e === ru ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(nu);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(nu, n.getAttribute("tabindex") ?? ru), n.setAttribute("tabindex", "-1"));
			}
		}
		E(G, (e) => {
			typeof document < "u" && (au(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (ur.value = !1, sa(), hl()) : (fl(), K.value = !1, G.value = !0);
		}), mi(B);
		let su = null;
		g(() => {
			x.fullPlayerMounted = !0, x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", sl), document.addEventListener("keydown", eu), pe.value = document.pictureInPictureEnabled === !0, he.value = document.fullscreenEnabled === !0), su = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => Q(e),
				onNext: () => oa(),
				onPrevious: () => nc()
			}), ms = B.value?.textTracks ?? null, ms?.addEventListener?.("addtrack", ds), ms?.addEventListener?.("removetrack", ds), ds(), X.value && nr(lr.value), fn(m.media.id);
		}), E(() => m.media, (e) => {
			x.setCurrent(e, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), ea();
		}), E(() => m.media?.id, () => {
			A.hydrate(m.media);
		}), E(() => O.currentSession, (e) => {
			e && (e.state === "playing" ? (B.value?.play()?.catch(() => {}), x.play()) : e.state === "paused" && (B.value?.pause(), x.pause()), O.updateLocalPosition(x.position), Math.abs(O.driftAmount) > 2 && ta(e.playbackPosition));
		});
		let cu = null;
		return E(() => O.pendingPlayMedia, async (e) => {
			if (!e) return;
			let t = null;
			if (m.resolvePendingMedia) {
				try {
					t = await m.resolvePendingMedia({
						mediaId: e.mediaId,
						title: e.title
					});
				} catch {
					t = null;
				}
				if (O.pendingPlayMedia !== e) return;
			}
			if (t) {
				x.setCurrent(t, {
					resetPosition: !0,
					streamUrl: m.streamUrlFor?.(t) ?? ""
				}), B.value?.play()?.catch(() => {}), x.play(), O.consumePendingPlayMedia(), cu = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			cu !== n && (cu = n, _("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), h(() => {
			on?.reportFinal?.(), x.fullPlayerMounted = !1, fl(), ia(), Z.cleanup(), x.miniPlayer || (x.hlsMasterUrl = ""), typeof document < "u" && (document.removeEventListener("fullscreenchange", sl), document.removeEventListener("keydown", eu)), su?.(), ms?.removeEventListener?.("addtrack", ds), ms?.removeEventListener?.("removetrack", ds), $ !== null && (clearInterval($), $ = null), dn !== null && (clearTimeout(dn), dn = null), ga(), oi?.abort();
		}), (n, l) => (v(), a("div", {
			ref_key: "containerRef",
			ref: H,
			class: p(["player", {
				"is-chrome-hidden": !G.value,
				"is-theater": q.value
			}]),
			"data-player-surface": "",
			onPointermove: _l,
			onPointerdown: gl,
			onFocusin: gl
		}, [c(ou, {
			video: B.value,
			enabled: w(C).atmosphere,
			"tv-opt-in": w(C).atmosphere,
			playing: w(x).playing,
			"reduced-motion": w(C).effectiveReducedMotion,
			intensity: mt.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), o("div", a_, [
			o("video", {
				ref_key: "videoRef",
				ref: B,
				class: "player__video",
				src: hn.value,
				poster: w(d)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: oc,
				onPause: sc,
				onTimeupdate: uc,
				onLoadedmetadata: dc,
				onCanplay: tc,
				onWaiting: cc,
				onStalled: cc,
				onPlaying: lc,
				onProgress: fc,
				onVolumechange: pc,
				onRatechange: mc,
				onSeeked: hc,
				onDurationchange: gc,
				onEnded: aa,
				onError: ca,
				onEnterpictureinpicture: ll,
				onLeavepictureinpicture: ul,
				onClick: ic
			}, [(v(!0), a(e, null, b(ts.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, s_))), 128))], 40, o_),
			l[21] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[22] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			K.value ? (v(), a("div", c_, [c(gn, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", l_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", u_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(J, { name: "arrow-left" })], 8, d_), o("div", f_, [
				o("p", p_, S(w(T)("player.nowPlaying")), 1),
				o("h2", m_, S(t.media.name), 1),
				o("div", h_, [(v(!0), a(e, null, b(gs.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", g_, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			_n.value ? i("", !0) : (v(), a("div", __, [
				G.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => _c(-10), ["stop"])
				}, [c(J, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, e1)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(ic, ["stop"])
				}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, t1),
				G.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => _c(10), ["stop"])
				}, [c(J, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, n1)) : i("", !0)
			])),
			c(_o, {
				video: B.value,
				language: w(x).subtitleLang,
				"style-config": w(C).captionStyle,
				lifted: G.value,
				"controls-root": W.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			_n.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: W,
				class: "player__controls",
				onClick: l[10] ||= k(() => {}, ["stop"])
			}, [
				c(tt, {
					position: ee.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": mn.value,
					onSeek: Q,
					onScrubStart: el,
					onScrubEnd: tl
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(dm, {
					key: 0,
					position: ee.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: Q,
					onSimilar: ai
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", r1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: nc
					}, [c(J, { name: "skip-back" })], 8, i1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: ic
					}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, a1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: rc
					}, [c(J, { name: "skip-forward" })], 8, o1)) : i("", !0),
					o("span", s1, [
						s(S(w(et)(ee.value)), 1),
						l[19] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(et)(w(x).duration)), 1)
					]),
					l[20] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(J, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, c1),
					c(_e, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(rt),
					c(ho),
					c(go, {
						ref_key: "qualityMenuRef",
						ref: at,
						open: ot.value,
						"onUpdate:open": l[3] ||= (e) => ot.value = e,
						levels: w(Z).levels.value,
						variants: w(Z).variants.value,
						"current-level": w(Z).currentLevel.value,
						"auto-enabled": w(Z).autoEnabled.value,
						"active-height": w(Z).activeLevelHeight.value,
						onSelect: ar
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					X.value ? i("", !0) : (v(), a("span", {
						key: 2,
						class: "player__direct-badge",
						title: w(T)("player.qualityDirectStream")
					}, S(w(T)("player.directStream")), 9, l1)),
					c(il, {
						open: ro.value,
						"onUpdate:open": l[4] ||= (e) => ro.value = e,
						tracks: _a.value,
						"audio-tracks": uo.value,
						"active-audio": fo.value,
						onSelectAudio: ps,
						onAddSubtitles: l[5] ||= (e) => ns.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					c(rm, {
						open: po.value,
						"onUpdate:open": l[6] ||= (e) => po.value = e,
						chapters: t.chapters ?? [],
						onSeek: Q
					}, null, 8, ["open", "chapters"]),
					c(gm, {
						ref_key: "sleepTimerRef",
						ref: it,
						"on-expire": rl
					}, null, 512),
					c(lg, {
						open: ct.value,
						"onUpdate:open": l[7] ||= (e) => ct.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": ut.value
					}, null, 8, [
						"open",
						"api-base",
						"media-url",
						"media-item-id",
						"title",
						"duration-seconds"
					]),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__syncplay", { "is-on": w(O).isInRoom }]),
						"aria-label": w(O).isInRoom ? w(T)("syncplay.inRoom") : w(T)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: l[8] ||= (e) => Y.value = !0
					}, [c(J, { name: "user" })], 10, u1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[9] ||= (e) => ie.value = !0
					}, [c(J, { name: "info" })], 8, d1),
					pe.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": de.value }]),
						"aria-label": de.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": de.value,
						onClick: cl
					}, [c(J, { name: "pip" })], 10, f1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": q.value }]),
						"aria-label": q.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": q.value,
						onClick: al
					}, [c(J, { name: "theater" })], 10, p1),
					he.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ne.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: ol
					}, [c(J, { name: ne.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, m1)) : i("", !0)
				])
			], 512)),
			_n.value ? i("", !0) : (v(), r(np, {
				key: 3,
				position: ee.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: Q
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			_n.value ? i("", !0) : (v(), r(cp, {
				key: 4,
				position: ee.value,
				markers: t.markers,
				onSkip: Q
			}, null, 8, ["position", "markers"])),
			ur.value && !_n.value ? (v(), r(du, {
				key: 5,
				seconds: lr.value,
				onResume: na,
				onRestart: ra
			}, null, 8, ["seconds"])) : i("", !0),
			fr.value && _i.value && !_n.value ? (v(), r(sf, {
				key: 6,
				media: _i.value,
				remaining: pr.value,
				total: w(8),
				counting: w(C).autoplay,
				onPlayNow: oa,
				onCancel: sa
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : i("", !0),
			c(pn, {
				modelValue: _r.value,
				"onUpdate:modelValue": l[11] ||= (e) => _r.value = e,
				title: gi.value,
				size: "lg",
				onClose: di
			}, {
				default: D(() => [o("div", h1, [ti.value ? (v(), a("div", g1, [c(gn, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : ii.value ? (v(), a("div", _1, [
					c(J, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", e0, S(ii.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: fi
					}, S(w(T)("common.retry")), 1)
				])) : !ti.value && ei.value.length === 0 ? (v(), a("div", t0, [
					c(J, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", n0, S(w(T)("player.similarEmpty")), 1),
					o("p", r0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", i0, [(v(!0), a(e, null, b(ei.value, (e) => (v(), a("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [o("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						di(), pi?.hasRoute("player") && pi.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [o("span", o0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, s0)) : (v(), a("span", c0, [c(J, { name: "film" })]))]), o("span", l0, [o("span", u0, S(e.name), 1), e.year ? (v(), a("span", d0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", f0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, a0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			er.value ? (v(), r(tp, {
				key: 7,
				title: t.media.name,
				progress: w(Z).progress.value,
				onBack: l[12] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			tr.value ? (v(), r(pf, {
				key: 8,
				title: t.media.name,
				onBack: l[13] ||= (e) => _("back"),
				onRetry: ir
			}, null, 8, ["title"])) : i("", !0),
			w(O).isInRoom ? (v(), r(rr, {
				key: 9,
				position: ee.value,
				duration: w(x).duration,
				"is-playing": w(x).playing,
				onSeek: Q,
				onPlay: l[14] ||= (e) => void B.value?.play()?.catch(() => {}),
				onPause: l[15] ||= (e) => void B.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : i("", !0),
			w(O).isInRoom ? (v(), r(r_, { key: 10 })) : i("", !0),
			c(ri, {
				modelValue: Y.value,
				"onUpdate:modelValue": l[16] ||= (e) => Y.value = e,
				onJoined: pt
			}, null, 8, ["modelValue"]),
			c(mo, {
				open: ie.value,
				shortcuts: w(le),
				onClose: l[17] ||= (e) => ie.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(iu, {
				open: ns.value,
				"onUpdate:open": l[18] ||= (e) => ns.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": is.value,
				onAdded: as
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-88b2f568"]]), m0 = "blur(3px) saturate(1.35)";
async function h0(e, t = document, n = 16 / 9) {
	try {
		let r = new Image();
		r.decoding = "async", r.src = e, await r.decode();
		let i = r.naturalWidth, a = r.naturalHeight;
		if (!i || !a) return null;
		let o = Math.max(1, Math.round(64 / (Number.isFinite(n) && n > 0 ? Math.min(4, Math.max(.25, n)) : 16 / 9))), s = t.createElement("canvas");
		s.width = 64, s.height = o;
		let c = s.getContext("2d");
		if (!c) return null;
		let l = Math.max(64 / i, o / a), u = i * l, d = a * l;
		"filter" in c && (c.filter = m0), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var g0 = { class: "player-page__stage" }, _0 = ["aria-label"], ev = { class: "player-page__blocking-error" }, tv = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = U(), k = te(), j = ne(), F = y(null), B = y(""), W = y(null), ae = y([]), oe = y(null), se = y(null), ce = y([]), le = y([]), q = y(!0), ue = y(null), de = y(!1), fe = y(null), pe = y(!1), me = y(null), he = y(null), ge = n(() => String(b.params.id ?? ""));
		li(() => F.value?.name);
		let J = n(() => d(F.value?.poster_url) || ""), _e = y(null);
		E(J, (e) => {
			if (_e.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			h0(e, document, t).then((t) => {
				J.value === e && (_e.value = t);
			});
		}, { immediate: !0 });
		let et = n(() => {
			let e = _e.value ?? J.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), tt = null, nt = !1, rt = !1, it = 0;
		function at(e) {
			return nt || e.generation !== it;
		}
		function ot(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function st(e) {
			let t = _.value || l.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function ct(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function lt(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function ut(e, t, n) {
			let r = () => at(n), i = t.genres?.[0];
			if (!i) O.setQueue([]);
			else try {
				let a = H(l.value, {
					genres: [i],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, n.controller?.signal);
				if (r()) return;
				O.setQueue((o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12));
			} catch (e) {
				if (r() || ot(e)) return;
				O.setQueue([]);
			}
		}
		async function dt(e, t, n) {
			let r = H(l.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function ft(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function Y(e, t) {
			me.value = oi(e, t), he.value = si(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function pt(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function mt(e, n, r) {
			if (me.value = null, he.value = null, !lt(n)) return;
			let i = pt(n.id);
			if (i) {
				Y(i, n.id);
				return;
			}
			let a = () => at(r);
			try {
				let i = await ft(e, n, r.controller?.signal);
				if (a()) return;
				let o = await dt(e, i.id, r.controller?.signal);
				if (a()) return;
				if (ai(o)) {
					let t = o.filter((e) => e.type === "season"), n = await Promise.all(t.map((t) => dt(e, t.id, r.controller?.signal).catch(() => [])));
					if (a()) return;
					o = [...o.filter((e) => e.type !== "season"), ...n.flat()];
				}
				let s = ii(o);
				s.length && t.set(i.id, s), Y(s, n.id);
			} catch (e) {
				if (a() || ot(e)) return;
				me.value = null, he.value = null;
			}
		}
		async function ht() {
			let e = ge.value;
			tt?.abort(), tt = typeof AbortController < "u" ? new AbortController() : null, it += 1;
			let t = {
				generation: it,
				controller: tt
			};
			if (rt = !1, q.value = !0, ue.value = null, ae.value = [], oe.value = null, se.value = null, ce.value = [], le.value = [], me.value = null, he.value = null, O.hideMiniPlayer(), !e) {
				ue.value = C("common.missingMediaId"), q.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			n.get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, void 0, t.controller?.signal).then((e) => {
				at(t) || (ae.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), oe.value = ct(e?.intro_marker), se.value = ct(e?.outro_marker), ce.value = ed(e?.audio_tracks), le.value = ra(e?.subtitle_tracks));
			}).catch(() => null);
			let r = G(e), i = Date.now(), a;
			if (r && ee(r, i)) X(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (at(t) || ot(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = ie(e.body, T?.locale);
						if (t !== null) {
							fe.value = t, pe.value = !0, q.value = !1;
							return;
						}
					}
					if (r) {
						X(n, r.item, t);
						return;
					}
					ue.value = re(e, T?.locale), q.value = !1;
					return;
				}
				if (!at(t)) {
					if (a) K(e, a, i), X(n, a, t);
					else {
						if (r) {
							X(n, r.item, t);
							return;
						}
						ue.value = C("player.transcodeBodyUntitled"), q.value = !1;
					}
				}
			}
		}
		async function X(e, t, n) {
			F.value = t, k.hydrate(t), B.value = st(t), q.value = !1, lt(t) && (await mt(e, t, n), at(n) || he.value) || ut(e, t, n);
		}
		function gt(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
			}(t) || rt || nt) return;
			rt = !0, e.stopPropagation();
			let n = ge.value;
			(async () => {
				try {
					let e = await new I({ baseUrl: l.value }).get(`/api/v1/media/${encodeURIComponent(n)}`);
					if (nt || ge.value !== n || !e || !e.item) throw Error("stream re-resolve unavailable");
					B.value = st(e.item);
				} catch {
					if (await f(), nt) return;
					let e = W.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			ht(), W.value?.addEventListener("error", gt, !0);
		}), E(ge, ht), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			nt = !0, W.value?.removeEventListener("error", gt, !0), tt?.abort(), tt = null, j.reset();
		});
		function _t() {
			x?.back();
		}
		function en(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function tn(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function nn(e) {
			de.value = e, j.setTheaterActive(e);
		}
		function rn() {
			pe.value = !1, _t();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: W,
			class: p(["player-page", { "is-theater": de.value }])
		}, [
			et.value && !q.value && !ue.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": _e.value }]),
				style: m(et.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", g0, [q.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(ci, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, _0)) : ue.value ? (v(), r(er, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: ue.value,
				role: "alert"
			}, {
				actions: D(() => [c(mn, {
					variant: "solid",
					onClick: ht
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(mn, {
					variant: "ghost",
					onClick: _t
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : F.value ? (v(), r(p0, {
				key: 2,
				media: F.value,
				"stream-url": B.value,
				"stream-url-for": st,
				"api-base": w(l),
				chapters: ae.value,
				"intro-marker": oe.value,
				"outro-marker": se.value,
				"playback-audio-tracks": ce.value,
				"playback-subtitle-tracks": le.value,
				"prev-episode": me.value,
				"next-episode": he.value,
				autoplay: !0,
				onBack: _t,
				onPlayNext: en,
				onPlayEpisode: tn,
				onTheater: nn
			}, null, 8, [
				"media",
				"stream-url",
				"api-base",
				"chapters",
				"intro-marker",
				"outro-marker",
				"playback-audio-tracks",
				"playback-subtitle-tracks",
				"prev-episode",
				"next-episode"
			])) : i("", !0)]),
			c(pn, {
				modelValue: pe.value,
				"onUpdate:modelValue": t[0] ||= (e) => pe.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(mn, {
					variant: "solid",
					onClick: rn
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", ev, S(fe.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-94bbd268"]]);
export { tv as default };

//# sourceMappingURL=PlayerPage-DHrpem0O.js.map