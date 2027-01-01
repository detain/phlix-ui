import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { N as P, o as F, t as I } from "./client-CV4M6f86.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-CcIAZYvI.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { a as U, t as W } from "./usePlayerStore-BDgKNGi9.js";
import { a as G, o as ee, r as K, t as te } from "./useUserItemDataStore-DkkxQIzJ.js";
import { t as ne } from "./usePlayerUiStore-DhKUwoxd.js";
import { n as re, r as ie } from "./playerErrors-DsSCVKwq.js";
import { a as ae, c as oe, d as se, f as ce, g as le, h as q, l as J, m as ue, o as de, p as fe, s as pe } from "./usePreferencesStore-BFGGFj-4.js";
import { t as me } from "./useToastStore-C-q9iRWV.js";
import { n as Y, t as X } from "./Icon-CkPyiVbe.js";
import { t as he } from "./ThumbRating-CQwdZhcf.js";
import { i as ge, n as _e, r as et, t as tt } from "./VolumeControl-P1JMqN7t.js";
import { t as nt } from "./hls-playback-BTgrU8vr.js";
import { t as Z } from "./IconButton-MY9-2Fnv.js";
import { s as rt } from "./useFocusTrap-Ckdbygze.js";
import { i as it, n as at, o as ot, r as st, s as ct, t as lt } from "./shortcuts-CC4wpQJF.js";
import { t as ut } from "./Select-CvEjXLO_.js";
import { _ as dt, a as ft, c as Q, d as pt, f as mt, g as ht, h as gt, i as _t, l as en, m as tn, n as nn, o as rn, p as an, r as on, s as $, t as sn, u as cn, v as ln } from "./captions-D35e-HD1.js";
import { t as un } from "./Modal-BrG1waNt.js";
import { t as dn } from "./Button-D2q2A-Hr.js";
import { t as fn } from "./Chip-UqAAibkC.js";
import { t as pn } from "./Spinner-__rUFi3w.js";
import { t as mn } from "./Badge-D8IkWnLr.js";
import { t as hn } from "./EmptyState-CWbF6ybR.js";
import { _ as gn, a as _n, b as er, g as tr, h as nr, i as rr, m as ir, n as ar, p as or, r as sr, v as cr, y as lr } from "./cast-BAw5pb5j.js";
import { r as ur } from "./wireErrors-Cm6rYI1z.js";
import { t as dr } from "./useSyncPlayStore-BYMCZmeW.js";
import { t as fr } from "./SyncPlayModal-DsakXFJV.js";
import { n as pr, o as mr, r as hr, t as gr } from "./episode-order-DnHnQpR4.js";
import { t as _r } from "./Skeleton-C0xAhLqP.js";
import { i as ei } from "./usePageTitle-B0s_b3Ed.js";
// src/composables/useLoudnessNormalization.ts
var ti = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function ni(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function ri() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function ii(e, t, n) {
	let r = n ?? ri();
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
function ai(e) {
	let t = ae(), n = x("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!ni(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...ti
				};
				if (t === null) return;
				if ((r = ii(e, t)) === null) {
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
var oi = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function si(e, t) {
	return typeof e == "string" && oi.has(e) ? e : t;
}
var ci = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function li(e, t = "") {
	return typeof e == "string" ? e : t;
}
function ui(e) {
	return e === !0 || e === "true" || e === 1;
}
function di(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function fi(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = li(e.url ?? e.src);
		r !== "" && t.push({
			index: di(e.index),
			language: li(e.language ?? e.lang ?? e.srclang),
			label: li(e.label),
			default: ui(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function pi(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = di(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: li(e.id),
			label: li(e.label),
			height: r,
			width: di(e.width),
			bitrate: di(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function mi(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var hi = .7, gi = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], _i = 1e7, ea = "mobile-low";
function ta(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * hi;
	}(e);
	if (t === void 0 || t >= _i) return;
	let n = ea;
	for (let [e, r] of gi) r <= t && (n = e);
	return n;
}
function na(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function ra(e) {
	let t = e ?? {};
	return {
		jobId: li(t.job_id ?? t.jobId),
		masterUrl: li(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: si(t.status, "running"),
		reused: ui(t.reused),
		subtitles: fi(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: pi(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ia(e) {
	let t = e ?? {};
	return {
		jobId: li(t.job_id ?? t.jobId),
		status: si(t.status, "running"),
		playlistReady: ui(t.playlist_ready ?? t.playlistReady),
		progress: di(t.progress),
		masterUrl: li(t.master_url ?? t.masterUrl),
		subtitles: fi(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: pi(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function aa(e) {
	return e.playlistReady || e.status === "completed";
}
function oa(e) {
	return ci.has(e);
}
function sa(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var ca = "_master.m3u8", la = 5e3;
function ua(e) {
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
			...e.url ? { url: sa(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: sa(n, e.playlistUrl) } : {}
		}));
		L = r, c.value = r;
	}
	function x(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: sa(n, e.url)
		}));
	}
	let S = e.attach ?? nt, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? da, A = e.probeRungPlaylist ?? ((e, t) => pa(e, k, t)), j = null, M = null, N = null, P = null, F = !1, L = [], R = 0, z = null, B = null, V = 0, H = null, W = null;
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
				let [n, r] = fa(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${ca}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = fa(e);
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
				}, la);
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
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${la} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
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
				let r = K(), c = ra(await r.post(mi(a, o), void 0, B.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				x(c.subtitles), b(c.variants), f.value = c.jobId, p.value = sa(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					if (await G(), l()) return;
					let e;
					try {
						e = await r.get(na(c.jobId), void 0, B.signal);
					} catch {
						if (l()) return;
						if ((d += 1) >= D) throw Error(`transcode status poll failed ${d} times in a row`);
						if (await T(O * 2 ** (d - 1)), l()) return;
						continue;
					}
					if (l()) return;
					let t = ia(e);
					if (d = 0, n.value = t.progress, x(t.subtitles), b(t.variants), oa(t.status)) throw Error(`transcode ${t.status}`);
					if (aa(t)) {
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
function da() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
function fa(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function pa(e, t, n) {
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
var ma = ["aria-label"], ha = { class: "shortcuts__head" }, ga = { class: "shortcuts__title" }, _a = { class: "shortcuts__grid" }, eo = { class: "shortcuts__keys" }, to = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, no = {
	key: 1,
	class: "shortcuts__key"
}, ro = { class: "shortcuts__label" }, io = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => st }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return rt(f, C(l, "open"), {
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
		}, [o("div", ha, [o("h3", ga, S(w(d)("player.keyboard")), 1), c(Z, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", _a, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", eo, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", to, "–")) : (v(), a("kbd", no, [w(lt)[t] ? (v(), r(X, {
			key: 0,
			name: w(lt)[t],
			label: w(at)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", ro, S(t.label), 1)]))), 128))])], 8, ma)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), ao = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		return (e, t) => (v(), r(ut, {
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
}), [["__scopeId", "data-v-4530b308"]]), oo = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let o = e, s = T(e, "open"), c = y(null), l = a, u = U(), d = ae(), { t: f } = z(), p = n(() => q(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = fe(r.height);
				e.has(i) || n && oe(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: ue(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => J(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: pe,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: ue(o.activeHeight) })), C = n(() => [
			{
				value: de,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? de : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? pe : ce(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : oe(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(ut, {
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
}), [["__scopeId", "data-v-58498bdd"]]), so = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: r }) {
		let o = t, s = U(), c = n(() => s.subtitleOffset + s.audioOffset), l = y([]), u = y(0), d = n(() => o.lifted ? u.value : 0), f = n(() => ({
			...en(o.styleConfig),
			"--phlix-sub-offset": `${d.value}px`
		})), g = null;
		function _() {
			let e = o.controlsRoot;
			u.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function x() {
			g?.disconnect(), g = null;
		}
		E(() => o.controlsRoot, function() {
			x(), _();
			let e = o.controlsRoot;
			e && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => _()), g.observe(e));
		}, { immediate: !0 }), h(x);
		let C = null, w = null, T = null;
		function D() {
			if (!C) return [];
			if (c.value === 0) return tn(C);
			let e = C.cues;
			if (!e || typeof e.length != "number") return tn(C);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return gt(C, Q(t, c.value));
		}
		let O = null;
		function k() {
			l.value = D();
		}
		function A() {
			O?.removeEventListener?.("timeupdate", k), O = null;
		}
		function j() {
			let e = o.video, t = c.value !== 0 && !!C && !!e && typeof e.addEventListener == "function";
			t && e && O !== e ? (A(), e.addEventListener("timeupdate", k), O = e) : !t && O && A(), l.value = D();
		}
		function M() {
			l.value = D();
		}
		function N() {
			T != null && (clearTimeout(T), T = null);
		}
		function P() {
			N(), T = setTimeout(() => {
				if (T = null, !C) return;
				$(o.video, o.language);
				let e = D();
				e.length && (l.value = e);
			}, 0);
		}
		function F() {
			N(), A(), C?.removeEventListener("cuechange", M), w?.removeEventListener("load", M), C = null, w = null;
		}
		function I(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		return E(() => [o.video, o.language], function() {
			F(), $(o.video, o.language);
			let e = ht(o.video, o.language);
			if (e) {
				if (C = e, e.addEventListener("cuechange", M), l.value = D(), !l.value.length) {
					let t = I(o.video, e);
					t && t.readyState !== 2 && (w = t, t.addEventListener("load", M));
				}
				P(), j();
			} else l.value = [];
		}, { immediate: !0 }), E(c, j), h(F), r({ lines: l }), (n, r) => l.value.length ? (v(), a("div", {
			key: 0,
			class: p(["player__captions", { "is-lifted": t.lifted }]),
			style: m(f.value)
		}, [(v(!0), a(e, null, b(l.value, (e, t) => (v(), a("p", {
			key: t,
			class: "player__caption-line"
		}, S(e), 1))), 128))], 6)) : i("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), co = ["aria-label", "aria-expanded"], lo = ["aria-label"], uo = { class: "capmenu__head" }, fo = { class: "capmenu__title" }, po = ["aria-label"], mo = ["aria-checked", "tabindex"], ho = { class: "capmenu__check" }, go = { class: "capmenu__optlabel" }, _o = [
	"aria-checked",
	"tabindex",
	"onClick"
], es = { class: "capmenu__check" }, ts = { class: "capmenu__optlabel" }, ns = { class: "capmenu__check" }, rs = { class: "capmenu__optlabel" }, is = { class: "capmenu__title capmenu__title--sub" }, as = ["aria-label"], os = [
	"aria-checked",
	"tabindex",
	"onClick"
], ss = { class: "capmenu__check" }, cs = { class: "capmenu__optlabel" }, ls = { class: "capmenu__field" }, us = { class: "capmenu__fieldlabel" }, ds = ["aria-label"], fs = ["aria-label"], ps = { class: "capmenu__stepvalue" }, ms = ["aria-label"], hs = ["aria-label", "disabled"], gs = { class: "capmenu__field" }, _s = { class: "capmenu__fieldlabel" }, ec = ["aria-label"], tc = ["aria-label"], nc = { class: "capmenu__stepvalue" }, rc = ["aria-label"], ic = ["aria-label", "disabled"], ac = { class: "capmenu__title capmenu__title--sub" }, oc = { class: "capmenu__style" }, sc = { class: "capmenu__field" }, cc = { class: "capmenu__fieldlabel" }, lc = { class: "capmenu__field" }, uc = { class: "capmenu__fieldlabel" }, dc = { class: "capmenu__field" }, fc = { class: "capmenu__fieldlabel" }, pc = { class: "capmenu__field" }, mc = { class: "capmenu__fieldlabel" }, hc = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let l = t, d = s, f = U(), m = ae(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => an(_t, g)), D = n(() => an(nn, g)), O = n(() => an(sn, g)), k = n(() => an(on, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => ln(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => ln(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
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
			t !== null && B(t === 0 ? null : ln(l.tracks[t - 1]));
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
		function oe(e) {
			f.setSubtitleOffset(f.subtitleOffset + e * W);
		}
		function se(e) {
			f.setAudioOffset(f.audioOffset + e * W);
		}
		function ce(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		rt(j, C(l, "open"), {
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
		}, [c(X, { name: P.value }, null, 8, ["name"])], 10, co), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", uo, [o("h3", fo, S(w(g)("player.subtitles")), 1), c(Z, {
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
			}, [o("span", ho, [N.value ? i("", !0) : (v(), r(X, {
				key: 0,
				name: "check"
			}))]), o("span", go, S(w(g)("player.off")), 1)], 8, mo), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(ln)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(ln)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(ln)(e))
			}, [o("span", es, [M.value === w(ln)(e) ? (v(), r(X, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", ts, S(w(dt)(e, w(g), x.value)), 1)], 8, _o))), 128))], 40, po),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", ns, [c(X, { name: "plus" })]), o("span", rs, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", is, S(w(g)("player.audio")), 1), o("div", {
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
			}, [o("span", ss, [t.activeAudio === e.index ? (v(), r(X, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", cs, S(w(dt)(e, w(g), x.value)), 1)], 8, os))), 128))], 40, as)], 64)) : i("", !0),
			o("div", ls, [o("span", us, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => oe(-1)
				}, "−", 8, fs),
				o("span", ps, S(w(g)("player.delayValue", { offset: ce(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => oe(1)
				}, "+", 8, ms),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, hs)
			], 8, ds)]),
			o("div", gs, [o("span", _s, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => se(-1)
				}, "−", 8, tc),
				o("span", nc, S(w(g)("player.delayValue", { offset: ce(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => se(1)
				}, "+", 8, rc),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, ic)
			], 8, ec)]),
			o("h3", ac, S(w(g)("player.captionStyle")), 1),
			o("div", oc, [
				o("div", sc, [o("span", cc, S(w(g)("player.size")), 1), c(ut, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", lc, [o("span", uc, S(w(g)("player.color")), 1), c(ut, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", dc, [o("span", fc, S(w(g)("player.background")), 1), c(ut, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", pc, [o("span", mc, S(w(g)("player.edge")), 1), c(ut, {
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
		], 8, lo)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), gc = { class: "subsearch" }, _c = { class: "subsearch__langs" }, el = { class: "subsearch__legend" }, tl = { class: "subsearch__chips" }, nl = { class: "subsearch__actions" }, rl = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, il = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, al = { class: "subsearch__error-text" }, ol = {
	key: 3,
	class: "subsearch__prompt"
}, sl = {
	key: 4,
	class: "subsearch__list"
}, cl = { class: "subsearch__meta" }, ll = { class: "subsearch__release" }, ul = { class: "subsearch__signals" }, dl = { class: "subsearch__provider" }, fl = ["aria-label"], pl = {
	key: 2,
	class: "subsearch__stat"
}, ml = {
	key: 3,
	class: "subsearch__stat"
}, hl = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let d = t, f = l, { t: p } = z(), m = me(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
				let n = fi([(await V().downloadSubtitle(d.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(F.value);
				r.add(t), F.value = r;
				let i = cn(e.language, g.value);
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
		}, { immediate: !0 }), E(() => d.mediaId, K), (n, l) => (v(), r(un, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(dn, {
				variant: "ghost",
				onClick: U
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", gc, [
				o("fieldset", _c, [o("legend", el, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", tl, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(fn, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(cn)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(cn)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", nl, [c(dn, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !B.value,
					onClick: H
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", rl, [c(pn, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : A.value ? (v(), a("div", il, [
					c(X, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					o("span", al, S(w(p)("player.subtitleSearchError")), 1),
					c(dn, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: H
					}, {
						default: D(() => [s(S(w(p)("common.retry")), 1)]),
						_: 1
					})
				])) : k.value && R.value.length === 0 ? (v(), r(hn, {
					key: 2,
					icon: "captions",
					title: w(p)("player.subtitleSearchEmpty"),
					description: w(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", sl, [(v(!0), a(e, null, b(R.value, (e) => (v(), a("li", {
					key: L(e),
					class: "subsearch__item"
				}, [o("div", cl, [o("p", ll, S(e.releaseName || e.provider), 1), o("div", ul, [
					c(mn, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(cn)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (v(), r(mn, {
						key: 0,
						tone: "info",
						size: "sm",
						label: w(p)("player.subtitleHearingImpairedFull")
					}, {
						default: D(() => [s(S(w(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : i("", !0),
					o("span", dl, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(X, { name: "star" }), s(" " + S(e.rating), 1)], 8, fl)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", pl, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", ml, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(dn, {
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
				])]))), 128))])) : (v(), a("p", ol, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), gl = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function _l(e, t, n, r, i, a, o) {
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
		r: gl(d / m),
		g: gl(f / m),
		b: gl(p / m)
	};
}
function eu(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: _l(e, t, n, 0, 0, r, n),
		right: _l(e, t, n, t - r, 0, t, n),
		center: _l(e, t, n, 0, 0, t, n)
	};
}
function tu({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var nu = (e) => `${Math.round(e * 1e3) / 10}%`;
function ru(e, t = 1) {
	return iu(e, t).map((e) => `radial-gradient(${nu(e.rx)} ${nu(e.ry)} at ${nu(e.cx)} ${nu(e.cy)}, ${tu(e.color, e.alpha)}, transparent ${nu(e.stop)})`).join(", ");
}
function iu(e, t = 1) {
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
function au(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, tu(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function ou(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var su = ["width", "height"], cu = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			var e;
			s.value = !!(e = c) && !e.charging && e.level <= .2;
		}
		let u = n(() => r.enabled && !r.reducedMotion && !s.value && (!i || r.tvOptIn)), d = n(() => Math.min(1, .85 * Math.max(0, r.intensity))), f = y(null), _ = y(!1), b = y(null), x = null, S = null, C = !1;
		function T(e) {
			if (C || typeof document > "u") return !1;
			try {
				if (!S && (x = document.createElement("canvas"), x.width = 112, x.height = 72, !(S = x.getContext("2d")))) throw Error("no 2d context");
				au(S, iu(e));
				let t = x;
				if (!t) throw Error("glow canvas missing");
				let n = b.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return ou(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = eu(n, 32, 18);
				T(r) ? (_.value = !0, f.value = null) : (_.value = !1, f.value = ru(r));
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
		}, null, 8, su)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), lu = ["aria-label"], uu = { class: "resume__label" }, du = { class: "resume__time numeric" }, fu = { class: "resume__actions" }, pu = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", uu, [
			s(S(l.value[0]), 1),
			o("span", du, S(w(ge)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", fu, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(X, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(X, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, lu));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), mu = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], hu = /* @__PURE__ */ new Set([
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
function gu(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function _u(...e) {
	return e.some((e) => hu.has(gu(e)));
}
var ed = 3e4;
function td(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && od.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function nd(e) {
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
var rd = 2 * Math.PI * 15;
function id(e, t, n = rd) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var ad = /* @__PURE__ */ new Map([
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
]), od = /* @__PURE__ */ new Map([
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
]), sd = /* @__PURE__ */ new Set(["h264"]), cd = /* @__PURE__ */ new Map([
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
function ld(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = od.get(t);
	return n === void 0 ? "transcode" : sd.has(n) ? "direct" : "probe";
}
function ud(e) {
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
var dd = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function fd(e, t = "video/mp4") {
	let n = ad.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function pd(e, t = "video/mp4") {
	if (!e) return !0;
	let n = fd(e, t);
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
async function md(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = od.get(n), i = r === void 0 ? void 0 : cd.get(r);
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
async function hd(e, t, n = "") {
	if (_u(...e)) return !0;
	let r = e.map((e) => gu(e)).find((e) => mu.includes(e)) ?? "";
	if (!mu.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return dd.get(t) ?? "video/mp4";
	}(r), a = ld(n);
	if (a === "transcode" || a === "probe" && !await md(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await pd(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var gd = ["aria-label"], _d = ["src"], ef = { class: "upnext__body" }, tf = { class: "upnext__eyebrow" }, nf = { class: "upnext__title" }, rf = {
	key: 0,
	class: "upnext__cd numeric"
}, af = { class: "upnext__actions" }, of = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, sf = ["r"], cf = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], lf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => id(l.remaining, l.total));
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
			}, null, 8, _d)) : i("", !0),
			o("div", ef, [
				o("p", tf, S(w(r)("player.upNext")), 1),
				o("h4", nf, S(e.media.name), 1),
				e.counting ? (v(), a("p", rf, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", af, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(X, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", of, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, sf), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(rd),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, cf)])) : i("", !0)
		], 8, gd));
	}
}), [["__scopeId", "data-v-356d9735"]]), uf = {
	class: "transcode",
	role: "alert"
}, df = { class: "transcode__card" }, ff = { class: "transcode__heading" }, pf = { class: "transcode__body" }, mf = { class: "transcode__actions" }, hf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = z();
		return (t, i) => (v(), a("div", uf, [o("div", df, [
			c(X, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", ff, S(w(r)("player.transcodeHeading")), 1),
			o("p", pf, S(e.title ? w(r)("player.transcodeBodyTitled", { title: e.title }) : w(r)("player.transcodeBodyUntitled")), 1),
			o("div", mf, [o("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [c(X, { name: "refresh" }), o("span", null, S(w(r)("common.retry")), 1)]), o("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [c(X, { name: "arrow-left" }), o("span", null, S(w(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), gf = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, _f = { class: "prep__card" }, ep = { class: "prep__heading" }, tp = { class: "prep__body" }, np = ["aria-label", "aria-valuenow"], rp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", gf, [o("div", _f, [
			c(X, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", ep, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", tp, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, np),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(X, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), ip = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			}, [o("span", null, S(p.value.label), 1), c(X, { name: "skip-forward" })])) : i("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6363ccc6"]]), ap = ["aria-label"], op = ["onClick"], sp = { class: "skip-controls__label" }, cp = 5, lp = 30, up = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = d(e.startMs), r = n - cp, i = n + lp;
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
		}, [o("span", sp, S(h(e.type)), 1), c(X, { name: "skip-forward" })], 8, op))), 128))], 8, ap)) : i("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), dp = ["aria-label", "aria-expanded"], fp = ["aria-label"], pp = { class: "chapterlist__head" }, mp = { class: "chapterlist__title" }, hp = ["aria-label"], gp = ["onClick"], _p = { class: "chapterlist__index" }, em = { class: "chapterlist__name" }, tm = { class: "chapterlist__meta" }, nm = { class: "chapterlist__time" }, rm = {
	key: 0,
	class: "chapterlist__duration"
}, im = {
	key: 1,
	class: "chapterlist__empty"
}, am = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = ge(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = ge(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		rt(_, C(s, "open"), {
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
		}, [c(X, { name: "list" })], 10, dp), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", pp, [o("h3", mp, S(w(u)("player.chapters")), 1), c(Z, {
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
			o("span", _p, S(e.index), 1),
			o("span", em, S(e.label), 1),
			o("span", tm, [o("span", nm, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", rm, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, gp)]))), 128))], 8, hp)) : (v(), a("p", im, S(w(u)("player.noChapters")), 1))], 8, fp)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), om = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, sm = { class: "marker-timeline__ticks" }, cm = [
	"title",
	"aria-label",
	"onClick"
], lm = { class: "marker-timeline__tooltip" }, um = { class: "marker-timeline__tooltip-label" }, dm = { class: "marker-timeline__tooltip-time numeric" }, fm = ["onClick"], pm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		}, [_.value ? (v(), a("div", om, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", sm, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ insetInlineStart: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(ge)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(ge)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, cm), o("span", lm, [
			o("span", um, S(e.label), 1),
			o("span", dm, S(w(ge)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, fm)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), mm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], hm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, gm = ["aria-label"], _m = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], eh = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		}, [c(X, { name: "moon" }), x.value ? (v(), a("span", hm, S(j(_.value)), 1)) : i("", !0)], 42, mm), c(t, { name: "dropdown" }, {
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
			}, S(e.label), 43, _m))), 128))], 40, gm)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), th = ["aria-label", "aria-expanded"], nh = ["aria-label"], rh = { class: "castmenu__head" }, ih = { class: "castmenu__title" }, ah = {
	key: 0,
	class: "castmenu__state"
}, oh = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, sh = {
	key: 2,
	class: "castmenu__state"
}, ch = {
	key: 0,
	class: "castmenu__section"
}, lh = { class: "castmenu__title castmenu__title--sub" }, uh = { class: "castmenu__group" }, dh = { class: "castmenu__name" }, fh = [
	"disabled",
	"aria-label",
	"onClick"
], ph = {
	key: 1,
	class: "castmenu__section"
}, mh = { class: "castmenu__title castmenu__title--sub" }, hh = { class: "castmenu__group" }, gh = { class: "castmenu__name" }, _h = [
	"disabled",
	"aria-label",
	"onClick"
], eg = {
	key: 2,
	class: "castmenu__section"
}, tg = { class: "castmenu__title castmenu__title--sub" }, ng = { class: "castmenu__group" }, rg = { class: "castmenu__name" }, ig = [
	"disabled",
	"aria-label",
	"onClick"
], ag = {
	key: 3,
	class: "castmenu__section"
}, og = { class: "castmenu__title castmenu__title--sub" }, sg = { class: "castmenu__group" }, cg = { class: "castmenu__name" }, lg = {
	key: 0,
	class: "castmenu__badge"
}, ug = [
	"disabled",
	"aria-label",
	"onClick"
], dg = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let s = t, l = r, { t: d } = z(), f = me(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
		function I(e, t) {
			return M.value.includes(F(e, t)) ? !0 : e === "dlna" && j.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			x.value = !0, D.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				sr(s.apiBase),
				_n(s.apiBase),
				ar(s.apiBase),
				rr(s.apiBase)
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
					if (e === "cast") await gn(s.apiBase, t);
					else if (e === "airplay") await tr(s.apiBase, t);
					else {
						await cr(s.apiBase, t);
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					M.value = M.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await lr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else if (e === "roku") await or(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title
					});
					else if (e === "airplay") await ir(s.apiBase, t, {
						audioUrl: s.mediaUrl,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else {
						await nr(s.apiBase, t, {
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
				f.error(ur(e, d(i ? "player.castStopFailed" : "player.castStartFailed"), m?.locale ?? null));
			} finally {
				N.value = null;
			}
		}
		rt(_, C(s, "open"), {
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
		}, [c(X, { name: "cast" })], 10, th), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", rh, [o("h3", ih, S(w(d)("player.castMenuTitle")), 1), c(Z, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", ah, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", oh, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", sh, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", ch, [o("h4", lh, S(w(d)("player.castFamilyChromecast")), 1), o("div", uh, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", dh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, fh)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", ph, [o("h4", mh, S(w(d)("player.castFamilyAirplay")), 1), o("div", hh, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", gh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, _h)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", eg, [o("h4", tg, S(w(d)("player.castFamilyRoku")), 1), o("div", ng, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", rg, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, ig)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", ag, [o("h4", og, S(w(d)("player.castFamilyDlna")), 1), o("div", sg, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", cg, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", lg, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, ug)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, nh)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), fg = {
	key: 0,
	class: "syncplay-overlay"
}, pg = { class: "syncplay-overlay__badge" }, mg = { class: "syncplay-overlay__label" }, hg = { class: "syncplay-overlay__status-label" }, gg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, _g = { class: "syncplay-overlay__reconnect-label" }, e_ = { class: "syncplay-overlay__members" }, t_ = { class: "syncplay-overlay__member-count" }, n_ = { class: "syncplay-overlay__member-list" }, r_ = { class: "syncplay-overlay__member-name" }, i_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, a_ = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let r = t, { t: l } = z(), u = dr(), d = L(), f = n(() => r.apiBase ?? d.value), m = n(() => u.currentRoom?.name ?? "SyncPlay"), h = n(() => u.onlineMembers.length), g = n(() => u.syncStatus), _ = n(() => {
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
		return (t, n) => w(u).isInRoom ? (v(), a("div", fg, [
			o("div", pg, [c(X, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", mg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(X, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", hg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", gg, [
				c(X, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", _g, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(dn, {
					variant: "ghost",
					size: "sm",
					onClick: C
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			o("div", e_, [o("span", t_, [c(X, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", n_, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", r_, S(e.name), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", i_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(dn, {
				variant: "ghost",
				size: "sm",
				onClick: x
			}, {
				default: D(() => [s(S(w(l)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : i("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]);
function o_(e, t) {
	let n = !1, r = t.map((t) => {
		let r = function(e, t) {
			return String(B(e, t));
		}(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var s_ = { class: "player__stage" }, c_ = ["src", "poster"], l_ = [
	"src",
	"srclang",
	"label"
], u_ = {
	key: 0,
	class: "player__buffering"
}, d_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, f_ = { class: "player__meta" }, p_ = ["aria-label"], m_ = { class: "player__meta-text" }, h_ = { class: "player__eyebrow" }, g_ = { class: "player__title" }, __ = { class: "player__sub numeric" }, e1 = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, t1 = {
	key: 1,
	class: "player__center"
}, n1 = ["aria-label"], r1 = ["aria-label"], i1 = ["aria-label"], a1 = { class: "player__btnrow" }, o1 = ["aria-label"], s1 = ["aria-label"], c1 = ["aria-label"], l1 = { class: "player__time numeric" }, u1 = ["aria-label", "aria-pressed"], d1 = ["title"], f1 = ["aria-label"], p1 = ["aria-label"], m1 = ["aria-label", "aria-pressed"], h1 = ["aria-label", "aria-pressed"], g1 = ["aria-label"], _1 = { class: "similar-modal" }, e0 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, t0 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, n0 = { class: "similar-modal__state-title" }, r0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, i0 = { class: "similar-modal__state-title" }, a0 = { class: "similar-modal__state-hint" }, o0 = {
	key: 3,
	class: "similar-modal__results"
}, s0 = ["onClick"], c0 = { class: "similar-modal__poster" }, l0 = ["src", "alt"], u0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, d0 = { class: "similar-modal__result-body" }, f0 = { class: "similar-modal__result-title" }, p0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, m0 = { key: 0 }, h0 = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { imgSrc: d } = V(), m = t, _ = l, x = U(), C = ae(), { t: T } = z(), O = dr(), A = te(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
		function P() {
			A.toggleFavorite(m.media.id, on());
		}
		function F(e) {
			A.setLike(m.media.id, e, on());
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
		], B = y(null), H = y(null), W = y(null), G = y(!0), ee = n(() => Math.floor(x.position)), K = y(!1), ne = y(!1), re = y(!1), ie = y(!1), ce = ot(), q = y(!1), J = y(!1), ue = y(!1), fe = y(!1), Y = y(null), nt = y(null), Z = y(!1), rt = y(!1), at = n(() => Math.floor(x.duration || 0)), st = me(), lt = y(!1);
		function ut(e) {
			st.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let dt = n(() => q.value ? 1.35 : 1), Q = y(_u(m.streamUrl, m.media.path)), ht = n(() => ud(m.media.streams)), gt = 0;
		async function _t() {
			let e = ++gt;
			if (Q.value) return;
			let t = await hd([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], ht.value);
			if (e !== gt || !t || Q.value) return;
			Q.value = !0;
			let n = B.value?.currentTime ?? 0;
			_n(n > 0 ? n : or.value);
		}
		E([() => m.playbackAudioTracks, ht], () => {
			_t();
		}, { immediate: !0 });
		let en = u("phlixConfig", null), tn = L(), nn = u("resumeReporter", null), an = !1;
		function on() {
			return tn.value;
		}
		let $ = ua({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: en?.playerHlsConfig
		}), sn = et({ apiBase: () => m.apiBase ?? "" }), cn = null;
		function ln(e) {
			cn !== null && clearTimeout(cn), cn = setTimeout(() => {
				cn = null, sn.fetch(e);
			}, 0);
		}
		let dn = n(() => m.thumbnailAt ?? sn.thumbnailAt), fn = n(() => Q.value ? void 0 : m.streamUrl), mn = n(() => Q.value && $.state.value !== "ready"), hn = n(() => Q.value && ($.state.value === "preparing" || $.state.value === "idle")), gn = n(() => Q.value && $.state.value === "error");
		function _n(e = 0) {
			let t = B.value, n = ta(navigator.connection?.downlinkMax);
			t && $.start(t, m.media.id, n, e);
		}
		function tr() {
			let e = B.value?.currentTime ?? 0;
			_n(e > 0 ? e : or.value);
		}
		function nr(e) {
			x.quality === "original" && e !== "auto" ? $.loadVariantPlaylist(pe) : typeof e == "string" && e !== "auto" ? $.loadVariantPlaylist(e) : $.setLevel(e);
		}
		let rr = !1;
		function ir() {
			C.defaultQuality = de;
		}
		function ar() {
			let e = $.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = $.variants.value;
				if (!t || t.length === 0) return !1;
				if (se(e, t)) $.loadVariantPlaylist(pe);
				else {
					let t = le(e);
					t >= 0 && $.setNextLevel(t), ir();
				}
				return !0;
			}
			let n = oe(e, t);
			return n >= 0 ? $.setNextLevel(n) : ir(), !0;
		}
		E(() => $.levels.value, (e) => {
			rr || e.length === 0 || ar() && (rr = !0);
		}), E(() => $.variants.value, (e) => {
			!rr && e?.length && f(() => {
				rr || ar() && (rr = !0);
			});
		}, { deep: !0 });
		let or = y(x.resumePositionFor(m.media.id) ?? 0), sr = y(!Q.value && or.value > 0), cr = null, lr = y(!1), ur = y(8), pr, mr = y(null), hr = y(0), gr = y(!1), _r = y([]), ei = y(!1), ti = y(null);
		function ni(e, t) {
			mr.value = e, hr.value = t, _r.value = [], ti.value = null, gr.value = !0, ci(e, t);
		}
		let ri = null, ii = null, oi = null;
		function si() {
			let e = m.apiBase ?? "";
			return (ii === null || oi !== e) && (ii = new I({ baseUrl: e }), oi = e), ii;
		}
		async function ci(e, t) {
			ri?.abort();
			let n = ri = new AbortController();
			ei.value = !0, ti.value = null;
			try {
				let r = await si().searchByMarker(e, t, 30, 20, n.signal);
				_r.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ti.value = T("player.similarFailed"), _r.value = [];
			} finally {
				ri === n && (ei.value = !1);
			}
		}
		function li() {
			ri?.abort(), gr.value = !1, _r.value = [], ti.value = null, mr.value = null;
		}
		function ui() {
			mr.value !== null && ci(mr.value, hr.value);
		}
		let di = u(j, null), fi = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, pi = n(() => mr.value ? T(fi[mr.value]) : T("player.similarMedia")), mi = n(() => x.upNext);
		function hi() {
			Q.value = _u(m.streamUrl, m.media.path), _t(), or.value = x.resumePositionFor(m.media.id) ?? 0, sr.value = !Q.value && or.value > 0, cr = null, ms = !1, rs = !1, es.value = [], _o.value = !1, is = !1, co.value = -1, ls = null, rr = !1, an = !1, ma(), sa = !1, da = 0, la = 0, na(), lr.value = !1, $.reset(), B.value && (B.value.currentTime = 0), Q.value && _n(or.value), ln(m.media.id);
		}
		function gi(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : cr = n, O.notifyTransportCommand("", "seek", { position: n });
		}
		function _i() {
			gi(or.value), sr.value = !1, B.value?.play()?.catch(() => {});
		}
		function ea() {
			cr = null, gi(0), x.clearResume(m.media.id), sr.value = !1, B.value?.play()?.catch(() => {});
		}
		function na() {
			pr &&= (clearInterval(pr), void 0);
		}
		function ra() {
			an || (an = !0, nn?.finish()), dl(), G.value = !0, x.upNext && (lr.value = !0, C.autoplay && (ur.value = 8, na(), pr = setInterval(() => {
				--ur.value, ur.value <= 0 && (na(), ia());
			}, 1e3)));
		}
		function ia() {
			na(), lr.value = !1;
			let e = x.next(m.streamUrlFor);
			e && _("play-next", e);
		}
		function aa() {
			na(), lr.value = !1;
		}
		function oa() {
			if (Q.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) && (fa(), ma(), Q.value = !0, _n(e?.currentTime ?? 0));
		}
		let sa = !1, ca = null, la = 0, da = 0;
		function fa() {
			if (sa) return;
			sa = !0;
			let e = m.media?.id;
			e != null && e !== "" && si().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, td({ videoCodec: ht.value })).catch(() => {});
		}
		function pa() {
			if (ca !== null || sa || Q.value) return;
			let e = B.value;
			e && (la = Date.now(), da = e.currentTime, ca = setTimeout(() => {
				ca = null;
				let e = B.value;
				e && !Q.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), la, e.currentTime, da) && (fa(), Q.value = !0, _n(e.currentTime));
			}, ed));
		}
		function ma() {
			ca !== null && (clearTimeout(ca), ca = null);
		}
		let ha = y([]), ga = y([]), _a = y(-1), eo = y(!1), to = n(() => $.state.value === "ready" && $.audioTracks.value.length > 0), no = n(() => $.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), ro = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), co = y(-1), lo = n(() => !to.value && !Q.value && ga.value.length === 0 && ro.value.length > 1), uo = n(() => ga.value.length > 0 ? !1 : $.state.value === "ready" ? !to.value && $.hasAudio.value : !Q.value && !lo.value && ro.value.length === 1), fo = n(() => to.value ? no.value : lo.value ? ro.value : ga.value.length > 0 ? ga.value : uo.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : ga.value), po = n(() => {
			if (to.value) return $.currentAudioTrack.value;
			if (lo.value) {
				if (co.value >= 0) return co.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return ga.value.length === 0 && uo.value ? 0 : _a.value;
		}), mo = y(!1), ho = x.subtitleLang, go = n(() => {
			let e = m.apiBase ?? "", t = Q.value ? $.subtitleTracks.value : o_(e, m.playbackSubtitleTracks ?? []);
			if (es.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = o_(e, es.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), _o = y(!1), es = y([]), ts = n(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(C.defaultSubtitleLang), t(C.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function ns(e) {
			let t = e.url.split("?")[0];
			es.value.some((e) => e.url.split("?")[0] === t) || (es.value = [...es.value, e]);
		}
		let rs = !1, is = !1;
		function as() {
			if (rs) return;
			if (C.subtitlePreferenceSet) {
				rs = !0;
				return;
			}
			let e = go.value.find((e) => e.default);
			if (!e) return;
			let t = ha.value.find((t) => t.language === (e.language || e.label));
			t && (x.setSubtitle(t.language), ho = t.language, rs = !0);
		}
		function os() {
			if (is) return;
			let e = C.defaultAudioLang;
			if (!e) return;
			let t = fo.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = po.value;
			r >= 0 && r < t.length || (us(n), is = !0);
		}
		let ss = n(() => ha.value.some((e) => e.language === x.subtitleLang));
		function cs() {
			let e = B.value;
			ha.value = mt(e), ga.value = pt(e), _a.value = ft(e), as(), os();
		}
		let ls = null;
		function us(e) {
			if (!uo.value) {
				if (to.value) $.setAudioTrack(e);
				else if (lo.value) {
					if (e === po.value) return;
					co.value = e, ls = e, Q.value = !0, _n(B.value?.currentTime ?? 0);
				} else rn(B.value, e), _a.value = e;
			}
		}
		E(to, (e) => {
			if (!e || ls === null) return;
			let t = ls;
			ls = null, t >= 0 && t < $.audioTracks.value.length && $.setAudioTrack(t);
		}), E(go, () => {
			f(() => cs());
		}, { deep: !0 });
		let ds = null, fs, ps = n(() => {
			let e = [];
			m.media.year && e.push({ text: String(m.media.year) }), m.media.rating && e.push({
				text: m.media.rating,
				cert: !0
			}), m.media.runtime && e.push({ text: `${m.media.runtime}m` });
			let t = m.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), ms = !1;
		function hs() {
			if (!m.autoplay || ms || sr.value || mn.value) return;
			let e = B.value;
			if (!e || !e.paused) return;
			ms = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (x.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function gs() {
			hs();
		}
		function _s() {
			m.prevEpisode && _("play-episode", m.prevEpisode);
		}
		function ec() {
			m.nextEpisode && _("play-episode", m.nextEpisode);
		}
		function tc() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), fa());
			}) : e.pause());
		}
		function nc(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function rc() {
			if (tl !== null && (clearInterval(tl), tl = null), nl) {
				nl = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), pa(), O.notifyTransportCommand("", "play");
		}
		function ic() {
			x.pause(), x.setMediaPositionState(), K.value = !1, O.notifyTransportCommand("", "pause");
		}
		function ac() {
			K.value = !0, dl(), G.value = !0;
		}
		function oc() {
			K.value = !1, gl();
		}
		function sc() {
			let e = B.value;
			e && (ca !== null && e.currentTime > da && ma(), x.updateProgress(e.currentTime, e.duration, nc(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function cc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, cr !== null && (e.currentTime = e.duration ? Math.min(e.duration, cr) : cr, cr = null), x.updateProgress(e.currentTime, e.duration, nc(e)), x.setMediaPositionState(), cs());
		}
		function lc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, nc(e));
		}
		function uc() {
			let e = B.value;
			e && (!nl && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
		}
		function dc() {
			let e = B.value;
			e && e.playbackRate !== x.rate && x.setRate(e.playbackRate), x.setMediaPositionState();
		}
		function fc() {
			x.setMediaPositionState();
		}
		function pc() {
			x.setMediaPositionState();
		}
		function mc(e) {
			let t = B.value;
			if (t && x.duration > 0) {
				let n = Math.min(x.duration, Math.max(0, e));
				t.currentTime = n, O.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function gc(e) {
			mc(x.position + e);
		}
		function _c() {
			re.value = !0, gl();
		}
		function el() {
			re.value = !1, gl();
		}
		let tl = null, nl = !1;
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
			tl !== null && (clearInterval(tl), tl = null), nl = !0;
			let t = .05;
			tl = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(tl), tl = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		ct({
			playPause: tc,
			seekBy: gc,
			frameStep: (e) => {
				x.playing || mc(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: al,
			toggleCaptions: function() {
				if (ss.value) ho = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = ho && ha.value.some((e) => e.language === ho) ? ho : ha.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: il,
			togglePip: sl,
			skipIntro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && mc(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && mc(t.startMs / 1e3);
			},
			sleepTimer: function() {
				Y.value?.toggleOpen();
			},
			seekToPercent: (e) => mc(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				ie.value = !ie.value;
			},
			toggleQuality: () => {
				Q.value ? (Z.value = !Z.value, nt.value?.toggleMenu?.()) : st.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ie.value && !eo.value && !mo.value && !lt.value && !_o.value && !gr.value && !rt.value });
		function il() {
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
			e && (e.type === "seekTo" ? gi(e.value) : e.type === "seekBy" && gi(x.position + e.value));
		});
		function al() {
			if (typeof document > "u") return;
			if (!fe.value) {
				il();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function ol() {
			ne.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function sl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function cl() {
			J.value = !0;
		}
		function ll() {
			J.value = !1;
		}
		let ul = 0;
		function dl() {
			fs &&= (clearTimeout(fs), void 0);
		}
		function fl(e) {
			fs = setTimeout(pl, e);
		}
		function pl() {
			if (fs = void 0, !x.playing || re.value || K.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - ul;
			t < e ? fl(e - t) : G.value = !1;
		}
		function ml() {
			dl(), !x.playing || re.value || K.value || fl(m.idleTimeout ?? 3e3);
		}
		function gl() {
			ul = Date.now(), G.value = !0, ml();
		}
		function _l() {
			ul = Date.now(), G.value && fs !== void 0 || gl();
		}
		function eu(e) {
			it(e) && gl();
		}
		let tu = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", nu = "data-phlix-prev-tabindex", ru = "__phlix_no_tabindex__";
		function iu(e) {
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
			typeof document < "u" && (iu(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (sr.value = !1, aa(), ml()) : (dl(), K.value = !1, G.value = !0);
		}), ai(B);
		let au = null;
		g(() => {
			x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", ol), document.addEventListener("keydown", eu), ue.value = document.pictureInPictureEnabled === !0, fe.value = document.fullscreenEnabled === !0), au = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => mc(e),
				onNext: () => ia(),
				onPrevious: () => _s()
			}), ds = B.value?.textTracks ?? null, ds?.addEventListener?.("addtrack", cs), ds?.addEventListener?.("removetrack", cs), cs(), Q.value && _n(or.value), ln(m.media.id);
		}), E(() => m.media, (e) => {
			x.setCurrent(e, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), hi();
		}), E(() => m.media?.id, () => {
			A.hydrate(m.media);
		}), E(() => O.currentSession, (e) => {
			e && (e.state === "playing" ? (B.value?.play()?.catch(() => {}), x.play()) : e.state === "paused" && (B.value?.pause(), x.pause()), O.updateLocalPosition(x.position), Math.abs(O.driftAmount) > 2 && gi(e.playbackPosition));
		});
		let ou = null;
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
				}), B.value?.play()?.catch(() => {}), x.play(), O.consumePendingPlayMedia(), ou = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			ou !== n && (ou = n, _("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), h(() => {
			nn?.reportFinal?.(), dl(), na(), $.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", ol), document.removeEventListener("keydown", eu)), au?.(), ds?.removeEventListener?.("addtrack", cs), ds?.removeEventListener?.("removetrack", cs), tl !== null && (clearInterval(tl), tl = null), cn !== null && (clearTimeout(cn), cn = null), ma(), ri?.abort();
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
		}, [c(cu, {
			video: B.value,
			enabled: w(C).atmosphere,
			"tv-opt-in": w(C).atmosphere,
			playing: w(x).playing,
			"reduced-motion": w(C).effectiveReducedMotion,
			intensity: dt.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), o("div", s_, [
			o("video", {
				ref_key: "videoRef",
				ref: B,
				class: "player__video",
				src: fn.value,
				poster: w(d)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: rc,
				onPause: ic,
				onTimeupdate: sc,
				onLoadedmetadata: cc,
				onCanplay: gs,
				onWaiting: ac,
				onStalled: ac,
				onPlaying: oc,
				onProgress: lc,
				onVolumechange: uc,
				onRatechange: dc,
				onSeeked: fc,
				onDurationchange: pc,
				onEnded: ra,
				onError: oa,
				onEnterpictureinpicture: cl,
				onLeavepictureinpicture: ll,
				onClick: tc
			}, [(v(!0), a(e, null, b(go.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, l_))), 128))], 40, c_),
			l[21] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[22] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			K.value ? (v(), a("div", u_, [c(pn, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", d_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", f_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(X, { name: "arrow-left" })], 8, p_), o("div", m_, [
				o("p", h_, S(w(T)("player.nowPlaying")), 1),
				o("h2", g_, S(t.media.name), 1),
				o("div", __, [(v(!0), a(e, null, b(ps.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", e1, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			mn.value ? i("", !0) : (v(), a("div", t1, [
				G.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => gc(-10), ["stop"])
				}, [c(X, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, n1)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(tc, ["stop"])
				}, [c(X, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, r1),
				G.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => gc(10), ["stop"])
				}, [c(X, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, i1)) : i("", !0)
			])),
			c(so, {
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
			mn.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: W,
				class: "player__controls",
				onClick: l[10] ||= k(() => {}, ["stop"])
			}, [
				c(_e, {
					position: ee.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": dn.value,
					onSeek: mc,
					onScrubStart: _c,
					onScrubEnd: el
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(pm, {
					key: 0,
					position: ee.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: mc,
					onSimilar: ni
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", a1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: _s
					}, [c(X, { name: "skip-back" })], 8, o1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: tc
					}, [c(X, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, s1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: ec
					}, [c(X, { name: "skip-forward" })], 8, c1)) : i("", !0),
					o("span", l1, [
						s(S(w(ge)(ee.value)), 1),
						l[19] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(ge)(w(x).duration)), 1)
					]),
					l[20] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(X, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, u1),
					c(he, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(tt),
					c(ao),
					c(oo, {
						ref_key: "qualityMenuRef",
						ref: nt,
						open: Z.value,
						"onUpdate:open": l[3] ||= (e) => Z.value = e,
						levels: w($).levels.value,
						variants: w($).variants.value,
						"current-level": w($).currentLevel.value,
						"auto-enabled": w($).autoEnabled.value,
						"active-height": w($).activeLevelHeight.value,
						onSelect: nr
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					Q.value ? i("", !0) : (v(), a("span", {
						key: 2,
						class: "player__direct-badge",
						title: w(T)("player.qualityDirectStream")
					}, S(w(T)("player.directStream")), 9, d1)),
					c(hc, {
						open: eo.value,
						"onUpdate:open": l[4] ||= (e) => eo.value = e,
						tracks: ha.value,
						"audio-tracks": fo.value,
						"active-audio": po.value,
						onSelectAudio: us,
						onAddSubtitles: l[5] ||= (e) => _o.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					c(am, {
						open: mo.value,
						"onUpdate:open": l[6] ||= (e) => mo.value = e,
						chapters: t.chapters ?? [],
						onSeek: mc
					}, null, 8, ["open", "chapters"]),
					c(eh, {
						ref_key: "sleepTimerRef",
						ref: Y,
						"on-expire": rl
					}, null, 512),
					c(dg, {
						open: rt.value,
						"onUpdate:open": l[7] ||= (e) => rt.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": at.value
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
						onClick: l[8] ||= (e) => lt.value = !0
					}, [c(X, { name: "user" })], 10, f1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[9] ||= (e) => ie.value = !0
					}, [c(X, { name: "info" })], 8, p1),
					ue.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": J.value }]),
						"aria-label": J.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": J.value,
						onClick: sl
					}, [c(X, { name: "pip" })], 10, m1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": q.value }]),
						"aria-label": q.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": q.value,
						onClick: il
					}, [c(X, { name: "theater" })], 10, h1),
					fe.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ne.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: al
					}, [c(X, { name: ne.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, g1)) : i("", !0)
				])
			], 512)),
			mn.value ? i("", !0) : (v(), r(ip, {
				key: 3,
				position: ee.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: mc
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			mn.value ? i("", !0) : (v(), r(up, {
				key: 4,
				position: ee.value,
				markers: t.markers,
				onSkip: mc
			}, null, 8, ["position", "markers"])),
			sr.value && !mn.value ? (v(), r(pu, {
				key: 5,
				seconds: or.value,
				onResume: _i,
				onRestart: ea
			}, null, 8, ["seconds"])) : i("", !0),
			lr.value && mi.value && !mn.value ? (v(), r(lf, {
				key: 6,
				media: mi.value,
				remaining: ur.value,
				total: w(8),
				counting: w(C).autoplay,
				onPlayNow: ia,
				onCancel: aa
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : i("", !0),
			c(un, {
				modelValue: gr.value,
				"onUpdate:modelValue": l[11] ||= (e) => gr.value = e,
				title: pi.value,
				size: "lg",
				onClose: li
			}, {
				default: D(() => [o("div", _1, [ei.value ? (v(), a("div", e0, [c(pn, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : ti.value ? (v(), a("div", t0, [
					c(X, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", n0, S(ti.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: ui
					}, S(w(T)("common.retry")), 1)
				])) : !ei.value && _r.value.length === 0 ? (v(), a("div", r0, [
					c(X, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", i0, S(w(T)("player.similarEmpty")), 1),
					o("p", a0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", o0, [(v(!0), a(e, null, b(_r.value, (e) => (v(), a("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [o("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						li(), di?.hasRoute("player") && di.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [o("span", c0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, l0)) : (v(), a("span", u0, [c(X, { name: "film" })]))]), o("span", d0, [o("span", f0, S(e.name), 1), e.year ? (v(), a("span", p0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", m0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, s0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			hn.value ? (v(), r(rp, {
				key: 7,
				title: t.media.name,
				progress: w($).progress.value,
				onBack: l[12] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			gn.value ? (v(), r(hf, {
				key: 8,
				title: t.media.name,
				onBack: l[13] ||= (e) => _("back"),
				onRetry: tr
			}, null, 8, ["title"])) : i("", !0),
			w(O).isInRoom ? (v(), r(er, {
				key: 9,
				position: ee.value,
				duration: w(x).duration,
				"is-playing": w(x).playing,
				onSeek: mc,
				onPlay: l[14] ||= (e) => void B.value?.play()?.catch(() => {}),
				onPause: l[15] ||= (e) => void B.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : i("", !0),
			w(O).isInRoom ? (v(), r(a_, { key: 10 })) : i("", !0),
			c(fr, {
				modelValue: lt.value,
				"onUpdate:modelValue": l[16] ||= (e) => lt.value = e,
				onJoined: ut
			}, null, 8, ["modelValue"]),
			c(io, {
				open: ie.value,
				shortcuts: w(ce),
				onClose: l[17] ||= (e) => ie.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(hl, {
				open: _o.value,
				"onUpdate:open": l[18] ||= (e) => _o.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": ts.value,
				onAdded: ns
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-f8be78ac"]]), g0 = "blur(3px) saturate(1.35)";
async function _0(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = g0), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var ev = { class: "player-page__stage" }, tv = ["aria-label"], nv = { class: "player-page__blocking-error" }, rv = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = U(), k = te(), j = ne(), F = y(null), B = y(""), W = y(null), ae = y([]), oe = y(null), se = y(null), ce = y([]), le = y([]), q = y(!0), J = y(null), ue = y(!1), de = y(null), fe = y(!1), pe = y(null), me = y(null), Y = n(() => String(b.params.id ?? ""));
		ei(() => F.value?.name);
		let X = n(() => d(F.value?.poster_url) || ""), he = y(null);
		E(X, (e) => {
			if (he.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			_0(e, document, t).then((t) => {
				X.value === e && (he.value = t);
			});
		}, { immediate: !0 });
		let ge = n(() => {
			let e = he.value ?? X.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), _e = null, et = !1, tt = !1, nt = 0;
		function Z(e) {
			return et || e.generation !== nt;
		}
		function rt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function it(e) {
			let t = _.value || l.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function at(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function ot(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function st(e, t, n) {
			let r = () => Z(n), i = t.genres?.[0];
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
				if (r() || rt(e)) return;
				O.setQueue([]);
			}
		}
		async function ct(e, t, n) {
			let r = H(l.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function lt(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function ut(e, t) {
			pe.value = hr(e, t), me.value = gr(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function dt(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function ft(e, n, r) {
			if (pe.value = null, me.value = null, !ot(n)) return;
			let i = dt(n.id);
			if (i) {
				ut(i, n.id);
				return;
			}
			let a = () => Z(r);
			try {
				let i = await lt(e, n, r.controller?.signal);
				if (a()) return;
				let o = await ct(e, i.id, r.controller?.signal);
				if (a()) return;
				if (mr(o)) {
					let t = o.filter((e) => e.type === "season"), n = await Promise.all(t.map((t) => ct(e, t.id, r.controller?.signal).catch(() => [])));
					if (a()) return;
					o = [...o.filter((e) => e.type !== "season"), ...n.flat()];
				}
				let s = pr(o);
				s.length && t.set(i.id, s), ut(s, n.id);
			} catch (e) {
				if (a() || rt(e)) return;
				pe.value = null, me.value = null;
			}
		}
		async function Q() {
			let e = Y.value;
			_e?.abort(), _e = typeof AbortController < "u" ? new AbortController() : null, nt += 1;
			let t = {
				generation: nt,
				controller: _e
			};
			if (tt = !1, q.value = !0, J.value = null, ae.value = [], oe.value = null, se.value = null, ce.value = [], le.value = [], pe.value = null, me.value = null, O.hideMiniPlayer(), !e) {
				J.value = C("common.missingMediaId"), q.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			n.get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, void 0, t.controller?.signal).then((e) => {
				Z(t) || (ae.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), oe.value = at(e?.intro_marker), se.value = at(e?.outro_marker), ce.value = nd(e?.audio_tracks), le.value = fi(e?.subtitle_tracks));
			}).catch(() => null);
			let r = G(e), i = Date.now(), a;
			if (r && ee(r, i)) pt(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (Z(t) || rt(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = ie(e.body, T?.locale);
						if (t !== null) {
							de.value = t, fe.value = !0, q.value = !1;
							return;
						}
					}
					if (r) {
						pt(n, r.item, t);
						return;
					}
					J.value = re(e, T?.locale), q.value = !1;
					return;
				}
				if (!Z(t)) {
					if (a) K(e, a, i), pt(n, a, t);
					else {
						if (r) {
							pt(n, r.item, t);
							return;
						}
						J.value = C("player.transcodeBodyUntitled"), q.value = !1;
					}
				}
			}
		}
		async function pt(e, t, n) {
			F.value = t, k.hydrate(t), B.value = it(t), q.value = !1, ot(t) && (await ft(e, t, n), Z(n) || me.value) || st(e, t, n);
		}
		function mt(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
			}(t) || tt || et) return;
			tt = !0, e.stopPropagation();
			let n = Y.value;
			(async () => {
				try {
					let e = await new I({ baseUrl: l.value }).get(`/api/v1/media/${encodeURIComponent(n)}`);
					if (et || Y.value !== n || !e || !e.item) throw Error("stream re-resolve unavailable");
					B.value = it(e.item);
				} catch {
					if (await f(), et) return;
					let e = W.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			Q(), W.value?.addEventListener("error", mt, !0);
		}), E(Y, Q), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			et = !0, W.value?.removeEventListener("error", mt, !0), _e?.abort(), _e = null, j.reset();
		});
		function ht() {
			x?.back();
		}
		function gt(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function _t(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function en(e) {
			ue.value = e, j.setTheaterActive(e);
		}
		function tn() {
			fe.value = !1, ht();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: W,
			class: p(["player-page", { "is-theater": ue.value }])
		}, [
			ge.value && !q.value && !J.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": he.value }]),
				style: m(ge.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", ev, [q.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(_r, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, tv)) : J.value ? (v(), r(hn, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: J.value,
				role: "alert"
			}, {
				actions: D(() => [c(dn, {
					variant: "solid",
					onClick: Q
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(dn, {
					variant: "ghost",
					onClick: ht
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : F.value ? (v(), r(h0, {
				key: 2,
				media: F.value,
				"stream-url": B.value,
				"stream-url-for": it,
				"api-base": w(l),
				chapters: ae.value,
				"intro-marker": oe.value,
				"outro-marker": se.value,
				"playback-audio-tracks": ce.value,
				"playback-subtitle-tracks": le.value,
				"prev-episode": pe.value,
				"next-episode": me.value,
				autoplay: !0,
				onBack: ht,
				onPlayNext: gt,
				onPlayEpisode: _t,
				onTheater: en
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
			c(un, {
				modelValue: fe.value,
				"onUpdate:modelValue": t[0] ||= (e) => fe.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(dn, {
					variant: "solid",
					onClick: tn
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", nv, S(de.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-680bc67f"]]);
export { rv as default };

//# sourceMappingURL=PlayerPage-CK-JJ-j9.js.map