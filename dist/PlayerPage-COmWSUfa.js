import { C as e, o as t, t as n } from "./client-DSrX78E5.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-Qs_FZ56k.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-DLCeV7xv.js";
import { n as d, t as f } from "./ThumbRating-BibO10B9.js";
import { c as p, d as m, f as h, i as g, l as _, n as v, o as y, p as b, r as x, s as S, t as C, u as w } from "./shortcuts-DL7PYME7.js";
import { i as T, r as ee, t as te } from "./useSyncPlayStore-DEyw0bXp.js";
import { a as ne } from "./usePreferencesStore-CPsVEgRs.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { n as E, t as D } from "./Icon-55iG1rR7.js";
import { t as O } from "./IconButton-DklI1qDM.js";
import { r as k } from "./useFocusTrap-Dq-NVJWl.js";
import { t as ie } from "./Slider-odpxYgjX.js";
import { t as A } from "./Select-DraY4ODu.js";
import { _ as j, a as ae, c as M, d as oe, f as se, g as N, h as ce, i as le, l as ue, m as de, n as fe, o as pe, p as P, r as me, s as he, t as ge, u as _e, v as ve } from "./captions-C2Js-ySF.js";
import { t as ye } from "./Modal-C5eM_Lpt.js";
import { t as be } from "./Button-BQPTR6UK.js";
import { t as xe } from "./Chip-B7jTUUkb.js";
import { t as Se } from "./Spinner-CFMrnDqw.js";
import { t as Ce } from "./Badge-D7vacFbh.js";
import { t as we } from "./EmptyState-DjfWh3kt.js";
import { t as Te } from "./SyncPlayModal-DIQfWxO0.js";
import { n as F, o as Ee, r as De, t as Oe } from "./episode-order-DBEVgrOE.js";
import { t as ke } from "./Skeleton-GS8NHLEh.js";
import { i as Ae } from "./usePageTitle-j6j9gAmo.js";
import { n as je, r as Me, t as Ne } from "./useMediaItemCache-B7dWHUPS.js";
import { Fragment as I, Transition as L, computed as R, createBlock as z, createCommentVNode as B, createElementBlock as V, createElementVNode as H, createTextVNode as U, createVNode as W, defineComponent as G, inject as Pe, mergeModels as Fe, nextTick as Ie, normalizeClass as K, normalizeStyle as Le, onBeforeUnmount as Re, onMounted as ze, openBlock as q, ref as J, renderList as Y, toDisplayString as X, toRef as Be, unref as Z, useModel as Ve, watch as Q, withCtx as $, withKeys as He, withModifiers as Ue } from "vue";
import { onBeforeRouteLeave as We, routerKey as Ge, useRoute as Ke, useRouter as qe } from "vue-router";
// src/components/player/transcode.ts
var Je = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Ye(e, t) {
	return typeof e == "string" && Je.has(e) ? e : t;
}
var Xe = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Ze(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Qe(e) {
	return e === !0 || e === "true" || e === 1;
}
function $e(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function et(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Ze(e.url ?? e.src);
		r !== "" && t.push({
			index: $e(e.index),
			language: Ze(e.language ?? e.lang ?? e.srclang),
			label: Ze(e.label),
			default: Qe(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function tt(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = $e(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Ze(e.id),
			label: Ze(e.label),
			height: r,
			width: $e(e.width),
			bitrate: $e(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function nt(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var rt = .7, it = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], at = 1e7, ot = "mobile-low";
function st(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * rt;
}
function ct(e) {
	let t = st(e);
	if (t === void 0 || t >= at) return;
	let n = ot;
	for (let [e, r] of it) r <= t && (n = e);
	return n;
}
function lt(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function ut(e) {
	let t = e ?? {};
	return {
		jobId: Ze(t.job_id ?? t.jobId),
		masterUrl: Ze(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Ye(t.status, "running"),
		reused: Qe(t.reused),
		subtitles: et(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: tt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function dt(e) {
	let t = e ?? {};
	return {
		jobId: Ze(t.job_id ?? t.jobId),
		status: Ye(t.status, "running"),
		playlistReady: Qe(t.playlist_ready ?? t.playlistReady),
		progress: $e(t.progress),
		masterUrl: Ze(t.master_url ?? t.masterUrl),
		subtitles: et(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: tt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ft(e) {
	return e.playlistReady || e.status === "completed";
}
function pt(e) {
	return Xe.has(e);
}
function mt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var ht = "_master.m3u8";
function gt(e) {
	let t = J("idle"), r = J(0), i = J([]), a = J([]), o = J(-1), s = J(!0), c = J(null), u = J(null), d = J([]), f = J(-1), p = J(!1), m = J(null), h = J(null);
	function g(e) {
		if (!k) return;
		a.value = k.levels, o.value = k.getCurrentLevel(), s.value = k.autoLevelEnabled;
		let t = e ?? k.getCurrentLevel(), n = t >= 0 ? a.value.find((e) => e.index === t) : void 0;
		c.value = n ? n.height : null;
	}
	function _() {
		a.value = [], o.value = -1, s.value = !0, c.value = null, u.value = null;
	}
	function v(e) {
		k && (d.value = k.audioTracks, f.value = e ?? k.getCurrentAudioTrack());
	}
	function y() {
		k && (p.value = k.hasAudio());
	}
	function x() {
		d.value = [], f.value = -1, p.value = !1;
	}
	function S(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: mt(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: mt(n, e.playlistUrl) } : {}
		}));
		M = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: mt(n, e.url)
		}));
	}
	let w = e.attach ?? b, T = e.pollIntervalMs ?? 1e3, ee = e.maxWaitMs ?? 12e4, te = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), ne = Math.max(1, Math.ceil(ee / Math.max(1, T))), re = Math.max(1, e.maxConsecutivePollFailures ?? 3), E = Math.max(1, e.pollRetryBackoffMs ?? 500), D = e.getToken ?? _t, O = e.probeRungPlaylist ?? ((e) => xt(e, D)), k = null, ie = null, A = null, j = null, ae = !1, M = [], oe = 0, se = null, N = 0;
	function ce() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function le(n, a, o, s) {
		P(), ae = !1;
		let c = ++N, u = () => ae || c !== N;
		se = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], _();
		try {
			let i = ce(), c = ut(await i.post(nt(a, o), void 0, se.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, h.value = mt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < ne; e++) {
				let e;
				try {
					e = await i.get(lt(c.jobId), void 0, se.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= re) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await te(E * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = dt(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), pt(t.status)) throw Error(`transcode ${t.status}`);
				if (ft(t)) {
					d = !0;
					break;
				}
				if (await te(T), u()) return;
			}
			if (!d) throw Error("transcode timed out");
			let p = await w(n, h.value, {
				getToken: D,
				hlsConfig: e.hlsConfig,
				startPosition: s,
				onReady: () => {
					g(), v(), y();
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
			k = p, ie = k.onLevelSwitched((e) => g(e)), A = k.onAudioTrackSwitched((e) => v(e)), j = k.onLevelLoaded(() => {
				v(), y();
			}), g(), v(), y();
			try {
				let e = l();
				e.hlsMasterUrl = h.value;
			} catch {}
			t.value = "ready";
		} catch {
			u() || (t.value = "error");
		}
	}
	function ue(e) {
		k && (k.setCurrentLevel(e === "auto" ? -1 : e), g());
	}
	function de(e) {
		k && (k.setNextLevel(e === "auto" ? -1 : e), g());
	}
	function fe(e) {
		k && (k.setAudioTrack(e), v());
	}
	function pe(e) {
		if (!k || !h.value) return;
		let t = M.find((t) => t.id === e), n = t?.playlistUrl ?? yt(h.value, e), r = t?.url ?? bt(h.value, e), i = ++oe;
		(async () => {
			let e;
			try {
				e = await O(n);
			} catch {
				e = "unknown";
			}
			!ae && i === oe && k && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), k.loadSource(r)) : k.loadSource(n), _());
		})();
	}
	function P() {
		if (ae = !0, oe++, se &&= (se.abort(), null), ie) {
			try {
				ie();
			} catch {}
			ie = null;
		}
		if (A) {
			try {
				A();
			} catch {}
			A = null;
		}
		if (j) {
			try {
				j();
			} catch {}
			j = null;
		}
		if (k) {
			try {
				k.destroy();
			} catch {}
			k = null;
		}
		M = [], m.value = null, h.value = null;
	}
	function me() {
		P(), t.value = "idle", r.value = 0, i.value = [], _(), x();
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
		setLevel: ue,
		setNextLevel: de,
		setAudioTrack: fe,
		jobId: m,
		masterUrl: h,
		loadVariantPlaylist: pe,
		start: le,
		cleanup: P,
		reset: me
	};
}
function _t() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function vt(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function yt(e, t) {
	let [n, r] = vt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${ht}${r}`;
}
function bt(e, t) {
	let [n, r] = vt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function xt(e, t) {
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
var St = ["aria-label"], Ct = { class: "shortcuts__head" }, wt = { class: "shortcuts__title" }, Tt = { class: "shortcuts__grid" }, Et = { class: "shortcuts__keys" }, Dt = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Ot = {
	key: 1,
	class: "shortcuts__key"
}, kt = { class: "shortcuts__label" }, At = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => x }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = J(null);
		return k(o, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (q(), V("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= Ue((e) => r("close"), ["self"])
		}, [H("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [H("div", Ct, [H("h3", wt, X(Z(i)("player.keyboard")), 1), W(O, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), H("ul", Tt, [(q(!0), V(I, null, Y(e.shortcuts, (e) => (q(), V("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [H("span", Et, [(q(!0), V(I, null, Y(e.keys, (e, t) => (q(), V(I, { key: t }, [e === "–" ? (q(), V("span", Dt, "–")) : (q(), V("kbd", Ot, [Z(C)[e] ? (q(), z(D, {
			key: 0,
			name: Z(C)[e],
			label: Z(v)[e] ?? e
		}, null, 8, ["name", "label"])) : (q(), V(I, { key: 1 }, [U(X(e), 1)], 64))]))], 64))), 128))]), H("span", kt, X(e.label), 1)]))), 128))])], 8, St)])) : B("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), jt = { class: "volume" }, Mt = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = ne(), { t: r } = a(), i = R(() => t.muted ? 0 : t.volume), o = R(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Q(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (q(), V("div", jt, [W(O, {
			name: o.value,
			label: Z(t).muted ? Z(r)("player.unmute") : Z(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => Z(t).toggleMute()
		}, null, 8, ["name", "label"]), W(ie, {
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
}), [["__scopeId", "data-v-e76a3b82"]]), Nt = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		return (e, t) => (q(), z(A, {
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
}), [["__scopeId", "data-v-4530b308"]]), Pt = "auto", Ft = "original";
function It(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function Lt(e) {
	return e >= 2160 ? "4K" : It(e);
}
function Rt(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = It(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: Lt(r.height)
		}));
	}
	return n;
}
function zt(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) It(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function Bt(e, t) {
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
function Vt(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function Ht(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && Bt(e, n) >= 0;
}
function Ut(e, t) {
	if (t < 0) return Pt;
	let n = e.find((e) => e.index === t);
	return n ? It(n.height) : Pt;
}
// src/components/player/QualityMenu.vue
var Wt = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "QualityMenu",
	props: /*@__PURE__*/ Fe({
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
	emits: /*@__PURE__*/ Fe(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, i = Ve(e, "open"), o = J(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = ne(), { t: f } = a(), p = R(() => Rt(r.levels)), m = R(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = It(i.height);
				e.has(a) || n && zt(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: Lt(i.height)
				}));
			}
			return t;
		}), h = R(() => p.value.length >= 2 ? p.value : m.value), g = R(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = R(() => Bt(r.levels, g.value)), v = R(() => g.value && _.value >= 0 ? {
			value: Ft,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = R(() => h.value.length >= 2), b = R(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: Lt(r.activeHeight) })), x = R(() => [
			{
				value: Pt,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), S = R(() => r.autoEnabled ? Pt : v.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? Ft : Ut(r.levels, r.currentLevel));
		function C(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : zt(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (q(), z(A, {
			key: 0,
			ref_key: "selectRef",
			ref: o,
			class: "quality-menu",
			tone: "glass",
			"model-value": S.value,
			options: x.value,
			label: Z(f)("player.quality"),
			open: i.value,
			"onUpdate:open": t[0] ||= (e) => i.value = e,
			"onUpdate:modelValue": C
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : B("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]), Gt = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
			...ue(n.styleConfig),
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
		Q(() => n.controlsRoot, p, { immediate: !0 }), Re(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return de(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return de(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return ce(m, M(t, i.value));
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
				he(n.video, n.language);
				let e = _();
				e.length && (a.value = e);
			}, 0);
		}
		function T() {
			C(), b(), m?.removeEventListener("cuechange", S), h?.removeEventListener("load", S), m = null, h = null;
		}
		function ee(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		function te() {
			T(), he(n.video, n.language);
			let e = N(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = ee(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Q(() => [n.video, n.language], te, { immediate: !0 }), Q(i, x), Re(T), t({ lines: a }), (t, n) => a.value.length ? (q(), V("div", {
			key: 0,
			class: K(["player__captions", { "is-lifted": e.lifted }]),
			style: Le(c.value)
		}, [(q(!0), V(I, null, Y(a.value, (e, t) => (q(), V("p", {
			key: t,
			class: "player__caption-line"
		}, X(e), 1))), 128))], 6)) : B("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), Kt = ["aria-label", "aria-expanded"], qt = ["aria-label"], Jt = { class: "capmenu__head" }, Yt = { class: "capmenu__title" }, Xt = ["aria-label"], Zt = ["aria-checked", "tabindex"], Qt = { class: "capmenu__check" }, $t = { class: "capmenu__optlabel" }, en = [
	"aria-checked",
	"tabindex",
	"onClick"
], tn = { class: "capmenu__check" }, nn = { class: "capmenu__optlabel" }, rn = { class: "capmenu__check" }, an = { class: "capmenu__optlabel" }, on = { class: "capmenu__title capmenu__title--sub" }, sn = ["aria-label"], cn = [
	"aria-checked",
	"tabindex",
	"onClick"
], ln = { class: "capmenu__check" }, un = { class: "capmenu__optlabel" }, dn = { class: "capmenu__field" }, fn = { class: "capmenu__fieldlabel" }, pn = ["aria-label"], mn = ["aria-label"], hn = { class: "capmenu__stepvalue" }, gn = ["aria-label"], _n = ["aria-label", "disabled"], vn = { class: "capmenu__field" }, yn = { class: "capmenu__fieldlabel" }, bn = ["aria-label"], xn = ["aria-label"], Sn = { class: "capmenu__stepvalue" }, Cn = ["aria-label"], wn = ["aria-label", "disabled"], Tn = { class: "capmenu__title capmenu__title--sub" }, En = { class: "capmenu__style" }, Dn = { class: "capmenu__field" }, On = { class: "capmenu__fieldlabel" }, kn = { class: "capmenu__field" }, An = { class: "capmenu__fieldlabel" }, jn = { class: "capmenu__field" }, Mn = { class: "capmenu__fieldlabel" }, Nn = { class: "capmenu__field" }, Pn = { class: "capmenu__fieldlabel" }, Fn = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		let n = e, r = t, i = l(), o = ne(), { t: s } = a(), c = Pe("phlixConfig", null), d = R(() => c?.locale ?? null), f = R(() => P(le, s)), p = R(() => P(fe, s)), m = R(() => P(ge, s)), h = R(() => P(me, s)), g = J(null), _ = J(null), v = R(() => i.subtitleLang), y = R(() => n.tracks.some((e) => ve(e) === v.value)), b = R(() => y.value ? "captions" : "captions-off"), x = R(() => y.value ? n.tracks.findIndex((e) => ve(e) === v.value) + 1 : 0), S = R(() => n.activeAudio >= 0 ? n.activeAudio : 0);
		function C(e) {
			r("update:open", e);
		}
		function w() {
			C(!1);
		}
		function T(e) {
			i.setSubtitle(e), o.defaultSubtitleLang = e, o.subtitlePreferenceSet = !0;
		}
		function ee(e) {
			r("select-audio", e);
		}
		function te() {
			r("add-subtitles"), w();
		}
		function re(e, t, n) {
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
		function E(e) {
			let t = re(e, n.tracks.length + 1, x.value);
			t !== null && T(t === 0 ? null : ve(n.tracks[t - 1]));
		}
		function ie(e) {
			let t = re(e, n.audioTracks.length, S.value);
			t !== null && ee(n.audioTracks[t].index);
		}
		function ae(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function M(e) {
			o.captionStyle = {
				...o.captionStyle,
				textColor: String(e)
			};
		}
		function oe(e) {
			o.captionStyle = {
				...o.captionStyle,
				background: e
			};
		}
		function se(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function N(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function ce(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function ue() {
			i.setSubtitleOffset(0);
		}
		function de() {
			i.setAudioOffset(0);
		}
		function pe(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		k(_, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (w(), !0)
		});
		function he(e) {
			g.value && !g.value.contains(e.target) && w();
		}
		return Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", he, !0) : document.removeEventListener("pointerdown", he, !0));
		}, { immediate: !0 }), Re(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", he, !0);
		}), (t, n) => (q(), V("div", {
			ref_key: "rootEl",
			ref: g,
			class: "capmenu"
		}, [H("button", {
			type: "button",
			class: K(["capmenu__btn", { "is-active": y.value }]),
			"aria-label": y.value ? Z(s)("player.captionsOn") : Z(s)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: n[0] ||= (t) => C(!e.open)
		}, [W(D, { name: b.value }, null, 8, ["name"])], 10, Kt), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			H("div", Jt, [H("h3", Yt, X(Z(s)("player.subtitles")), 1), W(O, {
				name: "x",
				label: Z(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.subtitleTrack"),
				onKeydown: E
			}, [H("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => T(null)
			}, [H("span", Qt, [y.value ? B("", !0) : (q(), z(D, {
				key: 0,
				name: "check"
			}))]), H("span", $t, X(Z(s)("player.off")), 1)], 8, Zt), (q(!0), V(I, null, Y(e.tracks, (e, t) => (q(), V("button", {
				key: Z(ve)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === Z(ve)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => T(Z(ve)(e))
			}, [H("span", tn, [v.value === Z(ve)(e) ? (q(), z(D, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", nn, X(Z(j)(e, Z(s), d.value)), 1)], 8, en))), 128))], 40, Xt),
			H("button", {
				type: "button",
				class: "capmenu__add",
				onClick: te
			}, [H("span", rn, [W(D, { name: "plus" })]), H("span", an, X(Z(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (q(), V(I, { key: 0 }, [H("h3", on, X(Z(s)("player.audio")), 1), H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.audioTrack"),
				onKeydown: ie
			}, [(q(!0), V(I, null, Y(e.audioTracks, (t) => (q(), V("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => ee(t.index)
			}, [H("span", ln, [e.activeAudio === t.index ? (q(), z(D, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", un, X(Z(j)(t, Z(s), d.value)), 1)], 8, cn))), 128))], 40, sn)], 64)) : B("", !0),
			H("div", dn, [H("span", fn, X(Z(s)("player.subtitleDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.subtitleDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => N(-1)
				}, "−", 8, mn),
				H("span", hn, X(Z(s)("player.delayValue", { offset: pe(Z(i).subtitleOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => N(1)
				}, "+", 8, gn),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => ue()
				}, "↺", 8, _n)
			], 8, pn)]),
			H("div", vn, [H("span", yn, X(Z(s)("player.audioDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.audioDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => ce(-1)
				}, "−", 8, xn),
				H("span", Sn, X(Z(s)("player.delayValue", { offset: pe(Z(i).audioOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => ce(1)
				}, "+", 8, Cn),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).audioOffset === 0,
					onClick: n[7] ||= (e) => de()
				}, "↺", 8, wn)
			], 8, bn)]),
			H("h3", Tn, X(Z(s)("player.captionStyle")), 1),
			H("div", En, [
				H("div", Dn, [H("span", On, X(Z(s)("player.size")), 1), W(A, {
					"model-value": Z(o).captionStyle.size,
					options: f.value,
					label: Z(s)("player.captionSize"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", kn, [H("span", An, X(Z(s)("player.color")), 1), W(A, {
					"model-value": Z(o).captionStyle.textColor,
					options: p.value,
					label: Z(s)("player.captionColor"),
					"onUpdate:modelValue": M
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", jn, [H("span", Mn, X(Z(s)("player.background")), 1), W(A, {
					"model-value": Z(o).captionStyle.background,
					options: m.value,
					label: Z(s)("player.captionBackground"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Nn, [H("span", Pn, X(Z(s)("player.edge")), 1), W(A, {
					"model-value": Z(o).captionStyle.edge,
					options: h.value,
					label: Z(s)("player.captionEdge"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, qt)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), In = { class: "subsearch" }, Ln = { class: "subsearch__langs" }, Rn = { class: "subsearch__legend" }, zn = { class: "subsearch__chips" }, Bn = { class: "subsearch__actions" }, Vn = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, Hn = {
	key: 2,
	class: "subsearch__prompt"
}, Un = {
	key: 3,
	class: "subsearch__list"
}, Wn = { class: "subsearch__meta" }, Gn = { class: "subsearch__release" }, Kn = { class: "subsearch__signals" }, qn = { class: "subsearch__provider" }, Jn = ["aria-label"], Yn = {
	key: 2,
	class: "subsearch__stat"
}, Xn = {
	key: 3,
	class: "subsearch__stat"
}, Zn = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		let i = t, o = r, { t: s } = a(), c = re(), l = Pe("phlixConfig", null), u = R(() => l?.locale ?? null), d = [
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
		function ee() {
			o("update:open", !1);
		}
		function te(t) {
			if (t instanceof e) {
				if (t.status === 429) {
					let e = t.body && typeof t.body == "object" ? t.body : {}, n = typeof e.downloadsRemaining == "number" ? e.downloadsRemaining : null, r = typeof e.resetTimeUtc == "string" ? e.resetTimeUtc : null;
					r ? c.warning(s("player.subtitleQuotaReset", { time: ne(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
		}
		function ne(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function E(e) {
			let t = x(e);
			if (y.value.has(t) || b.value.has(t)) return;
			let n = new Set(y.value);
			n.add(t), y.value = n;
			try {
				let n = et([(await w().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(b.value);
				r.add(t), b.value = r;
				let a = _e(e.language, u.value);
				c.success(a ? s("player.subtitleAdded", { language: a }) : s("player.subtitleAddedGeneric")), n && o("added", n);
			} catch (e) {
				te(e);
			} finally {
				let e = new Set(y.value);
				e.delete(t), y.value = e;
			}
		}
		return Q(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, y.value = /* @__PURE__ */ new Set(), b.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (q(), z(ye, {
			"model-value": t.open,
			title: Z(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: $(() => [W(be, {
				variant: "ghost",
				onClick: ee
			}, {
				default: $(() => [U(X(Z(s)("common.close")), 1)]),
				_: 1
			})]),
			default: $(() => [H("div", In, [
				H("fieldset", Ln, [H("legend", Rn, X(Z(s)("player.subtitleSearchLanguages")), 1), H("div", zn, [(q(!0), V(I, null, Y(f.value, (e) => (q(), z(xe, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": Z(_e)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: $(() => [U(X(Z(_e)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				H("div", Bn, [W(be, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: T
				}, {
					default: $(() => [U(X(Z(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (q(), V("div", Vn, [W(Se, { label: Z(s)("player.subtitleSearching") }, null, 8, ["label"]), H("span", null, X(Z(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (q(), z(we, {
					key: 1,
					icon: "captions",
					title: Z(s)("player.subtitleSearchEmpty"),
					description: Z(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (q(), V("ul", Un, [(q(!0), V(I, null, Y(S.value, (e) => (q(), V("li", {
					key: x(e),
					class: "subsearch__item"
				}, [H("div", Wn, [H("p", Gn, X(e.releaseName || e.provider), 1), H("div", Kn, [
					W(Ce, {
						tone: "neutral",
						size: "sm"
					}, {
						default: $(() => [U(X(Z(_e)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (q(), z(Ce, {
						key: 0,
						tone: "info",
						size: "sm",
						label: Z(s)("player.subtitleHearingImpairedFull")
					}, {
						default: $(() => [U(X(Z(s)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : B("", !0),
					H("span", qn, X(e.provider), 1),
					e.rating > 0 ? (q(), V("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": Z(s)("player.subtitleRating", { rating: e.rating })
					}, [W(D, { name: "star" }), U(" " + X(e.rating), 1)], 8, Jn)) : B("", !0),
					e.downloadCount > 0 ? (q(), V("span", Yn, X(Z(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : B("", !0),
					e.fps ? (q(), V("span", Xn, X(Z(s)("player.subtitleFps", { fps: e.fps })), 1)) : B("", !0)
				])]), W(be, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": Z(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => E(e)
				}, {
					default: $(() => [U(X(y.value.has(x(e)) ? Z(s)("player.subtitleAdding") : Z(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (q(), V("p", Hn, X(Z(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), Qn = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function $n(e, t, n, r, i, a, o) {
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
		r: Qn(d / m),
		g: Qn(f / m),
		b: Qn(p / m)
	};
}
function er(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: $n(e, t, n, 0, 0, r, n),
		right: $n(e, t, n, t - r, 0, t, n),
		center: $n(e, t, n, 0, 0, t, n)
	};
}
function tr({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var nr = (e) => `${Math.round(e * 1e3) / 10}%`;
function rr(e, t = 1) {
	return ir(e, t).map((e) => `radial-gradient(${nr(e.rx)} ${nr(e.ry)} at ${nr(e.cx)} ${nr(e.cy)}, ${tr(e.color, e.alpha)}, transparent ${nr(e.stop)})`).join(", ");
}
function ir(e, t = 1) {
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
function ar(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, tr(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function or(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function sr(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var cr = ["width", "height"], lr = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
			r.value = sr(i);
		}
		let o = R(() => n.enabled && !n.reducedMotion && !r.value), s = R(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = J(null), l = J(!1), u = J(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				ar(f, ir(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return or(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = er(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = rr(r));
			} catch {
				v = !0, c.value = null, l.value = !1;
			}
		}
		function x(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let S = null, C = null, w = null, T = 0, ee = !1;
		function te(e) {
			C = e, S = e.requestVideoFrameCallback(ne);
		}
		function ne(e) {
			if (!ee) return;
			e - T >= 250 && (T = e, b());
			let t = n.video;
			x(t) && te(t);
		}
		function re() {
			if (ee || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (ee = !0, T = 0, te(e)) : (b(), v || (ee = !0, w = setInterval(b, 250)));
		}
		function E() {
			ee = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Q(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			E(), e && t && re();
		}, { immediate: !0 }), ze(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), Re(() => {
			E(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let D = R(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (q(), V("div", {
			class: K(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Le(o.value ? D.value : void 0),
			"aria-hidden": "true"
		}, [H("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: Z(112),
			height: Z(72),
			"aria-hidden": "true"
		}, null, 8, cr)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), ur = ["aria-label"], dr = { class: "resume__label" }, fr = { class: "resume__time numeric" }, pr = { class: "resume__actions" }, mr = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = R(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (q(), V("div", {
			class: "resume",
			role: "region",
			"aria-label": Z(r)("player.resumePlayback")
		}, [H("p", dr, [
			U(X(i.value[0]), 1),
			H("span", fr, X(Z(w)(e.seconds)), 1),
			U(X(i.value[1]), 1)
		]), H("div", pr, [H("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [W(D, { name: "play" }), H("span", null, X(Z(r)("player.resume")), 1)]), H("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [W(D, { name: "rewind" }), H("span", null, X(Z(r)("player.startOver")), 1)])])], 8, ur));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), hr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], gr = /* @__PURE__ */ new Set([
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
function _r(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function vr(...e) {
	return e.some((e) => gr.has(_r(e)));
}
function yr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function br(e) {
	return e?.error?.code === 2;
}
function xr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var Sr = 3e4;
function Cr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && Ar.get(t) === "hevc";
}
function wr(e) {
	let t = { forceTranscode: "1" };
	return Cr(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Tr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function Er(e) {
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
var Dr = 2 * Math.PI * 15;
function Or(e, t, n = Dr) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var kr = /* @__PURE__ */ new Map([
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
]), Ar = /* @__PURE__ */ new Map([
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
]), jr = /* @__PURE__ */ new Set(["h264"]), Mr = /* @__PURE__ */ new Map([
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
function Nr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = Ar.get(t);
	return n === void 0 ? "transcode" : jr.has(n) ? "direct" : "probe";
}
function Pr(e) {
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
var Fr = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function Ir(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return Fr.get(t) ?? "video/mp4";
}
function Lr(e, t = "video/mp4") {
	let n = kr.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function Rr(e, t = "video/mp4") {
	if (!e) return !0;
	let n = Lr(e, t);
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
async function zr(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = Ar.get(n), i = r === void 0 ? void 0 : Mr.get(r);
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
async function Br(e, t, n = "") {
	if (vr(...e)) return !0;
	let r = e.map((e) => _r(e)).find((e) => hr.includes(e)) ?? "";
	if (!hr.includes(r)) return !1;
	let i = Ir(r), a = Nr(n);
	if (a === "transcode" || a === "probe" && !await zr(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await Rr(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var Vr = ["aria-label"], Hr = ["src"], Ur = { class: "upnext__body" }, Wr = { class: "upnext__eyebrow" }, Gr = { class: "upnext__title" }, Kr = {
	key: 0,
	class: "upnext__cd numeric"
}, qr = { class: "upnext__actions" }, Jr = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, Yr = ["r"], Xr = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], Zr = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = R(() => i.posterUrl ?? i.media.poster_url ?? null), l = R(() => Or(i.remaining, i.total));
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
			}, null, 8, Hr)) : B("", !0),
			H("div", Ur, [
				H("p", Wr, X(Z(n)("player.upNext")), 1),
				H("h4", Gr, X(e.media.name), 1),
				e.counting ? (q(), V("p", Kr, X(e.remaining > 0 ? Z(n)("player.startsIn", { count: e.remaining }) : Z(n)("player.startingNow")), 1)) : B("", !0),
				H("div", qr, [H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [W(D, { name: "play" }), H("span", null, X(Z(n)("player.playNow")), 1)]), H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, X(Z(n)("player.cancel")), 1)])
			]),
			e.counting ? (q(), V("svg", Jr, [H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, Yr), H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": Z(Dr),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, Xr)])) : B("", !0)
		], 8, Vr));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Qr = {
	class: "transcode",
	role: "alert"
}, $r = { class: "transcode__card" }, ei = { class: "transcode__heading" }, ti = { class: "transcode__body" }, ni = { class: "transcode__actions" }, ri = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (q(), V("div", Qr, [H("div", $r, [
			W(D, {
				name: "alert",
				class: "transcode__icon"
			}),
			H("h3", ei, X(Z(r)("player.transcodeHeading")), 1),
			H("p", ti, X(e.title ? Z(r)("player.transcodeBodyTitled", { title: e.title }) : Z(r)("player.transcodeBodyUntitled")), 1),
			H("div", ni, [H("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [W(D, { name: "refresh" }), H("span", null, X(Z(r)("common.retry")), 1)]), H("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [W(D, { name: "arrow-left" }), H("span", null, X(Z(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), ii = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, ai = { class: "prep__card" }, oi = { class: "prep__heading" }, si = { class: "prep__body" }, ci = ["aria-label", "aria-valuenow"], li = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (q(), V("div", ii, [H("div", ai, [
			W(D, {
				name: "spinner",
				class: "prep__spinner"
			}),
			H("h3", oi, X(Z(n)("player.transcodePreparingHeading")), 1),
			H("p", si, X(e.title ? Z(n)("player.transcodePreparingTitled", { title: e.title }) : Z(n)("player.transcodePreparingUntitled")), 1),
			H("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": Z(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [H("div", {
				class: "prep__bar-fill",
				style: Le({ width: r() + "%" })
			}, null, 4)], 8, ci),
			H("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [W(D, { name: "arrow-left" }), H("span", null, X(Z(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), ui = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		return (e, t) => (q(), z(L, { name: "skip" }, {
			default: $(() => [s.value ? (q(), V("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: Ue(c, ["stop"])
			}, [H("span", null, X(s.value.label), 1), W(D, { name: "skip-forward" })])) : B("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), di = ["aria-label"], fi = ["onClick"], pi = { class: "skip-controls__label" }, mi = 5, hi = 30, gi = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
			let n = o(e.startMs), r = n - mi, i = n + hi;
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
		}, [(q(!0), V(I, null, Y(h.value, (e) => (q(), V("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: Ue((t) => g(e), ["stop"])
		}, [H("span", pi, X(f(e.type)), 1), W(D, { name: "skip-forward" })], 8, fi))), 128))], 8, di)) : B("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), _i = ["aria-label", "aria-expanded"], vi = ["aria-label"], yi = { class: "chapterlist__head" }, bi = { class: "chapterlist__title" }, xi = ["aria-label"], Si = ["onClick"], Ci = { class: "chapterlist__index" }, wi = { class: "chapterlist__name" }, Ti = { class: "chapterlist__meta" }, Ei = { class: "chapterlist__time" }, Di = {
	key: 0,
	class: "chapterlist__duration"
}, Oi = {
	key: 1,
	class: "chapterlist__empty"
}, ki = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = w(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = w(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = J(null), u = J(null);
		k(u, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), Re(() => {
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
		}, [W(D, { name: "list" })], 10, _i), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.chapterList"),
			tabindex: "-1"
		}, [H("div", yi, [H("h3", bi, X(Z(i)("player.chapters")), 1), W(O, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: o
		}, null, 8, ["label"])]), c.value.length > 0 ? (q(), V("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": Z(i)("player.chapterList")
		}, [(q(!0), V(I, null, Y(c.value, (e) => (q(), V("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [H("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => f(e.chapter)
		}, [
			H("span", Ci, X(e.index), 1),
			H("span", wi, X(e.label), 1),
			H("span", Ti, [H("span", Ei, X(e.startLabel), 1), e.durationLabel ? (q(), V("span", Di, "· " + X(e.durationLabel), 1)) : B("", !0)])
		], 8, Si)]))), 128))], 8, xi)) : (q(), V("p", Oi, X(Z(i)("player.noChapters")), 1))], 8, vi)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), Ai = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, ji = { class: "marker-timeline__ticks" }, Mi = [
	"title",
	"aria-label",
	"onClick"
], Ni = { class: "marker-timeline__tooltip" }, Pi = { class: "marker-timeline__tooltip-label" }, Fi = { class: "marker-timeline__tooltip-time numeric" }, Ii = ["onClick"], Li = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		}, [d.value ? (q(), V("div", Ai, [t[0] ||= H("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [H("polygon", { points: "5,3 19,12 5,21" })], -1), U(" " + X(f.value), 1)])) : B("", !0), H("div", ji, [(q(!0), V(I, null, Y(l.value, (e) => (q(), V("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: Le({ left: `${e.ratio * 100}%` })
		}, [H("button", {
			type: "button",
			class: K(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: Le({ "--tick-color": e.color }),
			title: `${e.label} — ${Z(w)(e.startSec)}`,
			"aria-label": `${e.label} at ${Z(w)(e.startSec)}`,
			onClick: Ue((t) => p(e), ["stop"])
		}, null, 14, Mi), H("span", Ni, [
			H("span", Pi, X(e.label), 1),
			H("span", Fi, X(Z(w)(e.startSec)), 1),
			H("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: Ue((t) => m(e), ["stop"])
			}, X(Z(i)("player.findSimilar")), 9, Ii)
		])], 4))), 128))])], 2)) : B("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), Ri = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], zi = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, Bi = ["aria-label"], Vi = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], Hi = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
			h.value = !1, e && Ie(() => _.value?.focus());
		}
		function T(e, t = !0) {
			p(e), h.value = !1, t && Ie(() => _.value?.focus());
		}
		function ee(e) {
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
		function te(e) {
			y.value = e;
		}
		function ne(e) {
			g.value && e.target instanceof Node && !g.value.contains(e.target) && w(!1);
		}
		return Q(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ne, !0), Ie(() => S(x(), y.value))) : document.removeEventListener("pointerdown", ne, !0));
		}), Re(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", ne, !0);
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
			onKeydown: [He(Ue(C, ["prevent"]), ["down"]), He(Ue(C, ["prevent"]), ["up"])]
		}, [W(D, { name: "moon" }), l.value ? (q(), V("span", zi, X(m(c.value)), 1)) : B("", !0)], 42, Ri), W(L, { name: "dropdown" }, {
			default: $(() => [h.value ? (q(), V("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: v,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": Z(r)("player.sleepTimer"),
				onKeydown: ee
			}, [(q(!0), V(I, null, Y(o.value, (e, t) => (q(), V("li", {
				key: e.value,
				class: K(["sleep-timer__option", { "is-selected": s.value === e.value }]),
				role: "option",
				"aria-selected": s.value === e.value,
				tabindex: y.value === t ? 0 : -1,
				onFocus: (e) => te(t),
				onClick: (t) => T(e.value)
			}, X(e.label), 43, Vi))), 128))], 40, Bi)) : B("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Ui = {
	key: 0,
	class: "syncplay-overlay"
}, Wi = { class: "syncplay-overlay__badge" }, Gi = { class: "syncplay-overlay__label" }, Ki = { class: "syncplay-overlay__status-label" }, qi = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, Ji = { class: "syncplay-overlay__reconnect-label" }, Yi = { class: "syncplay-overlay__members" }, Xi = { class: "syncplay-overlay__member-count" }, Zi = { class: "syncplay-overlay__member-list" }, Qi = { class: "syncplay-overlay__member-name" }, $i = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, ea = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = te(), o = r(), s = R(() => t.apiBase ?? o.value), c = R(() => i.currentRoom?.name ?? "SyncPlay"), l = R(() => i.onlineMembers.length), u = R(() => i.syncStatus), d = R(() => {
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
		return (e, t) => Z(i).isInRoom ? (q(), V("div", Ui, [
			H("div", Wi, [W(D, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), H("span", Gi, "SyncPlay: " + X(c.value), 1)]),
			H("div", { class: K(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [W(D, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), H("span", Ki, X(d.value), 1)], 2),
			Z(i).reconnectExhausted ? (q(), V("div", qi, [
				W(D, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				H("span", Ji, X(Z(n)("syncplay.reconnectExhausted")), 1),
				W(be, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: $(() => [U(X(Z(n)("common.retry")), 1)]),
					_: 1
				})
			])) : B("", !0),
			H("div", Yi, [H("span", Xi, [W(D, { name: "user" }), U(" " + X(Z(n)("syncplay.members", { count: l.value })), 1)]), H("ul", Zi, [(q(!0), V(I, null, Y(Z(i).onlineMembers.slice(0, 5), (e) => (q(), V("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= H("span", { class: "syncplay-overlay__member-dot" }, null, -1), H("span", Qi, X(e.name), 1)]))), 128)), Z(i).onlineMembers.length > 5 ? (q(), V("li", $i, X(Z(n)("syncplay.moreMembers", { count: Z(i).onlineMembers.length - 5 })), 1)) : B("", !0)])]),
			W(be, {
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
function ta(e, t) {
	return String(o(e, t));
}
function na(e, t) {
	let n = !1, r = t.map((t) => {
		let r = ta(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var ra = { class: "player__stage" }, ia = ["src", "poster"], aa = [
	"src",
	"srclang",
	"label"
], oa = {
	key: 0,
	class: "player__buffering"
}, sa = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, ca = { class: "player__meta" }, la = ["aria-label"], ua = { class: "player__meta-text" }, da = { class: "player__eyebrow" }, fa = { class: "player__title" }, pa = { class: "player__sub numeric" }, ma = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, ha = {
	key: 1,
	class: "player__center"
}, ga = ["aria-label"], _a = ["aria-label"], va = ["aria-label"], ya = { class: "player__btnrow" }, ba = ["aria-label"], xa = ["aria-label"], Sa = ["aria-label"], Ca = { class: "player__time numeric" }, wa = ["aria-label", "aria-pressed"], Ta = ["title"], Ea = ["aria-label"], Da = ["aria-label"], Oa = ["aria-label", "aria-pressed"], ka = ["aria-label", "aria-pressed"], Aa = ["aria-label"], ja = { class: "similar-modal" }, Ma = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, Na = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, Pa = { class: "similar-modal__state-title" }, Fa = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Ia = { class: "similar-modal__state-title" }, La = { class: "similar-modal__state-hint" }, Ra = {
	key: 3,
	class: "similar-modal__results"
}, za = ["onClick"], Ba = { class: "similar-modal__poster" }, Va = ["src", "alt"], Ha = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, Ua = { class: "similar-modal__result-body" }, Wa = { class: "similar-modal__result-title" }, Ga = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Ka = { key: 0 }, qa = /*#__PURE__*/ E(/* @__PURE__ */ G({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), h = ne(), { t: v } = a(), b = te(), x = d(), C = R(() => x.isFavorite(o.media.id)), T = R(() => x.likeLevel(o.media.id));
		function ee() {
			x.toggleFavorite(o.media.id, Ne());
		}
		function E(e) {
			x.setLike(o.media.id, e, Ne());
		}
		let O = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], k = J(null), ie = J(null), A = J(null), j = J(!0), M = R(() => Math.floor(u.position)), N = J(!1), ce = J(!1), le = J(!1), ue = J(!1), de = y(), fe = J(!1), P = J(!1), me = J(!1), he = J(!1), ge = J(null), _e = J(null), ve = J(!1), be = re(), xe = J(!1);
		function Ce(e) {
			be.success(v("syncplay.joinedRoom", { name: e.name }));
		}
		let we = R(() => fe.value ? 1.35 : 1), F = J(vr(o.streamUrl, o.media.path)), Ee = R(() => Pr(o.media.streams)), De = 0;
		async function Oe() {
			let e = ++De;
			if (F.value) return;
			let t = await Br([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Ee.value);
			if (e !== De || !t || F.value) return;
			F.value = !0;
			let n = k.value?.currentTime ?? 0;
			qe(n > 0 ? n : $e.value);
		}
		Q([() => o.playbackAudioTracks, Ee], () => {
			Oe();
		}, { immediate: !0 });
		let ke = Pe("phlixConfig", null), Ae = r(), je = Pe("resumeReporter", null), Me = !1;
		function Ne() {
			return Ae.value;
		}
		let L = gt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: ke?.playerHlsConfig
		}), G = _({ apiBase: () => o.apiBase ?? "" }), Fe = null;
		function Le(e) {
			Fe !== null && clearTimeout(Fe), Fe = setTimeout(() => {
				Fe = null, G.fetch(e);
			}, 0);
		}
		let Be = R(() => o.thumbnailAt ?? G.thumbnailAt), Ve = R(() => F.value ? void 0 : o.streamUrl), He = R(() => F.value && L.state.value !== "ready"), We = R(() => F.value && (L.state.value === "preparing" || L.state.value === "idle")), Ke = R(() => F.value && L.state.value === "error");
		function qe(e = 0) {
			let t = k.value, n = navigator.connection?.downlinkMax, r = ct(n);
			t && L.start(t, o.media.id, r, e);
		}
		function Je() {
			let e = k.value?.currentTime ?? 0;
			qe(e > 0 ? e : $e.value);
		}
		function Ye(e) {
			u.quality === "original" && e !== "auto" ? L.loadVariantPlaylist(Ft) : typeof e == "string" && e !== "auto" ? L.loadVariantPlaylist(e) : L.setLevel(e);
		}
		let Xe = !1;
		function Ze() {
			h.defaultQuality = Pt;
		}
		function Qe() {
			let e = L.levels.value;
			if (e.length === 0) return !1;
			let t = h.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = L.variants.value;
				if (!t || t.length === 0) return !1;
				if (Ht(e, t)) L.loadVariantPlaylist(Ft);
				else {
					let t = Vt(e);
					t >= 0 && L.setNextLevel(t), Ze();
				}
				return !0;
			}
			let n = zt(e, t);
			return n >= 0 ? L.setNextLevel(n) : Ze(), !0;
		}
		Q(() => L.levels.value, (e) => {
			Xe || e.length === 0 || Qe() && (Xe = !0);
		}), Q(() => L.variants.value, (e) => {
			!Xe && e?.length && Ie(() => {
				Xe || Qe() && (Xe = !0);
			});
		}, { deep: !0 });
		let $e = J(u.resumePositionFor(o.media.id) ?? 0), et = J(!F.value && $e.value > 0), tt = null, nt = J(!1), rt = J(8), it, at = J(null), ot = J(0), st = J(!1), lt = J([]), ut = J(!1), dt = J(null);
		function ft(e, t) {
			at.value = e, ot.value = t, lt.value = [], dt.value = null, st.value = !0, vt(e, t);
		}
		let pt = null, mt = null, ht = null;
		function _t() {
			let e = o.apiBase ?? "";
			return (mt === null || ht !== e) && (mt = new n({ baseUrl: e }), ht = e), mt;
		}
		async function vt(e, t) {
			pt?.abort(), pt = new AbortController(), ut.value = !0, dt.value = null;
			try {
				let n = await _t().searchByMarker(e, t, 30, 20, pt.signal);
				lt.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				dt.value = v("player.similarFailed"), lt.value = [];
			} finally {
				ut.value = !1;
			}
		}
		function yt() {
			pt?.abort(), st.value = !1, lt.value = [], dt.value = null, at.value = null;
		}
		let bt = Pe(Ge, null), xt = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, St = R(() => at.value ? v(xt[at.value]) : v("player.similarMedia"));
		function Ct(e) {
			yt(), bt?.hasRoute("player") && bt.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let wt = R(() => u.upNext);
		function Tt() {
			F.value = vr(o.streamUrl, o.media.path), Oe(), $e.value = u.resumePositionFor(o.media.id) ?? 0, et.value = !F.value && $e.value > 0, tt = null, An = !1, vn = !1, hn.value = [], mn.value = !1, yn = !1, on.value = -1, Tn = null, Xe = !1, Me = !1, Zt(), Ut = !1, Jt = 0, qt = 0, kt(), nt.value = !1, L.reset(), k.value && (k.value.currentTime = 0), F.value && qe($e.value), Le(o.media.id);
		}
		function Et(e) {
			let t = k.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : tt = n, b.notifyTransportCommand("", "seek", { position: n });
		}
		function Dt() {
			Et($e.value), et.value = !1, k.value?.play()?.catch(() => {});
		}
		function Ot() {
			tt = null, Et(0), u.clearResume(o.media.id), et.value = !1, k.value?.play()?.catch(() => {});
		}
		function kt() {
			it &&= (clearInterval(it), void 0);
		}
		function jt() {
			rt.value = 8, kt(), it = setInterval(() => {
				--rt.value, rt.value <= 0 && (kt(), Lt());
			}, 1e3);
		}
		function It() {
			Me || (Me = !0, je?.finish()), _r(), j.value = !0, u.upNext && (nt.value = !0, h.autoplay && jt());
		}
		function Lt() {
			kt(), nt.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Rt() {
			kt(), nt.value = !1;
		}
		function Bt() {
			if (F.value) return;
			let e = k.value, t = br(e) && (e?.currentTime ?? 0) === 0;
			(yr(e) || t) && (Yt(), Zt(), F.value = !0, qe(e?.currentTime ?? 0));
		}
		let Ut = !1, Kt = null, qt = 0, Jt = 0;
		function Yt() {
			if (Ut) return;
			Ut = !0;
			let e = o.media?.id;
			e != null && e !== "" && _t().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, wr({ videoCodec: Ee.value })).catch(() => {});
		}
		function Xt() {
			if (Kt !== null || Ut || F.value) return;
			let e = k.value;
			e && (qt = Date.now(), Jt = e.currentTime, Kt = setTimeout(() => {
				Kt = null;
				let e = k.value;
				e && !F.value && Tr(Date.now(), qt, e.currentTime, Jt) && (Yt(), F.value = !0, qe(e.currentTime));
			}, Sr));
		}
		function Zt() {
			Kt !== null && (clearTimeout(Kt), Kt = null);
		}
		let Qt = J([]), $t = J([]), en = J(-1), tn = J(!1), nn = R(() => L.state.value === "ready" && L.audioTracks.value.length > 0), rn = R(() => L.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), an = R(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), on = J(-1), sn = R(() => !nn.value && !F.value && $t.value.length === 0 && an.value.length > 1), cn = R(() => $t.value.length > 0 ? !1 : L.state.value === "ready" ? !nn.value && L.hasAudio.value : !F.value && !sn.value && an.value.length === 1), ln = R(() => nn.value ? rn.value : sn.value ? an.value : $t.value.length > 0 ? $t.value : cn.value ? [{
			index: 0,
			language: "",
			label: v("player.audioOriginal"),
			kind: "audio"
		}] : $t.value), un = R(() => {
			if (nn.value) return L.currentAudioTrack.value;
			if (sn.value) {
				if (on.value >= 0) return on.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return $t.value.length === 0 && cn.value ? 0 : en.value;
		}), dn = J(!1), fn = u.subtitleLang, pn = R(() => {
			let e = o.apiBase ?? "", t = F.value ? L.subtitleTracks.value : na(e, o.playbackSubtitleTracks ?? []);
			if (hn.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = na(e, hn.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), mn = J(!1), hn = J([]), gn = R(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(h.defaultSubtitleLang), t(h.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function _n(e) {
			hn.value.some((t) => t.url === e.url) || (hn.value = [...hn.value, e]);
		}
		let vn = !1, yn = !1;
		function bn() {
			if (vn) return;
			if (h.subtitlePreferenceSet) {
				vn = !0;
				return;
			}
			let e = pn.value.find((e) => e.default);
			if (!e) return;
			let t = Qt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), fn = t.language, vn = !0);
		}
		function xn() {
			if (yn) return;
			let e = h.defaultAudioLang;
			if (!e) return;
			let t = ln.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = un.value;
			r >= 0 && r < t.length || (En(n), yn = !0);
		}
		let Sn = R(() => Qt.value.some((e) => e.language === u.subtitleLang));
		function Cn() {
			let e = k.value;
			Qt.value = se(e), $t.value = oe(e), en.value = ae(e), bn(), xn();
		}
		function wn() {
			if (Sn.value) fn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = fn && Qt.value.some((e) => e.language === fn) ? fn : Qt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let Tn = null;
		function En(e) {
			if (!cn.value) {
				if (nn.value) L.setAudioTrack(e);
				else if (sn.value) {
					if (e === un.value) return;
					on.value = e, Tn = e, F.value = !0, qe(k.value?.currentTime ?? 0);
				} else pe(k.value, e), en.value = e;
			}
		}
		Q(nn, (e) => {
			if (!e || Tn === null) return;
			let t = Tn;
			Tn = null, t >= 0 && t < L.audioTracks.value.length && L.setAudioTrack(t);
		}), Q(pn, () => {
			Ie(() => Cn());
		}, { deep: !0 });
		let Dn = null, On, kn = R(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), An = !1;
		function jn() {
			if (!o.autoplay || An || et.value || He.value) return;
			let e = k.value;
			if (!e || !e.paused) return;
			An = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function Mn() {
			jn();
		}
		function Nn() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function Pn() {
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
			if (ir !== null && (clearInterval(ir), ir = null), ar) {
				ar = !1;
				let e = k.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Xt(), b.notifyTransportCommand("", "play");
		}
		function zn() {
			u.pause(), u.setMediaPositionState(), N.value = !1, b.notifyTransportCommand("", "pause");
		}
		function Bn() {
			N.value = !0, _r(), j.value = !0;
		}
		function Vn() {
			N.value = !1, Dr();
		}
		function Hn() {
			let e = k.value;
			e && (Kt !== null && e.currentTime > Jt && Zt(), u.updateProgress(e.currentTime, e.duration, Ln(e)), b.isInRoom && b.updateLocalPosition(e.currentTime));
		}
		function Un() {
			let e = k.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, tt !== null && (e.currentTime = e.duration ? Math.min(e.duration, tt) : tt, tt = null), u.updateProgress(e.currentTime, e.duration, Ln(e)), u.setMediaPositionState(), Cn());
		}
		function Wn() {
			let e = k.value;
			e && u.updateProgress(e.currentTime, e.duration, Ln(e));
		}
		function Gn() {
			let e = k.value;
			e && (!ar && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Kn() {
			let e = k.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function qn() {
			u.setMediaPositionState();
		}
		function Jn() {
			u.setMediaPositionState();
		}
		function Yn(e) {
			let t = k.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, b.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Xn(e) {
			Yn(u.position + e);
		}
		function Qn() {
			le.value = !0, Dr();
		}
		function $n() {
			le.value = !1, Dr();
		}
		function er(e) {
			let t = O.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(O[e] - u.rate) ? n : e, 0), n = O[Math.min(O.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function tr() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Yn(t.startMs / 1e3);
		}
		function nr() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Yn(t.startMs / 1e3);
		}
		function rr() {
			ge.value?.toggleOpen();
		}
		let ir = null, ar = !1;
		function or() {
			let e = k.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			ir !== null && (clearInterval(ir), ir = null), ar = !0;
			let t = .05;
			ir = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(ir), ir = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		S({
			playPause: In,
			seekBy: Xn,
			frameStep: (e) => {
				u.playing || Yn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: sr,
			toggleFullscreen: ur,
			toggleCaptions: wn,
			toggleTheater: cr,
			togglePip: fr,
			skipIntro: tr,
			skipOutro: nr,
			sleepTimer: rr,
			seekToPercent: (e) => Yn(e * u.duration),
			speedStep: er,
			toggleHelp: () => {
				ue.value = !ue.value;
			},
			toggleQuality: () => {
				F.value ? (ve.value = !ve.value, _e.value?.toggleMenu?.()) : be.show({
					message: v("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ue.value && !tn.value && !dn.value && !xe.value && !mn.value && !st.value });
		function sr() {
			u.toggleMute();
		}
		function cr() {
			fe.value = !fe.value, c("theater", fe.value);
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
			e && (e.type === "seekTo" ? Et(e.value) : e.type === "seekBy" && Et(u.position + e.value));
		});
		function ur() {
			if (typeof document > "u") return;
			if (!he.value) {
				cr();
				return;
			}
			let e = ie.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function dr() {
			ce.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function fr() {
			let e = k.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function pr() {
			P.value = !0;
		}
		function hr() {
			P.value = !1;
		}
		let gr = 0;
		function _r() {
			On &&= (clearTimeout(On), void 0);
		}
		function xr(e) {
			On = setTimeout(Cr, e);
		}
		function Cr() {
			if (On = void 0, !u.playing || le.value || N.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - gr;
			t < e ? xr(e - t) : j.value = !1;
		}
		function Er() {
			_r(), !u.playing || le.value || N.value || xr(o.idleTimeout ?? 3e3);
		}
		function Dr() {
			gr = Date.now(), j.value = !0, Er();
		}
		function Or() {
			gr = Date.now(), j.value && On !== void 0 || Dr();
		}
		function kr(e) {
			g(e) && Dr();
		}
		let Ar = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", jr = "data-phlix-prev-tabindex", Mr = "__phlix_no_tabindex__";
		function Nr(e) {
			let t = ie.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Ar) ? [n] : Array.from(n.querySelectorAll(Ar));
				for (let n of t) if (e) {
					let e = n.getAttribute(jr);
					e === null || e === Mr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(jr);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(jr, n.getAttribute("tabindex") ?? Mr), n.setAttribute("tabindex", "-1"));
			}
		}
		Q(j, (e) => {
			typeof document < "u" && (Nr(e), !e && document.activeElement instanceof HTMLElement && ie.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Q(() => u.playing, (e) => {
			e ? (et.value = !1, Rt(), Er()) : (_r(), N.value = !1, j.value = !0);
		});
		let Fr = null;
		ze(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), x.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", dr), document.addEventListener("keydown", kr), me.value = document.pictureInPictureEnabled === !0, he.value = document.fullscreenEnabled === !0), Fr = u.bindMediaSession({
				onPlay: () => void k.value?.play()?.catch(() => {}),
				onPause: () => k.value?.pause(),
				onSeek: (e) => Yn(e),
				onNext: () => Lt(),
				onPrevious: () => Nn()
			}), Dn = k.value?.textTracks ?? null, Dn?.addEventListener?.("addtrack", Cn), Dn?.addEventListener?.("removetrack", Cn), Cn(), F.value && qe($e.value), Le(o.media.id);
		}), Q(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), Tt();
		}), Q(() => o.media?.id, () => {
			x.hydrate(o.media);
		}), Q(() => b.currentSession, (e) => {
			e && (e.state === "playing" ? (k.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (k.value?.pause(), u.pause()), b.updateLocalPosition(u.position), Math.abs(b.driftAmount) > 2 && Et(e.playbackPosition));
		});
		let Ir = null;
		return Q(() => b.pendingPlayMedia, async (e) => {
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
				if (b.pendingPlayMedia !== e) return;
			}
			if (t) {
				u.setCurrent(t, {
					resetPosition: !0,
					streamUrl: o.streamUrlFor?.(t) ?? ""
				}), k.value?.play()?.catch(() => {}), u.play(), b.consumePendingPlayMedia(), Ir = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			Ir !== n && (Ir = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Re(() => {
			je?.reportFinal?.(), _r(), kt(), L.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", dr), document.removeEventListener("keydown", kr)), Fr?.(), Dn?.removeEventListener?.("addtrack", Cn), Dn?.removeEventListener?.("removetrack", Cn), ir !== null && (clearInterval(ir), ir = null), Fe !== null && (clearTimeout(Fe), Fe = null), Zt();
		}), (t, n) => (q(), V("div", {
			ref_key: "containerRef",
			ref: ie,
			class: K(["player", {
				"is-chrome-hidden": !j.value,
				"is-theater": fe.value
			}]),
			"data-player-surface": "",
			onPointermove: Or,
			onPointerdown: Dr,
			onFocusin: Dr
		}, [W(lr, {
			video: k.value,
			enabled: Z(h).atmosphere,
			playing: Z(u).playing,
			"reduced-motion": Z(h).effectiveReducedMotion,
			intensity: we.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), H("div", ra, [
			H("video", {
				ref_key: "videoRef",
				ref: k,
				class: "player__video",
				src: Ve.value,
				poster: Z(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: Rn,
				onPause: zn,
				onTimeupdate: Hn,
				onLoadedmetadata: Un,
				onCanplay: Mn,
				onWaiting: Bn,
				onStalled: Bn,
				onPlaying: Vn,
				onProgress: Wn,
				onVolumechange: Gn,
				onRatechange: Kn,
				onSeeked: qn,
				onDurationchange: Jn,
				onEnded: It,
				onError: Bt,
				onEnterpictureinpicture: pr,
				onLeavepictureinpicture: hr,
				onClick: In
			}, [(q(!0), V(I, null, Y(pn.value, (e) => (q(), V("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, aa))), 128))], 40, ia),
			n[20] ||= H("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[21] ||= H("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			N.value ? (q(), V("div", oa, [W(Se, {
				size: 38,
				label: Z(v)("player.buffering")
			}, null, 8, ["label"]), H("span", sa, X(Z(v)("player.buffering")), 1)])) : B("", !0),
			H("div", ca, [H("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": Z(v)("player.back"),
				onClick: n[0] ||= Ue((e) => c("back"), ["stop"])
			}, [W(D, { name: "arrow-left" })], 8, la), H("div", ua, [
				H("p", da, X(Z(v)("player.nowPlaying")), 1),
				H("h2", fa, X(e.media.name), 1),
				H("div", pa, [(q(!0), V(I, null, Y(kn.value, (e, t) => (q(), V(I, { key: t }, [t > 0 && !e.cert ? (q(), V("span", ma, "·")) : B("", !0), H("span", { class: K({ player__cert: e.cert }) }, X(e.text), 3)], 64))), 128))])
			])]),
			He.value ? B("", !0) : (q(), V("div", ha, [
				j.value ? (q(), V("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(v)("player.seekBackward"),
					onClick: n[1] ||= Ue((e) => Xn(-10), ["stop"])
				}, [W(D, { name: "rewind" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, ga)) : B("", !0),
				H("button", {
					type: "button",
					class: K(["player__bigplay", { "is-playing": Z(u).playing }]),
					"aria-label": Z(u).playing ? Z(v)("player.pause") : Z(v)("player.play"),
					onClick: Ue(In, ["stop"])
				}, [W(D, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, _a),
				j.value ? (q(), V("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(v)("player.seekForward"),
					onClick: n[2] ||= Ue((e) => Xn(10), ["stop"])
				}, [W(D, { name: "forward" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, va)) : B("", !0)
			])),
			W(Gt, {
				video: k.value,
				language: Z(u).subtitleLang,
				"style-config": Z(h).captionStyle,
				lifted: j.value,
				"controls-root": A.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			He.value ? B("", !0) : (q(), V("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: A,
				class: "player__controls",
				onClick: n[9] ||= Ue(() => {}, ["stop"])
			}, [
				W(p, {
					position: M.value,
					duration: Z(u).duration,
					buffered: Z(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Be.value,
					onSeek: Yn,
					onScrubStart: Qn,
					onScrubEnd: $n
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				Z(h).showMarkerTimeline && e.markers && e.markers.length > 0 ? (q(), z(Li, {
					key: 0,
					position: M.value,
					duration: Z(u).duration,
					markers: e.markers,
					onSeek: Yn,
					onSimilar: ft
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : B("", !0),
				H("div", ya, [
					e.prevEpisode ? (q(), V("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(v)("player.previousEpisode"),
						onClick: Nn
					}, [W(D, { name: "skip-back" })], 8, ba)) : B("", !0),
					H("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": Z(u).playing ? Z(v)("player.pause") : Z(v)("player.play"),
						onClick: In
					}, [W(D, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, xa),
					e.nextEpisode ? (q(), V("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(v)("player.nextEpisode"),
						onClick: Pn
					}, [W(D, { name: "skip-forward" })], 8, Sa)) : B("", !0),
					H("span", Ca, [
						U(X(Z(w)(M.value)), 1),
						n[18] ||= H("span", { class: "player__sep" }, " / ", -1),
						U(X(Z(w)(Z(u).duration)), 1)
					]),
					n[19] ||= H("span", { class: "player__grow" }, null, -1),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__favorite", { "is-on": C.value }]),
						"aria-label": C.value ? Z(v)("itemActions.removeFavorite") : Z(v)("itemActions.addFavorite"),
						"aria-pressed": C.value ? "true" : "false",
						onClick: ee
					}, [W(D, { name: C.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, wa),
					W(f, {
						level: T.value,
						onCycle: E
					}, null, 8, ["level"]),
					W(Mt),
					W(Nt),
					W(Wt, {
						ref_key: "qualityMenuRef",
						ref: _e,
						open: ve.value,
						"onUpdate:open": n[3] ||= (e) => ve.value = e,
						levels: Z(L).levels.value,
						variants: Z(L).variants.value,
						"current-level": Z(L).currentLevel.value,
						"auto-enabled": Z(L).autoEnabled.value,
						"active-height": Z(L).activeLevelHeight.value,
						onSelect: Ye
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
						title: Z(v)("player.qualityDirectStream")
					}, X(Z(v)("player.directStream")), 9, Ta)),
					W(Fn, {
						open: tn.value,
						"onUpdate:open": n[4] ||= (e) => tn.value = e,
						tracks: Qt.value,
						"audio-tracks": ln.value,
						"active-audio": un.value,
						onSelectAudio: En,
						onAddSubtitles: n[5] ||= (e) => mn.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					W(ki, {
						open: dn.value,
						"onUpdate:open": n[6] ||= (e) => dn.value = e,
						chapters: e.chapters ?? [],
						onSeek: Yn
					}, null, 8, ["open", "chapters"]),
					W(Hi, {
						ref_key: "sleepTimerRef",
						ref: ge,
						"on-expire": or
					}, null, 512),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__syncplay", { "is-on": Z(b).isInRoom }]),
						"aria-label": Z(b).isInRoom ? Z(v)("syncplay.inRoom") : Z(v)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => xe.value = !0
					}, [W(D, { name: "user" })], 10, Ea),
					H("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(v)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => ue.value = !0
					}, [W(D, { name: "info" })], 8, Da),
					me.value ? (q(), V("button", {
						key: 3,
						type: "button",
						class: K(["player__iconbtn", { "is-on": P.value }]),
						"aria-label": P.value ? Z(v)("player.exitPip") : Z(v)("player.pip"),
						"aria-pressed": P.value,
						onClick: fr
					}, [W(D, { name: "pip" })], 10, Oa)) : B("", !0),
					H("button", {
						type: "button",
						class: K(["player__iconbtn", { "is-on": fe.value }]),
						"aria-label": fe.value ? Z(v)("player.exitTheater") : Z(v)("player.theater"),
						"aria-pressed": fe.value,
						onClick: cr
					}, [W(D, { name: "theater" })], 10, ka),
					he.value ? (q(), V("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ce.value ? Z(v)("player.exitFullscreen") : Z(v)("player.fullscreen"),
						onClick: ur
					}, [W(D, { name: ce.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Aa)) : B("", !0)
				])
			], 512)),
			He.value ? B("", !0) : (q(), z(ui, {
				key: 3,
				position: M.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Yn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			He.value ? B("", !0) : (q(), z(gi, {
				key: 4,
				position: M.value,
				markers: e.markers,
				onSkip: Yn
			}, null, 8, ["position", "markers"])),
			et.value && !He.value ? (q(), z(mr, {
				key: 5,
				seconds: $e.value,
				onResume: Dt,
				onRestart: Ot
			}, null, 8, ["seconds"])) : B("", !0),
			nt.value && wt.value && !He.value ? (q(), z(Zr, {
				key: 6,
				media: wt.value,
				remaining: rt.value,
				total: Z(8),
				counting: Z(h).autoplay,
				onPlayNow: Lt,
				onCancel: Rt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : B("", !0),
			W(ye, {
				modelValue: st.value,
				"onUpdate:modelValue": n[10] ||= (e) => st.value = e,
				title: St.value,
				size: "lg",
				onClose: yt
			}, {
				default: $(() => [H("div", ja, [ut.value ? (q(), V("div", Ma, [W(Se, { label: Z(v)("player.similarSearching") }, null, 8, ["label"])])) : dt.value ? (q(), V("div", Na, [W(D, {
					name: "error",
					class: "similar-modal__state-icon"
				}), H("p", Pa, X(dt.value), 1)])) : !ut.value && lt.value.length === 0 ? (q(), V("div", Fa, [
					W(D, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					H("p", Ia, X(Z(v)("player.similarEmpty")), 1),
					H("p", La, X(Z(v)("player.similarEmptyHint")), 1)
				])) : (q(), V("ul", Ra, [(q(!0), V(I, null, Y(lt.value, (e) => (q(), V("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [H("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => Ct(e)
				}, [H("span", Ba, [e.poster_url ? (q(), V("img", {
					key: 0,
					src: Z(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Va)) : (q(), V("span", Ha, [W(D, { name: "film" })]))]), H("span", Ua, [H("span", Wa, X(e.name), 1), e.year ? (q(), V("span", Ga, [U(X(e.year) + " ", 1), e.runtime ? (q(), V("span", Ka, " · " + X(e.runtime) + "m", 1)) : B("", !0)])) : B("", !0)])], 8, za)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			We.value ? (q(), z(li, {
				key: 7,
				title: e.media.name,
				progress: Z(L).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : B("", !0),
			Ke.value ? (q(), z(ri, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Je
			}, null, 8, ["title"])) : B("", !0),
			Z(b).isInRoom ? (q(), z(m, {
				key: 9,
				position: M.value,
				duration: Z(u).duration,
				"is-playing": Z(u).playing,
				onSeek: Yn,
				onPlay: n[13] ||= (e) => void k.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void k.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : B("", !0),
			Z(b).isInRoom ? (q(), z(ea, { key: 10 })) : B("", !0),
			W(Te, {
				modelValue: xe.value,
				"onUpdate:modelValue": n[15] ||= (e) => xe.value = e,
				onJoined: Ce
			}, null, 8, ["modelValue"]),
			W(At, {
				open: ue.value,
				shortcuts: Z(de),
				onClose: n[16] ||= (e) => ue.value = !1
			}, null, 8, ["open", "shortcuts"]),
			W(Zn, {
				open: mn.value,
				"onUpdate:open": n[17] ||= (e) => mn.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": gn.value,
				onAdded: _n
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-07c54cab"]]), Ja = "blur(3px) saturate(1.35)";
async function Ya(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = Ja), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var Xa = { class: "player-page__stage" }, Za = ["aria-label"], Qa = { class: "player-page__blocking-error" }, $a = /*#__PURE__*/ E(/* @__PURE__ */ G({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), p = i(), m = Ke(), g = qe(), { t: _ } = a(), v = Pe("phlixConfig", null), y = l(), b = d(), x = h(), S = J(null), C = J(""), w = J(null), te = J([]), ne = J(null), re = J(null), E = J([]), D = J([]), O = J(!0), k = J(null), ie = J(!1), A = J(null), j = J(!1), ae = J(null), M = J(null), oe = R(() => String(m.params.id ?? ""));
		Ae(() => S.value?.name);
		let se = R(() => f(S.value?.poster_url) || ""), N = J(null);
		Q(se, (e) => {
			if (N.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Ya(e, document, t).then((t) => {
				se.value === e && (N.value = t);
			});
		}, { immediate: !0 });
		let ce = R(() => {
			let e = N.value ?? se.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), le = null, ue = !1, de = !1, fe = 0;
		function pe(e) {
			return ue || e.generation !== fe;
		}
		function P(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function me(e) {
			let t = p.value || u.value;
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
			let r = () => pe(n), i = t.genres?.[0];
			if (!i) y.setQueue([]);
			else try {
				let a = c(u.value, {
					genres: [i],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, n.controller?.signal);
				if (r()) return;
				y.setQueue((o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12));
			} catch (e) {
				if (r() || P(e)) return;
				y.setQueue([]);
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
		async function xe(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function Se(e, t) {
			ae.value = De(e, t), M.value = Oe(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && y.setQueue(r);
		}
		function Ce(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Te(e, t, n) {
			if (ae.value = null, M.value = null, !ge(t)) return;
			let r = Ce(t.id);
			if (r) {
				Se(r, t.id);
				return;
			}
			let i = () => pe(n);
			try {
				let r = await xe(e, t, n.controller?.signal);
				if (i()) return;
				let a = await ve(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Ee(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => ve(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = F(a);
				s.length && o.set(r.id, s), Se(s, t.id);
			} catch (e) {
				if (i() || P(e)) return;
				ae.value = null, M.value = null;
			}
		}
		async function I() {
			let t = oe.value;
			le?.abort(), le = typeof AbortController < "u" ? new AbortController() : null, fe += 1;
			let r = {
				generation: fe,
				controller: le
			};
			if (de = !1, O.value = !0, k.value = null, te.value = [], ne.value = null, re.value = null, E.value = [], D.value = [], ae.value = null, M.value = null, y.hideMiniPlayer(), !t) {
				k.value = _("common.missingMediaId"), O.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				pe(r) || (te.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ne.value = he(e?.intro_marker), re.value = he(e?.outro_marker), E.value = Er(e?.audio_tracks), D.value = et(e?.subtitle_tracks));
			}).catch(() => null);
			let a = je(t), o = Date.now();
			if (a && Me(a, o)) {
				L(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (pe(r) || P(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = T(t.body, v?.locale);
					if (e !== null) {
						A.value = e, j.value = !0, O.value = !1;
						return;
					}
				}
				if (a) {
					L(i, a.item, r);
					return;
				}
				k.value = ee(t, v?.locale), O.value = !1;
				return;
			}
			if (!pe(r)) {
				if (s) Ne(t, s, o), L(i, s, r);
				else {
					if (a) {
						L(i, a.item, r);
						return;
					}
					k.value = _("player.transcodeBodyUntitled"), O.value = !1;
				}
			}
		}
		async function L(e, t, n) {
			S.value = t, b.hydrate(t), C.value = me(t), O.value = !1, ge(t) && (await Te(e, t, n), pe(n) || M.value) || _e(e, t, n);
		}
		function G(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !xr(t) || de || ue) return;
			de = !0, e.stopPropagation();
			let r = oe.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (ue || oe.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					C.value = me(e.item);
				} catch {
					if (await Ie(), ue) return;
					let e = w.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		ze(() => {
			I(), w.value?.addEventListener("error", G, !0);
		}), Q(oe, I), We(() => {
			y.current && y.streamUrl && y.showMiniPlayer();
		}), Re(() => {
			ue = !0, w.value?.removeEventListener("error", G, !0), le?.abort(), le = null, x.reset();
		});
		function Fe() {
			g?.back();
		}
		function Y(e) {
			g?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Be(e) {
			g?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ve(e) {
			ie.value = e, x.setTheaterActive(e);
		}
		function He() {
			j.value = !1, Fe();
		}
		return (e, t) => (q(), V("div", {
			ref_key: "pageEl",
			ref: w,
			class: K(["player-page", { "is-theater": ie.value }])
		}, [
			ce.value && !O.value && !k.value ? (q(), V("div", {
				key: 0,
				class: K(["player-page__ambient", { "is-preblurred": N.value }]),
				style: Le(ce.value),
				"aria-hidden": "true"
			}, null, 6)) : B("", !0),
			H("div", Xa, [O.value ? (q(), V("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": Z(_)("common.loading")
			}, [W(ke, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, Za)) : k.value ? (q(), z(we, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: Z(_)("player.transcodeHeading"),
				description: k.value
			}, {
				actions: $(() => [W(be, {
					variant: "solid",
					onClick: I
				}, {
					default: $(() => [U(X(Z(_)("common.retry")), 1)]),
					_: 1
				}), W(be, {
					variant: "ghost",
					onClick: Fe
				}, {
					default: $(() => [U(X(Z(_)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : S.value ? (q(), z(qa, {
				key: 2,
				media: S.value,
				"stream-url": C.value,
				"stream-url-for": me,
				"api-base": Z(u),
				chapters: te.value,
				"intro-marker": ne.value,
				"outro-marker": re.value,
				"playback-audio-tracks": E.value,
				"playback-subtitle-tracks": D.value,
				"prev-episode": ae.value,
				"next-episode": M.value,
				autoplay: !0,
				onBack: Fe,
				onPlayNext: Y,
				onPlayEpisode: Be,
				onTheater: Ve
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
			W(ye, {
				modelValue: j.value,
				"onUpdate:modelValue": t[0] ||= (e) => j.value = e,
				title: Z(_)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: $(() => [W(be, {
					variant: "solid",
					onClick: He
				}, {
					default: $(() => [U(X(Z(_)("player.goBack")), 1)]),
					_: 1
				})]),
				default: $(() => [H("p", Qa, X(A.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { $a as default };

//# sourceMappingURL=PlayerPage-COmWSUfa.js.map