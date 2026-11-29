import { C as e, o as t, t as n } from "./client-CYiLOVY3.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { t as a } from "./useMessages-DSxCHSss.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-DLCeV7xv.js";
import { n as d, t as f } from "./ThumbRating-XmQNkttP.js";
import { a as p, c as m, d as h, l as g, n as _, o as v, r as y, s as b, t as x, u as S } from "./shortcuts-Bu9KdHIx.js";
import { i as C, r as w, t as T } from "./useSyncPlayStore-BVZhpMY1.js";
import { a as E } from "./usePreferencesStore-CPsVEgRs.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { n as D, t as O } from "./Icon-55iG1rR7.js";
import { t as te } from "./IconButton-DklI1qDM.js";
import { r as k } from "./useFocusTrap-Dq-NVJWl.js";
import { t as A } from "./Slider-D2554l6L.js";
import { t as j } from "./Select-Ck5se4UF.js";
import { _ as M, a as ne, c as N, d as re, f as ie, g as ae, h as oe, i as se, l as ce, m as le, n as ue, o as de, p as fe, r as pe, s as me, t as he, u as ge, v as _e } from "./captions-sRR9vHBG.js";
import { t as ve } from "./Modal-BDkeoVCD.js";
import { t as ye } from "./Button-BQPTR6UK.js";
import { t as be } from "./Chip-p6I4Oxy1.js";
import { t as xe } from "./Spinner-wBfVOYXS.js";
import { t as P } from "./Badge-D7vacFbh.js";
import { t as Se } from "./EmptyState-DjfWh3kt.js";
import { t as Ce } from "./SyncPlayModal-n6djHfV3.js";
import { n as we, o as Te, r as Ee, t as De } from "./episode-order-DBEVgrOE.js";
import { t as Oe } from "./Skeleton-DDhrDRE7.js";
import { i as ke } from "./usePageTitle-j6j9gAmo.js";
import { n as Ae, r as F, t as je } from "./useMediaItemCache-B7dWHUPS.js";
import { Fragment as I, Transition as Me, computed as L, createBlock as R, createCommentVNode as z, createElementBlock as B, createElementVNode as V, createTextVNode as H, createVNode as U, defineComponent as W, inject as Ne, mergeModels as Pe, nextTick as Fe, normalizeClass as G, normalizeStyle as Ie, onBeforeUnmount as Le, onMounted as Re, openBlock as K, ref as q, renderList as J, toDisplayString as Y, toRef as ze, unref as X, useModel as Be, watch as Z, withCtx as Q, withKeys as Ve, withModifiers as He } from "vue";
import { onBeforeRouteLeave as Ue, useRoute as We, useRouter as Ge } from "vue-router";
// src/components/player/transcode.ts
var Ke = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function qe(e, t) {
	return typeof e == "string" && Ke.has(e) ? e : t;
}
var Je = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function $(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Ye(e) {
	return e === !0 || e === "true" || e === 1;
}
function Xe(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function Ze(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = $(e.url ?? e.src);
		r !== "" && t.push({
			index: Xe(e.index),
			language: $(e.language ?? e.lang ?? e.srclang),
			label: $(e.label),
			default: Ye(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function Qe(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Xe(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: $(e.id),
			label: $(e.label),
			height: r,
			width: Xe(e.width),
			bitrate: Xe(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function $e(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var et = .7, tt = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], nt = 1e7, rt = "mobile-low";
function it(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * et;
}
function at(e) {
	let t = it(e);
	if (t === void 0 || t >= nt) return;
	let n = rt;
	for (let [e, r] of tt) r <= t && (n = e);
	return n;
}
function ot(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function st(e) {
	let t = e ?? {};
	return {
		jobId: $(t.job_id ?? t.jobId),
		masterUrl: $(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: qe(t.status, "running"),
		reused: Ye(t.reused),
		subtitles: Ze(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Qe(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ct(e) {
	let t = e ?? {};
	return {
		jobId: $(t.job_id ?? t.jobId),
		status: qe(t.status, "running"),
		playlistReady: Ye(t.playlist_ready ?? t.playlistReady),
		progress: Xe(t.progress),
		masterUrl: $(t.master_url ?? t.masterUrl),
		subtitles: Ze(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: Qe(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function lt(e) {
	return e.playlistReady || e.status === "completed";
}
function ut(e) {
	return Je.has(e);
}
function dt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var ft = "_master.m3u8";
function pt(e) {
	let t = q("idle"), r = q(0), i = q([]), a = q([]), o = q(-1), s = q(!0), c = q(null), u = q(null), d = q([]), f = q(-1), p = q(!1), m = q(null), g = q(null);
	function _(e) {
		if (!j) return;
		a.value = j.levels, o.value = j.getCurrentLevel(), s.value = j.autoLevelEnabled;
		let t = e ?? j.getCurrentLevel(), n = t >= 0 ? a.value.find((e) => e.index === t) : void 0;
		c.value = n ? n.height : null;
	}
	function v() {
		a.value = [], o.value = -1, s.value = !0, c.value = null, u.value = null;
	}
	function y(e) {
		j && (d.value = j.audioTracks, f.value = e ?? j.getCurrentAudioTrack());
	}
	function b() {
		j && (p.value = j.hasAudio());
	}
	function x() {
		d.value = [], f.value = -1, p.value = !1;
	}
	function S(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: dt(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: dt(n, e.playlistUrl) } : {}
		}));
		ie = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: dt(n, e.url)
		}));
	}
	let w = e.attach ?? h, T = e.pollIntervalMs ?? 1e3, E = e.maxWaitMs ?? 12e4, ee = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), D = Math.max(1, Math.ceil(E / Math.max(1, T))), O = Math.max(1, e.maxConsecutivePollFailures ?? 3), te = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? mt, A = e.probeRungPlaylist ?? ((e) => vt(e, k)), j = null, M = null, ne = null, N = null, re = !1, ie = [], ae = 0, oe = null, se = 0;
	function ce() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function le(n, a, o, s) {
		me(), re = !1;
		let c = ++se, u = () => re || c !== se;
		oe = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = ce(), c = st(await i.post($e(a, o), void 0, oe.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, g.value = dt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < D; e++) {
				let e;
				try {
					e = await i.get(ot(c.jobId), void 0, oe.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= O) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await ee(te * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = ct(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), ut(t.status)) throw Error(`transcode ${t.status}`);
				if (lt(t)) {
					d = !0;
					break;
				}
				if (await ee(T), u()) return;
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
			j = p, M = j.onLevelSwitched((e) => _(e)), ne = j.onAudioTrackSwitched((e) => y(e)), N = j.onLevelLoaded(() => {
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
		j && (j.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		j && (j.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function fe(e) {
		j && (j.setAudioTrack(e), y());
	}
	function pe(e) {
		if (!j || !g.value) return;
		let t = ie.find((t) => t.id === e), n = t?.playlistUrl ?? gt(g.value, e), r = t?.url ?? _t(g.value, e), i = ++ae;
		(async () => {
			let e;
			try {
				e = await A(n);
			} catch {
				e = "unknown";
			}
			!re && i === ae && j && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), v());
		})();
	}
	function me() {
		if (re = !0, ae++, oe &&= (oe.abort(), null), M) {
			try {
				M();
			} catch {}
			M = null;
		}
		if (ne) {
			try {
				ne();
			} catch {}
			ne = null;
		}
		if (N) {
			try {
				N();
			} catch {}
			N = null;
		}
		if (j) {
			try {
				j.destroy();
			} catch {}
			j = null;
		}
		ie = [], m.value = null, g.value = null;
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
		start: le,
		cleanup: me,
		reset: he
	};
}
function mt() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function ht(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function gt(e, t) {
	let [n, r] = ht(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${ft}${r}`;
}
function _t(e, t) {
	let [n, r] = ht(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function vt(e, t) {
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
var yt = ["aria-label"], bt = { class: "shortcuts__head" }, xt = { class: "shortcuts__title" }, St = { class: "shortcuts__grid" }, Ct = { class: "shortcuts__keys" }, wt = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, Tt = {
	key: 1,
	class: "shortcuts__key"
}, Et = { class: "shortcuts__label" }, Dt = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => y }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = q(null);
		return k(o, ze(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (K(), B("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= He((e) => r("close"), ["self"])
		}, [V("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [V("div", bt, [V("h3", xt, Y(X(i)("player.keyboard")), 1), U(te, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), V("ul", St, [(K(!0), B(I, null, J(e.shortcuts, (e) => (K(), B("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [V("span", Ct, [(K(!0), B(I, null, J(e.keys, (e, t) => (K(), B(I, { key: t }, [e === "–" ? (K(), B("span", wt, "–")) : (K(), B("kbd", Tt, [X(x)[e] ? (K(), R(O, {
			key: 0,
			name: X(x)[e],
			label: X(_)[e] ?? e
		}, null, 8, ["name", "label"])) : (K(), B(I, { key: 1 }, [H(Y(e), 1)], 64))]))], 64))), 128))]), V("span", Et, Y(e.label), 1)]))), 128))])], 8, yt)])) : z("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), Ot = { class: "volume" }, kt = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = E(), { t: r } = a(), i = L(() => t.muted ? 0 : t.volume), o = L(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Z(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (K(), B("div", Ot, [U(te, {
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
}), [["__scopeId", "data-v-e76a3b82"]]), At = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		return (e, t) => (K(), R(j, {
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
}), [["__scopeId", "data-v-4530b308"]]), jt = "auto", Mt = "original";
function Nt(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function Pt(e) {
	return e >= 2160 ? "4K" : Nt(e);
}
function Ft(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = Nt(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: Pt(r.height)
		}));
	}
	return n;
}
function It(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) Nt(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function Lt(e, t) {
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
function Rt(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function zt(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && Lt(e, n) >= 0;
}
function Bt(e, t) {
	if (t < 0) return jt;
	let n = e.find((e) => e.index === t);
	return n ? Nt(n.height) : jt;
}
// src/components/player/QualityMenu.vue
var Vt = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "QualityMenu",
	props: /*@__PURE__*/ Pe({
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
	emits: /*@__PURE__*/ Pe(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, i = Be(e, "open"), o = q(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = E(), { t: f } = a(), p = L(() => Ft(r.levels)), m = L(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = Nt(i.height);
				e.has(a) || n && It(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: Pt(i.height)
				}));
			}
			return t;
		}), h = L(() => p.value.length >= 2 ? p.value : m.value), g = L(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = L(() => Lt(r.levels, g.value)), v = L(() => g.value && _.value >= 0 ? {
			value: Mt,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = L(() => h.value.length >= 2), b = L(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: Pt(r.activeHeight) })), x = L(() => [
			{
				value: jt,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), S = L(() => r.autoEnabled ? jt : v.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? Mt : Bt(r.levels, r.currentLevel));
		function C(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : It(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (K(), R(j, {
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
}), [["__scopeId", "data-v-58498bdd"]]), Ht = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
			...ce(n.styleConfig),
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
		Z(() => n.controlsRoot, p, { immediate: !0 }), Le(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return le(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return le(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return oe(m, N(t, i.value));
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
				me(n.video, n.language);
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
		function ee() {
			T(), me(n.video, n.language);
			let e = ae(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = E(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Z(() => [n.video, n.language], ee, { immediate: !0 }), Z(i, x), Le(T), t({ lines: a }), (t, n) => a.value.length ? (K(), B("div", {
			key: 0,
			class: G(["player__captions", { "is-lifted": e.lifted }]),
			style: Ie(c.value)
		}, [(K(!0), B(I, null, J(a.value, (e, t) => (K(), B("p", {
			key: t,
			class: "player__caption-line"
		}, Y(e), 1))), 128))], 6)) : z("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), Ut = ["aria-label", "aria-expanded"], Wt = ["aria-label"], Gt = { class: "capmenu__head" }, Kt = { class: "capmenu__title" }, qt = ["aria-label"], Jt = ["aria-checked", "tabindex"], Yt = { class: "capmenu__check" }, Xt = { class: "capmenu__optlabel" }, Zt = [
	"aria-checked",
	"tabindex",
	"onClick"
], Qt = { class: "capmenu__check" }, $t = { class: "capmenu__optlabel" }, en = { class: "capmenu__check" }, tn = { class: "capmenu__optlabel" }, nn = { class: "capmenu__title capmenu__title--sub" }, rn = ["aria-label"], an = [
	"aria-checked",
	"tabindex",
	"onClick"
], on = { class: "capmenu__check" }, sn = { class: "capmenu__optlabel" }, cn = { class: "capmenu__field" }, ln = { class: "capmenu__fieldlabel" }, un = ["aria-label"], dn = ["aria-label"], fn = { class: "capmenu__stepvalue" }, pn = ["aria-label"], mn = ["aria-label", "disabled"], hn = { class: "capmenu__field" }, gn = { class: "capmenu__fieldlabel" }, _n = ["aria-label"], vn = ["aria-label"], yn = { class: "capmenu__stepvalue" }, bn = ["aria-label"], xn = ["aria-label", "disabled"], Sn = { class: "capmenu__title capmenu__title--sub" }, Cn = { class: "capmenu__style" }, wn = { class: "capmenu__field" }, Tn = { class: "capmenu__fieldlabel" }, En = { class: "capmenu__field" }, Dn = { class: "capmenu__fieldlabel" }, On = { class: "capmenu__field" }, kn = { class: "capmenu__fieldlabel" }, An = { class: "capmenu__field" }, jn = { class: "capmenu__fieldlabel" }, Mn = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		let n = e, r = t, i = l(), o = E(), { t: s } = a(), c = Ne("phlixConfig", null), d = L(() => c?.locale ?? null), f = L(() => fe(se, s)), p = L(() => fe(ue, s)), m = L(() => fe(he, s)), h = L(() => fe(pe, s)), g = q(null), _ = q(null), v = L(() => i.subtitleLang), y = L(() => n.tracks.some((e) => _e(e) === v.value)), b = L(() => y.value ? "captions" : "captions-off"), x = L(() => y.value ? n.tracks.findIndex((e) => _e(e) === v.value) + 1 : 0), S = L(() => n.activeAudio >= 0 ? n.activeAudio : 0);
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
		function D() {
			r("add-subtitles"), w();
		}
		function A(e, t, n) {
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
			let t = A(e, n.tracks.length + 1, x.value);
			t !== null && T(t === 0 ? null : _e(n.tracks[t - 1]));
		}
		function N(e) {
			let t = A(e, n.audioTracks.length, S.value);
			t !== null && ee(n.audioTracks[t].index);
		}
		function re(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function ie(e) {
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
		function oe(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function ce(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function le(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function de() {
			i.setSubtitleOffset(0);
		}
		function me() {
			i.setAudioOffset(0);
		}
		function ge(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		k(_, ze(n, "open"), {
			lockScroll: !1,
			onEscape: () => (w(), !0)
		});
		function ve(e) {
			g.value && !g.value.contains(e.target) && w();
		}
		return Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ve, !0) : document.removeEventListener("pointerdown", ve, !0));
		}, { immediate: !0 }), Le(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ve, !0);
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
		}, [U(O, { name: b.value }, null, 8, ["name"])], 10, Ut), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			V("div", Gt, [V("h3", Kt, Y(X(s)("player.subtitles")), 1), U(te, {
				name: "x",
				label: X(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.subtitleTrack"),
				onKeydown: ne
			}, [V("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => T(null)
			}, [V("span", Yt, [y.value ? z("", !0) : (K(), R(O, {
				key: 0,
				name: "check"
			}))]), V("span", Xt, Y(X(s)("player.off")), 1)], 8, Jt), (K(!0), B(I, null, J(e.tracks, (e, t) => (K(), B("button", {
				key: X(_e)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === X(_e)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => T(X(_e)(e))
			}, [V("span", Qt, [v.value === X(_e)(e) ? (K(), R(O, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", $t, Y(X(M)(e, X(s), d.value)), 1)], 8, Zt))), 128))], 40, qt),
			V("button", {
				type: "button",
				class: "capmenu__add",
				onClick: D
			}, [V("span", en, [U(O, { name: "plus" })]), V("span", tn, Y(X(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (K(), B(I, { key: 0 }, [V("h3", nn, Y(X(s)("player.audio")), 1), V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.audioTrack"),
				onKeydown: N
			}, [(K(!0), B(I, null, J(e.audioTracks, (t) => (K(), B("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => ee(t.index)
			}, [V("span", on, [e.activeAudio === t.index ? (K(), R(O, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", sn, Y(X(M)(t, X(s), d.value)), 1)], 8, an))), 128))], 40, rn)], 64)) : z("", !0),
			V("div", cn, [V("span", ln, Y(X(s)("player.subtitleDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.subtitleDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => ce(-1)
				}, "−", 8, dn),
				V("span", fn, Y(X(s)("player.delayValue", { offset: ge(X(i).subtitleOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => ce(1)
				}, "+", 8, pn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => de()
				}, "↺", 8, mn)
			], 8, un)]),
			V("div", hn, [V("span", gn, Y(X(s)("player.audioDelay")), 1), V("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": X(s)("player.audioDelay")
			}, [
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => le(-1)
				}, "−", 8, vn),
				V("span", yn, Y(X(s)("player.delayValue", { offset: ge(X(i).audioOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => le(1)
				}, "+", 8, bn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).audioOffset === 0,
					onClick: n[7] ||= (e) => me()
				}, "↺", 8, xn)
			], 8, _n)]),
			V("h3", Sn, Y(X(s)("player.captionStyle")), 1),
			V("div", Cn, [
				V("div", wn, [V("span", Tn, Y(X(s)("player.size")), 1), U(j, {
					"model-value": X(o).captionStyle.size,
					options: f.value,
					label: X(s)("player.captionSize"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", En, [V("span", Dn, Y(X(s)("player.color")), 1), U(j, {
					"model-value": X(o).captionStyle.textColor,
					options: p.value,
					label: X(s)("player.captionColor"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", On, [V("span", kn, Y(X(s)("player.background")), 1), U(j, {
					"model-value": X(o).captionStyle.background,
					options: m.value,
					label: X(s)("player.captionBackground"),
					"onUpdate:modelValue": ae
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", An, [V("span", jn, Y(X(s)("player.edge")), 1), U(j, {
					"model-value": X(o).captionStyle.edge,
					options: h.value,
					label: X(s)("player.captionEdge"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, Wt)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), Nn = { class: "subsearch" }, Pn = { class: "subsearch__langs" }, Fn = { class: "subsearch__legend" }, In = { class: "subsearch__chips" }, Ln = { class: "subsearch__actions" }, Rn = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, zn = {
	key: 2,
	class: "subsearch__prompt"
}, Bn = {
	key: 3,
	class: "subsearch__list"
}, Vn = { class: "subsearch__meta" }, Hn = { class: "subsearch__release" }, Un = { class: "subsearch__signals" }, Wn = { class: "subsearch__provider" }, Gn = ["aria-label"], Kn = {
	key: 2,
	class: "subsearch__stat"
}, qn = {
	key: 3,
	class: "subsearch__stat"
}, Jn = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		let i = t, o = r, { t: s } = a(), c = ee(), l = Ne("phlixConfig", null), u = L(() => l?.locale ?? null), d = [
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
		function E() {
			o("update:open", !1);
		}
		function D(t) {
			if (t instanceof e) {
				if (t.status === 429) {
					let e = t.body && typeof t.body == "object" ? t.body : {}, n = typeof e.downloadsRemaining == "number" ? e.downloadsRemaining : null, r = typeof e.resetTimeUtc == "string" ? e.resetTimeUtc : null;
					r ? c.warning(s("player.subtitleQuotaReset", { time: te(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
		}
		function te(e) {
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
				let n = Ze([(await w().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(b.value);
				r.add(t), b.value = r;
				let a = ge(e.language, u.value);
				c.success(a ? s("player.subtitleAdded", { language: a }) : s("player.subtitleAddedGeneric")), n && o("added", n);
			} catch (e) {
				D(e);
			} finally {
				let e = new Set(y.value);
				e.delete(t), y.value = e;
			}
		}
		return Z(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, y.value = /* @__PURE__ */ new Set(), b.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (K(), R(ve, {
			"model-value": t.open,
			title: X(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: Q(() => [U(ye, {
				variant: "ghost",
				onClick: E
			}, {
				default: Q(() => [H(Y(X(s)("common.close")), 1)]),
				_: 1
			})]),
			default: Q(() => [V("div", Nn, [
				V("fieldset", Pn, [V("legend", Fn, Y(X(s)("player.subtitleSearchLanguages")), 1), V("div", In, [(K(!0), B(I, null, J(f.value, (e) => (K(), R(be, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": X(ge)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: Q(() => [H(Y(X(ge)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				V("div", Ln, [U(ye, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: T
				}, {
					default: Q(() => [H(Y(X(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (K(), B("div", Rn, [U(xe, { label: X(s)("player.subtitleSearching") }, null, 8, ["label"]), V("span", null, Y(X(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (K(), R(Se, {
					key: 1,
					icon: "captions",
					title: X(s)("player.subtitleSearchEmpty"),
					description: X(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (K(), B("ul", Bn, [(K(!0), B(I, null, J(S.value, (e) => (K(), B("li", {
					key: x(e),
					class: "subsearch__item"
				}, [V("div", Vn, [V("p", Hn, Y(e.releaseName || e.provider), 1), V("div", Un, [
					U(P, {
						tone: "neutral",
						size: "sm"
					}, {
						default: Q(() => [H(Y(X(ge)(e.language, u.value)), 1)]),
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
					V("span", Wn, Y(e.provider), 1),
					e.rating > 0 ? (K(), B("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": X(s)("player.subtitleRating", { rating: e.rating })
					}, [U(O, { name: "star" }), H(" " + Y(e.rating), 1)], 8, Gn)) : z("", !0),
					e.downloadCount > 0 ? (K(), B("span", Kn, Y(X(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : z("", !0),
					e.fps ? (K(), B("span", qn, Y(X(s)("player.subtitleFps", { fps: e.fps })), 1)) : z("", !0)
				])]), U(ye, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": X(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => k(e)
				}, {
					default: Q(() => [H(Y(y.value.has(x(e)) ? X(s)("player.subtitleAdding") : X(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (K(), B("p", zn, Y(X(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), Yn = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function Xn(e, t, n, r, i, a, o) {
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
		r: Yn(d / m),
		g: Yn(f / m),
		b: Yn(p / m)
	};
}
function Zn(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: Xn(e, t, n, 0, 0, r, n),
		right: Xn(e, t, n, t - r, 0, t, n),
		center: Xn(e, t, n, 0, 0, t, n)
	};
}
function Qn({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var $n = (e) => `${Math.round(e * 1e3) / 10}%`;
function er(e, t = 1) {
	return tr(e, t).map((e) => `radial-gradient(${$n(e.rx)} ${$n(e.ry)} at ${$n(e.cx)} ${$n(e.cy)}, ${Qn(e.color, e.alpha)}, transparent ${$n(e.stop)})`).join(", ");
}
function tr(e, t = 1) {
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
function nr(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, Qn(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function rr(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function ir(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var ar = ["width", "height"], or = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
			r.value = ir(i);
		}
		let o = L(() => n.enabled && !n.reducedMotion && !r.value), s = L(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = q(null), l = q(!1), u = q(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				nr(f, tr(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return rr(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = Zn(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = er(r));
			} catch {
				v = !0, c.value = null, l.value = !1;
			}
		}
		function x(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let S = null, C = null, w = null, T = 0, E = !1;
		function ee(e) {
			C = e, S = e.requestVideoFrameCallback(D);
		}
		function D(e) {
			if (!E) return;
			e - T >= 250 && (T = e, b());
			let t = n.video;
			x(t) && ee(t);
		}
		function O() {
			if (E || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (E = !0, T = 0, ee(e)) : (b(), v || (E = !0, w = setInterval(b, 250)));
		}
		function te() {
			E = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Z(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			te(), e && t && O();
		}, { immediate: !0 }), Re(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), Le(() => {
			te(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let k = L(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (K(), B("div", {
			class: G(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Ie(o.value ? k.value : void 0),
			"aria-hidden": "true"
		}, [V("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: X(112),
			height: X(72),
			"aria-hidden": "true"
		}, null, 8, ar)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), sr = ["aria-label"], cr = { class: "resume__label" }, lr = { class: "resume__time numeric" }, ur = { class: "resume__actions" }, dr = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = L(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (K(), B("div", {
			class: "resume",
			role: "region",
			"aria-label": X(r)("player.resumePlayback")
		}, [V("p", cr, [
			H(Y(i.value[0]), 1),
			V("span", lr, Y(X(m)(e.seconds)), 1),
			H(Y(i.value[1]), 1)
		]), V("div", ur, [V("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [U(O, { name: "play" }), V("span", null, Y(X(r)("player.resume")), 1)]), V("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [U(O, { name: "rewind" }), V("span", null, Y(X(r)("player.startOver")), 1)])])], 8, sr));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), fr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], pr = /* @__PURE__ */ new Set([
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
function mr(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function hr(...e) {
	return e.some((e) => pr.has(mr(e)));
}
function gr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function _r(e) {
	return e?.error?.code === 2;
}
function vr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var yr = 3e4;
function br(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && Dr.get(t) === "hevc";
}
function xr(e) {
	let t = { forceTranscode: "1" };
	return br(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Sr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function Cr(e) {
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
var wr = 2 * Math.PI * 15;
function Tr(e, t, n = wr) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var Er = /* @__PURE__ */ new Map([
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
]), Dr = /* @__PURE__ */ new Map([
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
]), Or = /* @__PURE__ */ new Set(["h264"]), kr = /* @__PURE__ */ new Map([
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
function Ar(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = Dr.get(t);
	return n === void 0 ? "transcode" : Or.has(n) ? "direct" : "probe";
}
function jr(e) {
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
var Mr = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function Nr(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return Mr.get(t) ?? "video/mp4";
}
function Pr(e, t = "video/mp4") {
	let n = Er.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function Fr(e, t = "video/mp4") {
	if (!e) return !0;
	let n = Pr(e, t);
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
async function Ir(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = Dr.get(n), i = r === void 0 ? void 0 : kr.get(r);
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
async function Lr(e, t, n = "") {
	if (hr(...e)) return !0;
	let r = e.map((e) => mr(e)).find((e) => fr.includes(e)) ?? "";
	if (!fr.includes(r)) return !1;
	let i = Nr(r), a = Ar(n);
	if (a === "transcode" || a === "probe" && !await Ir(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await Fr(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var Rr = ["aria-label"], zr = ["src"], Br = { class: "upnext__body" }, Vr = { class: "upnext__eyebrow" }, Hr = { class: "upnext__title" }, Ur = {
	key: 0,
	class: "upnext__cd numeric"
}, Wr = { class: "upnext__actions" }, Gr = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, Kr = ["r"], qr = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], Jr = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = L(() => i.posterUrl ?? i.media.poster_url ?? null), l = L(() => Tr(i.remaining, i.total));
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
			}, null, 8, zr)) : z("", !0),
			V("div", Br, [
				V("p", Vr, Y(X(n)("player.upNext")), 1),
				V("h4", Hr, Y(e.media.name), 1),
				e.counting ? (K(), B("p", Ur, Y(e.remaining > 0 ? X(n)("player.startsIn", { count: e.remaining }) : X(n)("player.startingNow")), 1)) : z("", !0),
				V("div", Wr, [V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [U(O, { name: "play" }), V("span", null, Y(X(n)("player.playNow")), 1)]), V("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, Y(X(n)("player.cancel")), 1)])
			]),
			e.counting ? (K(), B("svg", Gr, [V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, Kr), V("circle", {
				cx: "18",
				cy: "18",
				r: X(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": X(wr),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, qr)])) : z("", !0)
		], 8, Rr));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), Yr = {
	class: "transcode",
	role: "alert"
}, Xr = { class: "transcode__card" }, Zr = { class: "transcode__heading" }, Qr = { class: "transcode__body" }, $r = { class: "transcode__actions" }, ei = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (K(), B("div", Yr, [V("div", Xr, [
			U(O, {
				name: "alert",
				class: "transcode__icon"
			}),
			V("h3", Zr, Y(X(r)("player.transcodeHeading")), 1),
			V("p", Qr, Y(e.title ? X(r)("player.transcodeBodyTitled", { title: e.title }) : X(r)("player.transcodeBodyUntitled")), 1),
			V("div", $r, [V("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [U(O, { name: "refresh" }), V("span", null, Y(X(r)("common.retry")), 1)]), V("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [U(O, { name: "arrow-left" }), V("span", null, Y(X(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), ti = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, ni = { class: "prep__card" }, ri = { class: "prep__heading" }, ii = { class: "prep__body" }, ai = ["aria-label", "aria-valuenow"], oi = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (K(), B("div", ti, [V("div", ni, [
			U(O, {
				name: "spinner",
				class: "prep__spinner"
			}),
			V("h3", ri, Y(X(n)("player.transcodePreparingHeading")), 1),
			V("p", ii, Y(e.title ? X(n)("player.transcodePreparingTitled", { title: e.title }) : X(n)("player.transcodePreparingUntitled")), 1),
			V("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": X(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [V("div", {
				class: "prep__bar-fill",
				style: Ie({ width: r() + "%" })
			}, null, 4)], 8, ai),
			V("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [U(O, { name: "arrow-left" }), V("span", null, Y(X(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), si = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		return (e, t) => (K(), R(Me, { name: "skip" }, {
			default: Q(() => [s.value ? (K(), B("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: He(c, ["stop"])
			}, [V("span", null, Y(s.value.label), 1), U(O, { name: "skip-forward" })])) : z("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), ci = ["aria-label"], li = ["onClick"], ui = { class: "skip-controls__label" }, di = 5, fi = 30, pi = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
			let n = o(e.startMs), r = n - di, i = n + fi;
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
			onClick: He((t) => m(e), ["stop"])
		}, [V("span", ui, Y(f(e.type)), 1), U(O, { name: "skip-forward" })], 8, li))), 128))], 8, ci)) : z("", !0);
	}
}), [["__scopeId", "data-v-29a255de"]]), mi = ["aria-label", "aria-expanded"], hi = ["aria-label"], gi = { class: "chapterlist__head" }, _i = { class: "chapterlist__title" }, vi = ["aria-label"], yi = ["onClick"], bi = { class: "chapterlist__index" }, xi = { class: "chapterlist__name" }, Si = { class: "chapterlist__meta" }, Ci = { class: "chapterlist__time" }, wi = {
	key: 0,
	class: "chapterlist__duration"
}, Ti = {
	key: 1,
	class: "chapterlist__empty"
}, Ei = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = m(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = m(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = q(null), u = q(null);
		k(u, ze(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Z(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), Le(() => {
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
		}, [U(O, { name: "list" })], 10, mi), e.open ? (K(), B("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": X(i)("player.chapterList"),
			tabindex: "-1"
		}, [V("div", gi, [V("h3", _i, Y(X(i)("player.chapters")), 1), U(te, {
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
			V("span", bi, Y(e.index), 1),
			V("span", xi, Y(e.label), 1),
			V("span", Si, [V("span", Ci, Y(e.startLabel), 1), e.durationLabel ? (K(), B("span", wi, "· " + Y(e.durationLabel), 1)) : z("", !0)])
		], 8, yi)]))), 128))], 8, vi)) : (K(), B("p", Ti, Y(X(i)("player.noChapters")), 1))], 8, hi)) : z("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), Di = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, Oi = { class: "marker-timeline__ticks" }, ki = [
	"title",
	"aria-label",
	"onClick"
], Ai = { class: "marker-timeline__tooltip" }, ji = { class: "marker-timeline__tooltip-label" }, Mi = { class: "marker-timeline__tooltip-time numeric" }, Ni = ["onClick"], Pi = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		}, [l.value ? (K(), B("div", Di, [t[0] ||= V("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [V("polygon", { points: "5,3 19,12 5,21" })], -1), H(" " + Y(u.value), 1)])) : z("", !0), V("div", Oi, [(K(!0), B(I, null, J(s.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: G(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: Ie({
				left: `${e.ratio * 100}%`,
				"--tick-color": e.color
			}),
			title: `${e.label} — ${X(m)(e.startSec)}`,
			"aria-label": `${e.label} at ${X(m)(e.startSec)}`,
			onClick: He((t) => d(e), ["stop"])
		}, [V("span", Ai, [
			V("span", ji, Y(e.label), 1),
			V("span", Mi, Y(X(m)(e.startSec)), 1),
			V("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: He((t) => f(e), ["stop"])
			}, " Find similar ", 8, Ni)
		])], 14, ki))), 128))])], 2)) : z("", !0);
	}
}), [["__scopeId", "data-v-52c56b64"]]), Fi = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], Ii = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, Li = ["aria-label"], Ri = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], zi = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
			h.value = !1, e && Fe(() => _.value?.focus());
		}
		function T(e, t = !0) {
			p(e), h.value = !1, t && Fe(() => _.value?.focus());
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
		function ee(e) {
			y.value = e;
		}
		function D(e) {
			g.value && e.target instanceof Node && !g.value.contains(e.target) && w(!1);
		}
		return Z(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", D, !0), Fe(() => S(x(), y.value))) : document.removeEventListener("pointerdown", D, !0));
		}), Le(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", D, !0);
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
			onKeydown: [Ve(He(C, ["prevent"]), ["down"]), Ve(He(C, ["prevent"]), ["up"])]
		}, [U(O, { name: "moon" }), l.value ? (K(), B("span", Ii, Y(m(c.value)), 1)) : z("", !0)], 42, Fi), U(Me, { name: "dropdown" }, {
			default: Q(() => [h.value ? (K(), B("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: v,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": X(r)("player.sleepTimer"),
				onKeydown: E
			}, [(K(!0), B(I, null, J(o.value, (e, t) => (K(), B("li", {
				key: e.value,
				class: G(["sleep-timer__option", { "is-selected": s.value === e.value }]),
				role: "option",
				"aria-selected": s.value === e.value,
				tabindex: y.value === t ? 0 : -1,
				onFocus: (e) => ee(t),
				onClick: (t) => T(e.value)
			}, Y(e.label), 43, Ri))), 128))], 40, Li)) : z("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), Bi = {
	key: 0,
	class: "syncplay-overlay"
}, Vi = { class: "syncplay-overlay__badge" }, Hi = { class: "syncplay-overlay__label" }, Ui = { class: "syncplay-overlay__status-label" }, Wi = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, Gi = { class: "syncplay-overlay__reconnect-label" }, Ki = { class: "syncplay-overlay__members" }, qi = { class: "syncplay-overlay__member-count" }, Ji = { class: "syncplay-overlay__member-list" }, Yi = { class: "syncplay-overlay__member-name" }, Xi = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, Zi = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		return (e, t) => X(i).isInRoom ? (K(), B("div", Bi, [
			V("div", Vi, [U(O, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), V("span", Hi, "SyncPlay: " + Y(c.value), 1)]),
			V("div", { class: G(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [U(O, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), V("span", Ui, Y(d.value), 1)], 2),
			X(i).reconnectExhausted ? (K(), B("div", Wi, [
				U(O, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				V("span", Gi, Y(X(n)("syncplay.reconnectExhausted")), 1),
				U(ye, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: Q(() => [H(Y(X(n)("common.retry")), 1)]),
					_: 1
				})
			])) : z("", !0),
			V("div", Ki, [V("span", qi, [U(O, { name: "user" }), H(" " + Y(X(n)("syncplay.members", { count: l.value })), 1)]), V("ul", Ji, [(K(!0), B(I, null, J(X(i).onlineMembers.slice(0, 5), (e) => (K(), B("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= V("span", { class: "syncplay-overlay__member-dot" }, null, -1), V("span", Yi, Y(e.name), 1)]))), 128)), X(i).onlineMembers.length > 5 ? (K(), B("li", Xi, Y(X(n)("syncplay.moreMembers", { count: X(i).onlineMembers.length - 5 })), 1)) : z("", !0)])]),
			U(ye, {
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
function Qi(e, t) {
	return String(o(e, t));
}
function $i(e, t) {
	let n = !1, r = t.map((t) => {
		let r = Qi(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var ea = { class: "player__stage" }, ta = ["src", "poster"], na = [
	"src",
	"srclang",
	"label"
], ra = {
	key: 0,
	class: "player__buffering"
}, ia = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, aa = { class: "player__meta" }, oa = ["aria-label"], sa = { class: "player__meta-text" }, ca = { class: "player__eyebrow" }, la = { class: "player__title" }, ua = { class: "player__sub numeric" }, da = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, fa = {
	key: 1,
	class: "player__center"
}, pa = ["aria-label"], ma = ["aria-label"], ha = ["aria-label"], ga = { class: "player__btnrow" }, _a = ["aria-label"], va = ["aria-label"], ya = ["aria-label"], ba = { class: "player__time numeric" }, xa = ["aria-label", "aria-pressed"], Sa = ["title"], Ca = ["aria-label"], wa = ["aria-label"], Ta = ["aria-label", "aria-pressed"], Ea = ["aria-label", "aria-pressed"], Da = ["aria-label"], Oa = { class: "similar-modal" }, ka = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, Aa = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, ja = { class: "similar-modal__state-title" }, Ma = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Na = {
	key: 3,
	class: "similar-modal__results"
}, Pa = { class: "similar-modal__poster" }, Fa = ["src", "alt"], Ia = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, La = { class: "similar-modal__result-body" }, Ra = { class: "similar-modal__result-title" }, za = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Ba = { key: 0 }, Va = /*#__PURE__*/ D(/* @__PURE__ */ W({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), h = E(), { t: _ } = a(), y = T(), x = d(), S = L(() => x.isFavorite(o.media.id)), C = L(() => x.likeLevel(o.media.id));
		function w() {
			x.toggleFavorite(o.media.id, Ae());
		}
		function D(e) {
			x.setLike(o.media.id, e, Ae());
		}
		let te = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], k = q(null), A = q(null), j = q(null), M = q(!0), N = q(!1), ae = q(!1), oe = q(!1), se = q(!1), ce = q(!1), le = q(!1), ue = q(!1), fe = q(!1), pe = q(null), me = q(null), he = q(!1), ge = ee(), _e = q(!1);
		function ye(e) {
			ge.success(_("syncplay.joinedRoom", { name: e.name }));
		}
		let be = L(() => ce.value ? 1.35 : 1), P = q(hr(o.streamUrl, o.media.path)), Se = L(() => jr(o.media.streams)), we = 0;
		async function Te() {
			let e = ++we;
			if (P.value) return;
			let t = await Lr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Se.value);
			if (e !== we || !t || P.value) return;
			P.value = !0;
			let n = k.value?.currentTime ?? 0;
			Ue(n > 0 ? n : $.value);
		}
		Z([() => o.playbackAudioTracks, Se], () => {
			Te();
		}, { immediate: !0 });
		let Ee = Ne("phlixConfig", null), De = r(), Oe = Ne("resumeReporter", null), ke = !1;
		function Ae() {
			return De.value;
		}
		let F = pt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: Ee?.playerHlsConfig
		}), je = b({ apiBase: () => o.apiBase ?? "" }), Me = null;
		function W(e) {
			Me !== null && clearTimeout(Me), Me = setTimeout(() => {
				Me = null, je.fetch(e);
			}, 0);
		}
		let Pe = L(() => o.thumbnailAt ?? je.thumbnailAt), Ie = L(() => P.value ? void 0 : o.streamUrl), ze = L(() => P.value && F.state.value !== "ready"), Be = L(() => P.value && (F.state.value === "preparing" || F.state.value === "idle")), Ve = L(() => P.value && F.state.value === "error");
		function Ue(e = 0) {
			let t = k.value, n = navigator.connection?.downlinkMax, r = at(n);
			t && F.start(t, o.media.id, r, e);
		}
		function We() {
			let e = k.value?.currentTime ?? 0;
			Ue(e > 0 ? e : $.value);
		}
		function Ge(e) {
			u.quality === "original" && e !== "auto" ? F.loadVariantPlaylist(Mt) : typeof e == "string" && e !== "auto" ? F.loadVariantPlaylist(e) : F.setLevel(e);
		}
		let Ke = !1;
		function qe() {
			h.defaultQuality = jt;
		}
		function Je() {
			let e = F.levels.value;
			if (e.length === 0) return !1;
			let t = h.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = F.variants.value;
				if (!t || t.length === 0) return !1;
				if (zt(e, t)) F.loadVariantPlaylist(Mt);
				else {
					let t = Rt(e);
					t >= 0 && F.setNextLevel(t), qe();
				}
				return !0;
			}
			let n = It(e, t);
			return n >= 0 ? F.setNextLevel(n) : qe(), !0;
		}
		Z(() => F.levels.value, (e) => {
			Ke || e.length === 0 || Je() && (Ke = !0);
		}), Z(() => F.variants.value, (e) => {
			!Ke && e?.length && Fe(() => {
				Ke || Je() && (Ke = !0);
			});
		}, { deep: !0 });
		let $ = q(u.resumePositionFor(o.media.id) ?? 0), Ye = q(!P.value && $.value > 0), Xe = null, Ze = q(!1), Qe = q(8), $e, et = q(null), tt = q(0), nt = q(!1), rt = q([]), it = q(!1), ot = q(null);
		function st(e, t) {
			et.value = e, tt.value = t, rt.value = [], ot.value = null, nt.value = !0, ft(e, t);
		}
		let ct = null, lt = null, ut = null;
		function dt() {
			let e = o.apiBase ?? "";
			return (lt === null || ut !== e) && (lt = new n({ baseUrl: e }), ut = e), lt;
		}
		async function ft(e, t) {
			ct?.abort(), ct = new AbortController(), it.value = !0, ot.value = null;
			try {
				let n = await dt().searchByMarker(e, t, 30, 20, ct.signal);
				rt.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ot.value = "Couldn’t load similar titles. Please try again.", rt.value = [];
			} finally {
				it.value = !1;
			}
		}
		function mt() {
			ct?.abort(), nt.value = !1, rt.value = [], ot.value = null, et.value = null;
		}
		let ht = L(() => u.upNext);
		function gt() {
			P.value = hr(o.streamUrl, o.media.path), Te(), $.value = u.resumePositionFor(o.media.id) ?? 0, Ye.value = !P.value && $.value > 0, Xe = null, xn = !1, ln = !1, on.value = [], an.value = !1, un = !1, Xt.value = -1, gn = null, Ke = !1, ke = !1, Bt(), Et = !1, Pt = 0, Nt = 0, bt(), Ze.value = !1, F.reset(), k.value && (k.value.currentTime = 0), P.value && Ue($.value), W(o.media.id);
		}
		function _t(e) {
			let t = k.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : Xe = n, y.notifyTransportCommand("", "seek", { position: n });
		}
		function vt() {
			_t($.value), Ye.value = !1, k.value?.play()?.catch(() => {});
		}
		function yt() {
			Xe = null, _t(0), u.clearResume(o.media.id), Ye.value = !1, k.value?.play()?.catch(() => {});
		}
		function bt() {
			$e &&= (clearInterval($e), void 0);
		}
		function xt() {
			Qe.value = 8, bt(), $e = setInterval(() => {
				--Qe.value, Qe.value <= 0 && (bt(), Ct());
			}, 1e3);
		}
		function St() {
			ke || (ke = !0, Oe?.finish()), ar(), M.value = !0, u.upNext && (Ze.value = !0, h.autoplay && xt());
		}
		function Ct() {
			bt(), Ze.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function wt() {
			bt(), Ze.value = !1;
		}
		function Tt() {
			if (P.value) return;
			let e = k.value, t = _r(e) && (e?.currentTime ?? 0) === 0;
			(gr(e) || t) && (Ft(), Bt(), P.value = !0, Ue(e?.currentTime ?? 0));
		}
		let Et = !1, Ot = null, Nt = 0, Pt = 0;
		function Ft() {
			if (Et) return;
			Et = !0;
			let e = o.media?.id;
			e != null && e !== "" && dt().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, xr({ videoCodec: Se.value })).catch(() => {});
		}
		function Lt() {
			if (Ot !== null || Et || P.value) return;
			let e = k.value;
			e && (Nt = Date.now(), Pt = e.currentTime, Ot = setTimeout(() => {
				Ot = null;
				let e = k.value;
				e && !P.value && Sr(Date.now(), Nt, e.currentTime, Pt) && (Ft(), P.value = !0, Ue(e.currentTime));
			}, yr));
		}
		function Bt() {
			Ot !== null && (clearTimeout(Ot), Ot = null);
		}
		let Ut = q([]), Wt = q([]), Gt = q(-1), Kt = q(!1), qt = L(() => F.state.value === "ready" && F.audioTracks.value.length > 0), Jt = L(() => F.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), Yt = L(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), Xt = q(-1), Zt = L(() => !qt.value && !P.value && Wt.value.length === 0 && Yt.value.length > 1), Qt = L(() => Wt.value.length > 0 ? !1 : F.state.value === "ready" ? !qt.value && F.hasAudio.value : !P.value && !Zt.value && Yt.value.length === 1), $t = L(() => qt.value ? Jt.value : Zt.value ? Yt.value : Wt.value.length > 0 ? Wt.value : Qt.value ? [{
			index: 0,
			language: "",
			label: _("player.audioOriginal"),
			kind: "audio"
		}] : Wt.value), en = L(() => {
			if (qt.value) return F.currentAudioTrack.value;
			if (Zt.value) {
				if (Xt.value >= 0) return Xt.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return Wt.value.length === 0 && Qt.value ? 0 : Gt.value;
		}), tn = q(!1), nn = u.subtitleLang, rn = L(() => {
			let e = o.apiBase ?? "", t = P.value ? F.subtitleTracks.value : $i(e, o.playbackSubtitleTracks ?? []);
			if (on.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = $i(e, on.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), an = q(!1), on = q([]), sn = L(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(h.defaultSubtitleLang), t(h.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function cn(e) {
			on.value.some((t) => t.url === e.url) || (on.value = [...on.value, e]);
		}
		let ln = !1, un = !1;
		function dn() {
			if (ln) return;
			if (h.subtitlePreferenceSet) {
				ln = !0;
				return;
			}
			let e = rn.value.find((e) => e.default);
			if (!e) return;
			let t = Ut.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), nn = t.language, ln = !0);
		}
		function fn() {
			if (un) return;
			let e = h.defaultAudioLang;
			if (!e) return;
			let t = $t.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = en.value;
			r >= 0 && r < t.length || (_n(n), un = !0);
		}
		let pn = L(() => Ut.value.some((e) => e.language === u.subtitleLang));
		function mn() {
			let e = k.value;
			Ut.value = ie(e), Wt.value = re(e), Gt.value = ne(e), dn(), fn();
		}
		function hn() {
			if (pn.value) nn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = nn && Ut.value.some((e) => e.language === nn) ? nn : Ut.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let gn = null;
		function _n(e) {
			if (!Qt.value) {
				if (qt.value) F.setAudioTrack(e);
				else if (Zt.value) {
					if (e === en.value) return;
					Xt.value = e, gn = e, P.value = !0, Ue(k.value?.currentTime ?? 0);
				} else de(k.value, e), Gt.value = e;
			}
		}
		Z(qt, (e) => {
			if (!e || gn === null) return;
			let t = gn;
			gn = null, t >= 0 && t < F.audioTracks.value.length && F.setAudioTrack(t);
		}), Z(rn, () => {
			Fe(() => mn());
		}, { deep: !0 });
		let vn = null, yn, bn = L(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), xn = !1;
		function Sn() {
			if (!o.autoplay || xn || Ye.value || ze.value) return;
			let e = k.value;
			if (!e || !e.paused) return;
			xn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function Cn() {
			Sn();
		}
		function wn() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function Tn() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function En() {
			let e = k.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Dn(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function On() {
			if (Yn !== null && (clearInterval(Yn), Yn = null), Xn) {
				Xn = !1;
				let e = k.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Lt(), y.notifyTransportCommand("", "play");
		}
		function kn() {
			u.pause(), u.setMediaPositionState(), N.value = !1, y.notifyTransportCommand("", "pause");
		}
		function An() {
			N.value = !0, ar(), M.value = !0;
		}
		function jn() {
			N.value = !1, cr();
		}
		function Nn() {
			let e = k.value;
			e && (Ot !== null && e.currentTime > Pt && Bt(), u.updateProgress(e.currentTime, e.duration, Dn(e)), y.isInRoom && y.updateLocalPosition(e.currentTime));
		}
		function Pn() {
			let e = k.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, Xe !== null && (e.currentTime = e.duration ? Math.min(e.duration, Xe) : Xe, Xe = null), u.updateProgress(e.currentTime, e.duration, Dn(e)), u.setMediaPositionState(), mn());
		}
		function Fn() {
			let e = k.value;
			e && u.updateProgress(e.currentTime, e.duration, Dn(e));
		}
		function In() {
			let e = k.value;
			e && (!Xn && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Ln() {
			let e = k.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Rn() {
			u.setMediaPositionState();
		}
		function zn() {
			u.setMediaPositionState();
		}
		function Bn(e) {
			let t = k.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, y.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Vn(e) {
			Bn(u.position + e);
		}
		function Hn() {
			oe.value = !0, cr();
		}
		function Un() {
			oe.value = !1, cr();
		}
		function Wn(e) {
			let t = te.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(te[e] - u.rate) ? n : e, 0), n = te[Math.min(te.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function Gn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Bn(t.startMs / 1e3);
		}
		function Kn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Bn(t.startMs / 1e3);
		}
		function qn() {
			pe.value?.toggleOpen();
		}
		let Yn = null, Xn = !1;
		function Zn() {
			let e = k.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			Yn !== null && (clearInterval(Yn), Yn = null), Xn = !0;
			let t = .05;
			Yn = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(Yn), Yn = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		p({
			playPause: En,
			seekBy: Vn,
			frameStep: (e) => {
				u.playing || Bn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: Qn,
			toggleFullscreen: er,
			toggleCaptions: hn,
			toggleTheater: $n,
			togglePip: nr,
			skipIntro: Gn,
			skipOutro: Kn,
			sleepTimer: qn,
			seekToPercent: (e) => Bn(e * u.duration),
			speedStep: Wn,
			toggleHelp: () => {
				se.value = !se.value;
			},
			toggleQuality: () => {
				P.value ? (he.value = !he.value, me.value?.toggleMenu?.()) : ge.show({
					message: _("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !se.value && !Kt.value && !tn.value && !_e.value && !an.value && !nt.value });
		function Qn() {
			u.toggleMute();
		}
		function $n() {
			ce.value = !ce.value, c("theater", ce.value);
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
			e && (e.type === "seekTo" ? _t(e.value) : e.type === "seekBy" && _t(u.position + e.value));
		});
		function er() {
			if (typeof document > "u") return;
			if (!fe.value) {
				$n();
				return;
			}
			let e = A.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function tr() {
			ae.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function nr() {
			let e = k.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function rr() {
			le.value = !0;
		}
		function ir() {
			le.value = !1;
		}
		function ar() {
			yn &&= (clearTimeout(yn), void 0);
		}
		function sr() {
			ar(), !u.playing || oe.value || N.value || (yn = setTimeout(() => {
				u.playing && !oe.value && !N.value && (M.value = !1);
			}, o.idleTimeout ?? 3e3));
		}
		function cr() {
			M.value = !0, sr();
		}
		let lr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", ur = "data-phlix-prev-tabindex", fr = "__phlix_no_tabindex__";
		function pr(e) {
			let t = A.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(lr) ? [n] : Array.from(n.querySelectorAll(lr));
				for (let n of t) if (e) {
					let e = n.getAttribute(ur);
					e === null || e === fr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(ur);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(ur, n.getAttribute("tabindex") ?? fr), n.setAttribute("tabindex", "-1"));
			}
		}
		Z(M, (e) => {
			typeof document < "u" && (pr(e), !e && document.activeElement instanceof HTMLElement && A.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Z(() => u.playing, (e) => {
			e ? (Ye.value = !1, wt(), sr()) : (ar(), N.value = !1, M.value = !0);
		});
		let mr = null;
		Re(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), x.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", tr), ue.value = document.pictureInPictureEnabled === !0, fe.value = document.fullscreenEnabled === !0), mr = u.bindMediaSession({
				onPlay: () => void k.value?.play()?.catch(() => {}),
				onPause: () => k.value?.pause(),
				onSeek: (e) => Bn(e),
				onNext: () => Ct(),
				onPrevious: () => wn()
			}), vn = k.value?.textTracks ?? null, vn?.addEventListener?.("addtrack", mn), vn?.addEventListener?.("removetrack", mn), mn(), P.value && Ue($.value), W(o.media.id);
		}), Z(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), gt();
		}), Z(() => o.media?.id, () => {
			x.hydrate(o.media);
		}), Z(() => y.currentSession, (e) => {
			e && (e.state === "playing" ? (k.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (k.value?.pause(), u.pause()), y.updateLocalPosition(u.position), Math.abs(y.driftAmount) > 2 && _t(e.playbackPosition));
		});
		let vr = null;
		return Z(() => y.pendingPlayMedia, async (e) => {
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
				if (y.pendingPlayMedia !== e) return;
			}
			if (t) {
				u.setCurrent(t, {
					resetPosition: !0,
					streamUrl: o.streamUrlFor?.(t) ?? ""
				}), k.value?.play()?.catch(() => {}), u.play(), y.consumePendingPlayMedia(), vr = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			vr !== n && (vr = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Le(() => {
			Oe?.reportFinal?.(), ar(), bt(), F.cleanup(), typeof document < "u" && document.removeEventListener("fullscreenchange", tr), mr?.(), vn?.removeEventListener?.("addtrack", mn), vn?.removeEventListener?.("removetrack", mn), Yn !== null && (clearInterval(Yn), Yn = null), Me !== null && (clearTimeout(Me), Me = null), Bt();
		}), (t, n) => (K(), B("div", {
			ref_key: "containerRef",
			ref: A,
			class: G(["player", {
				"is-chrome-hidden": !M.value,
				"is-theater": ce.value
			}]),
			"data-player-surface": "",
			onPointermove: cr,
			onPointerdown: cr,
			onFocusin: cr
		}, [U(or, {
			video: k.value,
			enabled: X(h).atmosphere,
			playing: X(u).playing,
			"reduced-motion": X(h).effectiveReducedMotion,
			intensity: be.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), V("div", ea, [
			V("video", {
				ref_key: "videoRef",
				ref: k,
				class: "player__video",
				src: Ie.value,
				poster: X(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: On,
				onPause: kn,
				onTimeupdate: Nn,
				onLoadedmetadata: Pn,
				onCanplay: Cn,
				onWaiting: An,
				onStalled: An,
				onPlaying: jn,
				onProgress: Fn,
				onVolumechange: In,
				onRatechange: Ln,
				onSeeked: Rn,
				onDurationchange: zn,
				onEnded: St,
				onError: Tt,
				onEnterpictureinpicture: rr,
				onLeavepictureinpicture: ir,
				onClick: En
			}, [(K(!0), B(I, null, J(rn.value, (e) => (K(), B("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, na))), 128))], 40, ta),
			n[22] ||= V("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[23] ||= V("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			N.value ? (K(), B("div", ra, [U(xe, {
				size: 38,
				label: X(_)("player.buffering")
			}, null, 8, ["label"]), V("span", ia, Y(X(_)("player.buffering")), 1)])) : z("", !0),
			V("div", aa, [V("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": X(_)("player.back"),
				onClick: n[0] ||= He((e) => c("back"), ["stop"])
			}, [U(O, { name: "arrow-left" })], 8, oa), V("div", sa, [
				V("p", ca, Y(X(_)("player.nowPlaying")), 1),
				V("h2", la, Y(e.media.name), 1),
				V("div", ua, [(K(!0), B(I, null, J(bn.value, (e, t) => (K(), B(I, { key: t }, [t > 0 && !e.cert ? (K(), B("span", da, "·")) : z("", !0), V("span", { class: G({ player__cert: e.cert }) }, Y(e.text), 3)], 64))), 128))])
			])]),
			ze.value ? z("", !0) : (K(), B("div", fa, [
				M.value ? (K(), B("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(_)("player.seekBackward"),
					onClick: n[1] ||= He((e) => Vn(-10), ["stop"])
				}, [U(O, { name: "rewind" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, pa)) : z("", !0),
				V("button", {
					type: "button",
					class: G(["player__bigplay", { "is-playing": X(u).playing }]),
					"aria-label": X(u).playing ? X(_)("player.pause") : X(_)("player.play"),
					onClick: He(En, ["stop"])
				}, [U(O, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, ma),
				M.value ? (K(), B("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(_)("player.seekForward"),
					onClick: n[2] ||= He((e) => Vn(10), ["stop"])
				}, [U(O, { name: "forward" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ha)) : z("", !0)
			])),
			U(Ht, {
				video: k.value,
				language: X(u).subtitleLang,
				"style-config": X(h).captionStyle,
				lifted: M.value,
				"controls-root": j.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			ze.value ? z("", !0) : (K(), B("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: j,
				class: "player__controls",
				onClick: n[9] ||= He(() => {}, ["stop"])
			}, [
				U(v, {
					position: X(u).position,
					duration: X(u).duration,
					buffered: X(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Pe.value,
					onSeek: Bn,
					onScrubStart: Hn,
					onScrubEnd: Un
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				X(h).showMarkerTimeline && e.markers && e.markers.length > 0 ? (K(), R(Pi, {
					key: 0,
					position: X(u).position,
					duration: X(u).duration,
					markers: e.markers,
					onSeek: Bn,
					onSimilar: st
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : z("", !0),
				V("div", ga, [
					e.prevEpisode ? (K(), B("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(_)("player.previousEpisode"),
						onClick: wn
					}, [U(O, { name: "skip-back" })], 8, _a)) : z("", !0),
					V("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": X(u).playing ? X(_)("player.pause") : X(_)("player.play"),
						onClick: En
					}, [U(O, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, va),
					e.nextEpisode ? (K(), B("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(_)("player.nextEpisode"),
						onClick: Tn
					}, [U(O, { name: "skip-forward" })], 8, ya)) : z("", !0),
					V("span", ba, [
						H(Y(X(m)(X(u).position)), 1),
						n[18] ||= V("span", { class: "player__sep" }, " / ", -1),
						H(Y(X(m)(X(u).duration)), 1)
					]),
					n[19] ||= V("span", { class: "player__grow" }, null, -1),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__favorite", { "is-on": S.value }]),
						"aria-label": S.value ? X(_)("itemActions.removeFavorite") : X(_)("itemActions.addFavorite"),
						"aria-pressed": S.value ? "true" : "false",
						onClick: w
					}, [U(O, { name: S.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, xa),
					U(f, {
						level: C.value,
						onCycle: D
					}, null, 8, ["level"]),
					U(kt),
					U(At),
					U(Vt, {
						ref_key: "qualityMenuRef",
						ref: me,
						open: he.value,
						"onUpdate:open": n[3] ||= (e) => he.value = e,
						levels: X(F).levels.value,
						variants: X(F).variants.value,
						"current-level": X(F).currentLevel.value,
						"auto-enabled": X(F).autoEnabled.value,
						"active-height": X(F).activeLevelHeight.value,
						onSelect: Ge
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
						title: X(_)("player.qualityDirectStream")
					}, Y(X(_)("player.directStream")), 9, Sa)),
					U(Mn, {
						open: Kt.value,
						"onUpdate:open": n[4] ||= (e) => Kt.value = e,
						tracks: Ut.value,
						"audio-tracks": $t.value,
						"active-audio": en.value,
						onSelectAudio: _n,
						onAddSubtitles: n[5] ||= (e) => an.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					U(Ei, {
						open: tn.value,
						"onUpdate:open": n[6] ||= (e) => tn.value = e,
						chapters: e.chapters ?? [],
						onSeek: Bn
					}, null, 8, ["open", "chapters"]),
					U(zi, {
						ref_key: "sleepTimerRef",
						ref: pe,
						"on-expire": Zn
					}, null, 512),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__syncplay", { "is-on": X(y).isInRoom }]),
						"aria-label": X(y).isInRoom ? X(_)("syncplay.inRoom") : X(_)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => _e.value = !0
					}, [U(O, { name: "user" })], 10, Ca),
					V("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(_)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => se.value = !0
					}, [U(O, { name: "info" })], 8, wa),
					ue.value ? (K(), B("button", {
						key: 3,
						type: "button",
						class: G(["player__iconbtn", { "is-on": le.value }]),
						"aria-label": le.value ? X(_)("player.exitPip") : X(_)("player.pip"),
						"aria-pressed": le.value,
						onClick: nr
					}, [U(O, { name: "pip" })], 10, Ta)) : z("", !0),
					V("button", {
						type: "button",
						class: G(["player__iconbtn", { "is-on": ce.value }]),
						"aria-label": ce.value ? X(_)("player.exitTheater") : X(_)("player.theater"),
						"aria-pressed": ce.value,
						onClick: $n
					}, [U(O, { name: "theater" })], 10, Ea),
					fe.value ? (K(), B("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ae.value ? X(_)("player.exitFullscreen") : X(_)("player.fullscreen"),
						onClick: er
					}, [U(O, { name: ae.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Da)) : z("", !0)
				])
			], 512)),
			ze.value ? z("", !0) : (K(), R(si, {
				key: 3,
				position: X(u).position,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Bn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			ze.value ? z("", !0) : (K(), R(pi, {
				key: 4,
				position: X(u).position,
				markers: e.markers,
				onSkip: Bn
			}, null, 8, ["position", "markers"])),
			Ye.value && !ze.value ? (K(), R(dr, {
				key: 5,
				seconds: $.value,
				onResume: vt,
				onRestart: yt
			}, null, 8, ["seconds"])) : z("", !0),
			Ze.value && ht.value && !ze.value ? (K(), R(Jr, {
				key: 6,
				media: ht.value,
				remaining: Qe.value,
				total: X(8),
				counting: X(h).autoplay,
				onPlayNow: Ct,
				onCancel: wt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : z("", !0),
			U(ve, {
				modelValue: nt.value,
				"onUpdate:modelValue": n[10] ||= (e) => nt.value = e,
				title: `Similar ${et.value ?? "marker"}s`,
				size: "lg",
				onClose: mt
			}, {
				default: Q(() => [V("div", Oa, [it.value ? (K(), B("div", ka, [U(xe, { label: "Finding similar media" })])) : ot.value ? (K(), B("div", Aa, [U(O, {
					name: "error",
					class: "similar-modal__state-icon"
				}), V("p", ja, Y(ot.value), 1)])) : !it.value && rt.value.length === 0 ? (K(), B("div", Ma, [
					U(O, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					n[20] ||= V("p", { class: "similar-modal__state-title" }, "No similar media found", -1),
					n[21] ||= V("p", { class: "similar-modal__state-hint" }, "Try a different marker or position.", -1)
				])) : (K(), B("ul", Na, [(K(!0), B(I, null, J(rt.value, (e) => (K(), B("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [V("div", Pa, [e.poster_url ? (K(), B("img", {
					key: 0,
					src: X(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Fa)) : (K(), B("div", Ia, [U(O, { name: "film" })]))]), V("div", La, [V("p", Ra, Y(e.name), 1), e.year ? (K(), B("p", za, [H(Y(e.year) + " ", 1), e.runtime ? (K(), B("span", Ba, " · " + Y(e.runtime) + "m", 1)) : z("", !0)])) : z("", !0)])]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Be.value ? (K(), R(oi, {
				key: 7,
				title: e.media.name,
				progress: X(F).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : z("", !0),
			Ve.value ? (K(), R(ei, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: We
			}, null, 8, ["title"])) : z("", !0),
			X(y).isInRoom ? (K(), R(g, {
				key: 9,
				position: X(u).position,
				duration: X(u).duration,
				"is-playing": X(u).playing,
				onSeek: Bn,
				onPlay: n[13] ||= (e) => void k.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void k.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : z("", !0),
			X(y).isInRoom ? (K(), R(Zi, { key: 10 })) : z("", !0),
			U(Ce, {
				modelValue: _e.value,
				"onUpdate:modelValue": n[15] ||= (e) => _e.value = e,
				onJoined: ye
			}, null, 8, ["modelValue"]),
			U(Dt, {
				open: se.value,
				onClose: n[16] ||= (e) => se.value = !1
			}, null, 8, ["open"]),
			U(Jn, {
				open: an.value,
				"onUpdate:open": n[17] ||= (e) => an.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": sn.value,
				onAdded: cn
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-b1bc1abc"]]), Ha = "blur(3px) saturate(1.35)";
async function Ua(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = Ha), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var Wa = { class: "player-page__stage" }, Ga = ["aria-label"], Ka = { class: "player-page__blocking-error" }, qa = /*#__PURE__*/ D(/* @__PURE__ */ W({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), p = i(), m = We(), h = Ge(), { t: g } = a(), _ = Ne("phlixConfig", null), v = l(), y = d(), b = S(), x = q(null), T = q(""), E = q(null), ee = q([]), D = q(null), O = q(null), te = q([]), k = q([]), A = q(!0), j = q(null), M = q(!1), ne = q(null), N = q(!1), re = q(null), ie = q(null), ae = L(() => String(m.params.id ?? ""));
		ke(() => x.value?.name);
		let oe = L(() => f(x.value?.poster_url) || ""), se = q(null);
		Z(oe, (e) => {
			if (se.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Ua(e, document, t).then((t) => {
				oe.value === e && (se.value = t);
			});
		}, { immediate: !0 });
		let ce = L(() => {
			let e = se.value ?? oe.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), le = null, ue = !1, de = !1, fe = 0;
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
		async function be(e, t, n) {
			let r = () => pe(n), i = t.genres?.[0];
			if (!i) v.setQueue([]);
			else try {
				let a = c(u.value, {
					genres: [i],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, n.controller?.signal);
				if (r()) return;
				v.setQueue((o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12));
			} catch (e) {
				if (r() || me(e)) return;
				v.setQueue([]);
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
		async function P(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function Ce(e, t) {
			re.value = Ee(e, t), ie.value = De(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && v.setQueue(r);
		}
		function I(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Me(e, t, n) {
			if (re.value = null, ie.value = null, !_e(t)) return;
			let r = I(t.id);
			if (r) {
				Ce(r, t.id);
				return;
			}
			let i = () => pe(n);
			try {
				let r = await P(e, t, n.controller?.signal);
				if (i()) return;
				let a = await xe(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Te(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => xe(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = we(a);
				s.length && o.set(r.id, s), Ce(s, t.id);
			} catch (e) {
				if (i() || me(e)) return;
				re.value = null, ie.value = null;
			}
		}
		async function W() {
			let t = ae.value;
			le?.abort(), le = typeof AbortController < "u" ? new AbortController() : null, fe += 1;
			let r = {
				generation: fe,
				controller: le
			};
			if (de = !1, A.value = !0, j.value = null, ee.value = [], D.value = null, O.value = null, te.value = [], k.value = [], re.value = null, ie.value = null, v.hideMiniPlayer(), !t) {
				j.value = g("common.missingMediaId"), A.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				pe(r) || (ee.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), D.value = ge(e?.intro_marker), O.value = ge(e?.outro_marker), te.value = Cr(e?.audio_tracks), k.value = Ze(e?.subtitle_tracks));
			}).catch(() => null);
			let a = Ae(t), o = Date.now();
			if (a && F(a, o)) {
				Pe(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (pe(r) || me(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = C(t.body, _?.locale);
					if (e !== null) {
						ne.value = e, N.value = !0, A.value = !1;
						return;
					}
				}
				if (a) {
					Pe(i, a.item, r);
					return;
				}
				j.value = w(t, _?.locale), A.value = !1;
				return;
			}
			if (!pe(r)) {
				if (s) je(t, s, o), Pe(i, s, r);
				else {
					if (a) {
						Pe(i, a.item, r);
						return;
					}
					j.value = g("player.transcodeBodyUntitled"), A.value = !1;
				}
			}
		}
		async function Pe(e, t, n) {
			x.value = t, y.hydrate(t), T.value = he(t), A.value = !1, _e(t) && (await Me(e, t, n), pe(n) || ie.value) || be(e, t, n);
		}
		function J(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !vr(t) || de || ue) return;
			de = !0, e.stopPropagation();
			let r = ae.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (ue || ae.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					T.value = he(e.item);
				} catch {
					if (await Fe(), ue) return;
					let e = E.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		Re(() => {
			W(), E.value?.addEventListener("error", J, !0);
		}), Z(ae, W), Ue(() => {
			v.current && v.streamUrl && v.showMiniPlayer();
		}), Le(() => {
			ue = !0, E.value?.removeEventListener("error", J, !0), le?.abort(), le = null, b.reset();
		});
		function ze() {
			h?.back();
		}
		function Be(e) {
			h?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ve(e) {
			h?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function He(e) {
			M.value = e, b.setTheaterActive(e);
		}
		function Ke() {
			N.value = !1, ze();
		}
		return (e, t) => (K(), B("div", {
			ref_key: "pageEl",
			ref: E,
			class: G(["player-page", { "is-theater": M.value }])
		}, [
			ce.value && !A.value && !j.value ? (K(), B("div", {
				key: 0,
				class: G(["player-page__ambient", { "is-preblurred": se.value }]),
				style: Ie(ce.value),
				"aria-hidden": "true"
			}, null, 6)) : z("", !0),
			V("div", Wa, [A.value ? (K(), B("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": X(g)("common.loading")
			}, [U(Oe, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, Ga)) : j.value ? (K(), R(Se, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: X(g)("player.transcodeHeading"),
				description: j.value
			}, {
				actions: Q(() => [U(ye, {
					variant: "solid",
					onClick: W
				}, {
					default: Q(() => [H(Y(X(g)("common.retry")), 1)]),
					_: 1
				}), U(ye, {
					variant: "ghost",
					onClick: ze
				}, {
					default: Q(() => [H(Y(X(g)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : x.value ? (K(), R(Va, {
				key: 2,
				media: x.value,
				"stream-url": T.value,
				"stream-url-for": he,
				"api-base": X(u),
				chapters: ee.value,
				"intro-marker": D.value,
				"outro-marker": O.value,
				"playback-audio-tracks": te.value,
				"playback-subtitle-tracks": k.value,
				"prev-episode": re.value,
				"next-episode": ie.value,
				autoplay: !0,
				onBack: ze,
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
			U(ve, {
				modelValue: N.value,
				"onUpdate:modelValue": t[0] ||= (e) => N.value = e,
				title: X(g)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: Q(() => [U(ye, {
					variant: "solid",
					onClick: Ke
				}, {
					default: Q(() => [H(Y(X(g)("player.goBack")), 1)]),
					_: 1
				})]),
				default: Q(() => [V("p", Ka, Y(ne.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { qa as default };

//# sourceMappingURL=PlayerPage-CEeI5QFG.js.map