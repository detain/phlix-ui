import { C as e, o as t, t as n } from "./client-CYiLOVY3.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { t as a } from "./useMessages-DSxCHSss.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-DLCeV7xv.js";
import { n as d, t as f } from "./ThumbRating-Ce4xt-n7.js";
import { c as p, d as m, f as h, i as g, l as _, n as v, o as y, r as b, s as x, t as S, u as C } from "./shortcuts-ASj2_7QJ.js";
import { i as w, r as ee, t as T } from "./useSyncPlayStore-Ck1YXPnp.js";
import { a as te } from "./usePreferencesStore-CPsVEgRs.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { n as E, t as D } from "./Icon-55iG1rR7.js";
import { t as O } from "./IconButton-DklI1qDM.js";
import { r as k } from "./useFocusTrap-Dq-NVJWl.js";
import { t as A } from "./Slider-odpxYgjX.js";
import { t as re } from "./Select-Ck5se4UF.js";
import { _ as j, a as ie, c as M, d as ae, f as oe, g as se, h as ce, i as le, l as N, m as ue, n as de, o as fe, p as pe, r as me, s as he, t as ge, u as _e, v as ve } from "./captions-sRR9vHBG.js";
import { t as ye } from "./Modal-BDkeoVCD.js";
import { t as be } from "./Button-BQPTR6UK.js";
import { t as xe } from "./Chip-p6I4Oxy1.js";
import { t as Se } from "./Spinner-wBfVOYXS.js";
import { t as P } from "./Badge-D7vacFbh.js";
import { t as Ce } from "./EmptyState-DjfWh3kt.js";
import { t as we } from "./SyncPlayModal-DG4lf6D5.js";
import { n as Te, o as Ee, r as De, t as Oe } from "./episode-order-DBEVgrOE.js";
import { t as ke } from "./Skeleton-GS8NHLEh.js";
import { i as Ae } from "./usePageTitle-j6j9gAmo.js";
import { n as je, r as F, t as Me } from "./useMediaItemCache-B7dWHUPS.js";
import { Fragment as I, Transition as Ne, computed as L, createBlock as R, createCommentVNode as z, createElementBlock as B, createElementVNode as V, createTextVNode as H, createVNode as U, defineComponent as W, inject as Pe, mergeModels as Fe, nextTick as Ie, normalizeClass as G, normalizeStyle as Le, onBeforeUnmount as Re, onMounted as ze, openBlock as K, ref as q, renderList as J, toDisplayString as Y, toRef as Be, unref as X, useModel as Ve, watch as Z, withCtx as Q, withKeys as He, withModifiers as Ue } from "vue";
import { onBeforeRouteLeave as We, useRoute as Ge, useRouter as Ke } from "vue-router";
// src/components/player/transcode.ts
var qe = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Je(e, t) {
	return typeof e == "string" && qe.has(e) ? e : t;
}
var Ye = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function $(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Xe(e) {
	return e === !0 || e === "true" || e === 1;
}
function Ze(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function Qe(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = $(e.url ?? e.src);
		r !== "" && t.push({
			index: Ze(e.index),
			language: $(e.language ?? e.lang ?? e.srclang),
			label: $(e.label),
			default: Xe(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function $e(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Ze(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: $(e.id),
			label: $(e.label),
			height: r,
			width: Ze(e.width),
			bitrate: Ze(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function et(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var tt = .7, nt = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], rt = 1e7, it = "mobile-low";
function at(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * tt;
}
function ot(e) {
	let t = at(e);
	if (t === void 0 || t >= rt) return;
	let n = it;
	for (let [e, r] of nt) r <= t && (n = e);
	return n;
}
function st(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function ct(e) {
	let t = e ?? {};
	return {
		jobId: $(t.job_id ?? t.jobId),
		masterUrl: $(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Je(t.status, "running"),
		reused: Xe(t.reused),
		subtitles: Qe(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: $e(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function lt(e) {
	let t = e ?? {};
	return {
		jobId: $(t.job_id ?? t.jobId),
		status: Je(t.status, "running"),
		playlistReady: Xe(t.playlist_ready ?? t.playlistReady),
		progress: Ze(t.progress),
		masterUrl: $(t.master_url ?? t.masterUrl),
		subtitles: Qe(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: $e(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ut(e) {
	return e.playlistReady || e.status === "completed";
}
function dt(e) {
	return Ye.has(e);
}
function ft(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var pt = "_master.m3u8";
function mt(e) {
	let t = q("idle"), r = q(0), i = q([]), a = q([]), o = q(-1), s = q(!0), c = q(null), u = q(null), d = q([]), f = q(-1), p = q(!1), m = q(null), g = q(null);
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
			...e.url ? { url: ft(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: ft(n, e.playlistUrl) } : {}
		}));
		ae = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: ft(n, e.url)
		}));
	}
	let w = e.attach ?? h, ee = e.pollIntervalMs ?? 1e3, T = e.maxWaitMs ?? 12e4, te = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), ne = Math.max(1, Math.ceil(T / Math.max(1, ee))), E = Math.max(1, e.maxConsecutivePollFailures ?? 3), D = Math.max(1, e.pollRetryBackoffMs ?? 500), O = e.getToken ?? ht, k = e.probeRungPlaylist ?? ((e) => yt(e, O)), A = null, re = null, j = null, ie = null, M = !1, ae = [], oe = 0, se = null, ce = 0;
	function le() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function N(n, a, o, s) {
		me(), M = !1;
		let c = ++ce, u = () => M || c !== ce;
		se = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = le(), c = ct(await i.post(et(a, o), void 0, se.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, g.value = ft(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < ne; e++) {
				let e;
				try {
					e = await i.get(st(c.jobId), void 0, se.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= E) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await te(D * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = lt(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), dt(t.status)) throw Error(`transcode ${t.status}`);
				if (ut(t)) {
					d = !0;
					break;
				}
				if (await te(ee), u()) return;
			}
			if (!d) throw Error("transcode timed out");
			let p = await w(n, g.value, {
				getToken: O,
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
	function ue(e) {
		A && (A.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		A && (A.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function fe(e) {
		A && (A.setAudioTrack(e), y());
	}
	function pe(e) {
		if (!A || !g.value) return;
		let t = ae.find((t) => t.id === e), n = t?.playlistUrl ?? _t(g.value, e), r = t?.url ?? vt(g.value, e), i = ++oe;
		(async () => {
			let e;
			try {
				e = await k(n);
			} catch {
				e = "unknown";
			}
			!M && i === oe && A && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), A.loadSource(r)) : A.loadSource(n), v());
		})();
	}
	function me() {
		if (M = !0, oe++, se &&= (se.abort(), null), re) {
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
		ae = [], m.value = null, g.value = null;
	}
	function he() {
		me(), t.value = "idle", r.value = 0, i.value = [], v(), x();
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
		masterUrl: g,
		loadVariantPlaylist: pe,
		start: N,
		cleanup: me,
		reset: he
	};
}
function ht() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function gt(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function _t(e, t) {
	let [n, r] = gt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${pt}${r}`;
}
function vt(e, t) {
	let [n, r] = gt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function yt(e, t) {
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
var bt = ["aria-label"], xt = { class: "shortcuts__head" }, St = { class: "shortcuts__title" }, Ct = { class: "shortcuts__grid" }, wt = { class: "shortcuts__keys" }, Tt = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Et = {
	key: 1,
	class: "shortcuts__key"
}, Dt = { class: "shortcuts__label" }, Ot = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => b }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = q(null);
		return k(o, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (K(), B("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= Ue((e) => r("close"), ["self"])
		}, [V("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [V("div", xt, [V("h3", St, Y(X(i)("player.keyboard")), 1), U(O, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), V("ul", Ct, [(K(!0), B(I, null, J(e.shortcuts, (e) => (K(), B("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [V("span", wt, [(K(!0), B(I, null, J(e.keys, (e, t) => (K(), B(I, { key: t }, [e === "–" ? (K(), B("span", Tt, "–")) : (K(), B("kbd", Et, [X(S)[e] ? (K(), R(D, {
			key: 0,
			name: X(S)[e],
			label: X(v)[e] ?? e
		}, null, 8, ["name", "label"])) : (K(), B(I, { key: 1 }, [H(Y(e), 1)], 64))]))], 64))), 128))]), V("span", Dt, Y(e.label), 1)]))), 128))])], 8, bt)])) : z("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), kt = { class: "volume" }, At = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = te(), { t: r } = a(), i = L(() => t.muted ? 0 : t.volume), o = L(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Z(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (K(), B("div", kt, [U(O, {
			name: o.value,
			label: X(t).muted ? X(r)("player.unmute") : X(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => X(t).toggleMute()
		}, null, 8, ["name", "label"]), U(A, {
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
}), [["__scopeId", "data-v-e76a3b82"]]), jt = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		return (e, t) => (K(), R(re, {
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
}), [["__scopeId", "data-v-4530b308"]]), Mt = "auto", Nt = "original";
function Pt(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function Ft(e) {
	return e >= 2160 ? "4K" : Pt(e);
}
function It(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = Pt(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: Ft(r.height)
		}));
	}
	return n;
}
function Lt(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) Pt(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function Rt(e, t) {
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
function zt(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function Bt(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && Rt(e, n) >= 0;
}
function Vt(e, t) {
	if (t < 0) return Mt;
	let n = e.find((e) => e.index === t);
	return n ? Pt(n.height) : Mt;
}
// src/components/player/QualityMenu.vue
var Ht = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let r = e, i = Ve(e, "open"), o = q(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = te(), { t: f } = a(), p = L(() => It(r.levels)), m = L(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = Pt(i.height);
				e.has(a) || n && Lt(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: Ft(i.height)
				}));
			}
			return t;
		}), h = L(() => p.value.length >= 2 ? p.value : m.value), g = L(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = L(() => Rt(r.levels, g.value)), v = L(() => g.value && _.value >= 0 ? {
			value: Nt,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = L(() => h.value.length >= 2), b = L(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: Ft(r.activeHeight) })), x = L(() => [
			{
				value: Mt,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), S = L(() => r.autoEnabled ? Mt : v.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? Nt : Vt(r.levels, r.currentLevel));
		function C(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : Lt(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (K(), R(re, {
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
}), [["__scopeId", "data-v-58498bdd"]]), Ut = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			...N(n.styleConfig),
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
		Z(() => n.controlsRoot, p, { immediate: !0 }), Re(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return ue(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return ue(m);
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
		function ee() {
			C(), b(), m?.removeEventListener("cuechange", S), h?.removeEventListener("load", S), m = null, h = null;
		}
		function T(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		function te() {
			ee(), he(n.video, n.language);
			let e = se(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = T(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Z(() => [n.video, n.language], te, { immediate: !0 }), Z(i, x), Re(ee), t({ lines: a }), (t, n) => a.value.length ? (K(), B("div", {
			key: 0,
			class: G(["player__captions", { "is-lifted": e.lifted }]),
			style: Le(c.value)
		}, [(K(!0), B(I, null, J(a.value, (e, t) => (K(), B("p", {
			key: t,
			class: "player__caption-line"
		}, Y(e), 1))), 128))], 6)) : z("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), Wt = ["aria-label", "aria-expanded"], Gt = ["aria-label"], Kt = { class: "capmenu__head" }, qt = { class: "capmenu__title" }, Jt = ["aria-label"], Yt = ["aria-checked", "tabindex"], Xt = { class: "capmenu__check" }, Zt = { class: "capmenu__optlabel" }, Qt = [
	"aria-checked",
	"tabindex",
	"onClick"
], $t = { class: "capmenu__check" }, en = { class: "capmenu__optlabel" }, tn = { class: "capmenu__check" }, nn = { class: "capmenu__optlabel" }, rn = { class: "capmenu__title capmenu__title--sub" }, an = ["aria-label"], on = [
	"aria-checked",
	"tabindex",
	"onClick"
], sn = { class: "capmenu__check" }, cn = { class: "capmenu__optlabel" }, ln = { class: "capmenu__field" }, un = { class: "capmenu__fieldlabel" }, dn = ["aria-label"], fn = ["aria-label"], pn = { class: "capmenu__stepvalue" }, mn = ["aria-label"], hn = ["aria-label", "disabled"], gn = { class: "capmenu__field" }, _n = { class: "capmenu__fieldlabel" }, vn = ["aria-label"], yn = ["aria-label"], bn = { class: "capmenu__stepvalue" }, xn = ["aria-label"], Sn = ["aria-label", "disabled"], Cn = { class: "capmenu__title capmenu__title--sub" }, wn = { class: "capmenu__style" }, Tn = { class: "capmenu__field" }, En = { class: "capmenu__fieldlabel" }, Dn = { class: "capmenu__field" }, On = { class: "capmenu__fieldlabel" }, kn = { class: "capmenu__field" }, An = { class: "capmenu__fieldlabel" }, jn = { class: "capmenu__field" }, Mn = { class: "capmenu__fieldlabel" }, Nn = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let n = e, r = t, i = l(), o = te(), { t: s } = a(), c = Pe("phlixConfig", null), d = L(() => c?.locale ?? null), f = L(() => pe(le, s)), p = L(() => pe(de, s)), m = L(() => pe(ge, s)), h = L(() => pe(me, s)), g = q(null), _ = q(null), v = L(() => i.subtitleLang), y = L(() => n.tracks.some((e) => ve(e) === v.value)), b = L(() => y.value ? "captions" : "captions-off"), x = L(() => y.value ? n.tracks.findIndex((e) => ve(e) === v.value) + 1 : 0), S = L(() => n.activeAudio >= 0 ? n.activeAudio : 0);
		function C(e) {
			r("update:open", e);
		}
		function w() {
			C(!1);
		}
		function ee(e) {
			i.setSubtitle(e), o.defaultSubtitleLang = e, o.subtitlePreferenceSet = !0;
		}
		function T(e) {
			r("select-audio", e);
		}
		function ne() {
			r("add-subtitles"), w();
		}
		function E(e, t, n) {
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
		function A(e) {
			let t = E(e, n.tracks.length + 1, x.value);
			t !== null && ee(t === 0 ? null : ve(n.tracks[t - 1]));
		}
		function ie(e) {
			let t = E(e, n.audioTracks.length, S.value);
			t !== null && T(n.audioTracks[t].index);
		}
		function M(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function ae(e) {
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
		function ce(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function N(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function ue() {
			i.setSubtitleOffset(0);
		}
		function fe() {
			i.setAudioOffset(0);
		}
		function he(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		k(_, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (w(), !0)
		});
		function _e(e) {
			g.value && !g.value.contains(e.target) && w();
		}
		return Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", _e, !0) : document.removeEventListener("pointerdown", _e, !0));
		}, { immediate: !0 }), Re(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", _e, !0);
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
		}, [U(D, { name: b.value }, null, 8, ["name"])], 10, Wt), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			V("div", Kt, [V("h3", qt, Y(X(s)("player.subtitles")), 1), U(O, {
				name: "x",
				label: X(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.subtitleTrack"),
				onKeydown: A
			}, [V("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => ee(null)
			}, [V("span", Xt, [y.value ? z("", !0) : (K(), R(D, {
				key: 0,
				name: "check"
			}))]), V("span", Zt, Y(X(s)("player.off")), 1)], 8, Yt), (K(!0), B(I, null, J(e.tracks, (e, t) => (K(), B("button", {
				key: X(ve)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === X(ve)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => ee(X(ve)(e))
			}, [V("span", $t, [v.value === X(ve)(e) ? (K(), R(D, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", en, Y(X(j)(e, X(s), d.value)), 1)], 8, Qt))), 128))], 40, Jt),
			V("button", {
				type: "button",
				class: "capmenu__add",
				onClick: ne
			}, [V("span", tn, [U(D, { name: "plus" })]), V("span", nn, Y(X(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (K(), B(I, { key: 0 }, [V("h3", rn, Y(X(s)("player.audio")), 1), V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.audioTrack"),
				onKeydown: ie
			}, [(K(!0), B(I, null, J(e.audioTracks, (t) => (K(), B("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => T(t.index)
			}, [V("span", sn, [e.activeAudio === t.index ? (K(), R(D, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", cn, Y(X(j)(t, X(s), d.value)), 1)], 8, on))), 128))], 40, an)], 64)) : z("", !0),
			V("div", ln, [V("span", un, Y(X(s)("player.subtitleDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.subtitleDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => ce(-1)
				}, "−", 8, fn),
				V("span", pn, Y(X(s)("player.delayValue", { offset: he(X(i).subtitleOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => ce(1)
				}, "+", 8, mn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => ue()
				}, "↺", 8, hn)
			], 8, dn)]),
			V("div", gn, [V("span", _n, Y(X(s)("player.audioDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.audioDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => N(-1)
				}, "−", 8, yn),
				V("span", bn, Y(X(s)("player.delayValue", { offset: he(X(i).audioOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => N(1)
				}, "+", 8, xn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).audioOffset === 0,
					onClick: n[7] ||= (e) => fe()
				}, "↺", 8, Sn)
			], 8, vn)]),
			V("h3", Cn, Y(X(s)("player.captionStyle")), 1),
			V("div", wn, [
				V("div", Tn, [V("span", En, Y(X(s)("player.size")), 1), U(re, {
					"model-value": X(o).captionStyle.size,
					options: f.value,
					label: X(s)("player.captionSize"),
					"onUpdate:modelValue": M
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", Dn, [V("span", On, Y(X(s)("player.color")), 1), U(re, {
					"model-value": X(o).captionStyle.textColor,
					options: p.value,
					label: X(s)("player.captionColor"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", kn, [V("span", An, Y(X(s)("player.background")), 1), U(re, {
					"model-value": X(o).captionStyle.background,
					options: m.value,
					label: X(s)("player.captionBackground"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", jn, [V("span", Mn, Y(X(s)("player.edge")), 1), U(re, {
					"model-value": X(o).captionStyle.edge,
					options: h.value,
					label: X(s)("player.captionEdge"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, Gt)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Pn = { class: "subsearch" }, Fn = { class: "subsearch__langs" }, In = { class: "subsearch__legend" }, Ln = { class: "subsearch__chips" }, Rn = { class: "subsearch__actions" }, zn = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, Bn = {
	key: 2,
	class: "subsearch__prompt"
}, Vn = {
	key: 3,
	class: "subsearch__list"
}, Hn = { class: "subsearch__meta" }, Un = { class: "subsearch__release" }, Wn = { class: "subsearch__signals" }, Gn = { class: "subsearch__provider" }, Kn = ["aria-label"], qn = {
	key: 2,
	class: "subsearch__stat"
}, Jn = {
	key: 3,
	class: "subsearch__stat"
}, Yn = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let i = t, o = r, { t: s } = a(), c = ne(), l = Pe("phlixConfig", null), u = L(() => l?.locale ?? null), d = [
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
		async function ee() {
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
		function T() {
			o("update:open", !1);
		}
		function te(t) {
			if (t instanceof e) {
				if (t.status === 429) {
					let e = t.body && typeof t.body == "object" ? t.body : {}, n = typeof e.downloadsRemaining == "number" ? e.downloadsRemaining : null, r = typeof e.resetTimeUtc == "string" ? e.resetTimeUtc : null;
					r ? c.warning(s("player.subtitleQuotaReset", { time: E(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
		}
		function E(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function O(e) {
			let t = x(e);
			if (y.value.has(t) || b.value.has(t)) return;
			let n = new Set(y.value);
			n.add(t), y.value = n;
			try {
				let n = Qe([(await w().downloadSubtitle(i.mediaId, {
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
		return Z(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, y.value = /* @__PURE__ */ new Set(), b.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (K(), R(ye, {
			"model-value": t.open,
			title: X(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: Q(() => [U(be, {
				variant: "ghost",
				onClick: T
			}, {
				default: Q(() => [H(Y(X(s)("common.close")), 1)]),
				_: 1
			})]),
			default: Q(() => [V("div", Pn, [
				V("fieldset", Fn, [V("legend", In, Y(X(s)("player.subtitleSearchLanguages")), 1), V("div", Ln, [(K(!0), B(I, null, J(f.value, (e) => (K(), R(xe, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": X(_e)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: Q(() => [H(Y(X(_e)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				V("div", Rn, [U(be, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: ee
				}, {
					default: Q(() => [H(Y(X(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (K(), B("div", zn, [U(Se, { label: X(s)("player.subtitleSearching") }, null, 8, ["label"]), V("span", null, Y(X(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (K(), R(Ce, {
					key: 1,
					icon: "captions",
					title: X(s)("player.subtitleSearchEmpty"),
					description: X(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (K(), B("ul", Vn, [(K(!0), B(I, null, J(S.value, (e) => (K(), B("li", {
					key: x(e),
					class: "subsearch__item"
				}, [V("div", Hn, [V("p", Un, Y(e.releaseName || e.provider), 1), V("div", Wn, [
					U(P, {
						tone: "neutral",
						size: "sm"
					}, {
						default: Q(() => [H(Y(X(_e)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (K(), R(P, {
						key: 0,
						tone: "info",
						size: "sm",
						label: X(s)("player.subtitleHearingImpairedFull")
					}, {
						default: Q(() => [H(Y(X(s)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : z("", !0),
					V("span", Gn, Y(e.provider), 1),
					e.rating > 0 ? (K(), B("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": X(s)("player.subtitleRating", { rating: e.rating })
					}, [U(D, { name: "star" }), H(" " + Y(e.rating), 1)], 8, Kn)) : z("", !0),
					e.downloadCount > 0 ? (K(), B("span", qn, Y(X(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : z("", !0),
					e.fps ? (K(), B("span", Jn, Y(X(s)("player.subtitleFps", { fps: e.fps })), 1)) : z("", !0)
				])]), U(be, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": X(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => O(e)
				}, {
					default: Q(() => [H(Y(y.value.has(x(e)) ? X(s)("player.subtitleAdding") : X(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (K(), B("p", Bn, Y(X(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), Xn = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function Zn(e, t, n, r, i, a, o) {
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
		r: Xn(d / m),
		g: Xn(f / m),
		b: Xn(p / m)
	};
}
function Qn(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: Zn(e, t, n, 0, 0, r, n),
		right: Zn(e, t, n, t - r, 0, t, n),
		center: Zn(e, t, n, 0, 0, t, n)
	};
}
function $n({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var er = (e) => `${Math.round(e * 1e3) / 10}%`;
function tr(e, t = 1) {
	return nr(e, t).map((e) => `radial-gradient(${er(e.rx)} ${er(e.ry)} at ${er(e.cx)} ${er(e.cy)}, ${$n(e.color, e.alpha)}, transparent ${er(e.stop)})`).join(", ");
}
function nr(e, t = 1) {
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
function rr(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, $n(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function ir(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function ar(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var or = ["width", "height"], sr = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			r.value = ar(i);
		}
		let o = L(() => n.enabled && !n.reducedMotion && !r.value), s = L(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = q(null), l = q(!1), u = q(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				rr(f, nr(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return ir(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = Qn(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = tr(r));
			} catch {
				v = !0, c.value = null, l.value = !1;
			}
		}
		function x(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let S = null, C = null, w = null, ee = 0, T = !1;
		function te(e) {
			C = e, S = e.requestVideoFrameCallback(ne);
		}
		function ne(e) {
			if (!T) return;
			e - ee >= 250 && (ee = e, b());
			let t = n.video;
			x(t) && te(t);
		}
		function E() {
			if (T || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (T = !0, ee = 0, te(e)) : (b(), v || (T = !0, w = setInterval(b, 250)));
		}
		function D() {
			T = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Z(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			D(), e && t && E();
		}, { immediate: !0 }), ze(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), Re(() => {
			D(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let O = L(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (K(), B("div", {
			class: G(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Le(o.value ? O.value : void 0),
			"aria-hidden": "true"
		}, [V("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: X(112),
			height: X(72),
			"aria-hidden": "true"
		}, null, 8, or)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), cr = ["aria-label"], lr = { class: "resume__label" }, ur = { class: "resume__time numeric" }, dr = { class: "resume__actions" }, fr = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = L(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (K(), B("div", {
			class: "resume",
			role: "region",
			"aria-label": X(r)("player.resumePlayback")
		}, [V("p", lr, [
			H(Y(i.value[0]), 1),
			V("span", ur, Y(X(_)(e.seconds)), 1),
			H(Y(i.value[1]), 1)
		]), V("div", dr, [V("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [U(D, { name: "play" }), V("span", null, Y(X(r)("player.resume")), 1)]), V("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [U(D, { name: "rewind" }), V("span", null, Y(X(r)("player.startOver")), 1)])])], 8, cr));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), pr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], mr = /* @__PURE__ */ new Set([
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
function hr(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function gr(...e) {
	return e.some((e) => mr.has(hr(e)));
}
function _r(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function vr(e) {
	return e?.error?.code === 2;
}
function yr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var br = 3e4;
function xr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && Or.get(t) === "hevc";
}
function Sr(e) {
	let t = { forceTranscode: "1" };
	return xr(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Cr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function wr(e) {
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
var Tr = 2 * Math.PI * 15;
function Er(e, t, n = Tr) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var Dr = /* @__PURE__ */ new Map([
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
]), Or = /* @__PURE__ */ new Map([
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
]), kr = /* @__PURE__ */ new Set(["h264"]), Ar = /* @__PURE__ */ new Map([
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
function jr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = Or.get(t);
	return n === void 0 ? "transcode" : kr.has(n) ? "direct" : "probe";
}
function Mr(e) {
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
var Nr = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function Pr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return Nr.get(t) ?? "video/mp4";
}
function Fr(e, t = "video/mp4") {
	let n = Dr.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function Ir(e, t = "video/mp4") {
	if (!e) return !0;
	let n = Fr(e, t);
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
async function Lr(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = Or.get(n), i = r === void 0 ? void 0 : Ar.get(r);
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
async function Rr(e, t, n = "") {
	if (gr(...e)) return !0;
	let r = e.map((e) => hr(e)).find((e) => pr.includes(e)) ?? "";
	if (!pr.includes(r)) return !1;
	let i = Pr(r), a = jr(n);
	if (a === "transcode" || a === "probe" && !await Lr(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await Ir(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var zr = ["aria-label"], Br = ["src"], Vr = { class: "upnext__body" }, Hr = { class: "upnext__eyebrow" }, Ur = { class: "upnext__title" }, Wr = {
	key: 0,
	class: "upnext__cd numeric"
}, Gr = { class: "upnext__actions" }, Kr = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, qr = ["r"], Jr = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], Yr = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = L(() => i.posterUrl ?? i.media.poster_url ?? null), l = L(() => Er(i.remaining, i.total));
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
			}, null, 8, Br)) : z("", !0),
			V("div", Vr, [
				V("p", Hr, Y(X(n)("player.upNext")), 1),
				V("h4", Ur, Y(e.media.name), 1),
				e.counting ? (K(), B("p", Wr, Y(e.remaining > 0 ? X(n)("player.startsIn", { count: e.remaining }) : X(n)("player.startingNow")), 1)) : z("", !0),
				V("div", Gr, [V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [U(D, { name: "play" }), V("span", null, Y(X(n)("player.playNow")), 1)]), V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, Y(X(n)("player.cancel")), 1)])
			]),
			e.counting ? (K(), B("svg", Kr, [V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, qr), V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": X(Tr),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, Jr)])) : z("", !0)
		], 8, zr));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Xr = {
	class: "transcode",
	role: "alert"
}, Zr = { class: "transcode__card" }, Qr = { class: "transcode__heading" }, $r = { class: "transcode__body" }, ei = { class: "transcode__actions" }, ti = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (K(), B("div", Xr, [V("div", Zr, [
			U(D, {
				name: "alert",
				class: "transcode__icon"
			}),
			V("h3", Qr, Y(X(r)("player.transcodeHeading")), 1),
			V("p", $r, Y(e.title ? X(r)("player.transcodeBodyTitled", { title: e.title }) : X(r)("player.transcodeBodyUntitled")), 1),
			V("div", ei, [V("button", {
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
}), [["__scopeId", "data-v-e7de5c54"]]), ni = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, ri = { class: "prep__card" }, ii = { class: "prep__heading" }, ai = { class: "prep__body" }, oi = ["aria-label", "aria-valuenow"], si = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (K(), B("div", ni, [V("div", ri, [
			U(D, {
				name: "spinner",
				class: "prep__spinner"
			}),
			V("h3", ii, Y(X(n)("player.transcodePreparingHeading")), 1),
			V("p", ai, Y(e.title ? X(n)("player.transcodePreparingTitled", { title: e.title }) : X(n)("player.transcodePreparingUntitled")), 1),
			V("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": X(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [V("div", {
				class: "prep__bar-fill",
				style: Le({ width: r() + "%" })
			}, null, 4)], 8, oi),
			V("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [U(D, { name: "arrow-left" }), V("span", null, Y(X(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), ci = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		return (e, t) => (K(), R(Ne, { name: "skip" }, {
			default: Q(() => [s.value ? (K(), B("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: Ue(c, ["stop"])
			}, [V("span", null, Y(s.value.label), 1), U(D, { name: "skip-forward" })])) : z("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), li = ["aria-label"], ui = ["onClick"], di = { class: "skip-controls__label" }, fi = 5, pi = 30, mi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			let n = o(e.startMs), r = n - fi, i = n + pi;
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
		let p = L(() => !n.markers || n.markers.length === 0 ? [] : n.markers.filter(d).filter((e) => c(e, n.position)).sort((e, t) => e.startMs - t.startMs));
		function m(e) {
			r("skip", o(e.startMs));
		}
		return (e, t) => p.value.length > 0 ? (K(), B("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": X(i)("player.skipControls")
		}, [(K(!0), B(I, null, J(p.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: Ue((t) => m(e), ["stop"])
		}, [V("span", di, Y(f(e.type)), 1), U(D, { name: "skip-forward" })], 8, ui))), 128))], 8, li)) : z("", !0);
	}
}), [["__scopeId", "data-v-29a255de"]]), hi = ["aria-label", "aria-expanded"], gi = ["aria-label"], _i = { class: "chapterlist__head" }, vi = { class: "chapterlist__title" }, yi = ["aria-label"], bi = ["onClick"], xi = { class: "chapterlist__index" }, Si = { class: "chapterlist__name" }, Ci = { class: "chapterlist__meta" }, wi = { class: "chapterlist__time" }, Ti = {
	key: 0,
	class: "chapterlist__duration"
}, Ei = {
	key: 1,
	class: "chapterlist__empty"
}, Di = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = _(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = _(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = q(null), u = q(null);
		k(u, Be(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), Re(() => {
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
		}, [U(D, { name: "list" })], 10, hi), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.chapterList"),
			tabindex: "-1"
		}, [V("div", _i, [V("h3", vi, Y(X(i)("player.chapters")), 1), U(O, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: o
		}, null, 8, ["label"])]), c.value.length > 0 ? (K(), B("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": X(i)("player.chapterList")
		}, [(K(!0), B(I, null, J(c.value, (e) => (K(), B("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [V("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => f(e.chapter)
		}, [
			V("span", xi, Y(e.index), 1),
			V("span", Si, Y(e.label), 1),
			V("span", Ci, [V("span", wi, Y(e.startLabel), 1), e.durationLabel ? (K(), B("span", Ti, "· " + Y(e.durationLabel), 1)) : z("", !0)])
		], 8, bi)]))), 128))], 8, yi)) : (K(), B("p", Ei, Y(X(i)("player.noChapters")), 1))], 8, gi)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), Oi = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, ki = { class: "marker-timeline__ticks" }, Ai = [
	"title",
	"aria-label",
	"onClick"
], ji = { class: "marker-timeline__tooltip" }, Mi = { class: "marker-timeline__tooltip-label" }, Ni = { class: "marker-timeline__tooltip-time numeric" }, Pi = ["onClick"], Fi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		}, [l.value ? (K(), B("div", Oi, [t[0] ||= V("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [V("polygon", { points: "5,3 19,12 5,21" })], -1), H(" " + Y(u.value), 1)])) : z("", !0), V("div", ki, [(K(!0), B(I, null, J(s.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: G(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: Le({
				left: `${e.ratio * 100}%`,
				"--tick-color": e.color
			}),
			title: `${e.label} — ${X(_)(e.startSec)}`,
			"aria-label": `${e.label} at ${X(_)(e.startSec)}`,
			onClick: Ue((t) => d(e), ["stop"])
		}, [V("span", ji, [
			V("span", Mi, Y(e.label), 1),
			V("span", Ni, Y(X(_)(e.startSec)), 1),
			V("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: Ue((t) => f(e), ["stop"])
			}, " Find similar ", 8, Pi)
		])], 14, Ai))), 128))])], 2)) : z("", !0);
	}
}), [["__scopeId", "data-v-52c56b64"]]), Ii = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], Li = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, Ri = ["aria-label"], zi = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], Bi = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
			h.value = !1, e && Ie(() => _.value?.focus());
		}
		function ee(e, t = !0) {
			p(e), h.value = !1, t && Ie(() => _.value?.focus());
		}
		function T(e) {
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
					e.preventDefault(), ee(o.value[y.value]?.value ?? 0);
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
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ne, !0), Ie(() => S(x(), y.value))) : document.removeEventListener("pointerdown", ne, !0));
		}), Re(() => {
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
			onKeydown: [He(Ue(C, ["prevent"]), ["down"]), He(Ue(C, ["prevent"]), ["up"])]
		}, [U(D, { name: "moon" }), l.value ? (K(), B("span", Li, Y(m(c.value)), 1)) : z("", !0)], 42, Ii), U(Ne, { name: "dropdown" }, {
			default: Q(() => [h.value ? (K(), B("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: v,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": X(r)("player.sleepTimer"),
				onKeydown: T
			}, [(K(!0), B(I, null, J(o.value, (e, t) => (K(), B("li", {
				key: e.value,
				class: G(["sleep-timer__option", { "is-selected": s.value === e.value }]),
				role: "option",
				"aria-selected": s.value === e.value,
				tabindex: y.value === t ? 0 : -1,
				onFocus: (e) => te(t),
				onClick: (t) => ee(e.value)
			}, Y(e.label), 43, zi))), 128))], 40, Ri)) : z("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Vi = {
	key: 0,
	class: "syncplay-overlay"
}, Hi = { class: "syncplay-overlay__badge" }, Ui = { class: "syncplay-overlay__label" }, Wi = { class: "syncplay-overlay__status-label" }, Gi = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, Ki = { class: "syncplay-overlay__reconnect-label" }, qi = { class: "syncplay-overlay__members" }, Ji = { class: "syncplay-overlay__member-count" }, Yi = { class: "syncplay-overlay__member-list" }, Xi = { class: "syncplay-overlay__member-name" }, Zi = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, Qi = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = T(), o = r(), s = L(() => t.apiBase ?? o.value), c = L(() => i.currentRoom?.name ?? "SyncPlay"), l = L(() => i.onlineMembers.length), u = L(() => i.syncStatus), d = L(() => {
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
		return (e, t) => X(i).isInRoom ? (K(), B("div", Vi, [
			V("div", Hi, [U(D, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), V("span", Ui, "SyncPlay: " + Y(c.value), 1)]),
			V("div", { class: G(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [U(D, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), V("span", Wi, Y(d.value), 1)], 2),
			X(i).reconnectExhausted ? (K(), B("div", Gi, [
				U(D, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				V("span", Ki, Y(X(n)("syncplay.reconnectExhausted")), 1),
				U(be, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: Q(() => [H(Y(X(n)("common.retry")), 1)]),
					_: 1
				})
			])) : z("", !0),
			V("div", qi, [V("span", Ji, [U(D, { name: "user" }), H(" " + Y(X(n)("syncplay.members", { count: l.value })), 1)]), V("ul", Yi, [(K(!0), B(I, null, J(X(i).onlineMembers.slice(0, 5), (e) => (K(), B("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= V("span", { class: "syncplay-overlay__member-dot" }, null, -1), V("span", Xi, Y(e.name), 1)]))), 128)), X(i).onlineMembers.length > 5 ? (K(), B("li", Zi, Y(X(n)("syncplay.moreMembers", { count: X(i).onlineMembers.length - 5 })), 1)) : z("", !0)])]),
			U(be, {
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
function $i(e, t) {
	return String(o(e, t));
}
function ea(e, t) {
	let n = !1, r = t.map((t) => {
		let r = $i(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var ta = { class: "player__stage" }, na = ["src", "poster"], ra = [
	"src",
	"srclang",
	"label"
], ia = {
	key: 0,
	class: "player__buffering"
}, aa = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, oa = { class: "player__meta" }, sa = ["aria-label"], ca = { class: "player__meta-text" }, la = { class: "player__eyebrow" }, ua = { class: "player__title" }, da = { class: "player__sub numeric" }, fa = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, pa = {
	key: 1,
	class: "player__center"
}, ma = ["aria-label"], ha = ["aria-label"], ga = ["aria-label"], _a = { class: "player__btnrow" }, va = ["aria-label"], ya = ["aria-label"], ba = ["aria-label"], xa = { class: "player__time numeric" }, Sa = ["aria-label", "aria-pressed"], Ca = ["title"], wa = ["aria-label"], Ta = ["aria-label"], Ea = ["aria-label", "aria-pressed"], Da = ["aria-label", "aria-pressed"], Oa = ["aria-label"], ka = { class: "similar-modal" }, Aa = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, ja = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, Ma = { class: "similar-modal__state-title" }, Na = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Pa = {
	key: 3,
	class: "similar-modal__results"
}, Fa = { class: "similar-modal__poster" }, Ia = ["src", "alt"], La = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, Ra = { class: "similar-modal__result-body" }, za = { class: "similar-modal__result-title" }, Ba = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Va = { key: 0 }, Ha = /*#__PURE__*/ E(/* @__PURE__ */ W({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), m = te(), { t: h } = a(), v = T(), b = d(), S = L(() => b.isFavorite(o.media.id)), w = L(() => b.likeLevel(o.media.id));
		function ee() {
			b.toggleFavorite(o.media.id, je());
		}
		function E(e) {
			b.setLike(o.media.id, e, je());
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
		], k = q(null), A = q(null), re = q(null), j = q(!0), M = q(!1), se = q(!1), ce = q(!1), le = q(!1), N = q(!1), ue = q(!1), de = q(!1), pe = q(!1), me = q(null), he = q(null), ge = q(!1), _e = ne(), ve = q(!1);
		function be(e) {
			_e.success(h("syncplay.joinedRoom", { name: e.name }));
		}
		let xe = L(() => N.value ? 1.35 : 1), P = q(gr(o.streamUrl, o.media.path)), Ce = L(() => Mr(o.media.streams)), Te = 0;
		async function Ee() {
			let e = ++Te;
			if (P.value) return;
			let t = await Rr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Ce.value);
			if (e !== Te || !t || P.value) return;
			P.value = !0;
			let n = k.value?.currentTime ?? 0;
			We(n > 0 ? n : $.value);
		}
		Z([() => o.playbackAudioTracks, Ce], () => {
			Ee();
		}, { immediate: !0 });
		let De = Pe("phlixConfig", null), Oe = r(), ke = Pe("resumeReporter", null), Ae = !1;
		function je() {
			return Oe.value;
		}
		let F = mt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: De?.playerHlsConfig
		}), Me = p({ apiBase: () => o.apiBase ?? "" }), Ne = null;
		function W(e) {
			Ne !== null && clearTimeout(Ne), Ne = setTimeout(() => {
				Ne = null, Me.fetch(e);
			}, 0);
		}
		let Fe = L(() => o.thumbnailAt ?? Me.thumbnailAt), Le = L(() => P.value ? void 0 : o.streamUrl), Be = L(() => P.value && F.state.value !== "ready"), Ve = L(() => P.value && (F.state.value === "preparing" || F.state.value === "idle")), He = L(() => P.value && F.state.value === "error");
		function We(e = 0) {
			let t = k.value, n = navigator.connection?.downlinkMax, r = ot(n);
			t && F.start(t, o.media.id, r, e);
		}
		function Ge() {
			let e = k.value?.currentTime ?? 0;
			We(e > 0 ? e : $.value);
		}
		function Ke(e) {
			u.quality === "original" && e !== "auto" ? F.loadVariantPlaylist(Nt) : typeof e == "string" && e !== "auto" ? F.loadVariantPlaylist(e) : F.setLevel(e);
		}
		let qe = !1;
		function Je() {
			m.defaultQuality = Mt;
		}
		function Ye() {
			let e = F.levels.value;
			if (e.length === 0) return !1;
			let t = m.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = F.variants.value;
				if (!t || t.length === 0) return !1;
				if (Bt(e, t)) F.loadVariantPlaylist(Nt);
				else {
					let t = zt(e);
					t >= 0 && F.setNextLevel(t), Je();
				}
				return !0;
			}
			let n = Lt(e, t);
			return n >= 0 ? F.setNextLevel(n) : Je(), !0;
		}
		Z(() => F.levels.value, (e) => {
			qe || e.length === 0 || Ye() && (qe = !0);
		}), Z(() => F.variants.value, (e) => {
			!qe && e?.length && Ie(() => {
				qe || Ye() && (qe = !0);
			});
		}, { deep: !0 });
		let $ = q(u.resumePositionFor(o.media.id) ?? 0), Xe = q(!P.value && $.value > 0), Ze = null, Qe = q(!1), $e = q(8), et, tt = q(null), nt = q(0), rt = q(!1), it = q([]), at = q(!1), st = q(null);
		function ct(e, t) {
			tt.value = e, nt.value = t, it.value = [], st.value = null, rt.value = !0, pt(e, t);
		}
		let lt = null, ut = null, dt = null;
		function ft() {
			let e = o.apiBase ?? "";
			return (ut === null || dt !== e) && (ut = new n({ baseUrl: e }), dt = e), ut;
		}
		async function pt(e, t) {
			lt?.abort(), lt = new AbortController(), at.value = !0, st.value = null;
			try {
				let n = await ft().searchByMarker(e, t, 30, 20, lt.signal);
				it.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				st.value = "Couldn’t load similar titles. Please try again.", it.value = [];
			} finally {
				at.value = !1;
			}
		}
		function ht() {
			lt?.abort(), rt.value = !1, it.value = [], st.value = null, tt.value = null;
		}
		let gt = L(() => u.upNext);
		function _t() {
			P.value = gr(o.streamUrl, o.media.path), Ee(), $.value = u.resumePositionFor(o.media.id) ?? 0, Xe.value = !P.value && $.value > 0, Ze = null, Sn = !1, un = !1, sn.value = [], on.value = !1, dn = !1, Zt.value = -1, _n = null, qe = !1, Ae = !1, Vt(), Dt = !1, Ft = 0, Pt = 0, xt(), Qe.value = !1, F.reset(), k.value && (k.value.currentTime = 0), P.value && We($.value), W(o.media.id);
		}
		function vt(e) {
			let t = k.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : Ze = n, v.notifyTransportCommand("", "seek", { position: n });
		}
		function yt() {
			vt($.value), Xe.value = !1, k.value?.play()?.catch(() => {});
		}
		function bt() {
			Ze = null, vt(0), u.clearResume(o.media.id), Xe.value = !1, k.value?.play()?.catch(() => {});
		}
		function xt() {
			et &&= (clearInterval(et), void 0);
		}
		function St() {
			$e.value = 8, xt(), et = setInterval(() => {
				--$e.value, $e.value <= 0 && (xt(), wt());
			}, 1e3);
		}
		function Ct() {
			Ae || (Ae = !0, ke?.finish()), or(), j.value = !0, u.upNext && (Qe.value = !0, m.autoplay && St());
		}
		function wt() {
			xt(), Qe.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Tt() {
			xt(), Qe.value = !1;
		}
		function Et() {
			if (P.value) return;
			let e = k.value, t = vr(e) && (e?.currentTime ?? 0) === 0;
			(_r(e) || t) && (It(), Vt(), P.value = !0, We(e?.currentTime ?? 0));
		}
		let Dt = !1, kt = null, Pt = 0, Ft = 0;
		function It() {
			if (Dt) return;
			Dt = !0;
			let e = o.media?.id;
			e != null && e !== "" && ft().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Sr({ videoCodec: Ce.value })).catch(() => {});
		}
		function Rt() {
			if (kt !== null || Dt || P.value) return;
			let e = k.value;
			e && (Pt = Date.now(), Ft = e.currentTime, kt = setTimeout(() => {
				kt = null;
				let e = k.value;
				e && !P.value && Cr(Date.now(), Pt, e.currentTime, Ft) && (It(), P.value = !0, We(e.currentTime));
			}, br));
		}
		function Vt() {
			kt !== null && (clearTimeout(kt), kt = null);
		}
		let Wt = q([]), Gt = q([]), Kt = q(-1), qt = q(!1), Jt = L(() => F.state.value === "ready" && F.audioTracks.value.length > 0), Yt = L(() => F.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), Xt = L(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), Zt = q(-1), Qt = L(() => !Jt.value && !P.value && Gt.value.length === 0 && Xt.value.length > 1), $t = L(() => Gt.value.length > 0 ? !1 : F.state.value === "ready" ? !Jt.value && F.hasAudio.value : !P.value && !Qt.value && Xt.value.length === 1), en = L(() => Jt.value ? Yt.value : Qt.value ? Xt.value : Gt.value.length > 0 ? Gt.value : $t.value ? [{
			index: 0,
			language: "",
			label: h("player.audioOriginal"),
			kind: "audio"
		}] : Gt.value), tn = L(() => {
			if (Jt.value) return F.currentAudioTrack.value;
			if (Qt.value) {
				if (Zt.value >= 0) return Zt.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return Gt.value.length === 0 && $t.value ? 0 : Kt.value;
		}), nn = q(!1), rn = u.subtitleLang, an = L(() => {
			let e = o.apiBase ?? "", t = P.value ? F.subtitleTracks.value : ea(e, o.playbackSubtitleTracks ?? []);
			if (sn.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = ea(e, sn.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), on = q(!1), sn = q([]), cn = L(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(m.defaultSubtitleLang), t(m.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function ln(e) {
			sn.value.some((t) => t.url === e.url) || (sn.value = [...sn.value, e]);
		}
		let un = !1, dn = !1;
		function fn() {
			if (un) return;
			if (m.subtitlePreferenceSet) {
				un = !0;
				return;
			}
			let e = an.value.find((e) => e.default);
			if (!e) return;
			let t = Wt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), rn = t.language, un = !0);
		}
		function pn() {
			if (dn) return;
			let e = m.defaultAudioLang;
			if (!e) return;
			let t = en.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = tn.value;
			r >= 0 && r < t.length || (vn(n), dn = !0);
		}
		let mn = L(() => Wt.value.some((e) => e.language === u.subtitleLang));
		function hn() {
			let e = k.value;
			Wt.value = oe(e), Gt.value = ae(e), Kt.value = ie(e), fn(), pn();
		}
		function gn() {
			if (mn.value) rn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = rn && Wt.value.some((e) => e.language === rn) ? rn : Wt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let _n = null;
		function vn(e) {
			if (!$t.value) {
				if (Jt.value) F.setAudioTrack(e);
				else if (Qt.value) {
					if (e === tn.value) return;
					Zt.value = e, _n = e, P.value = !0, We(k.value?.currentTime ?? 0);
				} else fe(k.value, e), Kt.value = e;
			}
		}
		Z(Jt, (e) => {
			if (!e || _n === null) return;
			let t = _n;
			_n = null, t >= 0 && t < F.audioTracks.value.length && F.setAudioTrack(t);
		}), Z(an, () => {
			Ie(() => hn());
		}, { deep: !0 });
		let yn = null, bn, xn = L(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), Sn = !1;
		function Cn() {
			if (!o.autoplay || Sn || Xe.value || Be.value) return;
			let e = k.value;
			if (!e || !e.paused) return;
			Sn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function wn() {
			Cn();
		}
		function Tn() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function En() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function Dn() {
			let e = k.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function On(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function kn() {
			if (Xn !== null && (clearInterval(Xn), Xn = null), Zn) {
				Zn = !1;
				let e = k.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Rt(), v.notifyTransportCommand("", "play");
		}
		function An() {
			u.pause(), u.setMediaPositionState(), M.value = !1, v.notifyTransportCommand("", "pause");
		}
		function jn() {
			M.value = !0, or(), j.value = !0;
		}
		function Mn() {
			M.value = !1, lr();
		}
		function Pn() {
			let e = k.value;
			e && (kt !== null && e.currentTime > Ft && Vt(), u.updateProgress(e.currentTime, e.duration, On(e)), v.isInRoom && v.updateLocalPosition(e.currentTime));
		}
		function Fn() {
			let e = k.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, Ze !== null && (e.currentTime = e.duration ? Math.min(e.duration, Ze) : Ze, Ze = null), u.updateProgress(e.currentTime, e.duration, On(e)), u.setMediaPositionState(), hn());
		}
		function In() {
			let e = k.value;
			e && u.updateProgress(e.currentTime, e.duration, On(e));
		}
		function Ln() {
			let e = k.value;
			e && (!Zn && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Rn() {
			let e = k.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function zn() {
			u.setMediaPositionState();
		}
		function Bn() {
			u.setMediaPositionState();
		}
		function Vn(e) {
			let t = k.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, v.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Hn(e) {
			Vn(u.position + e);
		}
		function Un() {
			ce.value = !0, lr();
		}
		function Wn() {
			ce.value = !1, lr();
		}
		function Gn(e) {
			let t = O.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(O[e] - u.rate) ? n : e, 0), n = O[Math.min(O.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function Kn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Vn(t.startMs / 1e3);
		}
		function qn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Vn(t.startMs / 1e3);
		}
		function Jn() {
			me.value?.toggleOpen();
		}
		let Xn = null, Zn = !1;
		function Qn() {
			let e = k.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			Xn !== null && (clearInterval(Xn), Xn = null), Zn = !0;
			let t = .05;
			Xn = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(Xn), Xn = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		y({
			playPause: Dn,
			seekBy: Hn,
			frameStep: (e) => {
				u.playing || Vn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: $n,
			toggleFullscreen: tr,
			toggleCaptions: gn,
			toggleTheater: er,
			togglePip: rr,
			skipIntro: Kn,
			skipOutro: qn,
			sleepTimer: Jn,
			seekToPercent: (e) => Vn(e * u.duration),
			speedStep: Gn,
			toggleHelp: () => {
				le.value = !le.value;
			},
			toggleQuality: () => {
				P.value ? (ge.value = !ge.value, he.value?.toggleMenu?.()) : _e.show({
					message: h("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !le.value && !qt.value && !nn.value && !ve.value && !on.value && !rt.value });
		function $n() {
			u.toggleMute();
		}
		function er() {
			N.value = !N.value, c("theater", N.value);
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
			e && (e.type === "seekTo" ? vt(e.value) : e.type === "seekBy" && vt(u.position + e.value));
		});
		function tr() {
			if (typeof document > "u") return;
			if (!pe.value) {
				er();
				return;
			}
			let e = A.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function nr() {
			se.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function rr() {
			let e = k.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function ir() {
			ue.value = !0;
		}
		function ar() {
			ue.value = !1;
		}
		function or() {
			bn &&= (clearTimeout(bn), void 0);
		}
		function cr() {
			or(), !u.playing || ce.value || M.value || (bn = setTimeout(() => {
				u.playing && !ce.value && !M.value && (j.value = !1);
			}, o.idleTimeout ?? 3e3));
		}
		function lr() {
			j.value = !0, cr();
		}
		function ur(e) {
			g(e) && lr();
		}
		let dr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", pr = "data-phlix-prev-tabindex", mr = "__phlix_no_tabindex__";
		function hr(e) {
			let t = A.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(dr) ? [n] : Array.from(n.querySelectorAll(dr));
				for (let n of t) if (e) {
					let e = n.getAttribute(pr);
					e === null || e === mr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(pr);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(pr, n.getAttribute("tabindex") ?? mr), n.setAttribute("tabindex", "-1"));
			}
		}
		Z(j, (e) => {
			typeof document < "u" && (hr(e), !e && document.activeElement instanceof HTMLElement && A.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Z(() => u.playing, (e) => {
			e ? (Xe.value = !1, Tt(), cr()) : (or(), M.value = !1, j.value = !0);
		});
		let yr = null;
		ze(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), b.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", nr), document.addEventListener("keydown", ur), de.value = document.pictureInPictureEnabled === !0, pe.value = document.fullscreenEnabled === !0), yr = u.bindMediaSession({
				onPlay: () => void k.value?.play()?.catch(() => {}),
				onPause: () => k.value?.pause(),
				onSeek: (e) => Vn(e),
				onNext: () => wt(),
				onPrevious: () => Tn()
			}), yn = k.value?.textTracks ?? null, yn?.addEventListener?.("addtrack", hn), yn?.addEventListener?.("removetrack", hn), hn(), P.value && We($.value), W(o.media.id);
		}), Z(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), _t();
		}), Z(() => o.media?.id, () => {
			b.hydrate(o.media);
		}), Z(() => v.currentSession, (e) => {
			e && (e.state === "playing" ? (k.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (k.value?.pause(), u.pause()), v.updateLocalPosition(u.position), Math.abs(v.driftAmount) > 2 && vt(e.playbackPosition));
		});
		let xr = null;
		return Z(() => v.pendingPlayMedia, async (e) => {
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
				if (v.pendingPlayMedia !== e) return;
			}
			if (t) {
				u.setCurrent(t, {
					resetPosition: !0,
					streamUrl: o.streamUrlFor?.(t) ?? ""
				}), k.value?.play()?.catch(() => {}), u.play(), v.consumePendingPlayMedia(), xr = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			xr !== n && (xr = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Re(() => {
			ke?.reportFinal?.(), or(), xt(), F.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", nr), document.removeEventListener("keydown", ur)), yr?.(), yn?.removeEventListener?.("addtrack", hn), yn?.removeEventListener?.("removetrack", hn), Xn !== null && (clearInterval(Xn), Xn = null), Ne !== null && (clearTimeout(Ne), Ne = null), Vt();
		}), (t, n) => (K(), B("div", {
			ref_key: "containerRef",
			ref: A,
			class: G(["player", {
				"is-chrome-hidden": !j.value,
				"is-theater": N.value
			}]),
			"data-player-surface": "",
			onPointermove: lr,
			onPointerdown: lr,
			onFocusin: lr
		}, [U(sr, {
			video: k.value,
			enabled: X(m).atmosphere,
			playing: X(u).playing,
			"reduced-motion": X(m).effectiveReducedMotion,
			intensity: xe.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), V("div", ta, [
			V("video", {
				ref_key: "videoRef",
				ref: k,
				class: "player__video",
				src: Le.value,
				poster: X(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: kn,
				onPause: An,
				onTimeupdate: Pn,
				onLoadedmetadata: Fn,
				onCanplay: wn,
				onWaiting: jn,
				onStalled: jn,
				onPlaying: Mn,
				onProgress: In,
				onVolumechange: Ln,
				onRatechange: Rn,
				onSeeked: zn,
				onDurationchange: Bn,
				onEnded: Ct,
				onError: Et,
				onEnterpictureinpicture: ir,
				onLeavepictureinpicture: ar,
				onClick: Dn
			}, [(K(!0), B(I, null, J(an.value, (e) => (K(), B("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, ra))), 128))], 40, na),
			n[22] ||= V("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[23] ||= V("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			M.value ? (K(), B("div", ia, [U(Se, {
				size: 38,
				label: X(h)("player.buffering")
			}, null, 8, ["label"]), V("span", aa, Y(X(h)("player.buffering")), 1)])) : z("", !0),
			V("div", oa, [V("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": X(h)("player.back"),
				onClick: n[0] ||= Ue((e) => c("back"), ["stop"])
			}, [U(D, { name: "arrow-left" })], 8, sa), V("div", ca, [
				V("p", la, Y(X(h)("player.nowPlaying")), 1),
				V("h2", ua, Y(e.media.name), 1),
				V("div", da, [(K(!0), B(I, null, J(xn.value, (e, t) => (K(), B(I, { key: t }, [t > 0 && !e.cert ? (K(), B("span", fa, "·")) : z("", !0), V("span", { class: G({ player__cert: e.cert }) }, Y(e.text), 3)], 64))), 128))])
			])]),
			Be.value ? z("", !0) : (K(), B("div", pa, [
				j.value ? (K(), B("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(h)("player.seekBackward"),
					onClick: n[1] ||= Ue((e) => Hn(-10), ["stop"])
				}, [U(D, { name: "rewind" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ma)) : z("", !0),
				V("button", {
					type: "button",
					class: G(["player__bigplay", { "is-playing": X(u).playing }]),
					"aria-label": X(u).playing ? X(h)("player.pause") : X(h)("player.play"),
					onClick: Ue(Dn, ["stop"])
				}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, ha),
				j.value ? (K(), B("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(h)("player.seekForward"),
					onClick: n[2] ||= Ue((e) => Hn(10), ["stop"])
				}, [U(D, { name: "forward" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ga)) : z("", !0)
			])),
			U(Ut, {
				video: k.value,
				language: X(u).subtitleLang,
				"style-config": X(m).captionStyle,
				lifted: j.value,
				"controls-root": re.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			Be.value ? z("", !0) : (K(), B("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: re,
				class: "player__controls",
				onClick: n[9] ||= Ue(() => {}, ["stop"])
			}, [
				U(x, {
					position: X(u).position,
					duration: X(u).duration,
					buffered: X(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Fe.value,
					onSeek: Vn,
					onScrubStart: Un,
					onScrubEnd: Wn
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				X(m).showMarkerTimeline && e.markers && e.markers.length > 0 ? (K(), R(Fi, {
					key: 0,
					position: X(u).position,
					duration: X(u).duration,
					markers: e.markers,
					onSeek: Vn,
					onSimilar: ct
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : z("", !0),
				V("div", _a, [
					e.prevEpisode ? (K(), B("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(h)("player.previousEpisode"),
						onClick: Tn
					}, [U(D, { name: "skip-back" })], 8, va)) : z("", !0),
					V("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": X(u).playing ? X(h)("player.pause") : X(h)("player.play"),
						onClick: Dn
					}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, ya),
					e.nextEpisode ? (K(), B("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(h)("player.nextEpisode"),
						onClick: En
					}, [U(D, { name: "skip-forward" })], 8, ba)) : z("", !0),
					V("span", xa, [
						H(Y(X(_)(X(u).position)), 1),
						n[18] ||= V("span", { class: "player__sep" }, " / ", -1),
						H(Y(X(_)(X(u).duration)), 1)
					]),
					n[19] ||= V("span", { class: "player__grow" }, null, -1),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__favorite", { "is-on": S.value }]),
						"aria-label": S.value ? X(h)("itemActions.removeFavorite") : X(h)("itemActions.addFavorite"),
						"aria-pressed": S.value ? "true" : "false",
						onClick: ee
					}, [U(D, { name: S.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Sa),
					U(f, {
						level: w.value,
						onCycle: E
					}, null, 8, ["level"]),
					U(At),
					U(jt),
					U(Ht, {
						ref_key: "qualityMenuRef",
						ref: he,
						open: ge.value,
						"onUpdate:open": n[3] ||= (e) => ge.value = e,
						levels: X(F).levels.value,
						variants: X(F).variants.value,
						"current-level": X(F).currentLevel.value,
						"auto-enabled": X(F).autoEnabled.value,
						"active-height": X(F).activeLevelHeight.value,
						onSelect: Ke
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
						title: X(h)("player.qualityDirectStream")
					}, Y(X(h)("player.directStream")), 9, Ca)),
					U(Nn, {
						open: qt.value,
						"onUpdate:open": n[4] ||= (e) => qt.value = e,
						tracks: Wt.value,
						"audio-tracks": en.value,
						"active-audio": tn.value,
						onSelectAudio: vn,
						onAddSubtitles: n[5] ||= (e) => on.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					U(Di, {
						open: nn.value,
						"onUpdate:open": n[6] ||= (e) => nn.value = e,
						chapters: e.chapters ?? [],
						onSeek: Vn
					}, null, 8, ["open", "chapters"]),
					U(Bi, {
						ref_key: "sleepTimerRef",
						ref: me,
						"on-expire": Qn
					}, null, 512),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__syncplay", { "is-on": X(v).isInRoom }]),
						"aria-label": X(v).isInRoom ? X(h)("syncplay.inRoom") : X(h)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => ve.value = !0
					}, [U(D, { name: "user" })], 10, wa),
					V("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(h)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => le.value = !0
					}, [U(D, { name: "info" })], 8, Ta),
					de.value ? (K(), B("button", {
						key: 3,
						type: "button",
						class: G(["player__iconbtn", { "is-on": ue.value }]),
						"aria-label": ue.value ? X(h)("player.exitPip") : X(h)("player.pip"),
						"aria-pressed": ue.value,
						onClick: rr
					}, [U(D, { name: "pip" })], 10, Ea)) : z("", !0),
					V("button", {
						type: "button",
						class: G(["player__iconbtn", { "is-on": N.value }]),
						"aria-label": N.value ? X(h)("player.exitTheater") : X(h)("player.theater"),
						"aria-pressed": N.value,
						onClick: er
					}, [U(D, { name: "theater" })], 10, Da),
					pe.value ? (K(), B("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": se.value ? X(h)("player.exitFullscreen") : X(h)("player.fullscreen"),
						onClick: tr
					}, [U(D, { name: se.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Oa)) : z("", !0)
				])
			], 512)),
			Be.value ? z("", !0) : (K(), R(ci, {
				key: 3,
				position: X(u).position,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Vn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			Be.value ? z("", !0) : (K(), R(mi, {
				key: 4,
				position: X(u).position,
				markers: e.markers,
				onSkip: Vn
			}, null, 8, ["position", "markers"])),
			Xe.value && !Be.value ? (K(), R(fr, {
				key: 5,
				seconds: $.value,
				onResume: yt,
				onRestart: bt
			}, null, 8, ["seconds"])) : z("", !0),
			Qe.value && gt.value && !Be.value ? (K(), R(Yr, {
				key: 6,
				media: gt.value,
				remaining: $e.value,
				total: X(8),
				counting: X(m).autoplay,
				onPlayNow: wt,
				onCancel: Tt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : z("", !0),
			U(ye, {
				modelValue: rt.value,
				"onUpdate:modelValue": n[10] ||= (e) => rt.value = e,
				title: `Similar ${tt.value ?? "marker"}s`,
				size: "lg",
				onClose: ht
			}, {
				default: Q(() => [V("div", ka, [at.value ? (K(), B("div", Aa, [U(Se, { label: "Finding similar media" })])) : st.value ? (K(), B("div", ja, [U(D, {
					name: "error",
					class: "similar-modal__state-icon"
				}), V("p", Ma, Y(st.value), 1)])) : !at.value && it.value.length === 0 ? (K(), B("div", Na, [
					U(D, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					n[20] ||= V("p", { class: "similar-modal__state-title" }, "No similar media found", -1),
					n[21] ||= V("p", { class: "similar-modal__state-hint" }, "Try a different marker or position.", -1)
				])) : (K(), B("ul", Pa, [(K(!0), B(I, null, J(it.value, (e) => (K(), B("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [V("div", Fa, [e.poster_url ? (K(), B("img", {
					key: 0,
					src: X(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Ia)) : (K(), B("div", La, [U(D, { name: "film" })]))]), V("div", Ra, [V("p", za, Y(e.name), 1), e.year ? (K(), B("p", Ba, [H(Y(e.year) + " ", 1), e.runtime ? (K(), B("span", Va, " · " + Y(e.runtime) + "m", 1)) : z("", !0)])) : z("", !0)])]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Ve.value ? (K(), R(si, {
				key: 7,
				title: e.media.name,
				progress: X(F).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : z("", !0),
			He.value ? (K(), R(ti, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Ge
			}, null, 8, ["title"])) : z("", !0),
			X(v).isInRoom ? (K(), R(C, {
				key: 9,
				position: X(u).position,
				duration: X(u).duration,
				"is-playing": X(u).playing,
				onSeek: Vn,
				onPlay: n[13] ||= (e) => void k.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void k.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : z("", !0),
			X(v).isInRoom ? (K(), R(Qi, { key: 10 })) : z("", !0),
			U(we, {
				modelValue: ve.value,
				"onUpdate:modelValue": n[15] ||= (e) => ve.value = e,
				onJoined: be
			}, null, 8, ["modelValue"]),
			U(Ot, {
				open: le.value,
				onClose: n[16] ||= (e) => le.value = !1
			}, null, 8, ["open"]),
			U(Yn, {
				open: on.value,
				"onUpdate:open": n[17] ||= (e) => on.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": cn.value,
				onAdded: ln
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-fd5146d0"]]), Ua = "blur(3px) saturate(1.35)";
async function Wa(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = Ua), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var Ga = { class: "player-page__stage" }, Ka = ["aria-label"], qa = { class: "player-page__blocking-error" }, Ja = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), p = i(), h = Ge(), g = Ke(), { t: _ } = a(), v = Pe("phlixConfig", null), y = l(), b = d(), x = m(), S = q(null), C = q(""), T = q(null), te = q([]), ne = q(null), E = q(null), D = q([]), O = q([]), k = q(!0), A = q(null), re = q(!1), j = q(null), ie = q(!1), M = q(null), ae = q(null), oe = L(() => String(h.params.id ?? ""));
		Ae(() => S.value?.name);
		let se = L(() => f(S.value?.poster_url) || ""), ce = q(null);
		Z(se, (e) => {
			if (ce.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Wa(e, document, t).then((t) => {
				se.value === e && (ce.value = t);
			});
		}, { immediate: !0 });
		let le = L(() => {
			let e = ce.value ?? se.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), N = null, ue = !1, de = !1, fe = 0;
		function pe(e) {
			return ue || e.generation !== fe;
		}
		function me(e) {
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
				if (r() || me(e)) return;
				y.setQueue([]);
			}
		}
		async function xe(e, t, n) {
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
		function P(e, t) {
			M.value = De(e, t), ae.value = Oe(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && y.setQueue(r);
		}
		function we(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function I(e, t, n) {
			if (M.value = null, ae.value = null, !_e(t)) return;
			let r = we(t.id);
			if (r) {
				P(r, t.id);
				return;
			}
			let i = () => pe(n);
			try {
				let r = await Se(e, t, n.controller?.signal);
				if (i()) return;
				let a = await xe(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Ee(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => xe(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = Te(a);
				s.length && o.set(r.id, s), P(s, t.id);
			} catch (e) {
				if (i() || me(e)) return;
				M.value = null, ae.value = null;
			}
		}
		async function Ne() {
			let t = oe.value;
			N?.abort(), N = typeof AbortController < "u" ? new AbortController() : null, fe += 1;
			let r = {
				generation: fe,
				controller: N
			};
			if (de = !1, k.value = !0, A.value = null, te.value = [], ne.value = null, E.value = null, D.value = [], O.value = [], M.value = null, ae.value = null, y.hideMiniPlayer(), !t) {
				A.value = _("common.missingMediaId"), k.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				pe(r) || (te.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ne.value = ge(e?.intro_marker), E.value = ge(e?.outro_marker), D.value = wr(e?.audio_tracks), O.value = Qe(e?.subtitle_tracks));
			}).catch(() => null);
			let a = je(t), o = Date.now();
			if (a && F(a, o)) {
				W(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (pe(r) || me(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = w(t.body, v?.locale);
					if (e !== null) {
						j.value = e, ie.value = !0, k.value = !1;
						return;
					}
				}
				if (a) {
					W(i, a.item, r);
					return;
				}
				A.value = ee(t, v?.locale), k.value = !1;
				return;
			}
			if (!pe(r)) {
				if (s) Me(t, s, o), W(i, s, r);
				else {
					if (a) {
						W(i, a.item, r);
						return;
					}
					A.value = _("player.transcodeBodyUntitled"), k.value = !1;
				}
			}
		}
		async function W(e, t, n) {
			S.value = t, b.hydrate(t), C.value = he(t), k.value = !1, _e(t) && (await I(e, t, n), pe(n) || ae.value) || ve(e, t, n);
		}
		function Fe(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !yr(t) || de || ue) return;
			de = !0, e.stopPropagation();
			let r = oe.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (ue || oe.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					C.value = he(e.item);
				} catch {
					if (await Ie(), ue) return;
					let e = T.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		ze(() => {
			Ne(), T.value?.addEventListener("error", Fe, !0);
		}), Z(oe, Ne), We(() => {
			y.current && y.streamUrl && y.showMiniPlayer();
		}), Re(() => {
			ue = !0, T.value?.removeEventListener("error", Fe, !0), N?.abort(), N = null, x.reset();
		});
		function J() {
			g?.back();
		}
		function Be(e) {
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
			re.value = e, x.setTheaterActive(e);
		}
		function Ue() {
			ie.value = !1, J();
		}
		return (e, t) => (K(), B("div", {
			ref_key: "pageEl",
			ref: T,
			class: G(["player-page", { "is-theater": re.value }])
		}, [
			le.value && !k.value && !A.value ? (K(), B("div", {
				key: 0,
				class: G(["player-page__ambient", { "is-preblurred": ce.value }]),
				style: Le(le.value),
				"aria-hidden": "true"
			}, null, 6)) : z("", !0),
			V("div", Ga, [k.value ? (K(), B("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": X(_)("common.loading")
			}, [U(ke, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, Ka)) : A.value ? (K(), R(Ce, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: X(_)("player.transcodeHeading"),
				description: A.value
			}, {
				actions: Q(() => [U(be, {
					variant: "solid",
					onClick: Ne
				}, {
					default: Q(() => [H(Y(X(_)("common.retry")), 1)]),
					_: 1
				}), U(be, {
					variant: "ghost",
					onClick: J
				}, {
					default: Q(() => [H(Y(X(_)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : S.value ? (K(), R(Ha, {
				key: 2,
				media: S.value,
				"stream-url": C.value,
				"stream-url-for": he,
				"api-base": X(u),
				chapters: te.value,
				"intro-marker": ne.value,
				"outro-marker": E.value,
				"playback-audio-tracks": D.value,
				"playback-subtitle-tracks": O.value,
				"prev-episode": M.value,
				"next-episode": ae.value,
				autoplay: !0,
				onBack: J,
				onPlayNext: Be,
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
			U(ye, {
				modelValue: ie.value,
				"onUpdate:modelValue": t[0] ||= (e) => ie.value = e,
				title: X(_)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: Q(() => [U(be, {
					variant: "solid",
					onClick: Ue
				}, {
					default: Q(() => [H(Y(X(_)("player.goBack")), 1)]),
					_: 1
				})]),
				default: Q(() => [V("p", qa, Y(j.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { Ja as default };

//# sourceMappingURL=PlayerPage-eBeBkstb.js.map