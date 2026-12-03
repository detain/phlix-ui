import { M as e, o as t, t as n } from "./client-BWfrGOLT.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-D92xJDuV.js";
import { n as d, t as f } from "./ThumbRating-DvS2-ZxU.js";
import { n as p, r as m, t as h } from "./SyncPlayControls-DsR7-j-G.js";
import { n as g, r as _ } from "./playerErrors-DGlZkH3f.js";
import { a as v, c as y, d as b, f as x, g as S, h as C, l as w, m as T, o as E, p as D, s as ee } from "./usePreferencesStore-DsvUnnJJ.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { d as O, f as k } from "./messages-Ca6dwCDv.js";
import { n as ne, r as A, t as re } from "./Scrubber-Qeq29NP4.js";
import { t as j } from "./IconButton-V5CNsbhk.js";
import { i as ie } from "./useFocusTrap-BqEcSVwv.js";
import { i as ae, n as M, o as oe, r as N, s as se, t as ce } from "./shortcuts-CF1at6o3.js";
import { t as le } from "./Slider-Qa4DyZ-W.js";
import { t as P } from "./Select-DOecifi6.js";
import { _ as ue, a as de, c as fe, d as pe, f as me, g as he, h as ge, i as _e, l as ve, m as ye, n as be, o as xe, p as Se, r as Ce, s as we, t as Te, u as Ee, v as F } from "./captions-Dv31DHSE.js";
import { t as De } from "./Modal-DLTjSKBY.js";
import { t as Oe } from "./Button-Cw7aBDq5.js";
import { t as ke } from "./Chip-35-nqvHE.js";
import { t as Ae } from "./Spinner-Ddx9twB8.js";
import { t as je } from "./Badge-DFbUExY4.js";
import { t as Me } from "./EmptyState-Cz57Fqfn.js";
import { t as Ne } from "./useSyncPlayStore-DSQF64f_.js";
import { t as Pe } from "./SyncPlayModal-mKrkTUSa.js";
import { n as Fe, o as Ie, r as Le, t as Re } from "./episode-order-DBEVgrOE.js";
import { t as I } from "./Skeleton-D_aTkTGr.js";
import { i as ze } from "./usePageTitle-j6j9gAmo.js";
import { n as Be, r as Ve, t as He } from "./useMediaItemCache-C1fOC7Fu.js";
import { Fragment as L, Transition as Ue, computed as R, createBlock as z, createCommentVNode as B, createElementBlock as V, createElementVNode as H, createTextVNode as U, createVNode as W, defineComponent as G, inject as We, mergeModels as Ge, nextTick as Ke, normalizeClass as K, normalizeStyle as qe, onBeforeUnmount as Je, onMounted as Ye, onScopeDispose as Xe, openBlock as q, ref as J, renderList as Y, shallowRef as Ze, toDisplayString as X, toRef as Qe, unref as Z, useModel as $e, watch as Q, withCtx as $, withKeys as et, withModifiers as tt } from "vue";
import { onBeforeRouteLeave as nt, routerKey as rt, useRoute as it, useRouter as at } from "vue-router";
// src/composables/useLoudnessNormalization.ts
var ot = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function st(e) {
	return e ? {
		mode: "client-compressor",
		source: "preferences",
		...ot
	} : null;
}
function ct(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function lt() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function ut(e, t, n) {
	let r = n ?? lt();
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
function dt(e) {
	let t = v(), n = Ze("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!ct(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = st(!0);
				if (t === null) return;
				if (r = ut(e, t), r === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return Q([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), Xe(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// src/components/player/transcode.ts
var ft = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function pt(e, t) {
	return typeof e == "string" && ft.has(e) ? e : t;
}
var mt = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function ht(e, t = "") {
	return typeof e == "string" ? e : t;
}
function gt(e) {
	return e === !0 || e === "true" || e === 1;
}
function _t(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function vt(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = ht(e.url ?? e.src);
		r !== "" && t.push({
			index: _t(e.index),
			language: ht(e.language ?? e.lang ?? e.srclang),
			label: ht(e.label),
			default: gt(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function yt(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = _t(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: ht(e.id),
			label: ht(e.label),
			height: r,
			width: _t(e.width),
			bitrate: _t(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function bt(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var xt = .7, St = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], Ct = 1e7, wt = "mobile-low";
function Tt(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * xt;
}
function Et(e) {
	let t = Tt(e);
	if (t === void 0 || t >= Ct) return;
	let n = wt;
	for (let [e, r] of St) r <= t && (n = e);
	return n;
}
function Dt(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function Ot(e) {
	let t = e ?? {};
	return {
		jobId: ht(t.job_id ?? t.jobId),
		masterUrl: ht(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: pt(t.status, "running"),
		reused: gt(t.reused),
		subtitles: vt(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: yt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function kt(e) {
	let t = e ?? {};
	return {
		jobId: ht(t.job_id ?? t.jobId),
		status: pt(t.status, "running"),
		playlistReady: gt(t.playlist_ready ?? t.playlistReady),
		progress: _t(t.progress),
		masterUrl: ht(t.master_url ?? t.masterUrl),
		subtitles: vt(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: yt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function At(e) {
	return e.playlistReady || e.status === "completed";
}
function jt(e) {
	return mt.has(e);
}
function Mt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var Nt = "_master.m3u8";
function Pt(e) {
	let t = J("idle"), r = J(0), i = J([]), a = J([]), o = J(-1), s = J(!0), c = J(null), u = J(null), d = J([]), f = J(-1), p = J(!1), h = J(null), g = J(null);
	function _(e) {
		if (!A) return;
		a.value = A.levels, o.value = A.getCurrentLevel(), s.value = A.autoLevelEnabled;
		let t = e ?? A.getCurrentLevel(), n = t >= 0 ? a.value.find((e) => e.index === t) : void 0;
		c.value = n ? n.height : null;
	}
	function v() {
		a.value = [], o.value = -1, s.value = !0, c.value = null, u.value = null;
	}
	function y(e) {
		A && (d.value = A.audioTracks, f.value = e ?? A.getCurrentAudioTrack());
	}
	function b() {
		A && (p.value = A.hasAudio());
	}
	function x() {
		d.value = [], f.value = -1, p.value = !1;
	}
	function S(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: Mt(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: Mt(n, e.playlistUrl) } : {}
		}));
		M = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: Mt(n, e.url)
		}));
	}
	let w = e.attach ?? m, T = e.pollIntervalMs ?? 1e3, E = e.maxWaitMs ?? 12e4, D = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), ee = Math.max(1, Math.ceil(E / Math.max(1, T))), te = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? Ft, ne = e.probeRungPlaylist ?? ((e) => zt(e, k)), A = null, re = null, j = null, ie = null, ae = !1, M = [], oe = 0, N = null, se = 0;
	function ce() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function le(n, a, o, s) {
		pe(), ae = !1;
		let c = ++se, u = () => ae || c !== se;
		N = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = ce(), c = Ot(await i.post(bt(a, o), void 0, N.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), h.value = c.jobId, g.value = Mt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < ee; e++) {
				let e;
				try {
					e = await i.get(Dt(c.jobId), void 0, N.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= te) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await D(O * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = kt(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), jt(t.status)) throw Error(`transcode ${t.status}`);
				if (At(t)) {
					d = !0;
					break;
				}
				if (await D(T), u()) return;
			}
			if (!d) throw Error("transcode timed out");
			let p = await w(n, g.value, {
				getToken: k,
				hlsConfig: e.hlsConfig,
				startPosition: s,
				onReady: () => {
					_(), y(), b();
				},
				onError: () => {
					u() || (t.value = "error");
				}
			});
			if (u()) {
				try {
					p.destroy();
				} catch {}
				return;
			}
			A = p, re = A.onLevelSwitched((e) => _(e)), j = A.onAudioTrackSwitched((e) => y(e)), ie = A.onLevelLoaded(() => {
				y(), b();
			}), _(), y(), b();
			try {
				let e = l();
				e.hlsMasterUrl = g.value;
			} catch {}
			t.value = "ready";
		} catch {
			u() || (t.value = "error");
		}
	}
	function P(e) {
		A && (A.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function ue(e) {
		A && (A.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		A && (A.setAudioTrack(e), y());
	}
	function fe(e) {
		if (!A || !g.value) return;
		let t = M.find((t) => t.id === e), n = t?.playlistUrl ?? Lt(g.value, e), r = t?.url ?? Rt(g.value, e), i = ++oe;
		(async () => {
			let e;
			try {
				e = await ne(n);
			} catch {
				e = "unknown";
			}
			!ae && i === oe && A && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), A.loadSource(r)) : A.loadSource(n), v());
		})();
	}
	function pe() {
		if (ae = !0, oe++, N &&= (N.abort(), null), re) {
			try {
				re();
			} catch {}
			re = null;
		}
		if (j) {
			try {
				j();
			} catch {}
			j = null;
		}
		if (ie) {
			try {
				ie();
			} catch {}
			ie = null;
		}
		if (A) {
			try {
				A.destroy();
			} catch {}
			A = null;
		}
		M = [], h.value = null, g.value = null;
	}
	function me() {
		pe(), t.value = "idle", r.value = 0, i.value = [], v(), x();
		try {
			l().hlsMasterUrl = "";
		} catch {}
	}
	return {
		state: t,
		progress: r,
		subtitleTracks: i,
		levels: a,
		currentLevel: o,
		autoEnabled: s,
		activeLevelHeight: c,
		variants: u,
		audioTracks: d,
		currentAudioTrack: f,
		hasAudio: p,
		setLevel: P,
		setNextLevel: ue,
		setAudioTrack: de,
		jobId: h,
		masterUrl: g,
		loadVariantPlaylist: fe,
		start: le,
		cleanup: pe,
		reset: me
	};
}
function Ft() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function It(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function Lt(e, t) {
	let [n, r] = It(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${Nt}${r}`;
}
function Rt(e, t) {
	let [n, r] = It(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function zt(e, t) {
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
var Bt = ["aria-label"], Vt = { class: "shortcuts__head" }, Ht = { class: "shortcuts__title" }, Ut = { class: "shortcuts__grid" }, Wt = { class: "shortcuts__keys" }, Gt = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Kt = {
	key: 1,
	class: "shortcuts__key"
}, qt = { class: "shortcuts__label" }, Jt = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => N }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = J(null);
		return ie(o, Qe(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (q(), V("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= tt((e) => r("close"), ["self"])
		}, [H("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [H("div", Vt, [H("h3", Ht, X(Z(i)("player.keyboard")), 1), W(j, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), H("ul", Ut, [(q(!0), V(L, null, Y(e.shortcuts, (e) => (q(), V("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [H("span", Wt, [(q(!0), V(L, null, Y(e.keys, (e, t) => (q(), V(L, { key: t }, [e === "–" ? (q(), V("span", Gt, "–")) : (q(), V("kbd", Kt, [Z(ce)[e] ? (q(), z(O, {
			key: 0,
			name: Z(ce)[e],
			label: Z(M)[e] ?? e
		}, null, 8, ["name", "label"])) : (q(), V(L, { key: 1 }, [U(X(e), 1)], 64))]))], 64))), 128))]), H("span", qt, X(e.label), 1)]))), 128))])], 8, Bt)])) : B("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), Yt = { class: "volume" }, Xt = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = v(), { t: r } = a(), i = R(() => t.muted ? 0 : t.volume), o = R(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Q(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (q(), V("div", Yt, [W(j, {
			name: o.value,
			label: Z(t).muted ? Z(r)("player.unmute") : Z(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => Z(t).toggleMute()
		}, null, 8, ["name", "label"]), W(le, {
			class: "volume__slider",
			"model-value": i.value,
			min: 0,
			max: 1,
			step: .05,
			label: Z(r)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]), Zt = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
		], n = l(), { t: r } = a(), i = R(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function o(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (q(), z(P, {
			class: "speed-menu",
			tone: "glass",
			"model-value": Z(n).rate,
			options: i.value,
			label: Z(r)("player.playbackSpeed"),
			"onUpdate:modelValue": o
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), Qt = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "QualityMenu",
	props: /*@__PURE__*/ Ge({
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
	emits: /*@__PURE__*/ Ge(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, i = $e(e, "open"), o = J(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = v(), { t: f } = a(), p = R(() => C(r.levels)), m = R(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = D(i.height);
				e.has(a) || n && y(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: T(i.height)
				}));
			}
			return t;
		}), h = R(() => p.value.length >= 2 ? p.value : m.value), g = R(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = R(() => w(r.levels, g.value)), b = R(() => g.value && _.value >= 0 ? {
			value: ee,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), S = R(() => h.value.length >= 2), te = R(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: T(r.activeHeight) })), O = R(() => [
			{
				value: E,
				label: te.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), k = R(() => r.autoEnabled ? E : b.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? ee : x(r.levels, r.currentLevel));
		function ne(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : y(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => S.value || i.value ? (q(), z(P, {
			key: 0,
			ref_key: "selectRef",
			ref: o,
			class: "quality-menu",
			tone: "glass",
			"model-value": k.value,
			options: O.value,
			label: Z(f)("player.quality"),
			open: i.value,
			"onUpdate:open": t[0] ||= (e) => i.value = e,
			"onUpdate:modelValue": ne
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : B("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]), $t = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(e, { expose: t }) {
		let n = e, r = l(), i = R(() => r.subtitleOffset + r.audioOffset), a = J([]), o = J(0), s = R(() => n.lifted ? o.value : 0), c = R(() => ({
			...ve(n.styleConfig),
			"--phlix-sub-offset": `${s.value}px`
		})), u = null;
		function d() {
			let e = n.controlsRoot;
			o.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function f() {
			u?.disconnect(), u = null;
		}
		function p() {
			f(), d();
			let e = n.controlsRoot;
			e && typeof ResizeObserver < "u" && (u = new ResizeObserver(() => d()), u.observe(e));
		}
		Q(() => n.controlsRoot, p, { immediate: !0 }), Je(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return ye(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return ye(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return ge(m, fe(t, i.value));
		}
		let v = null;
		function y() {
			a.value = _();
		}
		function b() {
			v?.removeEventListener?.("timeupdate", y), v = null;
		}
		function x() {
			let e = n.video, t = i.value !== 0 && !!m && !!e && typeof e.addEventListener == "function";
			t && e && v !== e ? (b(), e.addEventListener("timeupdate", y), v = e) : !t && v && b(), a.value = _();
		}
		function S() {
			a.value = _();
		}
		function C() {
			g != null && (clearTimeout(g), g = null);
		}
		function w() {
			C(), g = setTimeout(() => {
				if (g = null, !m) return;
				we(n.video, n.language);
				let e = _();
				e.length && (a.value = e);
			}, 0);
		}
		function T() {
			C(), b(), m?.removeEventListener("cuechange", S), h?.removeEventListener("load", S), m = null, h = null;
		}
		function E(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		function D() {
			T(), we(n.video, n.language);
			let e = he(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = E(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Q(() => [n.video, n.language], D, { immediate: !0 }), Q(i, x), Je(T), t({ lines: a }), (t, n) => a.value.length ? (q(), V("div", {
			key: 0,
			class: K(["player__captions", { "is-lifted": e.lifted }]),
			style: qe(c.value)
		}, [(q(!0), V(L, null, Y(a.value, (e, t) => (q(), V("p", {
			key: t,
			class: "player__caption-line"
		}, X(e), 1))), 128))], 6)) : B("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), en = ["aria-label", "aria-expanded"], tn = ["aria-label"], nn = { class: "capmenu__head" }, rn = { class: "capmenu__title" }, an = ["aria-label"], on = ["aria-checked", "tabindex"], sn = { class: "capmenu__check" }, cn = { class: "capmenu__optlabel" }, ln = [
	"aria-checked",
	"tabindex",
	"onClick"
], un = { class: "capmenu__check" }, dn = { class: "capmenu__optlabel" }, fn = { class: "capmenu__check" }, pn = { class: "capmenu__optlabel" }, mn = { class: "capmenu__title capmenu__title--sub" }, hn = ["aria-label"], gn = [
	"aria-checked",
	"tabindex",
	"onClick"
], _n = { class: "capmenu__check" }, vn = { class: "capmenu__optlabel" }, yn = { class: "capmenu__field" }, bn = { class: "capmenu__fieldlabel" }, xn = ["aria-label"], Sn = ["aria-label"], Cn = { class: "capmenu__stepvalue" }, wn = ["aria-label"], Tn = ["aria-label", "disabled"], En = { class: "capmenu__field" }, Dn = { class: "capmenu__fieldlabel" }, On = ["aria-label"], kn = ["aria-label"], An = { class: "capmenu__stepvalue" }, jn = ["aria-label"], Mn = ["aria-label", "disabled"], Nn = { class: "capmenu__title capmenu__title--sub" }, Pn = { class: "capmenu__style" }, Fn = { class: "capmenu__field" }, In = { class: "capmenu__fieldlabel" }, Ln = { class: "capmenu__field" }, Rn = { class: "capmenu__fieldlabel" }, zn = { class: "capmenu__field" }, Bn = { class: "capmenu__fieldlabel" }, Vn = { class: "capmenu__field" }, Hn = { class: "capmenu__fieldlabel" }, Un = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
	setup(e, { emit: t }) {
		let n = e, r = t, i = l(), o = v(), { t: s } = a(), c = We("phlixConfig", null), d = R(() => c?.locale ?? null), f = R(() => Se(_e, s)), p = R(() => Se(be, s)), m = R(() => Se(Te, s)), h = R(() => Se(Ce, s)), g = J(null), _ = J(null), y = R(() => i.subtitleLang), b = R(() => n.tracks.some((e) => F(e) === y.value)), x = R(() => b.value ? "captions" : "captions-off"), S = R(() => b.value ? n.tracks.findIndex((e) => F(e) === y.value) + 1 : 0), C = R(() => n.activeAudio >= 0 ? n.activeAudio : 0);
		function w(e) {
			r("update:open", e);
		}
		function T() {
			w(!1);
		}
		function E(e) {
			i.setSubtitle(e), o.defaultSubtitleLang = e, o.subtitlePreferenceSet = !0;
		}
		function D(e) {
			r("select-audio", e);
		}
		function ee() {
			r("add-subtitles"), T();
		}
		function te(e, t, n) {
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
		function k(e) {
			let t = te(e, n.tracks.length + 1, S.value);
			t !== null && E(t === 0 ? null : F(n.tracks[t - 1]));
		}
		function ne(e) {
			let t = te(e, n.audioTracks.length, C.value);
			t !== null && D(n.audioTracks[t].index);
		}
		function A(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function re(e) {
			o.captionStyle = {
				...o.captionStyle,
				textColor: String(e)
			};
		}
		function ae(e) {
			o.captionStyle = {
				...o.captionStyle,
				background: e
			};
		}
		function M(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function oe(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function N(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function se() {
			i.setSubtitleOffset(0);
		}
		function ce() {
			i.setAudioOffset(0);
		}
		function le(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		ie(_, Qe(n, "open"), {
			lockScroll: !1,
			onEscape: () => (T(), !0)
		});
		function de(e) {
			g.value && !g.value.contains(e.target) && T();
		}
		return Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", de, !0) : document.removeEventListener("pointerdown", de, !0));
		}, { immediate: !0 }), Je(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", de, !0);
		}), (t, n) => (q(), V("div", {
			ref_key: "rootEl",
			ref: g,
			class: "capmenu"
		}, [H("button", {
			type: "button",
			class: K(["capmenu__btn", { "is-active": b.value }]),
			"aria-label": b.value ? Z(s)("player.captionsOn") : Z(s)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: n[0] ||= (t) => w(!e.open)
		}, [W(O, { name: x.value }, null, 8, ["name"])], 10, en), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			H("div", nn, [H("h3", rn, X(Z(s)("player.subtitles")), 1), W(j, {
				name: "x",
				label: Z(s)("common.close"),
				size: "sm",
				onClick: T
			}, null, 8, ["label"])]),
			H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.subtitleTrack"),
				onKeydown: k
			}, [H("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !b.value,
				tabindex: S.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => E(null)
			}, [H("span", sn, [b.value ? B("", !0) : (q(), z(O, {
				key: 0,
				name: "check"
			}))]), H("span", cn, X(Z(s)("player.off")), 1)], 8, on), (q(!0), V(L, null, Y(e.tracks, (e, t) => (q(), V("button", {
				key: Z(F)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": y.value === Z(F)(e),
				tabindex: S.value === t + 1 ? 0 : -1,
				onClick: (t) => E(Z(F)(e))
			}, [H("span", un, [y.value === Z(F)(e) ? (q(), z(O, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", dn, X(Z(ue)(e, Z(s), d.value)), 1)], 8, ln))), 128))], 40, an),
			H("button", {
				type: "button",
				class: "capmenu__add",
				onClick: ee
			}, [H("span", fn, [W(O, { name: "plus" })]), H("span", pn, X(Z(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (q(), V(L, { key: 0 }, [H("h3", mn, X(Z(s)("player.audio")), 1), H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.audioTrack"),
				onKeydown: ne
			}, [(q(!0), V(L, null, Y(e.audioTracks, (t) => (q(), V("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: C.value === t.index ? 0 : -1,
				onClick: (e) => D(t.index)
			}, [H("span", _n, [e.activeAudio === t.index ? (q(), z(O, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", vn, X(Z(ue)(t, Z(s), d.value)), 1)], 8, gn))), 128))], 40, hn)], 64)) : B("", !0),
			H("div", yn, [H("span", bn, X(Z(s)("player.subtitleDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.subtitleDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => oe(-1)
				}, "−", 8, Sn),
				H("span", Cn, X(Z(s)("player.delayValue", { offset: le(Z(i).subtitleOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => oe(1)
				}, "+", 8, wn),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => se()
				}, "↺", 8, Tn)
			], 8, xn)]),
			H("div", En, [H("span", Dn, X(Z(s)("player.audioDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.audioDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => N(-1)
				}, "−", 8, kn),
				H("span", An, X(Z(s)("player.delayValue", { offset: le(Z(i).audioOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => N(1)
				}, "+", 8, jn),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).audioOffset === 0,
					onClick: n[7] ||= (e) => ce()
				}, "↺", 8, Mn)
			], 8, On)]),
			H("h3", Nn, X(Z(s)("player.captionStyle")), 1),
			H("div", Pn, [
				H("div", Fn, [H("span", In, X(Z(s)("player.size")), 1), W(P, {
					"model-value": Z(o).captionStyle.size,
					options: f.value,
					label: Z(s)("player.captionSize"),
					"onUpdate:modelValue": A
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Ln, [H("span", Rn, X(Z(s)("player.color")), 1), W(P, {
					"model-value": Z(o).captionStyle.textColor,
					options: p.value,
					label: Z(s)("player.captionColor"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", zn, [H("span", Bn, X(Z(s)("player.background")), 1), W(P, {
					"model-value": Z(o).captionStyle.background,
					options: m.value,
					label: Z(s)("player.captionBackground"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Vn, [H("span", Hn, X(Z(s)("player.edge")), 1), W(P, {
					"model-value": Z(o).captionStyle.edge,
					options: h.value,
					label: Z(s)("player.captionEdge"),
					"onUpdate:modelValue": M
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, tn)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Wn = { class: "subsearch" }, Gn = { class: "subsearch__langs" }, Kn = { class: "subsearch__legend" }, qn = { class: "subsearch__chips" }, Jn = { class: "subsearch__actions" }, Yn = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, Xn = {
	key: 2,
	class: "subsearch__prompt"
}, Zn = {
	key: 3,
	class: "subsearch__list"
}, Qn = { class: "subsearch__meta" }, $n = { class: "subsearch__release" }, er = { class: "subsearch__signals" }, tr = { class: "subsearch__provider" }, nr = ["aria-label"], rr = {
	key: 2,
	class: "subsearch__stat"
}, ir = {
	key: 3,
	class: "subsearch__stat"
}, ar = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
	setup(t, { emit: r }) {
		let i = t, o = r, { t: s } = a(), c = te(), l = We("phlixConfig", null), u = R(() => l?.locale ?? null), d = [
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
		], f = R(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of [...i.preferredLangs, ...d]) {
				let r = (n || "").toLowerCase();
				r && !e.has(r) && (e.add(r), t.push(r));
			}
			return t;
		}), p = J(/* @__PURE__ */ new Set());
		function m() {
			let e = /* @__PURE__ */ new Set();
			for (let t of i.preferredLangs) {
				let n = (t || "").toLowerCase();
				n && e.add(n);
			}
			e.size === 0 && e.add("en"), p.value = e;
		}
		function h(e) {
			let t = new Set(p.value);
			t.has(e) ? t.delete(e) : t.add(e), p.value = t;
		}
		let g = J(!1), _ = J(!1), v = J([]), y = J(/* @__PURE__ */ new Set()), b = J(/* @__PURE__ */ new Set());
		function x(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let S = R(() => [...v.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), C = R(() => p.value.size > 0 && !g.value);
		function w() {
			return i.client ?? new n({ baseUrl: i.apiBase ?? "" });
		}
		async function T() {
			if (C.value) {
				g.value = !0, _.value = !0;
				try {
					v.value = await w().searchSubtitles(i.mediaId, [...p.value]);
				} catch {
					v.value = [], c.error(s("player.subtitleSearchError"));
				} finally {
					g.value = !1;
				}
			}
		}
		function E() {
			o("update:open", !1);
		}
		function D(t) {
			if (t instanceof e) {
				if (t.status === 429) {
					let e = t.body && typeof t.body == "object" ? t.body : {}, n = typeof e.downloadsRemaining == "number" ? e.downloadsRemaining : null, r = typeof e.resetTimeUtc == "string" ? e.resetTimeUtc : null;
					r ? c.warning(s("player.subtitleQuotaReset", { time: ee(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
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
		async function k(e) {
			let t = x(e);
			if (y.value.has(t) || b.value.has(t)) return;
			let n = new Set(y.value);
			n.add(t), y.value = n;
			try {
				let n = vt([(await w().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(b.value);
				r.add(t), b.value = r;
				let a = Ee(e.language, u.value);
				c.success(a ? s("player.subtitleAdded", { language: a }) : s("player.subtitleAddedGeneric")), n && o("added", n);
			} catch (e) {
				D(e);
			} finally {
				let e = new Set(y.value);
				e.delete(t), y.value = e;
			}
		}
		return Q(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, y.value = /* @__PURE__ */ new Set(), b.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (q(), z(De, {
			"model-value": t.open,
			title: Z(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: $(() => [W(Oe, {
				variant: "ghost",
				onClick: E
			}, {
				default: $(() => [U(X(Z(s)("common.close")), 1)]),
				_: 1
			})]),
			default: $(() => [H("div", Wn, [
				H("fieldset", Gn, [H("legend", Kn, X(Z(s)("player.subtitleSearchLanguages")), 1), H("div", qn, [(q(!0), V(L, null, Y(f.value, (e) => (q(), z(ke, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": Z(Ee)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: $(() => [U(X(Z(Ee)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				H("div", Jn, [W(Oe, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: T
				}, {
					default: $(() => [U(X(Z(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (q(), V("div", Yn, [W(Ae, { label: Z(s)("player.subtitleSearching") }, null, 8, ["label"]), H("span", null, X(Z(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (q(), z(Me, {
					key: 1,
					icon: "captions",
					title: Z(s)("player.subtitleSearchEmpty"),
					description: Z(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (q(), V("ul", Zn, [(q(!0), V(L, null, Y(S.value, (e) => (q(), V("li", {
					key: x(e),
					class: "subsearch__item"
				}, [H("div", Qn, [H("p", $n, X(e.releaseName || e.provider), 1), H("div", er, [
					W(je, {
						tone: "neutral",
						size: "sm"
					}, {
						default: $(() => [U(X(Z(Ee)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (q(), z(je, {
						key: 0,
						tone: "info",
						size: "sm",
						label: Z(s)("player.subtitleHearingImpairedFull")
					}, {
						default: $(() => [U(X(Z(s)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : B("", !0),
					H("span", tr, X(e.provider), 1),
					e.rating > 0 ? (q(), V("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": Z(s)("player.subtitleRating", { rating: e.rating })
					}, [W(O, { name: "star" }), U(" " + X(e.rating), 1)], 8, nr)) : B("", !0),
					e.downloadCount > 0 ? (q(), V("span", rr, X(Z(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : B("", !0),
					e.fps ? (q(), V("span", ir, X(Z(s)("player.subtitleFps", { fps: e.fps })), 1)) : B("", !0)
				])]), W(Oe, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": Z(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => k(e)
				}, {
					default: $(() => [U(X(y.value.has(x(e)) ? Z(s)("player.subtitleAdding") : Z(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (q(), V("p", Xn, X(Z(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), or = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function sr(e, t, n, r, i, a, o) {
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
		r: or(d / m),
		g: or(f / m),
		b: or(p / m)
	};
}
function cr(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: sr(e, t, n, 0, 0, r, n),
		right: sr(e, t, n, t - r, 0, t, n),
		center: sr(e, t, n, 0, 0, t, n)
	};
}
function lr({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var ur = (e) => `${Math.round(e * 1e3) / 10}%`;
function dr(e, t = 1) {
	return fr(e, t).map((e) => `radial-gradient(${ur(e.rx)} ${ur(e.ry)} at ${ur(e.cx)} ${ur(e.cy)}, ${lr(e.color, e.alpha)}, transparent ${ur(e.stop)})`).join(", ");
}
function fr(e, t = 1) {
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
function pr(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, lr(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function mr(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function hr(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var gr = ["width", "height"], _r = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
		let n = e, r = J(!1), i = null;
		function a() {
			r.value = hr(i);
		}
		let o = R(() => n.enabled && !n.reducedMotion && !r.value), s = R(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = J(null), l = J(!1), u = J(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				pr(f, fr(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return mr(t, r), !0;
			} catch {
				return p = !0, f = null, d = null, !1;
			}
		}
		let h = null, g = null, _ = !1, v = !1;
		function y() {
			if (_) return g;
			if (v || typeof document > "u") return v = !0, null;
			h = document.createElement("canvas"), h.width = 32, h.height = 18;
			try {
				g = h.getContext("2d", { willReadFrequently: !0 });
			} catch {
				g = null;
			}
			return g ? (_ = !0, g) : (v = !0, null);
		}
		function b() {
			let e = n.video;
			if (!o.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = y();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = cr(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = dr(r));
			} catch {
				v = !0, c.value = null, l.value = !1;
			}
		}
		function x(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let S = null, C = null, w = null, T = 0, E = !1;
		function D(e) {
			C = e, S = e.requestVideoFrameCallback(ee);
		}
		function ee(e) {
			if (!E) return;
			e - T >= 250 && (T = e, b());
			let t = n.video;
			x(t) && D(t);
		}
		function te() {
			if (E || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (E = !0, T = 0, D(e)) : (b(), v || (E = !0, w = setInterval(b, 250)));
		}
		function O() {
			E = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Q(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			O(), e && t && te();
		}, { immediate: !0 }), Ye(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), Je(() => {
			O(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let k = R(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (q(), V("div", {
			class: K(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: qe(o.value ? k.value : void 0),
			"aria-hidden": "true"
		}, [H("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: Z(112),
			height: Z(72),
			"aria-hidden": "true"
		}, null, 8, gr)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), vr = ["aria-label"], yr = { class: "resume__label" }, br = { class: "resume__time numeric" }, xr = { class: "resume__actions" }, Sr = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = R(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (q(), V("div", {
			class: "resume",
			role: "region",
			"aria-label": Z(r)("player.resumePlayback")
		}, [H("p", yr, [
			U(X(i.value[0]), 1),
			H("span", br, X(Z(A)(e.seconds)), 1),
			U(X(i.value[1]), 1)
		]), H("div", xr, [H("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [W(O, { name: "play" }), H("span", null, X(Z(r)("player.resume")), 1)]), H("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [W(O, { name: "rewind" }), H("span", null, X(Z(r)("player.startOver")), 1)])])], 8, vr));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), Cr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], wr = /* @__PURE__ */ new Set([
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
function Tr(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function Er(...e) {
	return e.some((e) => wr.has(Tr(e)));
}
function Dr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function Or(e) {
	return e?.error?.code === 2;
}
function kr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var Ar = 3e4;
function jr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && Rr.get(t) === "hevc";
}
function Mr(e) {
	let t = { forceTranscode: "1" };
	return jr(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Nr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function Pr(e) {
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
var Fr = 2 * Math.PI * 15;
function Ir(e, t, n = Fr) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var Lr = /* @__PURE__ */ new Map([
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
]), Rr = /* @__PURE__ */ new Map([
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
]), zr = /* @__PURE__ */ new Set(["h264"]), Br = /* @__PURE__ */ new Map([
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
function Vr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = Rr.get(t);
	return n === void 0 ? "transcode" : zr.has(n) ? "direct" : "probe";
}
function Hr(e) {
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
var Ur = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function Wr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return Ur.get(t) ?? "video/mp4";
}
function Gr(e, t = "video/mp4") {
	let n = Lr.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function Kr(e, t = "video/mp4") {
	if (!e) return !0;
	let n = Gr(e, t);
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
async function qr(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = Rr.get(n), i = r === void 0 ? void 0 : Br.get(r);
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
async function Jr(e, t, n = "") {
	if (Er(...e)) return !0;
	let r = e.map((e) => Tr(e)).find((e) => Cr.includes(e)) ?? "";
	if (!Cr.includes(r)) return !1;
	let i = Wr(r), a = Vr(n);
	if (a === "transcode" || a === "probe" && !await qr(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await Kr(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var Yr = ["aria-label"], Xr = ["src"], Zr = { class: "upnext__body" }, Qr = { class: "upnext__eyebrow" }, $r = { class: "upnext__title" }, ei = {
	key: 0,
	class: "upnext__cd numeric"
}, ti = { class: "upnext__actions" }, ni = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, ri = ["r"], ii = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], ai = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = R(() => i.posterUrl ?? i.media.poster_url ?? null), l = R(() => Ir(i.remaining, i.total));
		return (t, i) => (q(), V("aside", {
			class: "upnext",
			role: "region",
			"aria-label": Z(n)("player.upNext")
		}, [
			c.value ? (q(), V("img", {
				key: 0,
				class: "upnext__thumb",
				src: Z(r)(c.value),
				alt: "",
				loading: "lazy"
			}, null, 8, Xr)) : B("", !0),
			H("div", Zr, [
				H("p", Qr, X(Z(n)("player.upNext")), 1),
				H("h4", $r, X(e.media.name), 1),
				e.counting ? (q(), V("p", ei, X(e.remaining > 0 ? Z(n)("player.startsIn", { count: e.remaining }) : Z(n)("player.startingNow")), 1)) : B("", !0),
				H("div", ti, [H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [W(O, { name: "play" }), H("span", null, X(Z(n)("player.playNow")), 1)]), H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, X(Z(n)("player.cancel")), 1)])
			]),
			e.counting ? (q(), V("svg", ni, [H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, ri), H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": Z(Fr),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, ii)])) : B("", !0)
		], 8, Yr));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), oi = {
	class: "transcode",
	role: "alert"
}, si = { class: "transcode__card" }, ci = { class: "transcode__heading" }, li = { class: "transcode__body" }, ui = { class: "transcode__actions" }, di = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (q(), V("div", oi, [H("div", si, [
			W(O, {
				name: "alert",
				class: "transcode__icon"
			}),
			H("h3", ci, X(Z(r)("player.transcodeHeading")), 1),
			H("p", li, X(e.title ? Z(r)("player.transcodeBodyTitled", { title: e.title }) : Z(r)("player.transcodeBodyUntitled")), 1),
			H("div", ui, [H("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [W(O, { name: "refresh" }), H("span", null, X(Z(r)("common.retry")), 1)]), H("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [W(O, { name: "arrow-left" }), H("span", null, X(Z(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), fi = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, pi = { class: "prep__card" }, mi = { class: "prep__heading" }, hi = { class: "prep__body" }, gi = ["aria-label", "aria-valuenow"], _i = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (q(), V("div", fi, [H("div", pi, [
			W(O, {
				name: "spinner",
				class: "prep__spinner"
			}),
			H("h3", mi, X(Z(n)("player.transcodePreparingHeading")), 1),
			H("p", hi, X(e.title ? Z(n)("player.transcodePreparingTitled", { title: e.title }) : Z(n)("player.transcodePreparingUntitled")), 1),
			H("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": Z(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [H("div", {
				class: "prep__bar-fill",
				style: qe({ width: r() + "%" })
			}, null, 4)], 8, gi),
			H("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [W(O, { name: "arrow-left" }), H("span", null, X(Z(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), vi = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "SkipButton",
	props: {
		position: {},
		introMarker: {},
		outroMarker: {}
	},
	emits: ["skip"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a();
		function o(e, t) {
			return !!t && t.end > t.start && e >= t.start && e < t.end;
		}
		let s = R(() => o(n.position, n.introMarker) ? {
			label: i("player.skipIntro"),
			target: n.introMarker.end
		} : o(n.position, n.outroMarker) ? {
			label: i("player.skipOutro"),
			target: n.outroMarker.end
		} : null);
		function c() {
			s.value && r("skip", s.value.target);
		}
		return (e, t) => (q(), z(Ue, { name: "skip" }, {
			default: $(() => [s.value ? (q(), V("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: tt(c, ["stop"])
			}, [H("span", null, X(s.value.label), 1), W(O, { name: "skip-forward" })])) : B("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), yi = ["aria-label"], bi = ["onClick"], xi = { class: "skip-controls__label" }, Si = 5, Ci = 30, wi = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "SkipControls",
	props: {
		position: {},
		markers: {}
	},
	emits: ["skip"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a();
		function o(e) {
			return e / 1e3;
		}
		function s(e, t) {
			return t >= o(e.endMs);
		}
		function c(e, t) {
			if (s(e, t)) return !1;
			let n = o(e.startMs), r = n - Si, i = n + Ci;
			return t >= r && t < i;
		}
		let l = [
			"intro",
			"outro",
			"credits"
		];
		function u(e) {
			return l.includes(e);
		}
		function d(e) {
			return u(e.type);
		}
		function f(e) {
			switch (e) {
				case "intro": return i("player.skipIntro");
				case "outro": return i("player.skipOutro");
				case "credits": return i("player.skipLabelSkipCredits");
			}
		}
		let p = R(() => Math.floor(n.position)), m = R(() => !n.markers || n.markers.length === 0 ? [] : n.markers.filter(d).sort((e, t) => e.startMs - t.startMs)), h = R(() => m.value.filter((e) => c(e, p.value)));
		function g(e) {
			r("skip", o(e.startMs));
		}
		return (e, t) => h.value.length > 0 ? (q(), V("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": Z(i)("player.skipControls")
		}, [(q(!0), V(L, null, Y(h.value, (e) => (q(), V("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: tt((t) => g(e), ["stop"])
		}, [H("span", xi, X(f(e.type)), 1), W(O, { name: "skip-forward" })], 8, bi))), 128))], 8, yi)) : B("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), Ti = ["aria-label", "aria-expanded"], Ei = ["aria-label"], Di = { class: "chapterlist__head" }, Oi = { class: "chapterlist__title" }, ki = ["aria-label"], Ai = ["onClick"], ji = { class: "chapterlist__index" }, Mi = { class: "chapterlist__name" }, Ni = { class: "chapterlist__meta" }, Pi = { class: "chapterlist__time" }, Fi = {
	key: 0,
	class: "chapterlist__duration"
}, Ii = {
	key: 1,
	class: "chapterlist__empty"
}, Li = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "ChapterList",
	props: {
		chapters: { default: () => [] },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "seek"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a();
		function o() {
			r("update:open", !1);
		}
		function s() {
			r("update:open", !n.open);
		}
		let c = R(() => n.chapters.map((e, t) => {
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = A(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = A(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = J(null), u = J(null);
		ie(u, Qe(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), Je(() => {
			document.removeEventListener("pointerdown", d, !0);
		});
		function f(e) {
			r("seek", e.start), o();
		}
		return (t, n) => (q(), V("div", {
			ref_key: "rootEl",
			ref: l,
			class: "chapterlist"
		}, [H("button", {
			type: "button",
			class: K(["chapterlist__btn player__iconbtn", { "is-active": e.open }]),
			"aria-label": Z(i)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: s
		}, [W(O, { name: "list" })], 10, Ti), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.chapterList"),
			tabindex: "-1"
		}, [H("div", Di, [H("h3", Oi, X(Z(i)("player.chapters")), 1), W(j, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: o
		}, null, 8, ["label"])]), c.value.length > 0 ? (q(), V("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": Z(i)("player.chapterList")
		}, [(q(!0), V(L, null, Y(c.value, (e) => (q(), V("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [H("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => f(e.chapter)
		}, [
			H("span", ji, X(e.index), 1),
			H("span", Mi, X(e.label), 1),
			H("span", Ni, [H("span", Pi, X(e.startLabel), 1), e.durationLabel ? (q(), V("span", Fi, "· " + X(e.durationLabel), 1)) : B("", !0)])
		], 8, Ai)]))), 128))], 8, ki)) : (q(), V("p", Ii, X(Z(i)("player.noChapters")), 1))], 8, Ei)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), Ri = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, zi = { class: "marker-timeline__ticks" }, Bi = [
	"title",
	"aria-label",
	"onClick"
], Vi = { class: "marker-timeline__tooltip" }, Hi = { class: "marker-timeline__tooltip-label" }, Ui = { class: "marker-timeline__tooltip-time numeric" }, Wi = ["onClick"], Gi = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "MarkerTimeline",
	props: {
		position: {},
		duration: {},
		markers: {}
	},
	emits: ["seek", "similar"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a();
		function o(e) {
			return e / 1e3;
		}
		let s = {
			intro: "var(--marker-intro, #3b82f6)",
			outro: "var(--marker-outro, #f97316)",
			credits: "var(--marker-credits, #a855f7)",
			ad: "var(--marker-ad, #ef4444)"
		};
		function c(e) {
			return s[e];
		}
		let l = R(() => n.duration <= 0 || !n.markers || n.markers.length === 0 ? [] : n.markers.filter((e) => {
			let t = o(e.startMs);
			return t > 0 && t < n.duration;
		}).map((e) => ({
			...e,
			startSec: o(e.startMs),
			endSec: o(e.endMs),
			ratio: o(e.startMs) / n.duration,
			color: c(e.type),
			isAd: e.type === "ad"
		}))), u = R(() => n.markers ? n.markers.find((e) => e.type === "ad" && n.position >= o(e.startMs) && n.position <= o(e.endMs)) ?? null : null), d = R(() => u.value !== null), f = R(() => u.value?.label ?? "Ad");
		function p(e) {
			r("seek", e.startSec);
		}
		function m(e) {
			r("similar", e.type, e.startMs);
		}
		return (e, t) => l.value.length > 0 ? (q(), V("div", {
			key: 0,
			class: K(["marker-timeline", { "is-ad-active": d.value }]),
			"aria-label": "Marker timeline"
		}, [d.value ? (q(), V("div", Ri, [t[0] ||= H("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [H("polygon", { points: "5,3 19,12 5,21" })], -1), U(" " + X(f.value), 1)])) : B("", !0), H("div", zi, [(q(!0), V(L, null, Y(l.value, (e) => (q(), V("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: qe({ left: `${e.ratio * 100}%` })
		}, [H("button", {
			type: "button",
			class: K(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: qe({ "--tick-color": e.color }),
			title: `${e.label} — ${Z(A)(e.startSec)}`,
			"aria-label": `${e.label} at ${Z(A)(e.startSec)}`,
			onClick: tt((t) => p(e), ["stop"])
		}, null, 14, Bi), H("span", Vi, [
			H("span", Hi, X(e.label), 1),
			H("span", Ui, X(Z(A)(e.startSec)), 1),
			H("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: tt((t) => m(e), ["stop"])
			}, X(Z(i)("player.findSimilar")), 9, Wi)
		])], 4))), 128))])], 2)) : B("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), Ki = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], qi = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, Ji = ["aria-label"], Yi = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], Xi = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "SleepTimer",
	props: { onExpire: { type: Function } },
	setup(e, { expose: t }) {
		let n = e, { t: r } = a(), i = [
			5,
			15,
			30,
			45,
			60,
			90
		], o = R(() => [{
			value: 0,
			label: r("player.off")
		}, ...i.map((e) => ({
			value: e * 60,
			label: r("media.runtimeMinutes", { minutes: e })
		}))]), s = J(0), c = J(0), l = R(() => c.value > 0), u;
		function d() {
			u &&= (clearInterval(u), void 0);
		}
		function f(e) {
			d(), c.value = e, e <= 0 || (u = setInterval(() => {
				--c.value, c.value <= 0 && (d(), c.value = 0, n.onExpire());
			}, 1e3));
		}
		function p(e) {
			s.value = e, e === 0 ? (d(), c.value = 0) : f(e);
		}
		function m(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let h = J(!1), g = J(null), _ = J(null), v = J(null), y = J(0);
		function b() {
			l.value ? (p(0), h.value = !1) : h.value = !h.value;
		}
		function x() {
			return Array.from(v.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function S(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function C() {
			let e = o.value.findIndex((e) => e.value === s.value);
			y.value = e >= 0 ? e : 0, h.value = !0;
		}
		function w(e) {
			h.value = !1, e && Ke(() => _.value?.focus());
		}
		function T(e, t = !0) {
			p(e), h.value = !1, t && Ke(() => _.value?.focus());
		}
		function E(e) {
			let t = x();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), S(t, y.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), S(t, y.value - 1);
					break;
				case "Home":
					e.preventDefault(), S(t, 0);
					break;
				case "End":
					e.preventDefault(), S(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), T(o.value[y.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), w(!0);
					break;
				case "Tab": w(!1);
			}
		}
		function D(e) {
			y.value = e;
		}
		function ee(e) {
			g.value && e.target instanceof Node && !g.value.contains(e.target) && w(!1);
		}
		return Q(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ee, !0), Ke(() => S(x(), y.value))) : document.removeEventListener("pointerdown", ee, !0));
		}), Je(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", ee, !0);
		}), t({ toggleOpen: b }), (e, t) => (q(), V("div", {
			ref_key: "rootEl",
			ref: g,
			class: K(["sleep-timer", { "is-active": l.value }])
		}, [H("button", {
			ref_key: "triggerEl",
			ref: _,
			type: "button",
			class: K(["sleep-timer__trigger", { "is-active": l.value }]),
			"aria-label": l.value ? Z(r)("player.sleepTimerRemaining", { time: m(c.value) }) : Z(r)("player.sleepTimer"),
			"aria-expanded": h.value,
			"aria-haspopup": "listbox",
			"aria-controls": h.value ? "sleep-timer-menu" : void 0,
			onClick: b,
			onKeydown: [et(tt(C, ["prevent"]), ["down"]), et(tt(C, ["prevent"]), ["up"])]
		}, [W(O, { name: "moon" }), l.value ? (q(), V("span", qi, X(m(c.value)), 1)) : B("", !0)], 42, Ki), W(Ue, { name: "dropdown" }, {
			default: $(() => [h.value ? (q(), V("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: v,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": Z(r)("player.sleepTimer"),
				onKeydown: E
			}, [(q(!0), V(L, null, Y(o.value, (e, t) => (q(), V("li", {
				key: e.value,
				class: K(["sleep-timer__option", { "is-selected": s.value === e.value }]),
				role: "option",
				"aria-selected": s.value === e.value,
				tabindex: y.value === t ? 0 : -1,
				onFocus: (e) => D(t),
				onClick: (t) => T(e.value)
			}, X(e.label), 43, Yi))), 128))], 40, Ji)) : B("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Zi = {
	key: 0,
	class: "syncplay-overlay"
}, Qi = { class: "syncplay-overlay__badge" }, $i = { class: "syncplay-overlay__label" }, ea = { class: "syncplay-overlay__status-label" }, ta = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, na = { class: "syncplay-overlay__reconnect-label" }, ra = { class: "syncplay-overlay__members" }, ia = { class: "syncplay-overlay__member-count" }, aa = { class: "syncplay-overlay__member-list" }, oa = { class: "syncplay-overlay__member-name" }, sa = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, ca = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = Ne(), o = r(), s = R(() => t.apiBase ?? o.value), c = R(() => i.currentRoom?.name ?? "SyncPlay"), l = R(() => i.onlineMembers.length), u = R(() => i.syncStatus), d = R(() => {
			switch (u.value) {
				case "synced": return n("syncplay.synced");
				case "re-syncing": return n("syncplay.reSyncing");
				default: return n("syncplay.outOfSync");
			}
		}), f = R(() => {
			switch (u.value) {
				case "synced": return "check";
				case "re-syncing": return "spinner";
				default: return "alert";
			}
		});
		async function p() {
			await i.leaveRoom(s.value);
		}
		function m() {
			i.retryRealtimeConnection();
		}
		return (e, t) => Z(i).isInRoom ? (q(), V("div", Zi, [
			H("div", Qi, [W(O, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), H("span", $i, "SyncPlay: " + X(c.value), 1)]),
			H("div", { class: K(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [W(O, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), H("span", ea, X(d.value), 1)], 2),
			Z(i).reconnectExhausted ? (q(), V("div", ta, [
				W(O, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				H("span", na, X(Z(n)("syncplay.reconnectExhausted")), 1),
				W(Oe, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: $(() => [U(X(Z(n)("common.retry")), 1)]),
					_: 1
				})
			])) : B("", !0),
			H("div", ra, [H("span", ia, [W(O, { name: "user" }), U(" " + X(Z(n)("syncplay.members", { count: l.value })), 1)]), H("ul", aa, [(q(!0), V(L, null, Y(Z(i).onlineMembers.slice(0, 5), (e) => (q(), V("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= H("span", { class: "syncplay-overlay__member-dot" }, null, -1), H("span", oa, X(e.name), 1)]))), 128)), Z(i).onlineMembers.length > 5 ? (q(), V("li", sa, X(Z(n)("syncplay.moreMembers", { count: Z(i).onlineMembers.length - 5 })), 1)) : B("", !0)])]),
			W(Oe, {
				variant: "ghost",
				size: "sm",
				onClick: p
			}, {
				default: $(() => [U(X(Z(n)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : B("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]);
// src/utils/subtitleSrc.ts
function la(e, t) {
	return String(o(e, t));
}
function ua(e, t) {
	let n = !1, r = t.map((t) => {
		let r = la(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var da = { class: "player__stage" }, fa = ["src", "poster"], pa = [
	"src",
	"srclang",
	"label"
], ma = {
	key: 0,
	class: "player__buffering"
}, ha = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, ga = { class: "player__meta" }, _a = ["aria-label"], va = { class: "player__meta-text" }, ya = { class: "player__eyebrow" }, ba = { class: "player__title" }, xa = { class: "player__sub numeric" }, Sa = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, Ca = {
	key: 1,
	class: "player__center"
}, wa = ["aria-label"], Ta = ["aria-label"], Ea = ["aria-label"], Da = { class: "player__btnrow" }, Oa = ["aria-label"], ka = ["aria-label"], Aa = ["aria-label"], ja = { class: "player__time numeric" }, Ma = ["aria-label", "aria-pressed"], Na = ["title"], Pa = ["aria-label"], Fa = ["aria-label"], Ia = ["aria-label", "aria-pressed"], La = ["aria-label", "aria-pressed"], Ra = ["aria-label"], za = { class: "similar-modal" }, Ba = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, Va = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, Ha = { class: "similar-modal__state-title" }, Ua = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Wa = { class: "similar-modal__state-title" }, Ga = { class: "similar-modal__state-hint" }, Ka = {
	key: 3,
	class: "similar-modal__results"
}, qa = ["onClick"], Ja = { class: "similar-modal__poster" }, Ya = ["src", "alt"], Xa = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, Za = { class: "similar-modal__result-body" }, Qa = { class: "similar-modal__result-title" }, $a = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, eo = { key: 0 }, to = /*#__PURE__*/ k(/* @__PURE__ */ G({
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
	setup(e, { emit: t }) {
		let { imgSrc: i } = s(), o = e, c = t, u = l(), p = v(), { t: m } = a(), g = Ne(), _ = d(), x = R(() => _.isFavorite(o.media.id)), C = R(() => _.likeLevel(o.media.id));
		function w() {
			_.toggleFavorite(o.media.id, Re());
		}
		function T(e) {
			_.setLike(o.media.id, e, Re());
		}
		let D = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], k = J(null), j = J(null), ie = J(null), M = J(!0), N = R(() => Math.floor(u.position)), ce = J(!1), le = J(!1), P = J(!1), ue = J(!1), fe = oe(), he = J(!1), ge = J(!1), _e = J(!1), ve = J(!1), ye = J(null), be = J(null), Se = J(!1), Ce = te(), we = J(!1);
		function Te(e) {
			Ce.success(m("syncplay.joinedRoom", { name: e.name }));
		}
		let Ee = R(() => he.value ? 1.35 : 1), F = J(Er(o.streamUrl, o.media.path)), Oe = R(() => Hr(o.media.streams)), ke = 0;
		async function je() {
			let e = ++ke;
			if (F.value) return;
			let t = await Jr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Oe.value);
			if (e !== ke || !t || F.value) return;
			F.value = !0;
			let n = k.value?.currentTime ?? 0;
			Xe(n > 0 ? n : it.value);
		}
		Q([() => o.playbackAudioTracks, Oe], () => {
			je();
		}, { immediate: !0 });
		let Me = We("phlixConfig", null), Fe = r(), Ie = We("resumeReporter", null), Le = !1;
		function Re() {
			return Fe.value;
		}
		let I = Pt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: Me?.playerHlsConfig
		}), ze = ne({ apiBase: () => o.apiBase ?? "" }), Be = null;
		function Ve(e) {
			Be !== null && clearTimeout(Be), Be = setTimeout(() => {
				Be = null, ze.fetch(e);
			}, 0);
		}
		let He = R(() => o.thumbnailAt ?? ze.thumbnailAt), Ue = R(() => F.value ? void 0 : o.streamUrl), G = R(() => F.value && I.state.value !== "ready"), Ge = R(() => F.value && (I.state.value === "preparing" || I.state.value === "idle")), qe = R(() => F.value && I.state.value === "error");
		function Xe(e = 0) {
			let t = k.value, n = navigator.connection?.downlinkMax, r = Et(n);
			t && I.start(t, o.media.id, r, e);
		}
		function Ze() {
			let e = k.value?.currentTime ?? 0;
			Xe(e > 0 ? e : it.value);
		}
		function Qe(e) {
			u.quality === "original" && e !== "auto" ? I.loadVariantPlaylist(ee) : typeof e == "string" && e !== "auto" ? I.loadVariantPlaylist(e) : I.setLevel(e);
		}
		let $e = !1;
		function et() {
			p.defaultQuality = E;
		}
		function nt() {
			let e = I.levels.value;
			if (e.length === 0) return !1;
			let t = p.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = I.variants.value;
				if (!t || t.length === 0) return !1;
				if (b(e, t)) I.loadVariantPlaylist(ee);
				else {
					let t = S(e);
					t >= 0 && I.setNextLevel(t), et();
				}
				return !0;
			}
			let n = y(e, t);
			return n >= 0 ? I.setNextLevel(n) : et(), !0;
		}
		Q(() => I.levels.value, (e) => {
			$e || e.length === 0 || nt() && ($e = !0);
		}), Q(() => I.variants.value, (e) => {
			!$e && e?.length && Ke(() => {
				$e || nt() && ($e = !0);
			});
		}, { deep: !0 });
		let it = J(u.resumePositionFor(o.media.id) ?? 0), at = J(!F.value && it.value > 0), ot = null, st = J(!1), ct = J(8), lt, ut = J(null), ft = J(0), pt = J(!1), mt = J([]), ht = J(!1), gt = J(null);
		function _t(e, t) {
			ut.value = e, ft.value = t, mt.value = [], gt.value = null, pt.value = !0, St(e, t);
		}
		let vt = null, yt = null, bt = null;
		function xt() {
			let e = o.apiBase ?? "";
			return (yt === null || bt !== e) && (yt = new n({ baseUrl: e }), bt = e), yt;
		}
		async function St(e, t) {
			vt?.abort(), vt = new AbortController(), ht.value = !0, gt.value = null;
			try {
				let n = await xt().searchByMarker(e, t, 30, 20, vt.signal);
				mt.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				gt.value = m("player.similarFailed"), mt.value = [];
			} finally {
				ht.value = !1;
			}
		}
		function Ct() {
			vt?.abort(), pt.value = !1, mt.value = [], gt.value = null, ut.value = null;
		}
		let wt = We(rt, null), Tt = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, Dt = R(() => ut.value ? m(Tt[ut.value]) : m("player.similarMedia"));
		function Ot(e) {
			Ct(), wt?.hasRoute("player") && wt.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let kt = R(() => u.upNext);
		function At() {
			F.value = Er(o.streamUrl, o.media.path), je(), it.value = u.resumePositionFor(o.media.id) ?? 0, at.value = !F.value && it.value > 0, ot = null, jn = !1, yn = !1, gn.value = [], hn.value = !1, bn = !1, sn.value = -1, En = null, $e = !1, Le = !1, qt(), Vt = !1, Wt = 0, Ut = 0, Ft(), st.value = !1, I.reset(), k.value && (k.value.currentTime = 0), F.value && Xe(it.value), Ve(o.media.id);
		}
		function jt(e) {
			let t = k.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : ot = n, g.notifyTransportCommand("", "seek", { position: n });
		}
		function Mt() {
			jt(it.value), at.value = !1, k.value?.play()?.catch(() => {});
		}
		function Nt() {
			ot = null, jt(0), u.clearResume(o.media.id), at.value = !1, k.value?.play()?.catch(() => {});
		}
		function Ft() {
			lt &&= (clearInterval(lt), void 0);
		}
		function It() {
			ct.value = 8, Ft(), lt = setInterval(() => {
				--ct.value, ct.value <= 0 && (Ft(), Rt());
			}, 1e3);
		}
		function Lt() {
			Le || (Le = !0, Ie?.finish()), gr(), M.value = !0, u.upNext && (st.value = !0, p.autoplay && It());
		}
		function Rt() {
			Ft(), st.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function zt() {
			Ft(), st.value = !1;
		}
		function Bt() {
			if (F.value) return;
			let e = k.value, t = Or(e) && (e?.currentTime ?? 0) === 0;
			(Dr(e) || t) && (Gt(), qt(), F.value = !0, Xe(e?.currentTime ?? 0));
		}
		let Vt = !1, Ht = null, Ut = 0, Wt = 0;
		function Gt() {
			if (Vt) return;
			Vt = !0;
			let e = o.media?.id;
			e != null && e !== "" && xt().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Mr({ videoCodec: Oe.value })).catch(() => {});
		}
		function Kt() {
			if (Ht !== null || Vt || F.value) return;
			let e = k.value;
			e && (Ut = Date.now(), Wt = e.currentTime, Ht = setTimeout(() => {
				Ht = null;
				let e = k.value;
				e && !F.value && Nr(Date.now(), Ut, e.currentTime, Wt) && (Gt(), F.value = !0, Xe(e.currentTime));
			}, Ar));
		}
		function qt() {
			Ht !== null && (clearTimeout(Ht), Ht = null);
		}
		let Yt = J([]), en = J([]), tn = J(-1), nn = J(!1), rn = R(() => I.state.value === "ready" && I.audioTracks.value.length > 0), an = R(() => I.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), on = R(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), sn = J(-1), cn = R(() => !rn.value && !F.value && en.value.length === 0 && on.value.length > 1), ln = R(() => en.value.length > 0 ? !1 : I.state.value === "ready" ? !rn.value && I.hasAudio.value : !F.value && !cn.value && on.value.length === 1), un = R(() => rn.value ? an.value : cn.value ? on.value : en.value.length > 0 ? en.value : ln.value ? [{
			index: 0,
			language: "",
			label: m("player.audioOriginal"),
			kind: "audio"
		}] : en.value), dn = R(() => {
			if (rn.value) return I.currentAudioTrack.value;
			if (cn.value) {
				if (sn.value >= 0) return sn.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return en.value.length === 0 && ln.value ? 0 : tn.value;
		}), fn = J(!1), pn = u.subtitleLang, mn = R(() => {
			let e = o.apiBase ?? "", t = F.value ? I.subtitleTracks.value : ua(e, o.playbackSubtitleTracks ?? []);
			if (gn.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = ua(e, gn.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), hn = J(!1), gn = J([]), _n = R(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(p.defaultSubtitleLang), t(p.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function vn(e) {
			gn.value.some((t) => t.url === e.url) || (gn.value = [...gn.value, e]);
		}
		let yn = !1, bn = !1;
		function xn() {
			if (yn) return;
			if (p.subtitlePreferenceSet) {
				yn = !0;
				return;
			}
			let e = mn.value.find((e) => e.default);
			if (!e) return;
			let t = Yt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), pn = t.language, yn = !0);
		}
		function Sn() {
			if (bn) return;
			let e = p.defaultAudioLang;
			if (!e) return;
			let t = un.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = dn.value;
			r >= 0 && r < t.length || (Dn(n), bn = !0);
		}
		let Cn = R(() => Yt.value.some((e) => e.language === u.subtitleLang));
		function wn() {
			let e = k.value;
			Yt.value = me(e), en.value = pe(e), tn.value = de(e), xn(), Sn();
		}
		function Tn() {
			if (Cn.value) pn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = pn && Yt.value.some((e) => e.language === pn) ? pn : Yt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let En = null;
		function Dn(e) {
			if (!ln.value) {
				if (rn.value) I.setAudioTrack(e);
				else if (cn.value) {
					if (e === dn.value) return;
					sn.value = e, En = e, F.value = !0, Xe(k.value?.currentTime ?? 0);
				} else xe(k.value, e), tn.value = e;
			}
		}
		Q(rn, (e) => {
			if (!e || En === null) return;
			let t = En;
			En = null, t >= 0 && t < I.audioTracks.value.length && I.setAudioTrack(t);
		}), Q(mn, () => {
			Ke(() => wn());
		}, { deep: !0 });
		let On = null, kn, An = R(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), jn = !1;
		function Mn() {
			if (!o.autoplay || jn || at.value || G.value) return;
			let e = k.value;
			if (!e || !e.paused) return;
			jn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function Nn() {
			Mn();
		}
		function Pn() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function Fn() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function In() {
			let e = k.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Ln(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function Rn() {
			if (ir !== null && (clearInterval(ir), ir = null), or) {
				or = !1;
				let e = k.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Kt(), g.notifyTransportCommand("", "play");
		}
		function zn() {
			u.pause(), u.setMediaPositionState(), ce.value = !1, g.notifyTransportCommand("", "pause");
		}
		function Bn() {
			ce.value = !0, gr(), M.value = !0;
		}
		function Vn() {
			ce.value = !1, xr();
		}
		function Hn() {
			let e = k.value;
			e && (Ht !== null && e.currentTime > Wt && qt(), u.updateProgress(e.currentTime, e.duration, Ln(e)), g.isInRoom && g.updateLocalPosition(e.currentTime));
		}
		function Wn() {
			let e = k.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, ot !== null && (e.currentTime = e.duration ? Math.min(e.duration, ot) : ot, ot = null), u.updateProgress(e.currentTime, e.duration, Ln(e)), u.setMediaPositionState(), wn());
		}
		function Gn() {
			let e = k.value;
			e && u.updateProgress(e.currentTime, e.duration, Ln(e));
		}
		function Kn() {
			let e = k.value;
			e && (!or && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function qn() {
			let e = k.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Jn() {
			u.setMediaPositionState();
		}
		function Yn() {
			u.setMediaPositionState();
		}
		function Xn(e) {
			let t = k.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, g.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Zn(e) {
			Xn(u.position + e);
		}
		function Qn() {
			P.value = !0, xr();
		}
		function $n() {
			P.value = !1, xr();
		}
		function er(e) {
			let t = D.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(D[e] - u.rate) ? n : e, 0), n = D[Math.min(D.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function tr() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Xn(t.startMs / 1e3);
		}
		function nr() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Xn(t.startMs / 1e3);
		}
		function rr() {
			ye.value?.toggleOpen();
		}
		let ir = null, or = !1;
		function sr() {
			let e = k.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			ir !== null && (clearInterval(ir), ir = null), or = !0;
			let t = .05;
			ir = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(ir), ir = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		se({
			playPause: In,
			seekBy: Zn,
			frameStep: (e) => {
				u.playing || Xn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: cr,
			toggleFullscreen: ur,
			toggleCaptions: Tn,
			toggleTheater: lr,
			togglePip: fr,
			skipIntro: tr,
			skipOutro: nr,
			sleepTimer: rr,
			seekToPercent: (e) => Xn(e * u.duration),
			speedStep: er,
			toggleHelp: () => {
				ue.value = !ue.value;
			},
			toggleQuality: () => {
				F.value ? (Se.value = !Se.value, be.value?.toggleMenu?.()) : Ce.show({
					message: m("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ue.value && !nn.value && !fn.value && !we.value && !hn.value && !pt.value });
		function cr() {
			u.toggleMute();
		}
		function lr() {
			he.value = !he.value, c("theater", he.value);
		}
		Q(() => u.muted, (e) => {
			let t = k.value;
			t && t.muted !== e && (t.muted = e);
		}), Q(() => u.volume, (e) => {
			let t = k.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), Q(() => u.rate, (e) => {
			let t = k.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), Q(() => u.lastCommand, (e) => {
			e && (e.type === "seekTo" ? jt(e.value) : e.type === "seekBy" && jt(u.position + e.value));
		});
		function ur() {
			if (typeof document > "u") return;
			if (!ve.value) {
				lr();
				return;
			}
			let e = j.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function dr() {
			le.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function fr() {
			let e = k.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function pr() {
			ge.value = !0;
		}
		function mr() {
			ge.value = !1;
		}
		let hr = 0;
		function gr() {
			kn &&= (clearTimeout(kn), void 0);
		}
		function vr(e) {
			kn = setTimeout(yr, e);
		}
		function yr() {
			if (kn = void 0, !u.playing || P.value || ce.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - hr;
			t < e ? vr(e - t) : M.value = !1;
		}
		function br() {
			gr(), !u.playing || P.value || ce.value || vr(o.idleTimeout ?? 3e3);
		}
		function xr() {
			hr = Date.now(), M.value = !0, br();
		}
		function Cr() {
			hr = Date.now(), M.value && kn !== void 0 || xr();
		}
		function wr(e) {
			ae(e) && xr();
		}
		let Tr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", kr = "data-phlix-prev-tabindex", jr = "__phlix_no_tabindex__";
		function Pr(e) {
			let t = j.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Tr) ? [n] : Array.from(n.querySelectorAll(Tr));
				for (let n of t) if (e) {
					let e = n.getAttribute(kr);
					e === null || e === jr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(kr);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(kr, n.getAttribute("tabindex") ?? jr), n.setAttribute("tabindex", "-1"));
			}
		}
		Q(M, (e) => {
			typeof document < "u" && (Pr(e), !e && document.activeElement instanceof HTMLElement && j.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Q(() => u.playing, (e) => {
			e ? (at.value = !1, zt(), br()) : (gr(), ce.value = !1, M.value = !0);
		}), dt(k);
		let Fr = null;
		Ye(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), _.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", dr), document.addEventListener("keydown", wr), _e.value = document.pictureInPictureEnabled === !0, ve.value = document.fullscreenEnabled === !0), Fr = u.bindMediaSession({
				onPlay: () => void k.value?.play()?.catch(() => {}),
				onPause: () => k.value?.pause(),
				onSeek: (e) => Xn(e),
				onNext: () => Rt(),
				onPrevious: () => Pn()
			}), On = k.value?.textTracks ?? null, On?.addEventListener?.("addtrack", wn), On?.addEventListener?.("removetrack", wn), wn(), F.value && Xe(it.value), Ve(o.media.id);
		}), Q(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), At();
		}), Q(() => o.media?.id, () => {
			_.hydrate(o.media);
		}), Q(() => g.currentSession, (e) => {
			e && (e.state === "playing" ? (k.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (k.value?.pause(), u.pause()), g.updateLocalPosition(u.position), Math.abs(g.driftAmount) > 2 && jt(e.playbackPosition));
		});
		let Ir = null;
		return Q(() => g.pendingPlayMedia, async (e) => {
			if (!e) return;
			let t = null;
			if (o.resolvePendingMedia) {
				try {
					t = await o.resolvePendingMedia({
						mediaId: e.mediaId,
						title: e.title
					});
				} catch {
					t = null;
				}
				if (g.pendingPlayMedia !== e) return;
			}
			if (t) {
				u.setCurrent(t, {
					resetPosition: !0,
					streamUrl: o.streamUrlFor?.(t) ?? ""
				}), k.value?.play()?.catch(() => {}), u.play(), g.consumePendingPlayMedia(), Ir = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			Ir !== n && (Ir = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Je(() => {
			Ie?.reportFinal?.(), gr(), Ft(), I.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", dr), document.removeEventListener("keydown", wr)), Fr?.(), On?.removeEventListener?.("addtrack", wn), On?.removeEventListener?.("removetrack", wn), ir !== null && (clearInterval(ir), ir = null), Be !== null && (clearTimeout(Be), Be = null), qt();
		}), (t, n) => (q(), V("div", {
			ref_key: "containerRef",
			ref: j,
			class: K(["player", {
				"is-chrome-hidden": !M.value,
				"is-theater": he.value
			}]),
			"data-player-surface": "",
			onPointermove: Cr,
			onPointerdown: xr,
			onFocusin: xr
		}, [W(_r, {
			video: k.value,
			enabled: Z(p).atmosphere,
			playing: Z(u).playing,
			"reduced-motion": Z(p).effectiveReducedMotion,
			intensity: Ee.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), H("div", da, [
			H("video", {
				ref_key: "videoRef",
				ref: k,
				class: "player__video",
				src: Ue.value,
				poster: Z(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: Rn,
				onPause: zn,
				onTimeupdate: Hn,
				onLoadedmetadata: Wn,
				onCanplay: Nn,
				onWaiting: Bn,
				onStalled: Bn,
				onPlaying: Vn,
				onProgress: Gn,
				onVolumechange: Kn,
				onRatechange: qn,
				onSeeked: Jn,
				onDurationchange: Yn,
				onEnded: Lt,
				onError: Bt,
				onEnterpictureinpicture: pr,
				onLeavepictureinpicture: mr,
				onClick: In
			}, [(q(!0), V(L, null, Y(mn.value, (e) => (q(), V("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, pa))), 128))], 40, fa),
			n[20] ||= H("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[21] ||= H("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			ce.value ? (q(), V("div", ma, [W(Ae, {
				size: 38,
				label: Z(m)("player.buffering")
			}, null, 8, ["label"]), H("span", ha, X(Z(m)("player.buffering")), 1)])) : B("", !0),
			H("div", ga, [H("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": Z(m)("player.back"),
				onClick: n[0] ||= tt((e) => c("back"), ["stop"])
			}, [W(O, { name: "arrow-left" })], 8, _a), H("div", va, [
				H("p", ya, X(Z(m)("player.nowPlaying")), 1),
				H("h2", ba, X(e.media.name), 1),
				H("div", xa, [(q(!0), V(L, null, Y(An.value, (e, t) => (q(), V(L, { key: t }, [t > 0 && !e.cert ? (q(), V("span", Sa, "·")) : B("", !0), H("span", { class: K({ player__cert: e.cert }) }, X(e.text), 3)], 64))), 128))])
			])]),
			G.value ? B("", !0) : (q(), V("div", Ca, [
				M.value ? (q(), V("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(m)("player.seekBackward"),
					onClick: n[1] ||= tt((e) => Zn(-10), ["stop"])
				}, [W(O, { name: "rewind" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, wa)) : B("", !0),
				H("button", {
					type: "button",
					class: K(["player__bigplay", { "is-playing": Z(u).playing }]),
					"aria-label": Z(u).playing ? Z(m)("player.pause") : Z(m)("player.play"),
					onClick: tt(In, ["stop"])
				}, [W(O, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, Ta),
				M.value ? (q(), V("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(m)("player.seekForward"),
					onClick: n[2] ||= tt((e) => Zn(10), ["stop"])
				}, [W(O, { name: "forward" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, Ea)) : B("", !0)
			])),
			W($t, {
				video: k.value,
				language: Z(u).subtitleLang,
				"style-config": Z(p).captionStyle,
				lifted: M.value,
				"controls-root": ie.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			G.value ? B("", !0) : (q(), V("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: ie,
				class: "player__controls",
				onClick: n[9] ||= tt(() => {}, ["stop"])
			}, [
				W(re, {
					position: N.value,
					duration: Z(u).duration,
					buffered: Z(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": He.value,
					onSeek: Xn,
					onScrubStart: Qn,
					onScrubEnd: $n
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				Z(p).showMarkerTimeline && e.markers && e.markers.length > 0 ? (q(), z(Gi, {
					key: 0,
					position: N.value,
					duration: Z(u).duration,
					markers: e.markers,
					onSeek: Xn,
					onSimilar: _t
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : B("", !0),
				H("div", Da, [
					e.prevEpisode ? (q(), V("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(m)("player.previousEpisode"),
						onClick: Pn
					}, [W(O, { name: "skip-back" })], 8, Oa)) : B("", !0),
					H("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": Z(u).playing ? Z(m)("player.pause") : Z(m)("player.play"),
						onClick: In
					}, [W(O, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, ka),
					e.nextEpisode ? (q(), V("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(m)("player.nextEpisode"),
						onClick: Fn
					}, [W(O, { name: "skip-forward" })], 8, Aa)) : B("", !0),
					H("span", ja, [
						U(X(Z(A)(N.value)), 1),
						n[18] ||= H("span", { class: "player__sep" }, " / ", -1),
						U(X(Z(A)(Z(u).duration)), 1)
					]),
					n[19] ||= H("span", { class: "player__grow" }, null, -1),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__favorite", { "is-on": x.value }]),
						"aria-label": x.value ? Z(m)("itemActions.removeFavorite") : Z(m)("itemActions.addFavorite"),
						"aria-pressed": x.value ? "true" : "false",
						onClick: w
					}, [W(O, { name: x.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Ma),
					W(f, {
						level: C.value,
						onCycle: T
					}, null, 8, ["level"]),
					W(Xt),
					W(Zt),
					W(Qt, {
						ref_key: "qualityMenuRef",
						ref: be,
						open: Se.value,
						"onUpdate:open": n[3] ||= (e) => Se.value = e,
						levels: Z(I).levels.value,
						variants: Z(I).variants.value,
						"current-level": Z(I).currentLevel.value,
						"auto-enabled": Z(I).autoEnabled.value,
						"active-height": Z(I).activeLevelHeight.value,
						onSelect: Qe
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					F.value ? B("", !0) : (q(), V("span", {
						key: 2,
						class: "player__direct-badge",
						title: Z(m)("player.qualityDirectStream")
					}, X(Z(m)("player.directStream")), 9, Na)),
					W(Un, {
						open: nn.value,
						"onUpdate:open": n[4] ||= (e) => nn.value = e,
						tracks: Yt.value,
						"audio-tracks": un.value,
						"active-audio": dn.value,
						onSelectAudio: Dn,
						onAddSubtitles: n[5] ||= (e) => hn.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					W(Li, {
						open: fn.value,
						"onUpdate:open": n[6] ||= (e) => fn.value = e,
						chapters: e.chapters ?? [],
						onSeek: Xn
					}, null, 8, ["open", "chapters"]),
					W(Xi, {
						ref_key: "sleepTimerRef",
						ref: ye,
						"on-expire": sr
					}, null, 512),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__syncplay", { "is-on": Z(g).isInRoom }]),
						"aria-label": Z(g).isInRoom ? Z(m)("syncplay.inRoom") : Z(m)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => we.value = !0
					}, [W(O, { name: "user" })], 10, Pa),
					H("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(m)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => ue.value = !0
					}, [W(O, { name: "info" })], 8, Fa),
					_e.value ? (q(), V("button", {
						key: 3,
						type: "button",
						class: K(["player__iconbtn", { "is-on": ge.value }]),
						"aria-label": ge.value ? Z(m)("player.exitPip") : Z(m)("player.pip"),
						"aria-pressed": ge.value,
						onClick: fr
					}, [W(O, { name: "pip" })], 10, Ia)) : B("", !0),
					H("button", {
						type: "button",
						class: K(["player__iconbtn", { "is-on": he.value }]),
						"aria-label": he.value ? Z(m)("player.exitTheater") : Z(m)("player.theater"),
						"aria-pressed": he.value,
						onClick: lr
					}, [W(O, { name: "theater" })], 10, La),
					ve.value ? (q(), V("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": le.value ? Z(m)("player.exitFullscreen") : Z(m)("player.fullscreen"),
						onClick: ur
					}, [W(O, { name: le.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Ra)) : B("", !0)
				])
			], 512)),
			G.value ? B("", !0) : (q(), z(vi, {
				key: 3,
				position: N.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Xn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			G.value ? B("", !0) : (q(), z(wi, {
				key: 4,
				position: N.value,
				markers: e.markers,
				onSkip: Xn
			}, null, 8, ["position", "markers"])),
			at.value && !G.value ? (q(), z(Sr, {
				key: 5,
				seconds: it.value,
				onResume: Mt,
				onRestart: Nt
			}, null, 8, ["seconds"])) : B("", !0),
			st.value && kt.value && !G.value ? (q(), z(ai, {
				key: 6,
				media: kt.value,
				remaining: ct.value,
				total: Z(8),
				counting: Z(p).autoplay,
				onPlayNow: Rt,
				onCancel: zt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : B("", !0),
			W(De, {
				modelValue: pt.value,
				"onUpdate:modelValue": n[10] ||= (e) => pt.value = e,
				title: Dt.value,
				size: "lg",
				onClose: Ct
			}, {
				default: $(() => [H("div", za, [ht.value ? (q(), V("div", Ba, [W(Ae, { label: Z(m)("player.similarSearching") }, null, 8, ["label"])])) : gt.value ? (q(), V("div", Va, [W(O, {
					name: "error",
					class: "similar-modal__state-icon"
				}), H("p", Ha, X(gt.value), 1)])) : !ht.value && mt.value.length === 0 ? (q(), V("div", Ua, [
					W(O, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					H("p", Wa, X(Z(m)("player.similarEmpty")), 1),
					H("p", Ga, X(Z(m)("player.similarEmptyHint")), 1)
				])) : (q(), V("ul", Ka, [(q(!0), V(L, null, Y(mt.value, (e) => (q(), V("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [H("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => Ot(e)
				}, [H("span", Ja, [e.poster_url ? (q(), V("img", {
					key: 0,
					src: Z(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Ya)) : (q(), V("span", Xa, [W(O, { name: "film" })]))]), H("span", Za, [H("span", Qa, X(e.name), 1), e.year ? (q(), V("span", $a, [U(X(e.year) + " ", 1), e.runtime ? (q(), V("span", eo, " · " + X(e.runtime) + "m", 1)) : B("", !0)])) : B("", !0)])], 8, qa)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Ge.value ? (q(), z(_i, {
				key: 7,
				title: e.media.name,
				progress: Z(I).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : B("", !0),
			qe.value ? (q(), z(di, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Ze
			}, null, 8, ["title"])) : B("", !0),
			Z(g).isInRoom ? (q(), z(h, {
				key: 9,
				position: N.value,
				duration: Z(u).duration,
				"is-playing": Z(u).playing,
				onSeek: Xn,
				onPlay: n[13] ||= (e) => void k.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void k.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : B("", !0),
			Z(g).isInRoom ? (q(), z(ca, { key: 10 })) : B("", !0),
			W(Pe, {
				modelValue: we.value,
				"onUpdate:modelValue": n[15] ||= (e) => we.value = e,
				onJoined: Te
			}, null, 8, ["modelValue"]),
			W(Jt, {
				open: ue.value,
				shortcuts: Z(fe),
				onClose: n[16] ||= (e) => ue.value = !1
			}, null, 8, ["open", "shortcuts"]),
			W(ar, {
				open: hn.value,
				"onUpdate:open": n[17] ||= (e) => hn.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": _n.value,
				onAdded: vn
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-dab1783e"]]), no = "blur(3px) saturate(1.35)";
async function ro(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = no), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var io = { class: "player-page__stage" }, ao = ["aria-label"], oo = { class: "player-page__blocking-error" }, so = /*#__PURE__*/ k(/* @__PURE__ */ G({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), m = i(), h = it(), v = at(), { t: y } = a(), b = We("phlixConfig", null), x = l(), S = d(), C = p(), w = J(null), T = J(""), E = J(null), D = J([]), ee = J(null), te = J(null), O = J([]), k = J([]), ne = J(!0), A = J(null), re = J(!1), j = J(null), ie = J(!1), ae = J(null), M = J(null), oe = R(() => String(h.params.id ?? ""));
		ze(() => w.value?.name);
		let N = R(() => f(w.value?.poster_url) || ""), se = J(null);
		Q(N, (e) => {
			if (se.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			ro(e, document, t).then((t) => {
				N.value === e && (se.value = t);
			});
		}, { immediate: !0 });
		let ce = R(() => {
			let e = se.value ?? N.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), le = null, P = !1, ue = !1, de = 0;
		function fe(e) {
			return P || e.generation !== de;
		}
		function pe(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function me(e) {
			let t = m.value || u.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function he(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function ge(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function _e(e, t, n) {
			let r = () => fe(n), i = t.genres?.[0];
			if (!i) x.setQueue([]);
			else try {
				let a = c(u.value, {
					genres: [i],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, n.controller?.signal);
				if (r()) return;
				x.setQueue((o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12));
			} catch (e) {
				if (r() || pe(e)) return;
				x.setQueue([]);
			}
		}
		async function ve(e, t, n) {
			let r = c(u.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function ye(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function be(e, t) {
			ae.value = Le(e, t), M.value = Re(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && x.setQueue(r);
		}
		function xe(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Se(e, t, n) {
			if (ae.value = null, M.value = null, !ge(t)) return;
			let r = xe(t.id);
			if (r) {
				be(r, t.id);
				return;
			}
			let i = () => fe(n);
			try {
				let r = await ye(e, t, n.controller?.signal);
				if (i()) return;
				let a = await ve(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Ie(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => ve(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = Fe(a);
				s.length && o.set(r.id, s), be(s, t.id);
			} catch (e) {
				if (i() || pe(e)) return;
				ae.value = null, M.value = null;
			}
		}
		async function Ce() {
			let t = oe.value;
			le?.abort(), le = typeof AbortController < "u" ? new AbortController() : null, de += 1;
			let r = {
				generation: de,
				controller: le
			};
			if (ue = !1, ne.value = !0, A.value = null, D.value = [], ee.value = null, te.value = null, O.value = [], k.value = [], ae.value = null, M.value = null, x.hideMiniPlayer(), !t) {
				A.value = y("common.missingMediaId"), ne.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				fe(r) || (D.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ee.value = he(e?.intro_marker), te.value = he(e?.outro_marker), O.value = Pr(e?.audio_tracks), k.value = vt(e?.subtitle_tracks));
			}).catch(() => null);
			let a = Be(t), o = Date.now();
			if (a && Ve(a, o)) {
				we(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (fe(r) || pe(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = _(t.body, b?.locale);
					if (e !== null) {
						j.value = e, ie.value = !0, ne.value = !1;
						return;
					}
				}
				if (a) {
					we(i, a.item, r);
					return;
				}
				A.value = g(t, b?.locale), ne.value = !1;
				return;
			}
			if (!fe(r)) {
				if (s) He(t, s, o), we(i, s, r);
				else {
					if (a) {
						we(i, a.item, r);
						return;
					}
					A.value = y("player.transcodeBodyUntitled"), ne.value = !1;
				}
			}
		}
		async function we(e, t, n) {
			w.value = t, S.hydrate(t), T.value = me(t), ne.value = !1, ge(t) && (await Se(e, t, n), fe(n) || M.value) || _e(e, t, n);
		}
		function Te(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !kr(t) || ue || P) return;
			ue = !0, e.stopPropagation();
			let r = oe.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (P || oe.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					T.value = me(e.item);
				} catch {
					if (await Ke(), P) return;
					let e = E.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		Ye(() => {
			Ce(), E.value?.addEventListener("error", Te, !0);
		}), Q(oe, Ce), nt(() => {
			x.current && x.streamUrl && x.showMiniPlayer();
		}), Je(() => {
			P = !0, E.value?.removeEventListener("error", Te, !0), le?.abort(), le = null, C.reset();
		});
		function Ee() {
			v?.back();
		}
		function F(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function ke(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ae(e) {
			re.value = e, C.setTheaterActive(e);
		}
		function je() {
			ie.value = !1, Ee();
		}
		return (e, t) => (q(), V("div", {
			ref_key: "pageEl",
			ref: E,
			class: K(["player-page", { "is-theater": re.value }])
		}, [
			ce.value && !ne.value && !A.value ? (q(), V("div", {
				key: 0,
				class: K(["player-page__ambient", { "is-preblurred": se.value }]),
				style: qe(ce.value),
				"aria-hidden": "true"
			}, null, 6)) : B("", !0),
			H("div", io, [ne.value ? (q(), V("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": Z(y)("common.loading")
			}, [W(I, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, ao)) : A.value ? (q(), z(Me, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: Z(y)("player.transcodeHeading"),
				description: A.value
			}, {
				actions: $(() => [W(Oe, {
					variant: "solid",
					onClick: Ce
				}, {
					default: $(() => [U(X(Z(y)("common.retry")), 1)]),
					_: 1
				}), W(Oe, {
					variant: "ghost",
					onClick: Ee
				}, {
					default: $(() => [U(X(Z(y)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : w.value ? (q(), z(to, {
				key: 2,
				media: w.value,
				"stream-url": T.value,
				"stream-url-for": me,
				"api-base": Z(u),
				chapters: D.value,
				"intro-marker": ee.value,
				"outro-marker": te.value,
				"playback-audio-tracks": O.value,
				"playback-subtitle-tracks": k.value,
				"prev-episode": ae.value,
				"next-episode": M.value,
				autoplay: !0,
				onBack: Ee,
				onPlayNext: F,
				onPlayEpisode: ke,
				onTheater: Ae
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
			])) : B("", !0)]),
			W(De, {
				modelValue: ie.value,
				"onUpdate:modelValue": t[0] ||= (e) => ie.value = e,
				title: Z(y)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: $(() => [W(Oe, {
					variant: "solid",
					onClick: je
				}, {
					default: $(() => [U(X(Z(y)("player.goBack")), 1)]),
					_: 1
				})]),
				default: $(() => [H("p", oo, X(j.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { so as default };

//# sourceMappingURL=PlayerPage-CCf7EyTc.js.map