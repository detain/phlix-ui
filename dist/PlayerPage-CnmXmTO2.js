import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { M as P, o as F, t as I } from "./client-BcECtrP-.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-CyjUQgsH.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { a as ee, t as te } from "./usePlayerStore-Bo859OIS.js";
import { i as U, n as ne, o as re, s as ie, t as ae } from "./ThumbRating-RaavGlSh.js";
import { S as oe, _ as se, a as W, b as ce, g as G, h as K, i as le, m as ue, n as de, p as fe, r as pe, v as me, x as he, y as ge } from "./cast-Cdwkl3tg.js";
import { n as _e, r as et } from "./playerErrors-pWbdrh4C.js";
import { a as tt, c as nt, d as rt, f as it, g as at, h as ot, l as q, m as st, o as ct, p as lt, s as ut } from "./usePreferencesStore-DCF7U7J6.js";
import { t as dt } from "./useToastStore-C-q9iRWV.js";
import { d as J, f as Y } from "./messages-DNOvS52D.js";
import { i as ft, n as pt, r as mt, t as ht } from "./VolumeControl-C9K7qi-L.js";
import { t as gt } from "./IconButton-CwjZJXh8.js";
import { i as _t } from "./useFocusTrap-DfJZHafb.js";
import { i as en, n as tn, o as nn, r as rn, s as an, t as on } from "./shortcuts-D8QozYmr.js";
import { t as X } from "./Select-DVeoh14h.js";
import { _ as sn, a as cn, c as ln, d as un, f as dn, g as fn, h as pn, i as mn, l as hn, m as gn, n as _n, o as er, p as tr, r as nr, s as rr, t as ir, u as ar, v as or } from "./captions-D6h3WwuV.js";
import { t as sr } from "./Modal-OX_eRDpc.js";
import { t as Z } from "./Button-BPdIqb1d.js";
import { t as cr } from "./Chip-DlB-E5ff.js";
import { t as lr } from "./Spinner-CxJjGR4n.js";
import { t as ur } from "./Badge-C7GqPYGo.js";
import { t as dr } from "./EmptyState-0x_3GxOz.js";
import { r as fr } from "./wireErrors-DUOMCmX8.js";
import { t as pr } from "./useSyncPlayStore-DuLvJL7E.js";
import { t as mr } from "./SyncPlayModal-BLDyFpPW.js";
import { n as hr, o as gr, r as _r, t as ei } from "./episode-order-DnHnQpR4.js";
import { t as ti } from "./Skeleton-DcwNpP2V.js";
import { i as ni } from "./usePageTitle-B0s_b3Ed.js";
// src/composables/useLoudnessNormalization.ts
var ri = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function ii(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function ai() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function oi(e, t, n) {
	let r = n ?? ai();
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
function si(e) {
	let t = tt(), n = x("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!ii(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...ri
				};
				if (t === null) return;
				if ((r = oi(e, t)) === null) {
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
var ci = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function li(e, t) {
	return typeof e == "string" && ci.has(e) ? e : t;
}
var ui = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function di(e, t = "") {
	return typeof e == "string" ? e : t;
}
function fi(e) {
	return e === !0 || e === "true" || e === 1;
}
function pi(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function mi(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = di(e.url ?? e.src);
		r !== "" && t.push({
			index: pi(e.index),
			language: di(e.language ?? e.lang ?? e.srclang),
			label: di(e.label),
			default: fi(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function hi(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = pi(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: di(e.id),
			label: di(e.label),
			height: r,
			width: pi(e.width),
			bitrate: pi(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function gi(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var _i = .7, ea = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], ta = 1e7, na = "mobile-low";
function ra(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * _i;
	}(e);
	if (t === void 0 || t >= ta) return;
	let n = na;
	for (let [e, r] of ea) r <= t && (n = e);
	return n;
}
function ia(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function aa(e) {
	let t = e ?? {};
	return {
		jobId: di(t.job_id ?? t.jobId),
		masterUrl: di(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: li(t.status, "running"),
		reused: fi(t.reused),
		subtitles: mi(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: hi(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function oa(e) {
	let t = e ?? {};
	return {
		jobId: di(t.job_id ?? t.jobId),
		status: li(t.status, "running"),
		playlistReady: fi(t.playlist_ready ?? t.playlistReady),
		progress: pi(t.progress),
		masterUrl: di(t.master_url ?? t.masterUrl),
		subtitles: mi(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: hi(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function sa(e) {
	return e.playlistReady || e.status === "completed";
}
function ca(e) {
	return ui.has(e);
}
function la(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var ua = "_master.m3u8";
function da(e) {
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
			...e.url ? { url: la(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: la(n, e.playlistUrl) } : {}
		}));
		L = r, c.value = r;
	}
	function x(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: la(n, e.url)
		}));
	}
	let S = e.attach ?? oe, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? fa, A = e.probeRungPlaylist ?? ((e) => ma(e, k)), j = null, M = null, N = null, P = null, F = !1, L = [], R = 0, z = null, B = 0;
	function V() {
		return e.client ?? new I({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function H() {
		if (F = !0, R++, z &&= (z.abort(), null), M) {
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
				let [n, r] = pa(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${ua}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = pa(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
			}(p.value, e), i = ++R;
			(async () => {
				let e;
				try {
					e = await A(n);
				} catch {
					e = "unknown";
				}
				!F && i === R && j && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h());
			})();
		},
		start: async function(i, a, o, s) {
			H(), F = !1;
			let c = ++B, l = () => F || c !== B;
			z = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h(), v();
			try {
				let r = V(), c = aa(await r.post(gi(a, o), void 0, z.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				x(c.subtitles), b(c.variants), f.value = c.jobId, p.value = la(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					let e;
					try {
						e = await r.get(ia(c.jobId), void 0, z.signal);
					} catch {
						if (l()) return;
						if ((d += 1) >= D) throw Error(`transcode status poll failed ${d} times in a row`);
						if (await T(O * 2 ** (d - 1)), l()) return;
						continue;
					}
					if (l()) return;
					let t = oa(e);
					if (d = 0, n.value = t.progress, x(t.subtitles), b(t.variants), ca(t.status)) throw Error(`transcode ${t.status}`);
					if (sa(t)) {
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
					let e = ee();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch {
				l() || (t.value = "error");
			}
		},
		cleanup: H,
		reset: function() {
			H(), t.value = "idle", n.value = 0, r.value = [], h(), v();
			try {
				ee().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function fa() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
function pa(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function ma(e, t) {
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
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var ha = ["aria-label"], ga = { class: "shortcuts__head" }, _a = { class: "shortcuts__title" }, eo = { class: "shortcuts__grid" }, to = { class: "shortcuts__keys" }, no = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, ro = {
	key: 1,
	class: "shortcuts__key"
}, io = { class: "shortcuts__label" }, ao = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => rn }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return _t(f, C(l, "open"), {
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
		}, [o("div", ga, [o("h3", _a, S(w(d)("player.keyboard")), 1), c(gt, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", eo, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", to, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", no, "–")) : (v(), a("kbd", ro, [w(on)[t] ? (v(), r(J, {
			key: 0,
			name: w(on)[t],
			label: w(tn)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", io, S(t.label), 1)]))), 128))])], 8, ha)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), oo = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		], i = ee(), { t: a } = z(), o = n(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			i.setRate(Number(e));
		}
		return (e, t) => (v(), r(X, {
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
}), [["__scopeId", "data-v-4530b308"]]), so = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let o = e, s = T(e, "open"), c = y(null), l = a, u = ee(), d = tt(), { t: f } = z(), p = n(() => ot(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = lt(r.height);
				e.has(i) || n && nt(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: st(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => q(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: ut,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: st(o.activeHeight) })), C = n(() => [
			{
				value: ct,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? ct : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? ut : it(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : nt(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(X, {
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
}), [["__scopeId", "data-v-58498bdd"]]), co = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: r }) {
		let o = t, s = ee(), c = n(() => s.subtitleOffset + s.audioOffset), l = y([]), u = y(0), d = n(() => o.lifted ? u.value : 0), f = n(() => ({
			...hn(o.styleConfig),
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
			if (c.value === 0) return gn(C);
			let e = C.cues;
			if (!e || typeof e.length != "number") return gn(C);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return pn(C, ln(t, c.value));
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
				rr(o.video, o.language);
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
			F(), rr(o.video, o.language);
			let e = fn(o.video, o.language);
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
}), [["__scopeId", "data-v-0c8b04d6"]]), lo = ["aria-label", "aria-expanded"], uo = ["aria-label"], fo = { class: "capmenu__head" }, po = { class: "capmenu__title" }, mo = ["aria-label"], ho = ["aria-checked", "tabindex"], go = { class: "capmenu__check" }, _o = { class: "capmenu__optlabel" }, es = [
	"aria-checked",
	"tabindex",
	"onClick"
], ts = { class: "capmenu__check" }, ns = { class: "capmenu__optlabel" }, rs = { class: "capmenu__check" }, is = { class: "capmenu__optlabel" }, as = { class: "capmenu__title capmenu__title--sub" }, os = ["aria-label"], ss = [
	"aria-checked",
	"tabindex",
	"onClick"
], cs = { class: "capmenu__check" }, ls = { class: "capmenu__optlabel" }, us = { class: "capmenu__field" }, ds = { class: "capmenu__fieldlabel" }, fs = ["aria-label"], ps = ["aria-label"], ms = { class: "capmenu__stepvalue" }, hs = ["aria-label"], gs = ["aria-label", "disabled"], _s = { class: "capmenu__field" }, ec = { class: "capmenu__fieldlabel" }, tc = ["aria-label"], nc = ["aria-label"], rc = { class: "capmenu__stepvalue" }, ic = ["aria-label"], ac = ["aria-label", "disabled"], oc = { class: "capmenu__title capmenu__title--sub" }, sc = { class: "capmenu__style" }, cc = { class: "capmenu__field" }, lc = { class: "capmenu__fieldlabel" }, uc = { class: "capmenu__field" }, dc = { class: "capmenu__fieldlabel" }, fc = { class: "capmenu__field" }, pc = { class: "capmenu__fieldlabel" }, mc = { class: "capmenu__field" }, hc = { class: "capmenu__fieldlabel" }, gc = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let l = t, d = s, f = ee(), m = tt(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => tr(mn, g)), D = n(() => tr(_n, g)), O = n(() => tr(ir, g)), k = n(() => tr(nr, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => or(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => or(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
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
		function U(e, t, n) {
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
		function ne(e) {
			let t = U(e, l.tracks.length + 1, F.value);
			t !== null && B(t === 0 ? null : or(l.tracks[t - 1]));
		}
		function re(e) {
			let t = U(e, l.audioTracks.length, I.value);
			t !== null && V(l.audioTracks[t].index);
		}
		function ie(e) {
			m.captionStyle = {
				...m.captionStyle,
				size: e
			};
		}
		function ae(e) {
			m.captionStyle = {
				...m.captionStyle,
				textColor: String(e)
			};
		}
		function oe(e) {
			m.captionStyle = {
				...m.captionStyle,
				background: e
			};
		}
		function se(e) {
			m.captionStyle = {
				...m.captionStyle,
				edge: e
			};
		}
		function W(e) {
			f.setSubtitleOffset(f.subtitleOffset + e * te);
		}
		function ce(e) {
			f.setAudioOffset(f.audioOffset + e * te);
		}
		function G(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		_t(j, C(l, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function K(e) {
			A.value && !A.value.contains(e.target) && R();
		}
		return E(() => l.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", K, !0) : document.removeEventListener("pointerdown", K, !0));
		}, { immediate: !0 }), h(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", K, !0);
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
		}, [c(J, { name: P.value }, null, 8, ["name"])], 10, lo), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", fo, [o("h3", po, S(w(g)("player.subtitles")), 1), c(gt, {
				name: "x",
				label: w(g)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.subtitleTrack"),
				onKeydown: ne
			}, [o("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !N.value,
				tabindex: F.value === 0 ? 0 : -1,
				onClick: s[1] ||= (e) => B(null)
			}, [o("span", go, [N.value ? i("", !0) : (v(), r(J, {
				key: 0,
				name: "check"
			}))]), o("span", _o, S(w(g)("player.off")), 1)], 8, ho), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(or)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(or)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(or)(e))
			}, [o("span", ts, [M.value === w(or)(e) ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", ns, S(w(sn)(e, w(g), x.value)), 1)], 8, es))), 128))], 40, mo),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", rs, [c(J, { name: "plus" })]), o("span", is, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", as, S(w(g)("player.audio")), 1), o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.audioTrack"),
				onKeydown: re
			}, [(v(!0), a(e, null, b(t.audioTracks, (e) => (v(), a("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: I.value === e.index ? 0 : -1,
				onClick: (t) => V(e.index)
			}, [o("span", cs, [t.activeAudio === e.index ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", ls, S(w(sn)(e, w(g), x.value)), 1)], 8, ss))), 128))], 40, os)], 64)) : i("", !0),
			o("div", us, [o("span", ds, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => W(-1)
				}, "−", 8, ps),
				o("span", ms, S(w(g)("player.delayValue", { offset: G(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => W(1)
				}, "+", 8, hs),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, gs)
			], 8, fs)]),
			o("div", _s, [o("span", ec, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => ce(-1)
				}, "−", 8, nc),
				o("span", rc, S(w(g)("player.delayValue", { offset: G(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => ce(1)
				}, "+", 8, ic),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, ac)
			], 8, tc)]),
			o("h3", oc, S(w(g)("player.captionStyle")), 1),
			o("div", sc, [
				o("div", cc, [o("span", lc, S(w(g)("player.size")), 1), c(X, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", uc, [o("span", dc, S(w(g)("player.color")), 1), c(X, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", fc, [o("span", pc, S(w(g)("player.background")), 1), c(X, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", mc, [o("span", hc, S(w(g)("player.edge")), 1), c(X, {
					"model-value": w(m).captionStyle.edge,
					options: k.value,
					label: w(g)("player.captionEdge"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, uo)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Q = { class: "subsearch" }, _c = { class: "subsearch__langs" }, el = { class: "subsearch__legend" }, tl = { class: "subsearch__chips" }, $ = { class: "subsearch__actions" }, nl = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, rl = {
	key: 2,
	class: "subsearch__prompt"
}, il = {
	key: 3,
	class: "subsearch__list"
}, al = { class: "subsearch__meta" }, ol = { class: "subsearch__release" }, sl = { class: "subsearch__signals" }, cl = { class: "subsearch__provider" }, ll = ["aria-label"], ul = {
	key: 2,
	class: "subsearch__stat"
}, dl = {
	key: 3,
	class: "subsearch__stat"
}, fl = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let d = t, f = l, { t: p } = z(), m = dt(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
		let O = y(!1), k = y(!1), A = y([]), j = y(/* @__PURE__ */ new Set()), M = y(/* @__PURE__ */ new Set());
		function N(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let F = n(() => [...A.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), L = n(() => C.value.size > 0 && !O.value);
		function R() {
			return d.client ?? new I({ baseUrl: d.apiBase ?? "" });
		}
		async function B() {
			if (L.value) {
				O.value = !0, k.value = !0;
				try {
					A.value = await R().searchSubtitles(d.mediaId, [...C.value]);
				} catch {
					A.value = [], m.error(p("player.subtitleSearchError"));
				} finally {
					O.value = !1;
				}
			}
		}
		function V() {
			f("update:open", !1);
		}
		function H(e) {
			if (e instanceof P) {
				if (e.status === 429) {
					let t = e.body && typeof e.body == "object" ? e.body : {}, n = typeof t.downloadsRemaining == "number" ? t.downloadsRemaining : null, r = typeof t.resetTimeUtc == "string" ? t.resetTimeUtc : null;
					r ? m.warning(p("player.subtitleQuotaReset", { time: ee(r) })) : n === null ? m.warning(p("player.subtitleQuota")) : m.warning(p("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (e.status === 404) {
					m.error(p("player.subtitleAddNotFound"));
					return;
				}
			}
			m.error(p("player.subtitleAddError"));
		}
		function ee(e) {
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
			if (j.value.has(t) || M.value.has(t)) return;
			let n = new Set(j.value);
			n.add(t), j.value = n;
			try {
				let n = mi([(await R().downloadSubtitle(d.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(M.value);
				r.add(t), M.value = r;
				let i = ar(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && f("added", n);
			} catch (e) {
				H(e);
			} finally {
				let e = new Set(j.value);
				e.delete(t), j.value = e;
			}
		}
		return E(() => d.open, (e) => {
			e && (T(), A.value = [], k.value = !1, O.value = !1, j.value = /* @__PURE__ */ new Set(), M.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (n, l) => (v(), r(sr, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(Z, {
				variant: "ghost",
				onClick: V
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", Q, [
				o("fieldset", _c, [o("legend", el, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", tl, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(cr, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(ar)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(ar)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", $, [c(Z, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !L.value,
					onClick: B
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", nl, [c(lr, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : k.value && F.value.length === 0 ? (v(), r(dr, {
					key: 1,
					icon: "captions",
					title: w(p)("player.subtitleSearchEmpty"),
					description: w(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", il, [(v(!0), a(e, null, b(F.value, (e) => (v(), a("li", {
					key: N(e),
					class: "subsearch__item"
				}, [o("div", al, [o("p", ol, S(e.releaseName || e.provider), 1), o("div", sl, [
					c(ur, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(ar)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (v(), r(ur, {
						key: 0,
						tone: "info",
						size: "sm",
						label: w(p)("player.subtitleHearingImpairedFull")
					}, {
						default: D(() => [s(S(w(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : i("", !0),
					o("span", cl, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(J, { name: "star" }), s(" " + S(e.rating), 1)], 8, ll)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", ul, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", dl, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(Z, {
					variant: "outline",
					size: "sm",
					"left-icon": M.value.has(N(e)) ? "check" : "plus",
					loading: j.value.has(N(e)),
					disabled: j.value.has(N(e)) || M.value.has(N(e)),
					"aria-label": w(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => te(e)
				}, {
					default: D(() => [s(S(j.value.has(N(e)) ? w(p)("player.subtitleAdding") : w(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (v(), a("p", rl, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), pl = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function ml(e, t, n, r, i, a, o) {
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
		r: pl(d / m),
		g: pl(f / m),
		b: pl(p / m)
	};
}
function hl(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: ml(e, t, n, 0, 0, r, n),
		right: ml(e, t, n, t - r, 0, t, n),
		center: ml(e, t, n, 0, 0, t, n)
	};
}
function gl({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var _l = (e) => `${Math.round(e * 1e3) / 10}%`;
function eu(e, t = 1) {
	return tu(e, t).map((e) => `radial-gradient(${_l(e.rx)} ${_l(e.ry)} at ${_l(e.cx)} ${_l(e.cy)}, ${gl(e.color, e.alpha)}, transparent ${_l(e.stop)})`).join(", ");
}
function tu(e, t = 1) {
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
function nu(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, gl(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function ru(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var iu = ["width", "height"], au = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let r = e, i = y(!1), s = null;
		function c() {
			var e;
			i.value = !!(e = s) && !e.charging && e.level <= .2;
		}
		let l = n(() => r.enabled && !r.reducedMotion && !i.value), u = n(() => Math.min(1, .85 * Math.max(0, r.intensity))), d = y(null), f = y(!1), _ = y(null), b = null, x = null, S = !1;
		function C(e) {
			if (S || typeof document > "u") return !1;
			try {
				if (!x && (b = document.createElement("canvas"), b.width = 112, b.height = 72, !(x = b.getContext("2d")))) throw Error("no 2d context");
				nu(x, tu(e));
				let t = b;
				if (!t) throw Error("glow canvas missing");
				let n = _.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return ru(t, r), !0;
			} catch {
				return S = !0, x = null, b = null, !1;
			}
		}
		let T = null, D = null, O = !1, k = !1;
		function A() {
			if (O) return D;
			if (k || typeof document > "u") return k = !0, null;
			T = document.createElement("canvas"), T.width = 32, T.height = 18;
			try {
				D = T.getContext("2d", { willReadFrequently: !0 });
			} catch {
				D = null;
			}
			return D ? (O = !0, D) : (k = !0, null);
		}
		function j() {
			let e = r.video;
			if (!l.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = A();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = hl(n, 32, 18);
				C(r) ? (f.value = !0, d.value = null) : (f.value = !1, d.value = eu(r));
			} catch {
				k = !0, d.value = null, f.value = !1;
			}
		}
		function M(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let N = null, P = null, F = null, I = 0, L = !1;
		function R(e) {
			P = e, N = e.requestVideoFrameCallback(z);
		}
		function z(e) {
			if (!L) return;
			e - I >= 250 && (I = e, j());
			let t = r.video;
			M(t) && R(t);
		}
		function B() {
			if (L || !l.value || !r.video) return;
			let e = r.video;
			M(e) ? (L = !0, I = 0, R(e)) : (j(), k || (L = !0, F = setInterval(j, 250)));
		}
		function V() {
			L = !1, N != null && P && P.cancelVideoFrameCallback(N), N = null, P = null, F != null && (clearInterval(F), F = null);
		}
		E(() => [
			l.value,
			r.playing,
			r.video
		], ([e, t]) => {
			V(), e && t && B();
		}, { immediate: !0 }), g(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				s = e, c(), s.addEventListener?.("chargingchange", c), s.addEventListener?.("levelchange", c);
			}).catch(() => {});
		}), h(() => {
			V(), s?.removeEventListener?.("chargingchange", c), s?.removeEventListener?.("levelchange", c);
		});
		let H = n(() => {
			let e = { opacity: String(u.value) };
			return !f.value && d.value && (e.background = d.value), e;
		});
		return t({ sampleNow: j }), (e, t) => (v(), a("div", {
			class: p(["player__ambient", {
				"is-active": l.value,
				"is-bitmap": l.value && f.value
			}]),
			style: m(l.value ? H.value : void 0),
			"aria-hidden": "true"
		}, [o("canvas", {
			ref_key: "overlayRef",
			ref: _,
			class: "player__ambient-overlay",
			width: w(112),
			height: w(72),
			"aria-hidden": "true"
		}, null, 8, iu)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), ou = ["aria-label"], su = { class: "resume__label" }, cu = { class: "resume__time numeric" }, lu = { class: "resume__actions" }, uu = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", su, [
			s(S(l.value[0]), 1),
			o("span", cu, S(w(ft)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", lu, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(J, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(J, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, ou));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), du = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], fu = /* @__PURE__ */ new Set([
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
function pu(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function mu(...e) {
	return e.some((e) => fu.has(pu(e)));
}
var hu = 3e4;
function gu(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && rd.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function _u(e) {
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
var ed = 2 * Math.PI * 15;
function td(e, t, n = ed) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var nd = /* @__PURE__ */ new Map([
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
]), rd = /* @__PURE__ */ new Map([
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
]), id = /* @__PURE__ */ new Set(["h264"]), ad = /* @__PURE__ */ new Map([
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
function od(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = rd.get(t);
	return n === void 0 ? "transcode" : id.has(n) ? "direct" : "probe";
}
function sd(e) {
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
var cd = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function ld(e, t = "video/mp4") {
	let n = nd.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function ud(e, t = "video/mp4") {
	if (!e) return !0;
	let n = ld(e, t);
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
async function dd(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = rd.get(n), i = r === void 0 ? void 0 : ad.get(r);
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
async function fd(e, t, n = "") {
	if (mu(...e)) return !0;
	let r = e.map((e) => pu(e)).find((e) => du.includes(e)) ?? "";
	if (!du.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return cd.get(t) ?? "video/mp4";
	}(r), a = od(n);
	if (a === "transcode" || a === "probe" && !await dd(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await ud(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var pd = ["aria-label"], md = ["src"], hd = { class: "upnext__body" }, gd = { class: "upnext__eyebrow" }, _d = { class: "upnext__title" }, ef = {
	key: 0,
	class: "upnext__cd numeric"
}, tf = { class: "upnext__actions" }, nf = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, rf = ["r"], af = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], of = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => td(l.remaining, l.total));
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
			}, null, 8, md)) : i("", !0),
			o("div", hd, [
				o("p", gd, S(w(r)("player.upNext")), 1),
				o("h4", _d, S(e.media.name), 1),
				e.counting ? (v(), a("p", ef, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", tf, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(J, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", nf, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, rf), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(ed),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, af)])) : i("", !0)
		], 8, pd));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), sf = {
	class: "transcode",
	role: "alert"
}, cf = { class: "transcode__card" }, lf = { class: "transcode__heading" }, uf = { class: "transcode__body" }, df = { class: "transcode__actions" }, ff = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = z();
		return (t, i) => (v(), a("div", sf, [o("div", cf, [
			c(J, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", lf, S(w(r)("player.transcodeHeading")), 1),
			o("p", uf, S(e.title ? w(r)("player.transcodeBodyTitled", { title: e.title }) : w(r)("player.transcodeBodyUntitled")), 1),
			o("div", df, [o("button", {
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
}), [["__scopeId", "data-v-e7de5c54"]]), pf = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, mf = { class: "prep__card" }, hf = { class: "prep__heading" }, gf = { class: "prep__body" }, _f = ["aria-label", "aria-valuenow"], ep = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", pf, [o("div", mf, [
			c(J, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", hf, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", gf, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, _f),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(J, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), tp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
}), [["__scopeId", "data-v-d3fc1b53"]]), np = ["aria-label"], rp = ["onClick"], ip = { class: "skip-controls__label" }, ap = 5, op = 30, sp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = d(e.startMs), r = n - ap, i = n + op;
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
		}, [o("span", ip, S(h(e.type)), 1), c(J, { name: "skip-forward" })], 8, rp))), 128))], 8, np)) : i("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), cp = ["aria-label", "aria-expanded"], lp = ["aria-label"], up = { class: "chapterlist__head" }, dp = { class: "chapterlist__title" }, fp = ["aria-label"], pp = ["onClick"], mp = { class: "chapterlist__index" }, hp = { class: "chapterlist__name" }, gp = { class: "chapterlist__meta" }, _p = { class: "chapterlist__time" }, em = {
	key: 0,
	class: "chapterlist__duration"
}, tm = {
	key: 1,
	class: "chapterlist__empty"
}, nm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = ft(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = ft(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		_t(_, C(s, "open"), {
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
		}, [c(J, { name: "list" })], 10, cp), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", up, [o("h3", dp, S(w(u)("player.chapters")), 1), c(gt, {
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
			o("span", mp, S(e.index), 1),
			o("span", hp, S(e.label), 1),
			o("span", gp, [o("span", _p, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", em, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, pp)]))), 128))], 8, fp)) : (v(), a("p", tm, S(w(u)("player.noChapters")), 1))], 8, lp)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), rm = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, im = { class: "marker-timeline__ticks" }, am = [
	"title",
	"aria-label",
	"onClick"
], om = { class: "marker-timeline__tooltip" }, sm = { class: "marker-timeline__tooltip-label" }, cm = { class: "marker-timeline__tooltip-time numeric" }, lm = ["onClick"], um = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		}, [_.value ? (v(), a("div", rm, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", im, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ left: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(ft)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(ft)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, am), o("span", om, [
			o("span", sm, S(e.label), 1),
			o("span", cm, S(w(ft)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, lm)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), dm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], fm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, pm = ["aria-label"], mm = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], hm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		function ee(e, t = !0) {
			A(e), M.value = !1, t && f(() => P.value?.focus());
		}
		function te(e) {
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
					e.preventDefault(), ee(m.value[I.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), H(!0);
					break;
				case "Tab": H(!1);
			}
		}
		function U(e) {
			N.value && e.target instanceof Node && !N.value.contains(e.target) && H(!1);
		}
		return E(M, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", U, !0), f(() => B(R(), I.value))) : document.removeEventListener("pointerdown", U, !0));
		}), h(() => {
			T(), typeof document < "u" && document.removeEventListener("pointerdown", U, !0);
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
		}, [c(J, { name: "moon" }), x.value ? (v(), a("span", fm, S(j(_.value)), 1)) : i("", !0)], 42, dm), c(t, { name: "dropdown" }, {
			default: D(() => [M.value ? (v(), a("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: F,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": w(u)("player.sleepTimer"),
				onKeydown: te
			}, [(v(!0), a(e, null, b(m.value, (e, t) => (v(), a("li", {
				key: e.value,
				class: p(["sleep-timer__option", { "is-selected": g.value === e.value }]),
				role: "option",
				"aria-selected": g.value === e.value,
				tabindex: I.value === t ? 0 : -1,
				onFocus: (e) => function(e) {
					I.value = e;
				}(t),
				onClick: (t) => ee(e.value)
			}, S(e.label), 43, mm))), 128))], 40, pm)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), gm = ["aria-label", "aria-expanded"], _m = ["aria-label"], eh = { class: "castmenu__head" }, th = { class: "castmenu__title" }, nh = {
	key: 0,
	class: "castmenu__state"
}, rh = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, ih = {
	key: 2,
	class: "castmenu__state"
}, ah = {
	key: 0,
	class: "castmenu__section"
}, oh = { class: "castmenu__title castmenu__title--sub" }, sh = { class: "castmenu__group" }, ch = { class: "castmenu__name" }, lh = [
	"disabled",
	"aria-label",
	"onClick"
], uh = {
	key: 1,
	class: "castmenu__section"
}, dh = { class: "castmenu__title castmenu__title--sub" }, fh = { class: "castmenu__group" }, ph = { class: "castmenu__name" }, mh = [
	"disabled",
	"aria-label",
	"onClick"
], hh = {
	key: 2,
	class: "castmenu__section"
}, gh = { class: "castmenu__title castmenu__title--sub" }, _h = { class: "castmenu__group" }, eg = { class: "castmenu__name" }, tg = [
	"disabled",
	"aria-label",
	"onClick"
], ng = {
	key: 3,
	class: "castmenu__section"
}, rg = { class: "castmenu__title castmenu__title--sub" }, ig = { class: "castmenu__group" }, ag = { class: "castmenu__name" }, og = {
	key: 0,
	class: "castmenu__badge"
}, sg = [
	"disabled",
	"aria-label",
	"onClick"
], cg = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let s = t, l = r, { t: d } = z(), f = dt(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
		function I(e, t) {
			return M.value.includes(F(e, t)) ? !0 : e === "dlna" && j.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			x.value = !0, D.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				pe(s.apiBase),
				W(s.apiBase),
				de(s.apiBase),
				le(s.apiBase)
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
					if (e === "cast") await se(s.apiBase, t);
					else if (e === "airplay") await G(s.apiBase, t);
					else {
						await me(s.apiBase, t);
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					M.value = M.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await ge(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else if (e === "roku") await fe(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title
					});
					else if (e === "airplay") await ue(s.apiBase, t, {
						audioUrl: s.mediaUrl,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else {
						await K(s.apiBase, t, {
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
				f.error(fr(e, d(i ? "player.castStopFailed" : "player.castStartFailed"), m?.locale ?? null));
			} finally {
				N.value = null;
			}
		}
		_t(_, C(s, "open"), {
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
		}, [c(J, { name: "cast" })], 10, gm), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", eh, [o("h3", th, S(w(d)("player.castMenuTitle")), 1), c(gt, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", nh, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", rh, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", ih, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", ah, [o("h4", oh, S(w(d)("player.castFamilyChromecast")), 1), o("div", sh, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", ch, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, lh)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", uh, [o("h4", dh, S(w(d)("player.castFamilyAirplay")), 1), o("div", fh, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", ph, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, mh)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", hh, [o("h4", gh, S(w(d)("player.castFamilyRoku")), 1), o("div", _h, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", eg, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, tg)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", ng, [o("h4", rg, S(w(d)("player.castFamilyDlna")), 1), o("div", ig, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", ag, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", og, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, sg)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, _m)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), lg = {
	key: 0,
	class: "syncplay-overlay"
}, ug = { class: "syncplay-overlay__badge" }, dg = { class: "syncplay-overlay__label" }, fg = { class: "syncplay-overlay__status-label" }, pg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, mg = { class: "syncplay-overlay__reconnect-label" }, hg = { class: "syncplay-overlay__members" }, gg = { class: "syncplay-overlay__member-count" }, _g = { class: "syncplay-overlay__member-list" }, e_ = { class: "syncplay-overlay__member-name" }, t_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, n_ = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let r = t, { t: l } = z(), u = pr(), d = L(), f = n(() => r.apiBase ?? d.value), m = n(() => u.currentRoom?.name ?? "SyncPlay"), h = n(() => u.onlineMembers.length), g = n(() => u.syncStatus), _ = n(() => {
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
		return (t, n) => w(u).isInRoom ? (v(), a("div", lg, [
			o("div", ug, [c(J, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", dg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(J, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", fg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", pg, [
				c(J, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", mg, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(Z, {
					variant: "ghost",
					size: "sm",
					onClick: C
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			o("div", hg, [o("span", gg, [c(J, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", _g, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", e_, S(e.name), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", t_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(Z, {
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
function r_(e, t) {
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
var i_ = { class: "player__stage" }, a_ = ["src", "poster"], o_ = [
	"src",
	"srclang",
	"label"
], s_ = {
	key: 0,
	class: "player__buffering"
}, c_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, l_ = { class: "player__meta" }, u_ = ["aria-label"], d_ = { class: "player__meta-text" }, f_ = { class: "player__eyebrow" }, p_ = { class: "player__title" }, m_ = { class: "player__sub numeric" }, h_ = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, g_ = {
	key: 1,
	class: "player__center"
}, __ = ["aria-label"], e1 = ["aria-label"], t1 = ["aria-label"], n1 = { class: "player__btnrow" }, r1 = ["aria-label"], i1 = ["aria-label"], a1 = ["aria-label"], o1 = { class: "player__time numeric" }, s1 = ["aria-label", "aria-pressed"], c1 = ["title"], l1 = ["aria-label"], u1 = ["aria-label"], d1 = ["aria-label", "aria-pressed"], f1 = ["aria-label", "aria-pressed"], p1 = ["aria-label"], m1 = { class: "similar-modal" }, h1 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, g1 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, _1 = { class: "similar-modal__state-title" }, e0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, t0 = { class: "similar-modal__state-title" }, n0 = { class: "similar-modal__state-hint" }, r0 = {
	key: 3,
	class: "similar-modal__results"
}, i0 = ["onClick"], a0 = { class: "similar-modal__poster" }, o0 = ["src", "alt"], s0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, c0 = { class: "similar-modal__result-body" }, l0 = { class: "similar-modal__result-title" }, u0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, d0 = { key: 0 }, f0 = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { imgSrc: d } = V(), m = t, _ = l, x = ee(), C = tt(), { t: T } = z(), O = pr(), A = ne(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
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
		], B = y(null), H = y(null), te = y(null), U = y(!0), re = n(() => Math.floor(x.position)), ie = y(!1), oe = y(!1), se = y(!1), W = y(!1), G = nn(), K = y(!1), le = y(!1), ue = y(!1), de = y(!1), fe = y(null), pe = y(null), me = y(!1), he = y(!1), ge = n(() => Math.floor(x.duration || 0)), _e = dt(), et = y(!1);
		function it(e) {
			_e.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let ot = n(() => K.value ? 1.35 : 1), q = y(mu(m.streamUrl, m.media.path)), st = n(() => sd(m.media.streams)), lt = 0;
		async function Y() {
			let e = ++lt;
			if (q.value) return;
			let t = await fd([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], st.value);
			if (e !== lt || !t || q.value) return;
			q.value = !0;
			let n = B.value?.currentTime ?? 0;
			tr(n > 0 ? n : Z.value);
		}
		E([() => m.playbackAudioTracks, st], () => {
			Y();
		}, { immediate: !0 });
		let gt = u("phlixConfig", null), _t = L(), tn = u("resumeReporter", null), rn = !1;
		function on() {
			return _t.value;
		}
		let X = da({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: gt?.playerHlsConfig
		}), sn = mt({ apiBase: () => m.apiBase ?? "" }), ln = null;
		function fn(e) {
			ln !== null && clearTimeout(ln), ln = setTimeout(() => {
				ln = null, sn.fetch(e);
			}, 0);
		}
		let pn = n(() => m.thumbnailAt ?? sn.thumbnailAt), mn = n(() => q.value ? void 0 : m.streamUrl), hn = n(() => q.value && X.state.value !== "ready"), gn = n(() => q.value && (X.state.value === "preparing" || X.state.value === "idle")), _n = n(() => q.value && X.state.value === "error");
		function tr(e = 0) {
			let t = B.value, n = ra(navigator.connection?.downlinkMax);
			t && X.start(t, m.media.id, n, e);
		}
		function nr() {
			let e = B.value?.currentTime ?? 0;
			tr(e > 0 ? e : Z.value);
		}
		function rr(e) {
			x.quality === "original" && e !== "auto" ? X.loadVariantPlaylist(ut) : typeof e == "string" && e !== "auto" ? X.loadVariantPlaylist(e) : X.setLevel(e);
		}
		let ir = !1;
		function ar() {
			C.defaultQuality = ct;
		}
		function or() {
			let e = X.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = X.variants.value;
				if (!t || t.length === 0) return !1;
				if (rt(e, t)) X.loadVariantPlaylist(ut);
				else {
					let t = at(e);
					t >= 0 && X.setNextLevel(t), ar();
				}
				return !0;
			}
			let n = nt(e, t);
			return n >= 0 ? X.setNextLevel(n) : ar(), !0;
		}
		E(() => X.levels.value, (e) => {
			ir || e.length === 0 || or() && (ir = !0);
		}), E(() => X.variants.value, (e) => {
			!ir && e?.length && f(() => {
				ir || or() && (ir = !0);
			});
		}, { deep: !0 });
		let Z = y(x.resumePositionFor(m.media.id) ?? 0), cr = y(!q.value && Z.value > 0), ur = null, dr = y(!1), fr = y(8), hr, gr = y(null), _r = y(0), ei = y(!1), ti = y([]), ni = y(!1), ri = y(null);
		function ii(e, t) {
			gr.value = e, _r.value = t, ti.value = [], ri.value = null, ei.value = !0, ui(e, t);
		}
		let ai = null, oi = null, ci = null;
		function li() {
			let e = m.apiBase ?? "";
			return (oi === null || ci !== e) && (oi = new I({ baseUrl: e }), ci = e), oi;
		}
		async function ui(e, t) {
			ai?.abort();
			let n = ai = new AbortController();
			ni.value = !0, ri.value = null;
			try {
				let r = await li().searchByMarker(e, t, 30, 20, n.signal);
				ti.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ri.value = T("player.similarFailed"), ti.value = [];
			} finally {
				ai === n && (ni.value = !1);
			}
		}
		function di() {
			ai?.abort(), ei.value = !1, ti.value = [], ri.value = null, gr.value = null;
		}
		function fi() {
			gr.value !== null && ui(gr.value, _r.value);
		}
		let pi = u(j, null), mi = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, hi = n(() => gr.value ? T(mi[gr.value]) : T("player.similarMedia")), gi = n(() => x.upNext);
		function _i() {
			q.value = mu(m.streamUrl, m.media.path), Y(), Z.value = x.resumePositionFor(m.media.id) ?? 0, cr.value = !q.value && Z.value > 0, ur = null, gs = !1, as = !1, ns.value = [], ts.value = !1, os = !1, uo.value = -1, ds = null, ir = !1, rn = !1, ga(), la = !1, pa = 0, fa = 0, ia(), dr.value = !1, X.reset(), B.value && (B.value.currentTime = 0), q.value && tr(Z.value), fn(m.media.id);
		}
		function ea(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : ur = n, O.notifyTransportCommand("", "seek", { position: n });
		}
		function ta() {
			ea(Z.value), cr.value = !1, B.value?.play()?.catch(() => {});
		}
		function na() {
			ur = null, ea(0), x.clearResume(m.media.id), cr.value = !1, B.value?.play()?.catch(() => {});
		}
		function ia() {
			hr &&= (clearInterval(hr), void 0);
		}
		function aa() {
			rn || (rn = !0, tn?.finish()), dl(), U.value = !0, x.upNext && (dr.value = !0, C.autoplay && (fr.value = 8, ia(), hr = setInterval(() => {
				--fr.value, fr.value <= 0 && (ia(), oa());
			}, 1e3)));
		}
		function oa() {
			ia(), dr.value = !1;
			let e = x.next(m.streamUrlFor);
			e && _("play-next", e);
		}
		function sa() {
			ia(), dr.value = !1;
		}
		function ca() {
			if (q.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) && (ma(), ga(), q.value = !0, tr(e?.currentTime ?? 0));
		}
		let la = !1, ua = null, fa = 0, pa = 0;
		function ma() {
			if (la) return;
			la = !0;
			let e = m.media?.id;
			e != null && e !== "" && li().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, gu({ videoCodec: st.value })).catch(() => {});
		}
		function ha() {
			if (ua !== null || la || q.value) return;
			let e = B.value;
			e && (fa = Date.now(), pa = e.currentTime, ua = setTimeout(() => {
				ua = null;
				let e = B.value;
				e && !q.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), fa, e.currentTime, pa) && (ma(), q.value = !0, tr(e.currentTime));
			}, hu));
		}
		function ga() {
			ua !== null && (clearTimeout(ua), ua = null);
		}
		let _a = y([]), eo = y([]), to = y(-1), no = y(!1), ro = n(() => X.state.value === "ready" && X.audioTracks.value.length > 0), io = n(() => X.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), lo = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), uo = y(-1), fo = n(() => !ro.value && !q.value && eo.value.length === 0 && lo.value.length > 1), po = n(() => eo.value.length > 0 ? !1 : X.state.value === "ready" ? !ro.value && X.hasAudio.value : !q.value && !fo.value && lo.value.length === 1), mo = n(() => ro.value ? io.value : fo.value ? lo.value : eo.value.length > 0 ? eo.value : po.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : eo.value), ho = n(() => {
			if (ro.value) return X.currentAudioTrack.value;
			if (fo.value) {
				if (uo.value >= 0) return uo.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return eo.value.length === 0 && po.value ? 0 : to.value;
		}), go = y(!1), _o = x.subtitleLang, es = n(() => {
			let e = m.apiBase ?? "", t = q.value ? X.subtitleTracks.value : r_(e, m.playbackSubtitleTracks ?? []);
			if (ns.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = r_(e, ns.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), ts = y(!1), ns = y([]), rs = n(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(C.defaultSubtitleLang), t(C.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function is(e) {
			let t = e.url.split("?")[0];
			ns.value.some((e) => e.url.split("?")[0] === t) || (ns.value = [...ns.value, e]);
		}
		let as = !1, os = !1;
		function ss() {
			if (as) return;
			if (C.subtitlePreferenceSet) {
				as = !0;
				return;
			}
			let e = es.value.find((e) => e.default);
			if (!e) return;
			let t = _a.value.find((t) => t.language === (e.language || e.label));
			t && (x.setSubtitle(t.language), _o = t.language, as = !0);
		}
		function cs() {
			if (os) return;
			let e = C.defaultAudioLang;
			if (!e) return;
			let t = mo.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = ho.value;
			r >= 0 && r < t.length || (fs(n), os = !0);
		}
		let ls = n(() => _a.value.some((e) => e.language === x.subtitleLang));
		function us() {
			let e = B.value;
			_a.value = dn(e), eo.value = un(e), to.value = cn(e), ss(), cs();
		}
		let ds = null;
		function fs(e) {
			if (!po.value) {
				if (ro.value) X.setAudioTrack(e);
				else if (fo.value) {
					if (e === ho.value) return;
					uo.value = e, ds = e, q.value = !0, tr(B.value?.currentTime ?? 0);
				} else er(B.value, e), to.value = e;
			}
		}
		E(ro, (e) => {
			if (!e || ds === null) return;
			let t = ds;
			ds = null, t >= 0 && t < X.audioTracks.value.length && X.setAudioTrack(t);
		}), E(es, () => {
			f(() => us());
		}, { deep: !0 });
		let ps = null, ms, hs = n(() => {
			let e = [];
			m.media.year && e.push({ text: String(m.media.year) }), m.media.rating && e.push({
				text: m.media.rating,
				cert: !0
			}), m.media.runtime && e.push({ text: `${m.media.runtime}m` });
			let t = m.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), gs = !1;
		function _s() {
			if (!m.autoplay || gs || cr.value || hn.value) return;
			let e = B.value;
			if (!e || !e.paused) return;
			gs = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (x.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function ec() {
			_s();
		}
		function tc() {
			m.prevEpisode && _("play-episode", m.prevEpisode);
		}
		function nc() {
			m.nextEpisode && _("play-episode", m.nextEpisode);
		}
		function rc() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), ma());
			}) : e.pause());
		}
		function ic(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function ac() {
			if ($ !== null && (clearInterval($), $ = null), nl) {
				nl = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), ha(), O.notifyTransportCommand("", "play");
		}
		function oc() {
			x.pause(), x.setMediaPositionState(), ie.value = !1, O.notifyTransportCommand("", "pause");
		}
		function sc() {
			ie.value = !0, dl(), U.value = !0;
		}
		function cc() {
			ie.value = !1, gl();
		}
		function lc() {
			let e = B.value;
			e && (ua !== null && e.currentTime > pa && ga(), x.updateProgress(e.currentTime, e.duration, ic(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function uc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, ur !== null && (e.currentTime = e.duration ? Math.min(e.duration, ur) : ur, ur = null), x.updateProgress(e.currentTime, e.duration, ic(e)), x.setMediaPositionState(), us());
		}
		function dc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, ic(e));
		}
		function fc() {
			let e = B.value;
			e && (!nl && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
		}
		function pc() {
			let e = B.value;
			e && e.playbackRate !== x.rate && x.setRate(e.playbackRate), x.setMediaPositionState();
		}
		function mc() {
			x.setMediaPositionState();
		}
		function hc() {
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
			se.value = !0, gl();
		}
		function tl() {
			se.value = !1, gl();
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
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval($), $ = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		an({
			playPause: rc,
			seekBy: _c,
			frameStep: (e) => {
				x.playing || Q(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: al,
			toggleCaptions: function() {
				if (ls.value) _o = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = _o && _a.value.some((e) => e.language === _o) ? _o : _a.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: il,
			togglePip: sl,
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
				fe.value?.toggleOpen();
			},
			seekToPercent: (e) => Q(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				W.value = !W.value;
			},
			toggleQuality: () => {
				q.value ? (me.value = !me.value, pe.value?.toggleMenu?.()) : _e.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !W.value && !no.value && !go.value && !et.value && !ts.value && !ei.value && !he.value });
		function il() {
			K.value = !K.value, _("theater", K.value);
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
			e && (e.type === "seekTo" ? ea(e.value) : e.type === "seekBy" && ea(x.position + e.value));
		});
		function al() {
			if (typeof document > "u") return;
			if (!de.value) {
				il();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function ol() {
			oe.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function sl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function cl() {
			le.value = !0;
		}
		function ll() {
			le.value = !1;
		}
		let ul = 0;
		function dl() {
			ms &&= (clearTimeout(ms), void 0);
		}
		function pl(e) {
			ms = setTimeout(ml, e);
		}
		function ml() {
			if (ms = void 0, !x.playing || se.value || ie.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - ul;
			t < e ? pl(e - t) : U.value = !1;
		}
		function hl() {
			dl(), !x.playing || se.value || ie.value || pl(m.idleTimeout ?? 3e3);
		}
		function gl() {
			ul = Date.now(), U.value = !0, hl();
		}
		function _l() {
			ul = Date.now(), U.value && ms !== void 0 || gl();
		}
		function eu(e) {
			en(e) && gl();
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
		E(U, (e) => {
			typeof document < "u" && (iu(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (cr.value = !1, sa(), hl()) : (dl(), ie.value = !1, U.value = !0);
		}), si(B);
		let ou = null;
		g(() => {
			x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", ol), document.addEventListener("keydown", eu), ue.value = document.pictureInPictureEnabled === !0, de.value = document.fullscreenEnabled === !0), ou = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => Q(e),
				onNext: () => oa(),
				onPrevious: () => tc()
			}), ps = B.value?.textTracks ?? null, ps?.addEventListener?.("addtrack", us), ps?.addEventListener?.("removetrack", us), us(), q.value && tr(Z.value), fn(m.media.id);
		}), E(() => m.media, (e) => {
			x.setCurrent(e, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), _i();
		}), E(() => m.media?.id, () => {
			A.hydrate(m.media);
		}), E(() => O.currentSession, (e) => {
			e && (e.state === "playing" ? (B.value?.play()?.catch(() => {}), x.play()) : e.state === "paused" && (B.value?.pause(), x.pause()), O.updateLocalPosition(x.position), Math.abs(O.driftAmount) > 2 && ea(e.playbackPosition));
		});
		let su = null;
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
				}), B.value?.play()?.catch(() => {}), x.play(), O.consumePendingPlayMedia(), su = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			su !== n && (su = n, _("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), h(() => {
			tn?.reportFinal?.(), dl(), ia(), X.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", ol), document.removeEventListener("keydown", eu)), ou?.(), ps?.removeEventListener?.("addtrack", us), ps?.removeEventListener?.("removetrack", us), $ !== null && (clearInterval($), $ = null), ln !== null && (clearTimeout(ln), ln = null), ga(), ai?.abort();
		}), (n, l) => (v(), a("div", {
			ref_key: "containerRef",
			ref: H,
			class: p(["player", {
				"is-chrome-hidden": !U.value,
				"is-theater": K.value
			}]),
			"data-player-surface": "",
			onPointermove: _l,
			onPointerdown: gl,
			onFocusin: gl
		}, [c(au, {
			video: B.value,
			enabled: w(C).atmosphere,
			playing: w(x).playing,
			"reduced-motion": w(C).effectiveReducedMotion,
			intensity: ot.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), o("div", i_, [
			o("video", {
				ref_key: "videoRef",
				ref: B,
				class: "player__video",
				src: mn.value,
				poster: w(d)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: ac,
				onPause: oc,
				onTimeupdate: lc,
				onLoadedmetadata: uc,
				onCanplay: ec,
				onWaiting: sc,
				onStalled: sc,
				onPlaying: cc,
				onProgress: dc,
				onVolumechange: fc,
				onRatechange: pc,
				onSeeked: mc,
				onDurationchange: hc,
				onEnded: aa,
				onError: ca,
				onEnterpictureinpicture: cl,
				onLeavepictureinpicture: ll,
				onClick: rc
			}, [(v(!0), a(e, null, b(es.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, o_))), 128))], 40, a_),
			l[21] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[22] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			ie.value ? (v(), a("div", s_, [c(lr, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", c_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", l_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(J, { name: "arrow-left" })], 8, u_), o("div", d_, [
				o("p", f_, S(w(T)("player.nowPlaying")), 1),
				o("h2", p_, S(t.media.name), 1),
				o("div", m_, [(v(!0), a(e, null, b(hs.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", h_, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			hn.value ? i("", !0) : (v(), a("div", g_, [
				U.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => _c(-10), ["stop"])
				}, [c(J, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, __)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(rc, ["stop"])
				}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, e1),
				U.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => _c(10), ["stop"])
				}, [c(J, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, t1)) : i("", !0)
			])),
			c(co, {
				video: B.value,
				language: w(x).subtitleLang,
				"style-config": w(C).captionStyle,
				lifted: U.value,
				"controls-root": te.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			hn.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: te,
				class: "player__controls",
				onClick: l[10] ||= k(() => {}, ["stop"])
			}, [
				c(pt, {
					position: re.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": pn.value,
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
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(um, {
					key: 0,
					position: re.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: Q,
					onSimilar: ii
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", n1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: tc
					}, [c(J, { name: "skip-back" })], 8, r1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: rc
					}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, i1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: nc
					}, [c(J, { name: "skip-forward" })], 8, a1)) : i("", !0),
					o("span", o1, [
						s(S(w(ft)(re.value)), 1),
						l[19] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(ft)(w(x).duration)), 1)
					]),
					l[20] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(J, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, s1),
					c(ae, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(ht),
					c(oo),
					c(so, {
						ref_key: "qualityMenuRef",
						ref: pe,
						open: me.value,
						"onUpdate:open": l[3] ||= (e) => me.value = e,
						levels: w(X).levels.value,
						variants: w(X).variants.value,
						"current-level": w(X).currentLevel.value,
						"auto-enabled": w(X).autoEnabled.value,
						"active-height": w(X).activeLevelHeight.value,
						onSelect: rr
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					q.value ? i("", !0) : (v(), a("span", {
						key: 2,
						class: "player__direct-badge",
						title: w(T)("player.qualityDirectStream")
					}, S(w(T)("player.directStream")), 9, c1)),
					c(gc, {
						open: no.value,
						"onUpdate:open": l[4] ||= (e) => no.value = e,
						tracks: _a.value,
						"audio-tracks": mo.value,
						"active-audio": ho.value,
						onSelectAudio: fs,
						onAddSubtitles: l[5] ||= (e) => ts.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					c(nm, {
						open: go.value,
						"onUpdate:open": l[6] ||= (e) => go.value = e,
						chapters: t.chapters ?? [],
						onSeek: Q
					}, null, 8, ["open", "chapters"]),
					c(hm, {
						ref_key: "sleepTimerRef",
						ref: fe,
						"on-expire": rl
					}, null, 512),
					c(cg, {
						open: he.value,
						"onUpdate:open": l[7] ||= (e) => he.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": ge.value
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
						onClick: l[8] ||= (e) => et.value = !0
					}, [c(J, { name: "user" })], 10, l1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[9] ||= (e) => W.value = !0
					}, [c(J, { name: "info" })], 8, u1),
					ue.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": le.value }]),
						"aria-label": le.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": le.value,
						onClick: sl
					}, [c(J, { name: "pip" })], 10, d1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": K.value }]),
						"aria-label": K.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": K.value,
						onClick: il
					}, [c(J, { name: "theater" })], 10, f1),
					de.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": oe.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: al
					}, [c(J, { name: oe.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, p1)) : i("", !0)
				])
			], 512)),
			hn.value ? i("", !0) : (v(), r(tp, {
				key: 3,
				position: re.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: Q
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			hn.value ? i("", !0) : (v(), r(sp, {
				key: 4,
				position: re.value,
				markers: t.markers,
				onSkip: Q
			}, null, 8, ["position", "markers"])),
			cr.value && !hn.value ? (v(), r(uu, {
				key: 5,
				seconds: Z.value,
				onResume: ta,
				onRestart: na
			}, null, 8, ["seconds"])) : i("", !0),
			dr.value && gi.value && !hn.value ? (v(), r(of, {
				key: 6,
				media: gi.value,
				remaining: fr.value,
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
			c(sr, {
				modelValue: ei.value,
				"onUpdate:modelValue": l[11] ||= (e) => ei.value = e,
				title: hi.value,
				size: "lg",
				onClose: di
			}, {
				default: D(() => [o("div", m1, [ni.value ? (v(), a("div", h1, [c(lr, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : ri.value ? (v(), a("div", g1, [
					c(J, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", _1, S(ri.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: fi
					}, S(w(T)("common.retry")), 1)
				])) : !ni.value && ti.value.length === 0 ? (v(), a("div", e0, [
					c(J, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", t0, S(w(T)("player.similarEmpty")), 1),
					o("p", n0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", r0, [(v(!0), a(e, null, b(ti.value, (e) => (v(), a("li", {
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
				}, [o("span", a0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, o0)) : (v(), a("span", s0, [c(J, { name: "film" })]))]), o("span", c0, [o("span", l0, S(e.name), 1), e.year ? (v(), a("span", u0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", d0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, i0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			gn.value ? (v(), r(ep, {
				key: 7,
				title: t.media.name,
				progress: w(X).progress.value,
				onBack: l[12] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			_n.value ? (v(), r(ff, {
				key: 8,
				title: t.media.name,
				onBack: l[13] ||= (e) => _("back"),
				onRetry: nr
			}, null, 8, ["title"])) : i("", !0),
			w(O).isInRoom ? (v(), r(ce, {
				key: 9,
				position: re.value,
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
			w(O).isInRoom ? (v(), r(n_, { key: 10 })) : i("", !0),
			c(mr, {
				modelValue: et.value,
				"onUpdate:modelValue": l[16] ||= (e) => et.value = e,
				onJoined: it
			}, null, 8, ["modelValue"]),
			c(ao, {
				open: W.value,
				shortcuts: w(G),
				onClose: l[17] ||= (e) => W.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(fl, {
				open: ts.value,
				"onUpdate:open": l[18] ||= (e) => ts.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": rs.value,
				onAdded: is
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-092962fe"]]), p0 = "blur(3px) saturate(1.35)";
async function m0(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = p0), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var h0 = { class: "player-page__stage" }, g0 = ["aria-label"], _0 = { class: "player-page__blocking-error" }, ev = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = ee(), k = ne(), j = he(), F = y(null), B = y(""), te = y(null), ae = y([]), oe = y(null), se = y(null), W = y([]), ce = y([]), G = y(!0), K = y(null), le = y(!1), ue = y(null), de = y(!1), fe = y(null), pe = y(null), me = n(() => String(b.params.id ?? ""));
		ni(() => F.value?.name);
		let ge = n(() => d(F.value?.poster_url) || ""), tt = y(null);
		E(ge, (e) => {
			if (tt.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			m0(e, document, t).then((t) => {
				ge.value === e && (tt.value = t);
			});
		}, { immediate: !0 });
		let nt = n(() => {
			let e = tt.value ?? ge.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), rt = null, it = !1, at = !1, ot = 0;
		function q(e) {
			return it || e.generation !== ot;
		}
		function st(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function ct(e) {
			let t = _.value || l.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function lt(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function ut(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function dt(e, t, n) {
			let r = () => q(n), i = t.genres?.[0];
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
				if (r() || st(e)) return;
				O.setQueue([]);
			}
		}
		async function J(e, t, n) {
			let r = H(l.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function Y(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function ft(e, t) {
			fe.value = _r(e, t), pe.value = ei(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function pt(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function mt(e, n, r) {
			if (fe.value = null, pe.value = null, !ut(n)) return;
			let i = pt(n.id);
			if (i) {
				ft(i, n.id);
				return;
			}
			let a = () => q(r);
			try {
				let i = await Y(e, n, r.controller?.signal);
				if (a()) return;
				let o = await J(e, i.id, r.controller?.signal);
				if (a()) return;
				if (gr(o)) {
					let t = o.filter((e) => e.type === "season"), n = await Promise.all(t.map((t) => J(e, t.id, r.controller?.signal).catch(() => [])));
					if (a()) return;
					o = [...o.filter((e) => e.type !== "season"), ...n.flat()];
				}
				let s = hr(o);
				s.length && t.set(i.id, s), ft(s, n.id);
			} catch (e) {
				if (a() || st(e)) return;
				fe.value = null, pe.value = null;
			}
		}
		async function ht() {
			let e = me.value;
			rt?.abort(), rt = typeof AbortController < "u" ? new AbortController() : null, ot += 1;
			let t = {
				generation: ot,
				controller: rt
			};
			if (at = !1, G.value = !0, K.value = null, ae.value = [], oe.value = null, se.value = null, W.value = [], ce.value = [], fe.value = null, pe.value = null, O.hideMiniPlayer(), !e) {
				K.value = C("common.missingMediaId"), G.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			n.get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, void 0, t.controller?.signal).then((e) => {
				q(t) || (ae.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), oe.value = lt(e?.intro_marker), se.value = lt(e?.outro_marker), W.value = _u(e?.audio_tracks), ce.value = mi(e?.subtitle_tracks));
			}).catch(() => null);
			let r = re(e), i = Date.now(), a;
			if (r && ie(r, i)) gt(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (q(t) || st(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = et(e.body, T?.locale);
						if (t !== null) {
							ue.value = t, de.value = !0, G.value = !1;
							return;
						}
					}
					if (r) {
						gt(n, r.item, t);
						return;
					}
					K.value = _e(e, T?.locale), G.value = !1;
					return;
				}
				if (!q(t)) {
					if (a) U(e, a, i), gt(n, a, t);
					else {
						if (r) {
							gt(n, r.item, t);
							return;
						}
						K.value = C("player.transcodeBodyUntitled"), G.value = !1;
					}
				}
			}
		}
		async function gt(e, t, n) {
			F.value = t, k.hydrate(t), B.value = ct(t), G.value = !1, ut(t) && (await mt(e, t, n), q(n) || pe.value) || dt(e, t, n);
		}
		function _t(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
			}(t) || at || it) return;
			at = !0, e.stopPropagation();
			let n = me.value;
			(async () => {
				try {
					let e = await new I({ baseUrl: l.value }).get(`/api/v1/media/${encodeURIComponent(n)}`);
					if (it || me.value !== n || !e || !e.item) throw Error("stream re-resolve unavailable");
					B.value = ct(e.item);
				} catch {
					if (await f(), it) return;
					let e = te.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			ht(), te.value?.addEventListener("error", _t, !0);
		}), E(me, ht), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			it = !0, te.value?.removeEventListener("error", _t, !0), rt?.abort(), rt = null, j.reset();
		});
		function en() {
			x?.back();
		}
		function tn(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function nn(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function rn(e) {
			le.value = e, j.setTheaterActive(e);
		}
		function an() {
			de.value = !1, en();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: te,
			class: p(["player-page", { "is-theater": le.value }])
		}, [
			nt.value && !G.value && !K.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": tt.value }]),
				style: m(nt.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", h0, [G.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(ti, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, g0)) : K.value ? (v(), r(dr, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: K.value
			}, {
				actions: D(() => [c(Z, {
					variant: "solid",
					onClick: ht
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(Z, {
					variant: "ghost",
					onClick: en
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : F.value ? (v(), r(f0, {
				key: 2,
				media: F.value,
				"stream-url": B.value,
				"stream-url-for": ct,
				"api-base": w(l),
				chapters: ae.value,
				"intro-marker": oe.value,
				"outro-marker": se.value,
				"playback-audio-tracks": W.value,
				"playback-subtitle-tracks": ce.value,
				"prev-episode": fe.value,
				"next-episode": pe.value,
				autoplay: !0,
				onBack: en,
				onPlayNext: tn,
				onPlayEpisode: nn,
				onTheater: rn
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
			c(sr, {
				modelValue: de.value,
				"onUpdate:modelValue": t[0] ||= (e) => de.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(Z, {
					variant: "solid",
					onClick: an
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", _0, S(ue.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-19aaaa66"]]);
export { ev as default };

//# sourceMappingURL=PlayerPage-CnmXmTO2.js.map