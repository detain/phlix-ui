import { C as e, o as t, t as n } from "./client-CYiLOVY3.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-CjHOV_8f.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-DLCeV7xv.js";
import { n as d, t as f } from "./ThumbRating-B7d4pbGT.js";
import { c as p, d as m, f as h, i as g, l as _, n as v, o as y, p as b, r as x, s as S, t as C, u as w } from "./shortcuts-Dbpcy48y.js";
import { i as T, r as ee, t as te } from "./useSyncPlayStore-Bdf-msjY.js";
import { a as ne } from "./usePreferencesStore-CPsVEgRs.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { n as E, t as D } from "./Icon-55iG1rR7.js";
import { t as O } from "./IconButton-DklI1qDM.js";
import { r as k } from "./useFocusTrap-Dq-NVJWl.js";
import { t as ie } from "./Slider-odpxYgjX.js";
import { t as ae } from "./Select-CFHd6qMQ.js";
import { _ as A, a as oe, c as j, d as se, f as ce, g as M, h as le, i as ue, l as de, m as fe, n as pe, o as me, p as N, r as he, s as ge, t as _e, u as ve, v as ye } from "./captions-B8rytuxT.js";
import { t as be } from "./Modal-D_qgZlu6.js";
import { t as xe } from "./Button-BQPTR6UK.js";
import { t as Se } from "./Chip-ByCNwOA1.js";
import { t as Ce } from "./Spinner-B6Fg_MDu.js";
import { t as we } from "./Badge-D7vacFbh.js";
import { t as Te } from "./EmptyState-DjfWh3kt.js";
import { t as Ee } from "./SyncPlayModal-tZwZdOCh.js";
import { n as P, o as De, r as Oe, t as ke } from "./episode-order-DBEVgrOE.js";
import { t as Ae } from "./Skeleton-GS8NHLEh.js";
import { i as je } from "./usePageTitle-j6j9gAmo.js";
import { n as Me, r as Ne, t as Pe } from "./useMediaItemCache-B7dWHUPS.js";
import { Fragment as F, Transition as I, computed as L, createBlock as R, createCommentVNode as z, createElementBlock as B, createElementVNode as V, createTextVNode as H, createVNode as U, defineComponent as W, inject as Fe, mergeModels as Ie, nextTick as Le, normalizeClass as G, normalizeStyle as Re, onBeforeUnmount as ze, onMounted as Be, openBlock as K, ref as q, renderList as J, toDisplayString as Y, toRef as Ve, unref as X, useModel as He, watch as Z, withCtx as Q, withKeys as Ue, withModifiers as We } from "vue";
import { onBeforeRouteLeave as Ge, useRoute as Ke, useRouter as qe } from "vue-router";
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
function $(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function $e(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Ze(e.url ?? e.src);
		r !== "" && t.push({
			index: $(e.index),
			language: Ze(e.language ?? e.lang ?? e.srclang),
			label: Ze(e.label),
			default: Qe(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function et(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = $(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Ze(e.id),
			label: Ze(e.label),
			height: r,
			width: $(e.width),
			bitrate: $(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function tt(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var nt = .7, rt = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], it = 1e7, at = "mobile-low";
function ot(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * nt;
}
function st(e) {
	let t = ot(e);
	if (t === void 0 || t >= it) return;
	let n = at;
	for (let [e, r] of rt) r <= t && (n = e);
	return n;
}
function ct(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function lt(e) {
	let t = e ?? {};
	return {
		jobId: Ze(t.job_id ?? t.jobId),
		masterUrl: Ze(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Ye(t.status, "running"),
		reused: Qe(t.reused),
		subtitles: $e(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: et(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ut(e) {
	let t = e ?? {};
	return {
		jobId: Ze(t.job_id ?? t.jobId),
		status: Ye(t.status, "running"),
		playlistReady: Qe(t.playlist_ready ?? t.playlistReady),
		progress: $(t.progress),
		masterUrl: Ze(t.master_url ?? t.masterUrl),
		subtitles: $e(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: et(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function dt(e) {
	return e.playlistReady || e.status === "completed";
}
function ft(e) {
	return Xe.has(e);
}
function pt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var mt = "_master.m3u8";
function ht(e) {
	let t = q("idle"), r = q(0), i = q([]), a = q([]), o = q(-1), s = q(!0), c = q(null), u = q(null), d = q([]), f = q(-1), p = q(!1), m = q(null), h = q(null);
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
			...e.url ? { url: pt(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: pt(n, e.playlistUrl) } : {}
		}));
		j = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: pt(n, e.url)
		}));
	}
	let w = e.attach ?? b, T = e.pollIntervalMs ?? 1e3, ee = e.maxWaitMs ?? 12e4, te = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), ne = Math.max(1, Math.ceil(ee / Math.max(1, T))), re = Math.max(1, e.maxConsecutivePollFailures ?? 3), E = Math.max(1, e.pollRetryBackoffMs ?? 500), D = e.getToken ?? gt, O = e.probeRungPlaylist ?? ((e) => bt(e, D)), k = null, ie = null, ae = null, A = null, oe = !1, j = [], se = 0, ce = null, M = 0;
	function le() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function ue(n, a, o, s) {
		N(), oe = !1;
		let c = ++M, u = () => oe || c !== M;
		ce = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], _();
		try {
			let i = le(), c = lt(await i.post(tt(a, o), void 0, ce.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, h.value = pt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < ne; e++) {
				let e;
				try {
					e = await i.get(ct(c.jobId), void 0, ce.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= re) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await te(E * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = ut(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), ft(t.status)) throw Error(`transcode ${t.status}`);
				if (dt(t)) {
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
			k = p, ie = k.onLevelSwitched((e) => g(e)), ae = k.onAudioTrackSwitched((e) => v(e)), A = k.onLevelLoaded(() => {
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
	function de(e) {
		k && (k.setCurrentLevel(e === "auto" ? -1 : e), g());
	}
	function fe(e) {
		k && (k.setNextLevel(e === "auto" ? -1 : e), g());
	}
	function pe(e) {
		k && (k.setAudioTrack(e), v());
	}
	function me(e) {
		if (!k || !h.value) return;
		let t = j.find((t) => t.id === e), n = t?.playlistUrl ?? vt(h.value, e), r = t?.url ?? yt(h.value, e), i = ++se;
		(async () => {
			let e;
			try {
				e = await O(n);
			} catch {
				e = "unknown";
			}
			!oe && i === se && k && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), k.loadSource(r)) : k.loadSource(n), _());
		})();
	}
	function N() {
		if (oe = !0, se++, ce &&= (ce.abort(), null), ie) {
			try {
				ie();
			} catch {}
			ie = null;
		}
		if (ae) {
			try {
				ae();
			} catch {}
			ae = null;
		}
		if (A) {
			try {
				A();
			} catch {}
			A = null;
		}
		if (k) {
			try {
				k.destroy();
			} catch {}
			k = null;
		}
		j = [], m.value = null, h.value = null;
	}
	function he() {
		N(), t.value = "idle", r.value = 0, i.value = [], _(), x();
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
		setLevel: de,
		setNextLevel: fe,
		setAudioTrack: pe,
		jobId: m,
		masterUrl: h,
		loadVariantPlaylist: me,
		start: ue,
		cleanup: N,
		reset: he
	};
}
function gt() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function _t(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function vt(e, t) {
	let [n, r] = _t(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${mt}${r}`;
}
function yt(e, t) {
	let [n, r] = _t(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function bt(e, t) {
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
var xt = ["aria-label"], St = { class: "shortcuts__head" }, Ct = { class: "shortcuts__title" }, wt = { class: "shortcuts__grid" }, Tt = { class: "shortcuts__keys" }, Et = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Dt = {
	key: 1,
	class: "shortcuts__key"
}, Ot = { class: "shortcuts__label" }, kt = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => x }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = q(null);
		return k(o, Ve(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (K(), B("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= We((e) => r("close"), ["self"])
		}, [V("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [V("div", St, [V("h3", Ct, Y(X(i)("player.keyboard")), 1), U(O, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), V("ul", wt, [(K(!0), B(F, null, J(e.shortcuts, (e) => (K(), B("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [V("span", Tt, [(K(!0), B(F, null, J(e.keys, (e, t) => (K(), B(F, { key: t }, [e === "–" ? (K(), B("span", Et, "–")) : (K(), B("kbd", Dt, [X(C)[e] ? (K(), R(D, {
			key: 0,
			name: X(C)[e],
			label: X(v)[e] ?? e
		}, null, 8, ["name", "label"])) : (K(), B(F, { key: 1 }, [H(Y(e), 1)], 64))]))], 64))), 128))]), V("span", Ot, Y(e.label), 1)]))), 128))])], 8, xt)])) : z("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), At = { class: "volume" }, jt = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = ne(), { t: r } = a(), i = L(() => t.muted ? 0 : t.volume), o = L(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Z(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (K(), B("div", At, [U(O, {
			name: o.value,
			label: X(t).muted ? X(r)("player.unmute") : X(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => X(t).toggleMute()
		}, null, 8, ["name", "label"]), U(ie, {
			class: "volume__slider",
			"model-value": i.value,
			min: 0,
			max: 1,
			step: .05,
			label: X(r)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]), Mt = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		], n = l(), { t: r } = a(), i = L(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function o(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (K(), R(ae, {
			class: "speed-menu",
			tone: "glass",
			"model-value": X(n).rate,
			options: i.value,
			label: X(r)("player.playbackSpeed"),
			"onUpdate:modelValue": o
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), Nt = "auto", Pt = "original";
function Ft(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function It(e) {
	return e >= 2160 ? "4K" : Ft(e);
}
function Lt(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = Ft(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: It(r.height)
		}));
	}
	return n;
}
function Rt(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) Ft(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function zt(e, t) {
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
function Bt(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function Vt(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && zt(e, n) >= 0;
}
function Ht(e, t) {
	if (t < 0) return Nt;
	let n = e.find((e) => e.index === t);
	return n ? Ft(n.height) : Nt;
}
// src/components/player/QualityMenu.vue
var Ut = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "QualityMenu",
	props: /*@__PURE__*/ Ie({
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
	emits: /*@__PURE__*/ Ie(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, i = He(e, "open"), o = q(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = ne(), { t: f } = a(), p = L(() => Lt(r.levels)), m = L(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = Ft(i.height);
				e.has(a) || n && Rt(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: It(i.height)
				}));
			}
			return t;
		}), h = L(() => p.value.length >= 2 ? p.value : m.value), g = L(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = L(() => zt(r.levels, g.value)), v = L(() => g.value && _.value >= 0 ? {
			value: Pt,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = L(() => h.value.length >= 2), b = L(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: It(r.activeHeight) })), x = L(() => [
			{
				value: Nt,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), S = L(() => r.autoEnabled ? Nt : v.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? Pt : Ht(r.levels, r.currentLevel));
		function C(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : Rt(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (K(), R(ae, {
			key: 0,
			ref_key: "selectRef",
			ref: o,
			class: "quality-menu",
			tone: "glass",
			"model-value": S.value,
			options: x.value,
			label: X(f)("player.quality"),
			open: i.value,
			"onUpdate:open": t[0] ||= (e) => i.value = e,
			"onUpdate:modelValue": C
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : z("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]), Wt = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(e, { expose: t }) {
		let n = e, r = l(), i = L(() => r.subtitleOffset + r.audioOffset), a = q([]), o = q(0), s = L(() => n.lifted ? o.value : 0), c = L(() => ({
			...de(n.styleConfig),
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
		Z(() => n.controlsRoot, p, { immediate: !0 }), ze(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return fe(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return fe(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return le(m, j(t, i.value));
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
				ge(n.video, n.language);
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
			T(), ge(n.video, n.language);
			let e = M(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = ee(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Z(() => [n.video, n.language], te, { immediate: !0 }), Z(i, x), ze(T), t({ lines: a }), (t, n) => a.value.length ? (K(), B("div", {
			key: 0,
			class: G(["player__captions", { "is-lifted": e.lifted }]),
			style: Re(c.value)
		}, [(K(!0), B(F, null, J(a.value, (e, t) => (K(), B("p", {
			key: t,
			class: "player__caption-line"
		}, Y(e), 1))), 128))], 6)) : z("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), Gt = ["aria-label", "aria-expanded"], Kt = ["aria-label"], qt = { class: "capmenu__head" }, Jt = { class: "capmenu__title" }, Yt = ["aria-label"], Xt = ["aria-checked", "tabindex"], Zt = { class: "capmenu__check" }, Qt = { class: "capmenu__optlabel" }, $t = [
	"aria-checked",
	"tabindex",
	"onClick"
], en = { class: "capmenu__check" }, tn = { class: "capmenu__optlabel" }, nn = { class: "capmenu__check" }, rn = { class: "capmenu__optlabel" }, an = { class: "capmenu__title capmenu__title--sub" }, on = ["aria-label"], sn = [
	"aria-checked",
	"tabindex",
	"onClick"
], cn = { class: "capmenu__check" }, ln = { class: "capmenu__optlabel" }, un = { class: "capmenu__field" }, dn = { class: "capmenu__fieldlabel" }, fn = ["aria-label"], pn = ["aria-label"], mn = { class: "capmenu__stepvalue" }, hn = ["aria-label"], gn = ["aria-label", "disabled"], _n = { class: "capmenu__field" }, vn = { class: "capmenu__fieldlabel" }, yn = ["aria-label"], bn = ["aria-label"], xn = { class: "capmenu__stepvalue" }, Sn = ["aria-label"], Cn = ["aria-label", "disabled"], wn = { class: "capmenu__title capmenu__title--sub" }, Tn = { class: "capmenu__style" }, En = { class: "capmenu__field" }, Dn = { class: "capmenu__fieldlabel" }, On = { class: "capmenu__field" }, kn = { class: "capmenu__fieldlabel" }, An = { class: "capmenu__field" }, jn = { class: "capmenu__fieldlabel" }, Mn = { class: "capmenu__field" }, Nn = { class: "capmenu__fieldlabel" }, Pn = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let n = e, r = t, i = l(), o = ne(), { t: s } = a(), c = Fe("phlixConfig", null), d = L(() => c?.locale ?? null), f = L(() => N(ue, s)), p = L(() => N(pe, s)), m = L(() => N(_e, s)), h = L(() => N(he, s)), g = q(null), _ = q(null), v = L(() => i.subtitleLang), y = L(() => n.tracks.some((e) => ye(e) === v.value)), b = L(() => y.value ? "captions" : "captions-off"), x = L(() => y.value ? n.tracks.findIndex((e) => ye(e) === v.value) + 1 : 0), S = L(() => n.activeAudio >= 0 ? n.activeAudio : 0);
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
			t !== null && T(t === 0 ? null : ye(n.tracks[t - 1]));
		}
		function ie(e) {
			let t = re(e, n.audioTracks.length, S.value);
			t !== null && ee(n.audioTracks[t].index);
		}
		function oe(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function j(e) {
			o.captionStyle = {
				...o.captionStyle,
				textColor: String(e)
			};
		}
		function se(e) {
			o.captionStyle = {
				...o.captionStyle,
				background: e
			};
		}
		function ce(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function M(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function le(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function de() {
			i.setSubtitleOffset(0);
		}
		function fe() {
			i.setAudioOffset(0);
		}
		function me(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		k(_, Ve(n, "open"), {
			lockScroll: !1,
			onEscape: () => (w(), !0)
		});
		function ge(e) {
			g.value && !g.value.contains(e.target) && w();
		}
		return Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ge, !0) : document.removeEventListener("pointerdown", ge, !0));
		}, { immediate: !0 }), ze(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ge, !0);
		}), (t, n) => (K(), B("div", {
			ref_key: "rootEl",
			ref: g,
			class: "capmenu"
		}, [V("button", {
			type: "button",
			class: G(["capmenu__btn", { "is-active": y.value }]),
			"aria-label": y.value ? X(s)("player.captionsOn") : X(s)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: n[0] ||= (t) => C(!e.open)
		}, [U(D, { name: b.value }, null, 8, ["name"])], 10, Gt), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			V("div", qt, [V("h3", Jt, Y(X(s)("player.subtitles")), 1), U(O, {
				name: "x",
				label: X(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.subtitleTrack"),
				onKeydown: E
			}, [V("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => T(null)
			}, [V("span", Zt, [y.value ? z("", !0) : (K(), R(D, {
				key: 0,
				name: "check"
			}))]), V("span", Qt, Y(X(s)("player.off")), 1)], 8, Xt), (K(!0), B(F, null, J(e.tracks, (e, t) => (K(), B("button", {
				key: X(ye)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === X(ye)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => T(X(ye)(e))
			}, [V("span", en, [v.value === X(ye)(e) ? (K(), R(D, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", tn, Y(X(A)(e, X(s), d.value)), 1)], 8, $t))), 128))], 40, Yt),
			V("button", {
				type: "button",
				class: "capmenu__add",
				onClick: te
			}, [V("span", nn, [U(D, { name: "plus" })]), V("span", rn, Y(X(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (K(), B(F, { key: 0 }, [V("h3", an, Y(X(s)("player.audio")), 1), V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.audioTrack"),
				onKeydown: ie
			}, [(K(!0), B(F, null, J(e.audioTracks, (t) => (K(), B("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => ee(t.index)
			}, [V("span", cn, [e.activeAudio === t.index ? (K(), R(D, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", ln, Y(X(A)(t, X(s), d.value)), 1)], 8, sn))), 128))], 40, on)], 64)) : z("", !0),
			V("div", un, [V("span", dn, Y(X(s)("player.subtitleDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.subtitleDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => M(-1)
				}, "−", 8, pn),
				V("span", mn, Y(X(s)("player.delayValue", { offset: me(X(i).subtitleOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => M(1)
				}, "+", 8, hn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => de()
				}, "↺", 8, gn)
			], 8, fn)]),
			V("div", _n, [V("span", vn, Y(X(s)("player.audioDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.audioDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => le(-1)
				}, "−", 8, bn),
				V("span", xn, Y(X(s)("player.delayValue", { offset: me(X(i).audioOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => le(1)
				}, "+", 8, Sn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).audioOffset === 0,
					onClick: n[7] ||= (e) => fe()
				}, "↺", 8, Cn)
			], 8, yn)]),
			V("h3", wn, Y(X(s)("player.captionStyle")), 1),
			V("div", Tn, [
				V("div", En, [V("span", Dn, Y(X(s)("player.size")), 1), U(ae, {
					"model-value": X(o).captionStyle.size,
					options: f.value,
					label: X(s)("player.captionSize"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", On, [V("span", kn, Y(X(s)("player.color")), 1), U(ae, {
					"model-value": X(o).captionStyle.textColor,
					options: p.value,
					label: X(s)("player.captionColor"),
					"onUpdate:modelValue": j
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", An, [V("span", jn, Y(X(s)("player.background")), 1), U(ae, {
					"model-value": X(o).captionStyle.background,
					options: m.value,
					label: X(s)("player.captionBackground"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", Mn, [V("span", Nn, Y(X(s)("player.edge")), 1), U(ae, {
					"model-value": X(o).captionStyle.edge,
					options: h.value,
					label: X(s)("player.captionEdge"),
					"onUpdate:modelValue": ce
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, Kt)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Fn = { class: "subsearch" }, In = { class: "subsearch__langs" }, Ln = { class: "subsearch__legend" }, Rn = { class: "subsearch__chips" }, zn = { class: "subsearch__actions" }, Bn = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, Vn = {
	key: 2,
	class: "subsearch__prompt"
}, Hn = {
	key: 3,
	class: "subsearch__list"
}, Un = { class: "subsearch__meta" }, Wn = { class: "subsearch__release" }, Gn = { class: "subsearch__signals" }, Kn = { class: "subsearch__provider" }, qn = ["aria-label"], Jn = {
	key: 2,
	class: "subsearch__stat"
}, Yn = {
	key: 3,
	class: "subsearch__stat"
}, Xn = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let i = t, o = r, { t: s } = a(), c = re(), l = Fe("phlixConfig", null), u = L(() => l?.locale ?? null), d = [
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
		], f = L(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of [...i.preferredLangs, ...d]) {
				let r = (n || "").toLowerCase();
				r && !e.has(r) && (e.add(r), t.push(r));
			}
			return t;
		}), p = q(/* @__PURE__ */ new Set());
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
		let g = q(!1), _ = q(!1), v = q([]), y = q(/* @__PURE__ */ new Set()), b = q(/* @__PURE__ */ new Set());
		function x(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let S = L(() => [...v.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), C = L(() => p.value.size > 0 && !g.value);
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
				let n = $e([(await w().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(b.value);
				r.add(t), b.value = r;
				let a = ve(e.language, u.value);
				c.success(a ? s("player.subtitleAdded", { language: a }) : s("player.subtitleAddedGeneric")), n && o("added", n);
			} catch (e) {
				te(e);
			} finally {
				let e = new Set(y.value);
				e.delete(t), y.value = e;
			}
		}
		return Z(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, y.value = /* @__PURE__ */ new Set(), b.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (K(), R(be, {
			"model-value": t.open,
			title: X(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: Q(() => [U(xe, {
				variant: "ghost",
				onClick: ee
			}, {
				default: Q(() => [H(Y(X(s)("common.close")), 1)]),
				_: 1
			})]),
			default: Q(() => [V("div", Fn, [
				V("fieldset", In, [V("legend", Ln, Y(X(s)("player.subtitleSearchLanguages")), 1), V("div", Rn, [(K(!0), B(F, null, J(f.value, (e) => (K(), R(Se, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": X(ve)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: Q(() => [H(Y(X(ve)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				V("div", zn, [U(xe, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: T
				}, {
					default: Q(() => [H(Y(X(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (K(), B("div", Bn, [U(Ce, { label: X(s)("player.subtitleSearching") }, null, 8, ["label"]), V("span", null, Y(X(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (K(), R(Te, {
					key: 1,
					icon: "captions",
					title: X(s)("player.subtitleSearchEmpty"),
					description: X(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (K(), B("ul", Hn, [(K(!0), B(F, null, J(S.value, (e) => (K(), B("li", {
					key: x(e),
					class: "subsearch__item"
				}, [V("div", Un, [V("p", Wn, Y(e.releaseName || e.provider), 1), V("div", Gn, [
					U(we, {
						tone: "neutral",
						size: "sm"
					}, {
						default: Q(() => [H(Y(X(ve)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (K(), R(we, {
						key: 0,
						tone: "info",
						size: "sm",
						label: X(s)("player.subtitleHearingImpairedFull")
					}, {
						default: Q(() => [H(Y(X(s)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : z("", !0),
					V("span", Kn, Y(e.provider), 1),
					e.rating > 0 ? (K(), B("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": X(s)("player.subtitleRating", { rating: e.rating })
					}, [U(D, { name: "star" }), H(" " + Y(e.rating), 1)], 8, qn)) : z("", !0),
					e.downloadCount > 0 ? (K(), B("span", Jn, Y(X(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : z("", !0),
					e.fps ? (K(), B("span", Yn, Y(X(s)("player.subtitleFps", { fps: e.fps })), 1)) : z("", !0)
				])]), U(xe, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": X(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => E(e)
				}, {
					default: Q(() => [H(Y(y.value.has(x(e)) ? X(s)("player.subtitleAdding") : X(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (K(), B("p", Vn, Y(X(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), Zn = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function Qn(e, t, n, r, i, a, o) {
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
		r: Zn(d / m),
		g: Zn(f / m),
		b: Zn(p / m)
	};
}
function $n(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: Qn(e, t, n, 0, 0, r, n),
		right: Qn(e, t, n, t - r, 0, t, n),
		center: Qn(e, t, n, 0, 0, t, n)
	};
}
function er({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var tr = (e) => `${Math.round(e * 1e3) / 10}%`;
function nr(e, t = 1) {
	return rr(e, t).map((e) => `radial-gradient(${tr(e.rx)} ${tr(e.ry)} at ${tr(e.cx)} ${tr(e.cy)}, ${er(e.color, e.alpha)}, transparent ${tr(e.stop)})`).join(", ");
}
function rr(e, t = 1) {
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
function ir(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, er(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function ar(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function or(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var sr = ["width", "height"], cr = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let n = e, r = q(!1), i = null;
		function a() {
			r.value = or(i);
		}
		let o = L(() => n.enabled && !n.reducedMotion && !r.value), s = L(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = q(null), l = q(!1), u = q(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				ir(f, rr(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return ar(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = $n(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = nr(r));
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
		Z(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			E(), e && t && re();
		}, { immediate: !0 }), Be(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), ze(() => {
			E(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let D = L(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (K(), B("div", {
			class: G(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Re(o.value ? D.value : void 0),
			"aria-hidden": "true"
		}, [V("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: X(112),
			height: X(72),
			"aria-hidden": "true"
		}, null, 8, sr)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), lr = ["aria-label"], ur = { class: "resume__label" }, dr = { class: "resume__time numeric" }, fr = { class: "resume__actions" }, pr = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = L(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (K(), B("div", {
			class: "resume",
			role: "region",
			"aria-label": X(r)("player.resumePlayback")
		}, [V("p", ur, [
			H(Y(i.value[0]), 1),
			V("span", dr, Y(X(w)(e.seconds)), 1),
			H(Y(i.value[1]), 1)
		]), V("div", fr, [V("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [U(D, { name: "play" }), V("span", null, Y(X(r)("player.resume")), 1)]), V("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [U(D, { name: "rewind" }), V("span", null, Y(X(r)("player.startOver")), 1)])])], 8, lr));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), mr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], hr = /* @__PURE__ */ new Set([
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
function gr(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function _r(...e) {
	return e.some((e) => hr.has(gr(e)));
}
function vr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function yr(e) {
	return e?.error?.code === 2;
}
function br(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var xr = 3e4;
function Sr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && kr.get(t) === "hevc";
}
function Cr(e) {
	let t = { forceTranscode: "1" };
	return Sr(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function wr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function Tr(e) {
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
var Er = 2 * Math.PI * 15;
function Dr(e, t, n = Er) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var Or = /* @__PURE__ */ new Map([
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
]), kr = /* @__PURE__ */ new Map([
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
]), Ar = /* @__PURE__ */ new Set(["h264"]), jr = /* @__PURE__ */ new Map([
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
function Mr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = kr.get(t);
	return n === void 0 ? "transcode" : Ar.has(n) ? "direct" : "probe";
}
function Nr(e) {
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
var Pr = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function Fr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return Pr.get(t) ?? "video/mp4";
}
function Ir(e, t = "video/mp4") {
	let n = Or.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function Lr(e, t = "video/mp4") {
	if (!e) return !0;
	let n = Ir(e, t);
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
async function Rr(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = kr.get(n), i = r === void 0 ? void 0 : jr.get(r);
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
async function zr(e, t, n = "") {
	if (_r(...e)) return !0;
	let r = e.map((e) => gr(e)).find((e) => mr.includes(e)) ?? "";
	if (!mr.includes(r)) return !1;
	let i = Fr(r), a = Mr(n);
	if (a === "transcode" || a === "probe" && !await Rr(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await Lr(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var Br = ["aria-label"], Vr = ["src"], Hr = { class: "upnext__body" }, Ur = { class: "upnext__eyebrow" }, Wr = { class: "upnext__title" }, Gr = {
	key: 0,
	class: "upnext__cd numeric"
}, Kr = { class: "upnext__actions" }, qr = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, Jr = ["r"], Yr = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], Xr = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = L(() => i.posterUrl ?? i.media.poster_url ?? null), l = L(() => Dr(i.remaining, i.total));
		return (t, i) => (K(), B("aside", {
			class: "upnext",
			role: "region",
			"aria-label": X(n)("player.upNext")
		}, [
			c.value ? (K(), B("img", {
				key: 0,
				class: "upnext__thumb",
				src: X(r)(c.value),
				alt: "",
				loading: "lazy"
			}, null, 8, Vr)) : z("", !0),
			V("div", Hr, [
				V("p", Ur, Y(X(n)("player.upNext")), 1),
				V("h4", Wr, Y(e.media.name), 1),
				e.counting ? (K(), B("p", Gr, Y(e.remaining > 0 ? X(n)("player.startsIn", { count: e.remaining }) : X(n)("player.startingNow")), 1)) : z("", !0),
				V("div", Kr, [V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [U(D, { name: "play" }), V("span", null, Y(X(n)("player.playNow")), 1)]), V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, Y(X(n)("player.cancel")), 1)])
			]),
			e.counting ? (K(), B("svg", qr, [V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, Jr), V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": X(Er),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, Yr)])) : z("", !0)
		], 8, Br));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Zr = {
	class: "transcode",
	role: "alert"
}, Qr = { class: "transcode__card" }, $r = { class: "transcode__heading" }, ei = { class: "transcode__body" }, ti = { class: "transcode__actions" }, ni = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (K(), B("div", Zr, [V("div", Qr, [
			U(D, {
				name: "alert",
				class: "transcode__icon"
			}),
			V("h3", $r, Y(X(r)("player.transcodeHeading")), 1),
			V("p", ei, Y(e.title ? X(r)("player.transcodeBodyTitled", { title: e.title }) : X(r)("player.transcodeBodyUntitled")), 1),
			V("div", ti, [V("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [U(D, { name: "refresh" }), V("span", null, Y(X(r)("common.retry")), 1)]), V("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [U(D, { name: "arrow-left" }), V("span", null, Y(X(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), ri = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, ii = { class: "prep__card" }, ai = { class: "prep__heading" }, oi = { class: "prep__body" }, si = ["aria-label", "aria-valuenow"], ci = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (K(), B("div", ri, [V("div", ii, [
			U(D, {
				name: "spinner",
				class: "prep__spinner"
			}),
			V("h3", ai, Y(X(n)("player.transcodePreparingHeading")), 1),
			V("p", oi, Y(e.title ? X(n)("player.transcodePreparingTitled", { title: e.title }) : X(n)("player.transcodePreparingUntitled")), 1),
			V("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": X(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [V("div", {
				class: "prep__bar-fill",
				style: Re({ width: r() + "%" })
			}, null, 4)], 8, si),
			V("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [U(D, { name: "arrow-left" }), V("span", null, Y(X(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), li = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let s = L(() => o(n.position, n.introMarker) ? {
			label: i("player.skipIntro"),
			target: n.introMarker.end
		} : o(n.position, n.outroMarker) ? {
			label: i("player.skipOutro"),
			target: n.outroMarker.end
		} : null);
		function c() {
			s.value && r("skip", s.value.target);
		}
		return (e, t) => (K(), R(I, { name: "skip" }, {
			default: Q(() => [s.value ? (K(), B("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: We(c, ["stop"])
			}, [V("span", null, Y(s.value.label), 1), U(D, { name: "skip-forward" })])) : z("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), ui = ["aria-label"], di = ["onClick"], fi = { class: "skip-controls__label" }, pi = 5, mi = 30, hi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			let n = o(e.startMs), r = n - pi, i = n + mi;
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
		let p = L(() => Math.floor(n.position)), m = L(() => !n.markers || n.markers.length === 0 ? [] : n.markers.filter(d).sort((e, t) => e.startMs - t.startMs)), h = L(() => m.value.filter((e) => c(e, p.value)));
		function g(e) {
			r("skip", o(e.startMs));
		}
		return (e, t) => h.value.length > 0 ? (K(), B("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": X(i)("player.skipControls")
		}, [(K(!0), B(F, null, J(h.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: We((t) => g(e), ["stop"])
		}, [V("span", fi, Y(f(e.type)), 1), U(D, { name: "skip-forward" })], 8, di))), 128))], 8, ui)) : z("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), gi = ["aria-label", "aria-expanded"], _i = ["aria-label"], vi = { class: "chapterlist__head" }, yi = { class: "chapterlist__title" }, bi = ["aria-label"], xi = ["onClick"], Si = { class: "chapterlist__index" }, Ci = { class: "chapterlist__name" }, wi = { class: "chapterlist__meta" }, Ti = { class: "chapterlist__time" }, Ei = {
	key: 0,
	class: "chapterlist__duration"
}, Di = {
	key: 1,
	class: "chapterlist__empty"
}, Oi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let c = L(() => n.chapters.map((e, t) => {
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
		})), l = q(null), u = q(null);
		k(u, Ve(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), ze(() => {
			document.removeEventListener("pointerdown", d, !0);
		});
		function f(e) {
			r("seek", e.start), o();
		}
		return (t, n) => (K(), B("div", {
			ref_key: "rootEl",
			ref: l,
			class: "chapterlist"
		}, [V("button", {
			type: "button",
			class: G(["chapterlist__btn player__iconbtn", { "is-active": e.open }]),
			"aria-label": X(i)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: s
		}, [U(D, { name: "list" })], 10, gi), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.chapterList"),
			tabindex: "-1"
		}, [V("div", vi, [V("h3", yi, Y(X(i)("player.chapters")), 1), U(O, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: o
		}, null, 8, ["label"])]), c.value.length > 0 ? (K(), B("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": X(i)("player.chapterList")
		}, [(K(!0), B(F, null, J(c.value, (e) => (K(), B("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [V("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => f(e.chapter)
		}, [
			V("span", Si, Y(e.index), 1),
			V("span", Ci, Y(e.label), 1),
			V("span", wi, [V("span", Ti, Y(e.startLabel), 1), e.durationLabel ? (K(), B("span", Ei, "· " + Y(e.durationLabel), 1)) : z("", !0)])
		], 8, xi)]))), 128))], 8, bi)) : (K(), B("p", Di, Y(X(i)("player.noChapters")), 1))], 8, _i)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), ki = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, Ai = { class: "marker-timeline__ticks" }, ji = [
	"title",
	"aria-label",
	"onClick"
], Mi = { class: "marker-timeline__tooltip" }, Ni = { class: "marker-timeline__tooltip-label" }, Pi = { class: "marker-timeline__tooltip-time numeric" }, Fi = ["onClick"], Ii = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "MarkerTimeline",
	props: {
		position: {},
		duration: {},
		markers: {}
	},
	emits: ["seek", "similar"],
	setup(e, { emit: t }) {
		let n = e, r = t;
		function i(e) {
			return e / 1e3;
		}
		let a = {
			intro: "var(--marker-intro, #3b82f6)",
			outro: "var(--marker-outro, #f97316)",
			credits: "var(--marker-credits, #a855f7)",
			ad: "var(--marker-ad, #ef4444)"
		};
		function o(e) {
			return a[e];
		}
		let s = L(() => n.duration <= 0 || !n.markers || n.markers.length === 0 ? [] : n.markers.filter((e) => {
			let t = i(e.startMs);
			return t > 0 && t < n.duration;
		}).map((e) => ({
			...e,
			startSec: i(e.startMs),
			endSec: i(e.endMs),
			ratio: i(e.startMs) / n.duration,
			color: o(e.type),
			isAd: e.type === "ad"
		}))), c = L(() => n.markers ? n.markers.find((e) => e.type === "ad" && n.position >= i(e.startMs) && n.position <= i(e.endMs)) ?? null : null), l = L(() => c.value !== null), u = L(() => c.value?.label ?? "Ad");
		function d(e) {
			r("seek", e.startSec);
		}
		function f(e) {
			r("similar", e.type, e.startMs);
		}
		return (e, t) => s.value.length > 0 ? (K(), B("div", {
			key: 0,
			class: G(["marker-timeline", { "is-ad-active": l.value }]),
			"aria-label": "Marker timeline"
		}, [l.value ? (K(), B("div", ki, [t[0] ||= V("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [V("polygon", { points: "5,3 19,12 5,21" })], -1), H(" " + Y(u.value), 1)])) : z("", !0), V("div", Ai, [(K(!0), B(F, null, J(s.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: G(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: Re({
				left: `${e.ratio * 100}%`,
				"--tick-color": e.color
			}),
			title: `${e.label} — ${X(w)(e.startSec)}`,
			"aria-label": `${e.label} at ${X(w)(e.startSec)}`,
			onClick: We((t) => d(e), ["stop"])
		}, [V("span", Mi, [
			V("span", Ni, Y(e.label), 1),
			V("span", Pi, Y(X(w)(e.startSec)), 1),
			V("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: We((t) => f(e), ["stop"])
			}, " Find similar ", 8, Fi)
		])], 14, ji))), 128))])], 2)) : z("", !0);
	}
}), [["__scopeId", "data-v-52c56b64"]]), Li = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], Ri = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, zi = ["aria-label"], Bi = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], Vi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		], o = L(() => [{
			value: 0,
			label: r("player.off")
		}, ...i.map((e) => ({
			value: e * 60,
			label: r("media.runtimeMinutes", { minutes: e })
		}))]), s = q(0), c = q(0), l = L(() => c.value > 0), u;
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
		let h = q(!1), g = q(null), _ = q(null), v = q(null), y = q(0);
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
			h.value = !1, e && Le(() => _.value?.focus());
		}
		function T(e, t = !0) {
			p(e), h.value = !1, t && Le(() => _.value?.focus());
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
		return Z(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ne, !0), Le(() => S(x(), y.value))) : document.removeEventListener("pointerdown", ne, !0));
		}), ze(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", ne, !0);
		}), t({ toggleOpen: b }), (e, t) => (K(), B("div", {
			ref_key: "rootEl",
			ref: g,
			class: G(["sleep-timer", { "is-active": l.value }])
		}, [V("button", {
			ref_key: "triggerEl",
			ref: _,
			type: "button",
			class: G(["sleep-timer__trigger", { "is-active": l.value }]),
			"aria-label": l.value ? X(r)("player.sleepTimerRemaining", { time: m(c.value) }) : X(r)("player.sleepTimer"),
			"aria-expanded": h.value,
			"aria-haspopup": "listbox",
			"aria-controls": h.value ? "sleep-timer-menu" : void 0,
			onClick: b,
			onKeydown: [Ue(We(C, ["prevent"]), ["down"]), Ue(We(C, ["prevent"]), ["up"])]
		}, [U(D, { name: "moon" }), l.value ? (K(), B("span", Ri, Y(m(c.value)), 1)) : z("", !0)], 42, Li), U(I, { name: "dropdown" }, {
			default: Q(() => [h.value ? (K(), B("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: v,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": X(r)("player.sleepTimer"),
				onKeydown: ee
			}, [(K(!0), B(F, null, J(o.value, (e, t) => (K(), B("li", {
				key: e.value,
				class: G(["sleep-timer__option", { "is-selected": s.value === e.value }]),
				role: "option",
				"aria-selected": s.value === e.value,
				tabindex: y.value === t ? 0 : -1,
				onFocus: (e) => te(t),
				onClick: (t) => T(e.value)
			}, Y(e.label), 43, Bi))), 128))], 40, zi)) : z("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Hi = {
	key: 0,
	class: "syncplay-overlay"
}, Ui = { class: "syncplay-overlay__badge" }, Wi = { class: "syncplay-overlay__label" }, Gi = { class: "syncplay-overlay__status-label" }, Ki = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, qi = { class: "syncplay-overlay__reconnect-label" }, Ji = { class: "syncplay-overlay__members" }, Yi = { class: "syncplay-overlay__member-count" }, Xi = { class: "syncplay-overlay__member-list" }, Zi = { class: "syncplay-overlay__member-name" }, Qi = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, $i = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = te(), o = r(), s = L(() => t.apiBase ?? o.value), c = L(() => i.currentRoom?.name ?? "SyncPlay"), l = L(() => i.onlineMembers.length), u = L(() => i.syncStatus), d = L(() => {
			switch (u.value) {
				case "synced": return n("syncplay.synced");
				case "re-syncing": return n("syncplay.reSyncing");
				default: return n("syncplay.outOfSync");
			}
		}), f = L(() => {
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
		return (e, t) => X(i).isInRoom ? (K(), B("div", Hi, [
			V("div", Ui, [U(D, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), V("span", Wi, "SyncPlay: " + Y(c.value), 1)]),
			V("div", { class: G(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [U(D, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), V("span", Gi, Y(d.value), 1)], 2),
			X(i).reconnectExhausted ? (K(), B("div", Ki, [
				U(D, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				V("span", qi, Y(X(n)("syncplay.reconnectExhausted")), 1),
				U(xe, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: Q(() => [H(Y(X(n)("common.retry")), 1)]),
					_: 1
				})
			])) : z("", !0),
			V("div", Ji, [V("span", Yi, [U(D, { name: "user" }), H(" " + Y(X(n)("syncplay.members", { count: l.value })), 1)]), V("ul", Xi, [(K(!0), B(F, null, J(X(i).onlineMembers.slice(0, 5), (e) => (K(), B("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= V("span", { class: "syncplay-overlay__member-dot" }, null, -1), V("span", Zi, Y(e.name), 1)]))), 128)), X(i).onlineMembers.length > 5 ? (K(), B("li", Qi, Y(X(n)("syncplay.moreMembers", { count: X(i).onlineMembers.length - 5 })), 1)) : z("", !0)])]),
			U(xe, {
				variant: "ghost",
				size: "sm",
				onClick: p
			}, {
				default: Q(() => [H(Y(X(n)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : z("", !0);
	}
}), [["__scopeId", "data-v-8e07f8ae"]]);
// src/utils/subtitleSrc.ts
function ea(e, t) {
	return String(o(e, t));
}
function ta(e, t) {
	let n = !1, r = t.map((t) => {
		let r = ea(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var na = { class: "player__stage" }, ra = ["src", "poster"], ia = [
	"src",
	"srclang",
	"label"
], aa = {
	key: 0,
	class: "player__buffering"
}, oa = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, sa = { class: "player__meta" }, ca = ["aria-label"], la = { class: "player__meta-text" }, ua = { class: "player__eyebrow" }, da = { class: "player__title" }, fa = { class: "player__sub numeric" }, pa = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, ma = {
	key: 1,
	class: "player__center"
}, ha = ["aria-label"], ga = ["aria-label"], _a = ["aria-label"], va = { class: "player__btnrow" }, ya = ["aria-label"], ba = ["aria-label"], xa = ["aria-label"], Sa = { class: "player__time numeric" }, Ca = ["aria-label", "aria-pressed"], wa = ["title"], Ta = ["aria-label"], Ea = ["aria-label"], Da = ["aria-label", "aria-pressed"], Oa = ["aria-label", "aria-pressed"], ka = ["aria-label"], Aa = { class: "similar-modal" }, ja = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, Ma = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, Na = { class: "similar-modal__state-title" }, Pa = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Fa = {
	key: 3,
	class: "similar-modal__results"
}, Ia = { class: "similar-modal__poster" }, La = ["src", "alt"], Ra = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, za = { class: "similar-modal__result-body" }, Ba = { class: "similar-modal__result-title" }, Va = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Ha = { key: 0 }, Ua = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), h = ne(), { t: v } = a(), b = te(), x = d(), C = L(() => x.isFavorite(o.media.id)), T = L(() => x.likeLevel(o.media.id));
		function ee() {
			x.toggleFavorite(o.media.id, Pe());
		}
		function E(e) {
			x.setLike(o.media.id, e, Pe());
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
		], k = q(null), ie = q(null), ae = q(null), A = q(!0), j = L(() => Math.floor(u.position)), M = q(!1), le = q(!1), ue = q(!1), de = q(!1), fe = y(), pe = q(!1), N = q(!1), he = q(!1), ge = q(!1), _e = q(null), ve = q(null), ye = q(!1), xe = re(), Se = q(!1);
		function we(e) {
			xe.success(v("syncplay.joinedRoom", { name: e.name }));
		}
		let Te = L(() => pe.value ? 1.35 : 1), P = q(_r(o.streamUrl, o.media.path)), De = L(() => Nr(o.media.streams)), Oe = 0;
		async function ke() {
			let e = ++Oe;
			if (P.value) return;
			let t = await zr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], De.value);
			if (e !== Oe || !t || P.value) return;
			P.value = !0;
			let n = k.value?.currentTime ?? 0;
			qe(n > 0 ? n : $.value);
		}
		Z([() => o.playbackAudioTracks, De], () => {
			ke();
		}, { immediate: !0 });
		let Ae = Fe("phlixConfig", null), je = r(), Me = Fe("resumeReporter", null), Ne = !1;
		function Pe() {
			return je.value;
		}
		let I = ht({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: Ae?.playerHlsConfig
		}), W = _({ apiBase: () => o.apiBase ?? "" }), Ie = null;
		function Re(e) {
			Ie !== null && clearTimeout(Ie), Ie = setTimeout(() => {
				Ie = null, W.fetch(e);
			}, 0);
		}
		let Ve = L(() => o.thumbnailAt ?? W.thumbnailAt), He = L(() => P.value ? void 0 : o.streamUrl), Ue = L(() => P.value && I.state.value !== "ready"), Ge = L(() => P.value && (I.state.value === "preparing" || I.state.value === "idle")), Ke = L(() => P.value && I.state.value === "error");
		function qe(e = 0) {
			let t = k.value, n = navigator.connection?.downlinkMax, r = st(n);
			t && I.start(t, o.media.id, r, e);
		}
		function Je() {
			let e = k.value?.currentTime ?? 0;
			qe(e > 0 ? e : $.value);
		}
		function Ye(e) {
			u.quality === "original" && e !== "auto" ? I.loadVariantPlaylist(Pt) : typeof e == "string" && e !== "auto" ? I.loadVariantPlaylist(e) : I.setLevel(e);
		}
		let Xe = !1;
		function Ze() {
			h.defaultQuality = Nt;
		}
		function Qe() {
			let e = I.levels.value;
			if (e.length === 0) return !1;
			let t = h.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = I.variants.value;
				if (!t || t.length === 0) return !1;
				if (Vt(e, t)) I.loadVariantPlaylist(Pt);
				else {
					let t = Bt(e);
					t >= 0 && I.setNextLevel(t), Ze();
				}
				return !0;
			}
			let n = Rt(e, t);
			return n >= 0 ? I.setNextLevel(n) : Ze(), !0;
		}
		Z(() => I.levels.value, (e) => {
			Xe || e.length === 0 || Qe() && (Xe = !0);
		}), Z(() => I.variants.value, (e) => {
			!Xe && e?.length && Le(() => {
				Xe || Qe() && (Xe = !0);
			});
		}, { deep: !0 });
		let $ = q(u.resumePositionFor(o.media.id) ?? 0), $e = q(!P.value && $.value > 0), et = null, tt = q(!1), nt = q(8), rt, it = q(null), at = q(0), ot = q(!1), ct = q([]), lt = q(!1), ut = q(null);
		function dt(e, t) {
			it.value = e, at.value = t, ct.value = [], ut.value = null, ot.value = !0, _t(e, t);
		}
		let ft = null, pt = null, mt = null;
		function gt() {
			let e = o.apiBase ?? "";
			return (pt === null || mt !== e) && (pt = new n({ baseUrl: e }), mt = e), pt;
		}
		async function _t(e, t) {
			ft?.abort(), ft = new AbortController(), lt.value = !0, ut.value = null;
			try {
				let n = await gt().searchByMarker(e, t, 30, 20, ft.signal);
				ct.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ut.value = "Couldn’t load similar titles. Please try again.", ct.value = [];
			} finally {
				lt.value = !1;
			}
		}
		function vt() {
			ft?.abort(), ot.value = !1, ct.value = [], ut.value = null, it.value = null;
		}
		let yt = L(() => u.upNext);
		function bt() {
			P.value = _r(o.streamUrl, o.media.path), ke(), $.value = u.resumePositionFor(o.media.id) ?? 0, $e.value = !P.value && $.value > 0, et = null, Tn = !1, pn = !1, un.value = [], ln.value = !1, mn = !1, en.value = -1, bn = null, Xe = !1, Ne = !1, Kt(), Ft = !1, zt = 0, Lt = 0, wt(), tt.value = !1, I.reset(), k.value && (k.value.currentTime = 0), P.value && qe($.value), Re(o.media.id);
		}
		function xt(e) {
			let t = k.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : et = n, b.notifyTransportCommand("", "seek", { position: n });
		}
		function St() {
			xt($.value), $e.value = !1, k.value?.play()?.catch(() => {});
		}
		function Ct() {
			et = null, xt(0), u.clearResume(o.media.id), $e.value = !1, k.value?.play()?.catch(() => {});
		}
		function wt() {
			rt &&= (clearInterval(rt), void 0);
		}
		function Tt() {
			nt.value = 8, wt(), rt = setInterval(() => {
				--nt.value, nt.value <= 0 && (wt(), Dt());
			}, 1e3);
		}
		function Et() {
			Ne || (Ne = !0, Me?.finish()), dr(), A.value = !0, u.upNext && (tt.value = !0, h.autoplay && Tt());
		}
		function Dt() {
			wt(), tt.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Ot() {
			wt(), tt.value = !1;
		}
		function At() {
			if (P.value) return;
			let e = k.value, t = yr(e) && (e?.currentTime ?? 0) === 0;
			(vr(e) || t) && (Ht(), Kt(), P.value = !0, qe(e?.currentTime ?? 0));
		}
		let Ft = !1, It = null, Lt = 0, zt = 0;
		function Ht() {
			if (Ft) return;
			Ft = !0;
			let e = o.media?.id;
			e != null && e !== "" && gt().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Cr({ videoCodec: De.value })).catch(() => {});
		}
		function Gt() {
			if (It !== null || Ft || P.value) return;
			let e = k.value;
			e && (Lt = Date.now(), zt = e.currentTime, It = setTimeout(() => {
				It = null;
				let e = k.value;
				e && !P.value && wr(Date.now(), Lt, e.currentTime, zt) && (Ht(), P.value = !0, qe(e.currentTime));
			}, xr));
		}
		function Kt() {
			It !== null && (clearTimeout(It), It = null);
		}
		let qt = q([]), Jt = q([]), Yt = q(-1), Xt = q(!1), Zt = L(() => I.state.value === "ready" && I.audioTracks.value.length > 0), Qt = L(() => I.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), $t = L(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), en = q(-1), tn = L(() => !Zt.value && !P.value && Jt.value.length === 0 && $t.value.length > 1), nn = L(() => Jt.value.length > 0 ? !1 : I.state.value === "ready" ? !Zt.value && I.hasAudio.value : !P.value && !tn.value && $t.value.length === 1), rn = L(() => Zt.value ? Qt.value : tn.value ? $t.value : Jt.value.length > 0 ? Jt.value : nn.value ? [{
			index: 0,
			language: "",
			label: v("player.audioOriginal"),
			kind: "audio"
		}] : Jt.value), an = L(() => {
			if (Zt.value) return I.currentAudioTrack.value;
			if (tn.value) {
				if (en.value >= 0) return en.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return Jt.value.length === 0 && nn.value ? 0 : Yt.value;
		}), on = q(!1), sn = u.subtitleLang, cn = L(() => {
			let e = o.apiBase ?? "", t = P.value ? I.subtitleTracks.value : ta(e, o.playbackSubtitleTracks ?? []);
			if (un.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = ta(e, un.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), ln = q(!1), un = q([]), dn = L(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(h.defaultSubtitleLang), t(h.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function fn(e) {
			un.value.some((t) => t.url === e.url) || (un.value = [...un.value, e]);
		}
		let pn = !1, mn = !1;
		function hn() {
			if (pn) return;
			if (h.subtitlePreferenceSet) {
				pn = !0;
				return;
			}
			let e = cn.value.find((e) => e.default);
			if (!e) return;
			let t = qt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), sn = t.language, pn = !0);
		}
		function gn() {
			if (mn) return;
			let e = h.defaultAudioLang;
			if (!e) return;
			let t = rn.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = an.value;
			r >= 0 && r < t.length || (xn(n), mn = !0);
		}
		let _n = L(() => qt.value.some((e) => e.language === u.subtitleLang));
		function vn() {
			let e = k.value;
			qt.value = ce(e), Jt.value = se(e), Yt.value = oe(e), hn(), gn();
		}
		function yn() {
			if (_n.value) sn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = sn && qt.value.some((e) => e.language === sn) ? sn : qt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let bn = null;
		function xn(e) {
			if (!nn.value) {
				if (Zt.value) I.setAudioTrack(e);
				else if (tn.value) {
					if (e === an.value) return;
					en.value = e, bn = e, P.value = !0, qe(k.value?.currentTime ?? 0);
				} else me(k.value, e), Yt.value = e;
			}
		}
		Z(Zt, (e) => {
			if (!e || bn === null) return;
			let t = bn;
			bn = null, t >= 0 && t < I.audioTracks.value.length && I.setAudioTrack(t);
		}), Z(cn, () => {
			Le(() => vn());
		}, { deep: !0 });
		let Sn = null, Cn, wn = L(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), Tn = !1;
		function En() {
			if (!o.autoplay || Tn || $e.value || Ue.value) return;
			let e = k.value;
			if (!e || !e.paused) return;
			Tn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function Dn() {
			En();
		}
		function On() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function kn() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function An() {
			let e = k.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function jn(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function Mn() {
			if ($n !== null && (clearInterval($n), $n = null), er) {
				er = !1;
				let e = k.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Gt(), b.notifyTransportCommand("", "play");
		}
		function Nn() {
			u.pause(), u.setMediaPositionState(), M.value = !1, b.notifyTransportCommand("", "pause");
		}
		function Fn() {
			M.value = !0, dr(), A.value = !0;
		}
		function In() {
			M.value = !1, gr();
		}
		function Ln() {
			let e = k.value;
			e && (It !== null && e.currentTime > zt && Kt(), u.updateProgress(e.currentTime, e.duration, jn(e)), b.isInRoom && b.updateLocalPosition(e.currentTime));
		}
		function Rn() {
			let e = k.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, et !== null && (e.currentTime = e.duration ? Math.min(e.duration, et) : et, et = null), u.updateProgress(e.currentTime, e.duration, jn(e)), u.setMediaPositionState(), vn());
		}
		function zn() {
			let e = k.value;
			e && u.updateProgress(e.currentTime, e.duration, jn(e));
		}
		function Bn() {
			let e = k.value;
			e && (!er && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Vn() {
			let e = k.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Hn() {
			u.setMediaPositionState();
		}
		function Un() {
			u.setMediaPositionState();
		}
		function Wn(e) {
			let t = k.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, b.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Gn(e) {
			Wn(u.position + e);
		}
		function Kn() {
			ue.value = !0, gr();
		}
		function qn() {
			ue.value = !1, gr();
		}
		function Jn(e) {
			let t = O.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(O[e] - u.rate) ? n : e, 0), n = O[Math.min(O.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function Yn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Wn(t.startMs / 1e3);
		}
		function Zn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Wn(t.startMs / 1e3);
		}
		function Qn() {
			_e.value?.toggleOpen();
		}
		let $n = null, er = !1;
		function tr() {
			let e = k.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			$n !== null && (clearInterval($n), $n = null), er = !0;
			let t = .05;
			$n = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval($n), $n = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		S({
			playPause: An,
			seekBy: Gn,
			frameStep: (e) => {
				u.playing || Wn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: nr,
			toggleFullscreen: ir,
			toggleCaptions: yn,
			toggleTheater: rr,
			togglePip: or,
			skipIntro: Yn,
			skipOutro: Zn,
			sleepTimer: Qn,
			seekToPercent: (e) => Wn(e * u.duration),
			speedStep: Jn,
			toggleHelp: () => {
				de.value = !de.value;
			},
			toggleQuality: () => {
				P.value ? (ye.value = !ye.value, ve.value?.toggleMenu?.()) : xe.show({
					message: v("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !de.value && !Xt.value && !on.value && !Se.value && !ln.value && !ot.value });
		function nr() {
			u.toggleMute();
		}
		function rr() {
			pe.value = !pe.value, c("theater", pe.value);
		}
		Z(() => u.muted, (e) => {
			let t = k.value;
			t && t.muted !== e && (t.muted = e);
		}), Z(() => u.volume, (e) => {
			let t = k.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), Z(() => u.rate, (e) => {
			let t = k.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), Z(() => u.lastCommand, (e) => {
			e && (e.type === "seekTo" ? xt(e.value) : e.type === "seekBy" && xt(u.position + e.value));
		});
		function ir() {
			if (typeof document > "u") return;
			if (!ge.value) {
				rr();
				return;
			}
			let e = ie.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function ar() {
			le.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function or() {
			let e = k.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function sr() {
			N.value = !0;
		}
		function lr() {
			N.value = !1;
		}
		let ur = 0;
		function dr() {
			Cn &&= (clearTimeout(Cn), void 0);
		}
		function fr(e) {
			Cn = setTimeout(mr, e);
		}
		function mr() {
			if (Cn = void 0, !u.playing || ue.value || M.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - ur;
			t < e ? fr(e - t) : A.value = !1;
		}
		function hr() {
			dr(), !u.playing || ue.value || M.value || fr(o.idleTimeout ?? 3e3);
		}
		function gr() {
			ur = Date.now(), A.value = !0, hr();
		}
		function br() {
			ur = Date.now(), A.value && Cn !== void 0 || gr();
		}
		function Sr(e) {
			g(e) && gr();
		}
		let Tr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", Er = "data-phlix-prev-tabindex", Dr = "__phlix_no_tabindex__";
		function Or(e) {
			let t = ie.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Tr) ? [n] : Array.from(n.querySelectorAll(Tr));
				for (let n of t) if (e) {
					let e = n.getAttribute(Er);
					e === null || e === Dr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(Er);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(Er, n.getAttribute("tabindex") ?? Dr), n.setAttribute("tabindex", "-1"));
			}
		}
		Z(A, (e) => {
			typeof document < "u" && (Or(e), !e && document.activeElement instanceof HTMLElement && ie.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Z(() => u.playing, (e) => {
			e ? ($e.value = !1, Ot(), hr()) : (dr(), M.value = !1, A.value = !0);
		});
		let kr = null;
		Be(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), x.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", ar), document.addEventListener("keydown", Sr), he.value = document.pictureInPictureEnabled === !0, ge.value = document.fullscreenEnabled === !0), kr = u.bindMediaSession({
				onPlay: () => void k.value?.play()?.catch(() => {}),
				onPause: () => k.value?.pause(),
				onSeek: (e) => Wn(e),
				onNext: () => Dt(),
				onPrevious: () => On()
			}), Sn = k.value?.textTracks ?? null, Sn?.addEventListener?.("addtrack", vn), Sn?.addEventListener?.("removetrack", vn), vn(), P.value && qe($.value), Re(o.media.id);
		}), Z(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), bt();
		}), Z(() => o.media?.id, () => {
			x.hydrate(o.media);
		}), Z(() => b.currentSession, (e) => {
			e && (e.state === "playing" ? (k.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (k.value?.pause(), u.pause()), b.updateLocalPosition(u.position), Math.abs(b.driftAmount) > 2 && xt(e.playbackPosition));
		});
		let Ar = null;
		return Z(() => b.pendingPlayMedia, async (e) => {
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
				}), k.value?.play()?.catch(() => {}), u.play(), b.consumePendingPlayMedia(), Ar = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			Ar !== n && (Ar = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), ze(() => {
			Me?.reportFinal?.(), dr(), wt(), I.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", ar), document.removeEventListener("keydown", Sr)), kr?.(), Sn?.removeEventListener?.("addtrack", vn), Sn?.removeEventListener?.("removetrack", vn), $n !== null && (clearInterval($n), $n = null), Ie !== null && (clearTimeout(Ie), Ie = null), Kt();
		}), (t, n) => (K(), B("div", {
			ref_key: "containerRef",
			ref: ie,
			class: G(["player", {
				"is-chrome-hidden": !A.value,
				"is-theater": pe.value
			}]),
			"data-player-surface": "",
			onPointermove: br,
			onPointerdown: gr,
			onFocusin: gr
		}, [U(cr, {
			video: k.value,
			enabled: X(h).atmosphere,
			playing: X(u).playing,
			"reduced-motion": X(h).effectiveReducedMotion,
			intensity: Te.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), V("div", na, [
			V("video", {
				ref_key: "videoRef",
				ref: k,
				class: "player__video",
				src: He.value,
				poster: X(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: Mn,
				onPause: Nn,
				onTimeupdate: Ln,
				onLoadedmetadata: Rn,
				onCanplay: Dn,
				onWaiting: Fn,
				onStalled: Fn,
				onPlaying: In,
				onProgress: zn,
				onVolumechange: Bn,
				onRatechange: Vn,
				onSeeked: Hn,
				onDurationchange: Un,
				onEnded: Et,
				onError: At,
				onEnterpictureinpicture: sr,
				onLeavepictureinpicture: lr,
				onClick: An
			}, [(K(!0), B(F, null, J(cn.value, (e) => (K(), B("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, ia))), 128))], 40, ra),
			n[22] ||= V("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[23] ||= V("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			M.value ? (K(), B("div", aa, [U(Ce, {
				size: 38,
				label: X(v)("player.buffering")
			}, null, 8, ["label"]), V("span", oa, Y(X(v)("player.buffering")), 1)])) : z("", !0),
			V("div", sa, [V("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": X(v)("player.back"),
				onClick: n[0] ||= We((e) => c("back"), ["stop"])
			}, [U(D, { name: "arrow-left" })], 8, ca), V("div", la, [
				V("p", ua, Y(X(v)("player.nowPlaying")), 1),
				V("h2", da, Y(e.media.name), 1),
				V("div", fa, [(K(!0), B(F, null, J(wn.value, (e, t) => (K(), B(F, { key: t }, [t > 0 && !e.cert ? (K(), B("span", pa, "·")) : z("", !0), V("span", { class: G({ player__cert: e.cert }) }, Y(e.text), 3)], 64))), 128))])
			])]),
			Ue.value ? z("", !0) : (K(), B("div", ma, [
				A.value ? (K(), B("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(v)("player.seekBackward"),
					onClick: n[1] ||= We((e) => Gn(-10), ["stop"])
				}, [U(D, { name: "rewind" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ha)) : z("", !0),
				V("button", {
					type: "button",
					class: G(["player__bigplay", { "is-playing": X(u).playing }]),
					"aria-label": X(u).playing ? X(v)("player.pause") : X(v)("player.play"),
					onClick: We(An, ["stop"])
				}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, ga),
				A.value ? (K(), B("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(v)("player.seekForward"),
					onClick: n[2] ||= We((e) => Gn(10), ["stop"])
				}, [U(D, { name: "forward" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, _a)) : z("", !0)
			])),
			U(Wt, {
				video: k.value,
				language: X(u).subtitleLang,
				"style-config": X(h).captionStyle,
				lifted: A.value,
				"controls-root": ae.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			Ue.value ? z("", !0) : (K(), B("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: ae,
				class: "player__controls",
				onClick: n[9] ||= We(() => {}, ["stop"])
			}, [
				U(p, {
					position: j.value,
					duration: X(u).duration,
					buffered: X(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Ve.value,
					onSeek: Wn,
					onScrubStart: Kn,
					onScrubEnd: qn
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				X(h).showMarkerTimeline && e.markers && e.markers.length > 0 ? (K(), R(Ii, {
					key: 0,
					position: j.value,
					duration: X(u).duration,
					markers: e.markers,
					onSeek: Wn,
					onSimilar: dt
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : z("", !0),
				V("div", va, [
					e.prevEpisode ? (K(), B("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(v)("player.previousEpisode"),
						onClick: On
					}, [U(D, { name: "skip-back" })], 8, ya)) : z("", !0),
					V("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": X(u).playing ? X(v)("player.pause") : X(v)("player.play"),
						onClick: An
					}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, ba),
					e.nextEpisode ? (K(), B("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(v)("player.nextEpisode"),
						onClick: kn
					}, [U(D, { name: "skip-forward" })], 8, xa)) : z("", !0),
					V("span", Sa, [
						H(Y(X(w)(j.value)), 1),
						n[18] ||= V("span", { class: "player__sep" }, " / ", -1),
						H(Y(X(w)(X(u).duration)), 1)
					]),
					n[19] ||= V("span", { class: "player__grow" }, null, -1),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__favorite", { "is-on": C.value }]),
						"aria-label": C.value ? X(v)("itemActions.removeFavorite") : X(v)("itemActions.addFavorite"),
						"aria-pressed": C.value ? "true" : "false",
						onClick: ee
					}, [U(D, { name: C.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Ca),
					U(f, {
						level: T.value,
						onCycle: E
					}, null, 8, ["level"]),
					U(jt),
					U(Mt),
					U(Ut, {
						ref_key: "qualityMenuRef",
						ref: ve,
						open: ye.value,
						"onUpdate:open": n[3] ||= (e) => ye.value = e,
						levels: X(I).levels.value,
						variants: X(I).variants.value,
						"current-level": X(I).currentLevel.value,
						"auto-enabled": X(I).autoEnabled.value,
						"active-height": X(I).activeLevelHeight.value,
						onSelect: Ye
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					P.value ? z("", !0) : (K(), B("span", {
						key: 2,
						class: "player__direct-badge",
						title: X(v)("player.qualityDirectStream")
					}, Y(X(v)("player.directStream")), 9, wa)),
					U(Pn, {
						open: Xt.value,
						"onUpdate:open": n[4] ||= (e) => Xt.value = e,
						tracks: qt.value,
						"audio-tracks": rn.value,
						"active-audio": an.value,
						onSelectAudio: xn,
						onAddSubtitles: n[5] ||= (e) => ln.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					U(Oi, {
						open: on.value,
						"onUpdate:open": n[6] ||= (e) => on.value = e,
						chapters: e.chapters ?? [],
						onSeek: Wn
					}, null, 8, ["open", "chapters"]),
					U(Vi, {
						ref_key: "sleepTimerRef",
						ref: _e,
						"on-expire": tr
					}, null, 512),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__syncplay", { "is-on": X(b).isInRoom }]),
						"aria-label": X(b).isInRoom ? X(v)("syncplay.inRoom") : X(v)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => Se.value = !0
					}, [U(D, { name: "user" })], 10, Ta),
					V("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(v)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => de.value = !0
					}, [U(D, { name: "info" })], 8, Ea),
					he.value ? (K(), B("button", {
						key: 3,
						type: "button",
						class: G(["player__iconbtn", { "is-on": N.value }]),
						"aria-label": N.value ? X(v)("player.exitPip") : X(v)("player.pip"),
						"aria-pressed": N.value,
						onClick: or
					}, [U(D, { name: "pip" })], 10, Da)) : z("", !0),
					V("button", {
						type: "button",
						class: G(["player__iconbtn", { "is-on": pe.value }]),
						"aria-label": pe.value ? X(v)("player.exitTheater") : X(v)("player.theater"),
						"aria-pressed": pe.value,
						onClick: rr
					}, [U(D, { name: "theater" })], 10, Oa),
					ge.value ? (K(), B("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": le.value ? X(v)("player.exitFullscreen") : X(v)("player.fullscreen"),
						onClick: ir
					}, [U(D, { name: le.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, ka)) : z("", !0)
				])
			], 512)),
			Ue.value ? z("", !0) : (K(), R(li, {
				key: 3,
				position: j.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Wn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			Ue.value ? z("", !0) : (K(), R(hi, {
				key: 4,
				position: j.value,
				markers: e.markers,
				onSkip: Wn
			}, null, 8, ["position", "markers"])),
			$e.value && !Ue.value ? (K(), R(pr, {
				key: 5,
				seconds: $.value,
				onResume: St,
				onRestart: Ct
			}, null, 8, ["seconds"])) : z("", !0),
			tt.value && yt.value && !Ue.value ? (K(), R(Xr, {
				key: 6,
				media: yt.value,
				remaining: nt.value,
				total: X(8),
				counting: X(h).autoplay,
				onPlayNow: Dt,
				onCancel: Ot
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : z("", !0),
			U(be, {
				modelValue: ot.value,
				"onUpdate:modelValue": n[10] ||= (e) => ot.value = e,
				title: `Similar ${it.value ?? "marker"}s`,
				size: "lg",
				onClose: vt
			}, {
				default: Q(() => [V("div", Aa, [lt.value ? (K(), B("div", ja, [U(Ce, { label: "Finding similar media" })])) : ut.value ? (K(), B("div", Ma, [U(D, {
					name: "error",
					class: "similar-modal__state-icon"
				}), V("p", Na, Y(ut.value), 1)])) : !lt.value && ct.value.length === 0 ? (K(), B("div", Pa, [
					U(D, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					n[20] ||= V("p", { class: "similar-modal__state-title" }, "No similar media found", -1),
					n[21] ||= V("p", { class: "similar-modal__state-hint" }, "Try a different marker or position.", -1)
				])) : (K(), B("ul", Fa, [(K(!0), B(F, null, J(ct.value, (e) => (K(), B("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [V("div", Ia, [e.poster_url ? (K(), B("img", {
					key: 0,
					src: X(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, La)) : (K(), B("div", Ra, [U(D, { name: "film" })]))]), V("div", za, [V("p", Ba, Y(e.name), 1), e.year ? (K(), B("p", Va, [H(Y(e.year) + " ", 1), e.runtime ? (K(), B("span", Ha, " · " + Y(e.runtime) + "m", 1)) : z("", !0)])) : z("", !0)])]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Ge.value ? (K(), R(ci, {
				key: 7,
				title: e.media.name,
				progress: X(I).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : z("", !0),
			Ke.value ? (K(), R(ni, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Je
			}, null, 8, ["title"])) : z("", !0),
			X(b).isInRoom ? (K(), R(m, {
				key: 9,
				position: j.value,
				duration: X(u).duration,
				"is-playing": X(u).playing,
				onSeek: Wn,
				onPlay: n[13] ||= (e) => void k.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void k.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : z("", !0),
			X(b).isInRoom ? (K(), R($i, { key: 10 })) : z("", !0),
			U(Ee, {
				modelValue: Se.value,
				"onUpdate:modelValue": n[15] ||= (e) => Se.value = e,
				onJoined: we
			}, null, 8, ["modelValue"]),
			U(kt, {
				open: de.value,
				shortcuts: X(fe),
				onClose: n[16] ||= (e) => de.value = !1
			}, null, 8, ["open", "shortcuts"]),
			U(Xn, {
				open: ln.value,
				"onUpdate:open": n[17] ||= (e) => ln.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": dn.value,
				onAdded: fn
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-9fb55c6d"]]), Wa = "blur(3px) saturate(1.35)";
async function Ga(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = Wa), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var Ka = { class: "player-page__stage" }, qa = ["aria-label"], Ja = { class: "player-page__blocking-error" }, Ya = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), p = i(), m = Ke(), g = qe(), { t: _ } = a(), v = Fe("phlixConfig", null), y = l(), b = d(), x = h(), S = q(null), C = q(""), w = q(null), te = q([]), ne = q(null), re = q(null), E = q([]), D = q([]), O = q(!0), k = q(null), ie = q(!1), ae = q(null), A = q(!1), oe = q(null), j = q(null), se = L(() => String(m.params.id ?? ""));
		je(() => S.value?.name);
		let ce = L(() => f(S.value?.poster_url) || ""), M = q(null);
		Z(ce, (e) => {
			if (M.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Ga(e, document, t).then((t) => {
				ce.value === e && (M.value = t);
			});
		}, { immediate: !0 });
		let le = L(() => {
			let e = M.value ?? ce.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), ue = null, de = !1, fe = !1, pe = 0;
		function me(e) {
			return de || e.generation !== pe;
		}
		function N(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function he(e) {
			let t = p.value || u.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function ge(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function _e(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function ve(e, t, n) {
			let r = () => me(n), i = t.genres?.[0];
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
				if (r() || N(e)) return;
				y.setQueue([]);
			}
		}
		async function ye(e, t, n) {
			let r = c(u.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function Se(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function Ce(e, t) {
			oe.value = Oe(e, t), j.value = ke(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && y.setQueue(r);
		}
		function we(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Ee(e, t, n) {
			if (oe.value = null, j.value = null, !_e(t)) return;
			let r = we(t.id);
			if (r) {
				Ce(r, t.id);
				return;
			}
			let i = () => me(n);
			try {
				let r = await Se(e, t, n.controller?.signal);
				if (i()) return;
				let a = await ye(e, r.id, n.controller?.signal);
				if (i()) return;
				if (De(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => ye(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = P(a);
				s.length && o.set(r.id, s), Ce(s, t.id);
			} catch (e) {
				if (i() || N(e)) return;
				oe.value = null, j.value = null;
			}
		}
		async function F() {
			let t = se.value;
			ue?.abort(), ue = typeof AbortController < "u" ? new AbortController() : null, pe += 1;
			let r = {
				generation: pe,
				controller: ue
			};
			if (fe = !1, O.value = !0, k.value = null, te.value = [], ne.value = null, re.value = null, E.value = [], D.value = [], oe.value = null, j.value = null, y.hideMiniPlayer(), !t) {
				k.value = _("common.missingMediaId"), O.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				me(r) || (te.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ne.value = ge(e?.intro_marker), re.value = ge(e?.outro_marker), E.value = Tr(e?.audio_tracks), D.value = $e(e?.subtitle_tracks));
			}).catch(() => null);
			let a = Me(t), o = Date.now();
			if (a && Ne(a, o)) {
				I(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (me(r) || N(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = T(t.body, v?.locale);
					if (e !== null) {
						ae.value = e, A.value = !0, O.value = !1;
						return;
					}
				}
				if (a) {
					I(i, a.item, r);
					return;
				}
				k.value = ee(t, v?.locale), O.value = !1;
				return;
			}
			if (!me(r)) {
				if (s) Pe(t, s, o), I(i, s, r);
				else {
					if (a) {
						I(i, a.item, r);
						return;
					}
					k.value = _("player.transcodeBodyUntitled"), O.value = !1;
				}
			}
		}
		async function I(e, t, n) {
			S.value = t, b.hydrate(t), C.value = he(t), O.value = !1, _e(t) && (await Ee(e, t, n), me(n) || j.value) || ve(e, t, n);
		}
		function W(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !br(t) || fe || de) return;
			fe = !0, e.stopPropagation();
			let r = se.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (de || se.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					C.value = he(e.item);
				} catch {
					if (await Le(), de) return;
					let e = w.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		Be(() => {
			F(), w.value?.addEventListener("error", W, !0);
		}), Z(se, F), Ge(() => {
			y.current && y.streamUrl && y.showMiniPlayer();
		}), ze(() => {
			de = !0, w.value?.removeEventListener("error", W, !0), ue?.abort(), ue = null, x.reset();
		});
		function Ie() {
			g?.back();
		}
		function J(e) {
			g?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ve(e) {
			g?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function He(e) {
			ie.value = e, x.setTheaterActive(e);
		}
		function Ue() {
			A.value = !1, Ie();
		}
		return (e, t) => (K(), B("div", {
			ref_key: "pageEl",
			ref: w,
			class: G(["player-page", { "is-theater": ie.value }])
		}, [
			le.value && !O.value && !k.value ? (K(), B("div", {
				key: 0,
				class: G(["player-page__ambient", { "is-preblurred": M.value }]),
				style: Re(le.value),
				"aria-hidden": "true"
			}, null, 6)) : z("", !0),
			V("div", Ka, [O.value ? (K(), B("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": X(_)("common.loading")
			}, [U(Ae, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, qa)) : k.value ? (K(), R(Te, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: X(_)("player.transcodeHeading"),
				description: k.value
			}, {
				actions: Q(() => [U(xe, {
					variant: "solid",
					onClick: F
				}, {
					default: Q(() => [H(Y(X(_)("common.retry")), 1)]),
					_: 1
				}), U(xe, {
					variant: "ghost",
					onClick: Ie
				}, {
					default: Q(() => [H(Y(X(_)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : S.value ? (K(), R(Ua, {
				key: 2,
				media: S.value,
				"stream-url": C.value,
				"stream-url-for": he,
				"api-base": X(u),
				chapters: te.value,
				"intro-marker": ne.value,
				"outro-marker": re.value,
				"playback-audio-tracks": E.value,
				"playback-subtitle-tracks": D.value,
				"prev-episode": oe.value,
				"next-episode": j.value,
				autoplay: !0,
				onBack: Ie,
				onPlayNext: J,
				onPlayEpisode: Ve,
				onTheater: He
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
			])) : z("", !0)]),
			U(be, {
				modelValue: A.value,
				"onUpdate:modelValue": t[0] ||= (e) => A.value = e,
				title: X(_)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: Q(() => [U(xe, {
					variant: "solid",
					onClick: Ue
				}, {
					default: Q(() => [H(Y(X(_)("player.goBack")), 1)]),
					_: 1
				})]),
				default: Q(() => [V("p", Ja, Y(ae.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { Ya as default };

//# sourceMappingURL=PlayerPage-CCN4f2Ss.js.map