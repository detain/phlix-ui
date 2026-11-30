import { C as e, o as t, t as n } from "./client-CYiLOVY3.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { t as a } from "./useMessages-DSxCHSss.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-DLCeV7xv.js";
import { n as d, t as f } from "./ThumbRating-Ce4xt-n7.js";
import { c as p, d as m, f as h, i as g, l as _, n as v, o as y, r as b, s as x, t as S, u as C } from "./shortcuts-DMWbHrEP.js";
import { i as w, r as ee, t as T } from "./useSyncPlayStore-DzV3G_ci.js";
import { a as te } from "./usePreferencesStore-CPsVEgRs.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { n as E, t as D } from "./Icon-55iG1rR7.js";
import { t as re } from "./IconButton-DklI1qDM.js";
import { r as O } from "./useFocusTrap-Dq-NVJWl.js";
import { t as k } from "./Slider-odpxYgjX.js";
import { t as ie } from "./Select-Ck5se4UF.js";
import { _ as A, a as ae, c as j, d as oe, f as se, g as M, h as ce, i as le, l as ue, m as N, n as de, o as fe, p as pe, r as me, s as he, t as ge, u as _e, v as ve } from "./captions-sRR9vHBG.js";
import { t as ye } from "./Modal-BDkeoVCD.js";
import { t as be } from "./Button-BQPTR6UK.js";
import { t as xe } from "./Chip-p6I4Oxy1.js";
import { t as Se } from "./Spinner-wBfVOYXS.js";
import { t as Ce } from "./Badge-D7vacFbh.js";
import { t as P } from "./EmptyState-DjfWh3kt.js";
import { t as we } from "./SyncPlayModal-6ya4FqXA.js";
import { n as Te, o as Ee, r as De, t as Oe } from "./episode-order-DBEVgrOE.js";
import { t as ke } from "./Skeleton-GS8NHLEh.js";
import { i as Ae } from "./usePageTitle-j6j9gAmo.js";
import { n as je, r as Me, t as F } from "./useMediaItemCache-B7dWHUPS.js";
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
function Xe(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Ze(e) {
	return e === !0 || e === "true" || e === 1;
}
function Qe(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function $e(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Xe(e.url ?? e.src);
		r !== "" && t.push({
			index: Qe(e.index),
			language: Xe(e.language ?? e.lang ?? e.srclang),
			label: Xe(e.label),
			default: Ze(e.default ?? e.isDefault),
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
		let e = n, r = Qe(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Xe(e.id),
			label: Xe(e.label),
			height: r,
			width: Qe(e.width),
			bitrate: Qe(e.bitrate),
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
		jobId: Xe(t.job_id ?? t.jobId),
		masterUrl: Xe(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Je(t.status, "running"),
		reused: Ze(t.reused),
		subtitles: $e(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: et(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function ut(e) {
	let t = e ?? {};
	return {
		jobId: Xe(t.job_id ?? t.jobId),
		status: Je(t.status, "running"),
		playlistReady: Ze(t.playlist_ready ?? t.playlistReady),
		progress: Qe(t.progress),
		masterUrl: Xe(t.master_url ?? t.masterUrl),
		subtitles: $e(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: et(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function dt(e) {
	return e.playlistReady || e.status === "completed";
}
function ft(e) {
	return Ye.has(e);
}
function pt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var mt = "_master.m3u8";
function ht(e) {
	let t = q("idle"), r = q(0), i = q([]), a = q([]), o = q(-1), s = q(!0), c = q(null), u = q(null), d = q([]), f = q(-1), p = q(!1), m = q(null), g = q(null);
	function _(e) {
		if (!k) return;
		a.value = k.levels, o.value = k.getCurrentLevel(), s.value = k.autoLevelEnabled;
		let t = e ?? k.getCurrentLevel(), n = t >= 0 ? a.value.find((e) => e.index === t) : void 0;
		c.value = n ? n.height : null;
	}
	function v() {
		a.value = [], o.value = -1, s.value = !0, c.value = null, u.value = null;
	}
	function y(e) {
		k && (d.value = k.audioTracks, f.value = e ?? k.getCurrentAudioTrack());
	}
	function b() {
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
		oe = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: pt(n, e.url)
		}));
	}
	let w = e.attach ?? h, ee = e.pollIntervalMs ?? 1e3, T = e.maxWaitMs ?? 12e4, te = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), ne = Math.max(1, Math.ceil(T / Math.max(1, ee))), E = Math.max(1, e.maxConsecutivePollFailures ?? 3), D = Math.max(1, e.pollRetryBackoffMs ?? 500), re = e.getToken ?? gt, O = e.probeRungPlaylist ?? ((e) => bt(e, re)), k = null, ie = null, A = null, ae = null, j = !1, oe = [], se = 0, M = null, ce = 0;
	function le() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function ue(n, a, o, s) {
		me(), j = !1;
		let c = ++ce, u = () => j || c !== ce;
		M = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = le(), c = lt(await i.post(tt(a, o), void 0, M.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, g.value = pt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < ne; e++) {
				let e;
				try {
					e = await i.get(ct(c.jobId), void 0, M.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= E) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await te(D * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = ut(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), ft(t.status)) throw Error(`transcode ${t.status}`);
				if (dt(t)) {
					d = !0;
					break;
				}
				if (await te(ee), u()) return;
			}
			if (!d) throw Error("transcode timed out");
			let p = await w(n, g.value, {
				getToken: re,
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
			k = p, ie = k.onLevelSwitched((e) => _(e)), A = k.onAudioTrackSwitched((e) => y(e)), ae = k.onLevelLoaded(() => {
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
	function N(e) {
		k && (k.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		k && (k.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function fe(e) {
		k && (k.setAudioTrack(e), y());
	}
	function pe(e) {
		if (!k || !g.value) return;
		let t = oe.find((t) => t.id === e), n = t?.playlistUrl ?? vt(g.value, e), r = t?.url ?? yt(g.value, e), i = ++se;
		(async () => {
			let e;
			try {
				e = await O(n);
			} catch {
				e = "unknown";
			}
			!j && i === se && k && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), k.loadSource(r)) : k.loadSource(n), v());
		})();
	}
	function me() {
		if (j = !0, se++, M &&= (M.abort(), null), ie) {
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
		if (ae) {
			try {
				ae();
			} catch {}
			ae = null;
		}
		if (k) {
			try {
				k.destroy();
			} catch {}
			k = null;
		}
		oe = [], m.value = null, g.value = null;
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
		setLevel: N,
		setNextLevel: de,
		setAudioTrack: fe,
		jobId: m,
		masterUrl: g,
		loadVariantPlaylist: pe,
		start: ue,
		cleanup: me,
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
		shortcuts: { default: () => b }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = q(null);
		return O(o, Be(n, "open"), {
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
		}, [V("div", St, [V("h3", Ct, Y(X(i)("player.keyboard")), 1), U(re, {
			name: "x",
			label: X(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), V("ul", wt, [(K(!0), B(I, null, J(e.shortcuts, (e) => (K(), B("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [V("span", Tt, [(K(!0), B(I, null, J(e.keys, (e, t) => (K(), B(I, { key: t }, [e === "–" ? (K(), B("span", Et, "–")) : (K(), B("kbd", Dt, [X(S)[e] ? (K(), R(D, {
			key: 0,
			name: X(S)[e],
			label: X(v)[e] ?? e
		}, null, 8, ["name", "label"])) : (K(), B(I, { key: 1 }, [H(Y(e), 1)], 64))]))], 64))), 128))]), V("span", Ot, Y(e.label), 1)]))), 128))])], 8, xt)])) : z("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), At = { class: "volume" }, jt = /*#__PURE__*/ E(/* @__PURE__ */ W({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = te(), { t: r } = a(), i = L(() => t.muted ? 0 : t.volume), o = L(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Z(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (K(), B("div", At, [U(re, {
			name: o.value,
			label: X(t).muted ? X(r)("player.unmute") : X(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => X(t).toggleMute()
		}, null, 8, ["name", "label"]), U(k, {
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
		return (e, t) => (K(), R(ie, {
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
		let c = n, u = l(), d = te(), { t: f } = a(), p = L(() => Lt(r.levels)), m = L(() => {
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
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (K(), R(ie, {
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
		Z(() => n.controlsRoot, p, { immediate: !0 }), Re(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return N(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return N(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return ce(m, j(t, i.value));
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
			let e = M(n.video, n.language);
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
		function k(e) {
			let t = E(e, n.tracks.length + 1, x.value);
			t !== null && ee(t === 0 ? null : ve(n.tracks[t - 1]));
		}
		function ae(e) {
			let t = E(e, n.audioTracks.length, S.value);
			t !== null && T(n.audioTracks[t].index);
		}
		function j(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function oe(e) {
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
		function M(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function ce(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function ue(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function N() {
			i.setSubtitleOffset(0);
		}
		function fe() {
			i.setAudioOffset(0);
		}
		function he(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		O(_, Be(n, "open"), {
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
			V("div", qt, [V("h3", Jt, Y(X(s)("player.subtitles")), 1), U(re, {
				name: "x",
				label: X(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.subtitleTrack"),
				onKeydown: k
			}, [V("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => ee(null)
			}, [V("span", Zt, [y.value ? z("", !0) : (K(), R(D, {
				key: 0,
				name: "check"
			}))]), V("span", Qt, Y(X(s)("player.off")), 1)], 8, Xt), (K(!0), B(I, null, J(e.tracks, (e, t) => (K(), B("button", {
				key: X(ve)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === X(ve)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => ee(X(ve)(e))
			}, [V("span", en, [v.value === X(ve)(e) ? (K(), R(D, {
				key: 0,
				name: "check"
			})) : z("", !0)]), V("span", tn, Y(X(A)(e, X(s), d.value)), 1)], 8, $t))), 128))], 40, Yt),
			V("button", {
				type: "button",
				class: "capmenu__add",
				onClick: ne
			}, [V("span", nn, [U(D, { name: "plus" })]), V("span", rn, Y(X(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (K(), B(I, { key: 0 }, [V("h3", an, Y(X(s)("player.audio")), 1), V("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": X(s)("player.audioTrack"),
				onKeydown: ae
			}, [(K(!0), B(I, null, J(e.audioTracks, (t) => (K(), B("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => T(t.index)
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
					onClick: n[2] ||= (e) => ce(-1)
				}, "−", 8, pn),
				V("span", mn, Y(X(s)("player.delayValue", { offset: he(X(i).subtitleOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => ce(1)
				}, "+", 8, hn),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": X(s)("player.delayReset"),
					disabled: X(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => N()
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
					onClick: n[5] ||= (e) => ue(-1)
				}, "−", 8, bn),
				V("span", xn, Y(X(s)("player.delayValue", { offset: he(X(i).audioOffset) })), 1),
				V("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": X(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => ue(1)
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
				V("div", En, [V("span", Dn, Y(X(s)("player.size")), 1), U(ie, {
					"model-value": X(o).captionStyle.size,
					options: f.value,
					label: X(s)("player.captionSize"),
					"onUpdate:modelValue": j
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", On, [V("span", kn, Y(X(s)("player.color")), 1), U(ie, {
					"model-value": X(o).captionStyle.textColor,
					options: p.value,
					label: X(s)("player.captionColor"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", An, [V("span", jn, Y(X(s)("player.background")), 1), U(ie, {
					"model-value": X(o).captionStyle.background,
					options: m.value,
					label: X(s)("player.captionBackground"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				V("div", Mn, [V("span", Nn, Y(X(s)("player.edge")), 1), U(ie, {
					"model-value": X(o).captionStyle.edge,
					options: h.value,
					label: X(s)("player.captionEdge"),
					"onUpdate:modelValue": M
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
		async function re(e) {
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
			default: Q(() => [V("div", Fn, [
				V("fieldset", In, [V("legend", Ln, Y(X(s)("player.subtitleSearchLanguages")), 1), V("div", Rn, [(K(!0), B(I, null, J(f.value, (e) => (K(), R(xe, {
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
				V("div", zn, [U(be, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: ee
				}, {
					default: Q(() => [H(Y(X(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (K(), B("div", Bn, [U(Se, { label: X(s)("player.subtitleSearching") }, null, 8, ["label"]), V("span", null, Y(X(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (K(), R(P, {
					key: 1,
					icon: "captions",
					title: X(s)("player.subtitleSearchEmpty"),
					description: X(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (K(), B("ul", Hn, [(K(!0), B(I, null, J(S.value, (e) => (K(), B("li", {
					key: x(e),
					class: "subsearch__item"
				}, [V("div", Un, [V("p", Wn, Y(e.releaseName || e.provider), 1), V("div", Gn, [
					U(Ce, {
						tone: "neutral",
						size: "sm"
					}, {
						default: Q(() => [H(Y(X(_e)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (K(), R(Ce, {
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
					onClick: (t) => re(e)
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
function $(e, t, n, r, i, a, o) {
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
function Qn(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: $(e, t, n, 0, 0, r, n),
		right: $(e, t, n, t - r, 0, t, n),
		center: $(e, t, n, 0, 0, t, n)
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
		let re = L(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (K(), B("div", {
			class: G(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Le(o.value ? re.value : void 0),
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
		let p = L(() => Math.floor(n.position)), m = L(() => !n.markers || n.markers.length === 0 ? [] : n.markers.filter(d).sort((e, t) => e.startMs - t.startMs)), h = L(() => m.value.filter((e) => c(e, p.value)));
		function g(e) {
			r("skip", o(e.startMs));
		}
		return (e, t) => h.value.length > 0 ? (K(), B("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": X(i)("player.skipControls")
		}, [(K(!0), B(I, null, J(h.value, (e) => (K(), B("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: Ue((t) => g(e), ["stop"])
		}, [V("span", di, Y(f(e.type)), 1), U(D, { name: "skip-forward" })], 8, ui))), 128))], 8, li)) : z("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), hi = ["aria-label", "aria-expanded"], gi = ["aria-label"], _i = { class: "chapterlist__head" }, vi = { class: "chapterlist__title" }, yi = ["aria-label"], bi = ["onClick"], xi = { class: "chapterlist__index" }, Si = { class: "chapterlist__name" }, Ci = { class: "chapterlist__meta" }, wi = { class: "chapterlist__time" }, Ti = {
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
		O(u, Be(n, "open"), {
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
		}, [V("div", _i, [V("h3", vi, Y(X(i)("player.chapters")), 1), U(re, {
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
			b.toggleFavorite(o.media.id, Me());
		}
		function E(e) {
			b.setLike(o.media.id, e, Me());
		}
		let re = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], O = q(null), k = q(null), ie = q(null), A = q(!0), j = L(() => Math.floor(u.position)), M = q(!1), ce = q(!1), le = q(!1), ue = q(!1), N = q(!1), de = q(!1), pe = q(!1), me = q(!1), he = q(null), ge = q(null), _e = q(!1), ve = ne(), be = q(!1);
		function xe(e) {
			ve.success(h("syncplay.joinedRoom", { name: e.name }));
		}
		let Ce = L(() => N.value ? 1.35 : 1), P = q(gr(o.streamUrl, o.media.path)), Te = L(() => Mr(o.media.streams)), Ee = 0;
		async function De() {
			let e = ++Ee;
			if (P.value) return;
			let t = await Rr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Te.value);
			if (e !== Ee || !t || P.value) return;
			P.value = !0;
			let n = O.value?.currentTime ?? 0;
			Ge(n > 0 ? n : Ze.value);
		}
		Z([() => o.playbackAudioTracks, Te], () => {
			De();
		}, { immediate: !0 });
		let Oe = Pe("phlixConfig", null), ke = r(), Ae = Pe("resumeReporter", null), je = !1;
		function Me() {
			return ke.value;
		}
		let F = ht({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: Oe?.playerHlsConfig
		}), Ne = p({ apiBase: () => o.apiBase ?? "" }), W = null;
		function Fe(e) {
			W !== null && clearTimeout(W), W = setTimeout(() => {
				W = null, Ne.fetch(e);
			}, 0);
		}
		let Le = L(() => o.thumbnailAt ?? Ne.thumbnailAt), Be = L(() => P.value ? void 0 : o.streamUrl), Ve = L(() => P.value && F.state.value !== "ready"), He = L(() => P.value && (F.state.value === "preparing" || F.state.value === "idle")), We = L(() => P.value && F.state.value === "error");
		function Ge(e = 0) {
			let t = O.value, n = navigator.connection?.downlinkMax, r = st(n);
			t && F.start(t, o.media.id, r, e);
		}
		function Ke() {
			let e = O.value?.currentTime ?? 0;
			Ge(e > 0 ? e : Ze.value);
		}
		function qe(e) {
			u.quality === "original" && e !== "auto" ? F.loadVariantPlaylist(Pt) : typeof e == "string" && e !== "auto" ? F.loadVariantPlaylist(e) : F.setLevel(e);
		}
		let Je = !1;
		function Ye() {
			m.defaultQuality = Nt;
		}
		function Xe() {
			let e = F.levels.value;
			if (e.length === 0) return !1;
			let t = m.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = F.variants.value;
				if (!t || t.length === 0) return !1;
				if (Vt(e, t)) F.loadVariantPlaylist(Pt);
				else {
					let t = Bt(e);
					t >= 0 && F.setNextLevel(t), Ye();
				}
				return !0;
			}
			let n = Rt(e, t);
			return n >= 0 ? F.setNextLevel(n) : Ye(), !0;
		}
		Z(() => F.levels.value, (e) => {
			Je || e.length === 0 || Xe() && (Je = !0);
		}), Z(() => F.variants.value, (e) => {
			!Je && e?.length && Ie(() => {
				Je || Xe() && (Je = !0);
			});
		}, { deep: !0 });
		let Ze = q(u.resumePositionFor(o.media.id) ?? 0), Qe = q(!P.value && Ze.value > 0), $e = null, et = q(!1), tt = q(8), nt, rt = q(null), it = q(0), at = q(!1), ot = q([]), ct = q(!1), lt = q(null);
		function ut(e, t) {
			rt.value = e, it.value = t, ot.value = [], lt.value = null, at.value = !0, gt(e, t);
		}
		let dt = null, ft = null, pt = null;
		function mt() {
			let e = o.apiBase ?? "";
			return (ft === null || pt !== e) && (ft = new n({ baseUrl: e }), pt = e), ft;
		}
		async function gt(e, t) {
			dt?.abort(), dt = new AbortController(), ct.value = !0, lt.value = null;
			try {
				let n = await mt().searchByMarker(e, t, 30, 20, dt.signal);
				ot.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				lt.value = "Couldn’t load similar titles. Please try again.", ot.value = [];
			} finally {
				ct.value = !1;
			}
		}
		function _t() {
			dt?.abort(), at.value = !1, ot.value = [], lt.value = null, rt.value = null;
		}
		let vt = L(() => u.upNext);
		function yt() {
			P.value = gr(o.streamUrl, o.media.path), De(), Ze.value = u.resumePositionFor(o.media.id) ?? 0, Qe.value = !P.value && Ze.value > 0, $e = null, wn = !1, fn = !1, ln.value = [], cn.value = !1, pn = !1, $t.value = -1, yn = null, Je = !1, je = !1, Gt(), At = !1, Lt = 0, It = 0, Ct(), et.value = !1, F.reset(), O.value && (O.value.currentTime = 0), P.value && Ge(Ze.value), Fe(o.media.id);
		}
		function bt(e) {
			let t = O.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : $e = n, v.notifyTransportCommand("", "seek", { position: n });
		}
		function xt() {
			bt(Ze.value), Qe.value = !1, O.value?.play()?.catch(() => {});
		}
		function St() {
			$e = null, bt(0), u.clearResume(o.media.id), Qe.value = !1, O.value?.play()?.catch(() => {});
		}
		function Ct() {
			nt &&= (clearInterval(nt), void 0);
		}
		function wt() {
			tt.value = 8, Ct(), nt = setInterval(() => {
				--tt.value, tt.value <= 0 && (Ct(), Et());
			}, 1e3);
		}
		function Tt() {
			je || (je = !0, Ae?.finish()), lr(), A.value = !0, u.upNext && (et.value = !0, m.autoplay && wt());
		}
		function Et() {
			Ct(), et.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Dt() {
			Ct(), et.value = !1;
		}
		function Ot() {
			if (P.value) return;
			let e = O.value, t = vr(e) && (e?.currentTime ?? 0) === 0;
			(_r(e) || t) && (zt(), Gt(), P.value = !0, Ge(e?.currentTime ?? 0));
		}
		let At = !1, Ft = null, It = 0, Lt = 0;
		function zt() {
			if (At) return;
			At = !0;
			let e = o.media?.id;
			e != null && e !== "" && mt().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Sr({ videoCodec: Te.value })).catch(() => {});
		}
		function Ht() {
			if (Ft !== null || At || P.value) return;
			let e = O.value;
			e && (It = Date.now(), Lt = e.currentTime, Ft = setTimeout(() => {
				Ft = null;
				let e = O.value;
				e && !P.value && Cr(Date.now(), It, e.currentTime, Lt) && (zt(), P.value = !0, Ge(e.currentTime));
			}, br));
		}
		function Gt() {
			Ft !== null && (clearTimeout(Ft), Ft = null);
		}
		let Kt = q([]), qt = q([]), Jt = q(-1), Yt = q(!1), Xt = L(() => F.state.value === "ready" && F.audioTracks.value.length > 0), Zt = L(() => F.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), Qt = L(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), $t = q(-1), en = L(() => !Xt.value && !P.value && qt.value.length === 0 && Qt.value.length > 1), tn = L(() => qt.value.length > 0 ? !1 : F.state.value === "ready" ? !Xt.value && F.hasAudio.value : !P.value && !en.value && Qt.value.length === 1), nn = L(() => Xt.value ? Zt.value : en.value ? Qt.value : qt.value.length > 0 ? qt.value : tn.value ? [{
			index: 0,
			language: "",
			label: h("player.audioOriginal"),
			kind: "audio"
		}] : qt.value), rn = L(() => {
			if (Xt.value) return F.currentAudioTrack.value;
			if (en.value) {
				if ($t.value >= 0) return $t.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return qt.value.length === 0 && tn.value ? 0 : Jt.value;
		}), an = q(!1), on = u.subtitleLang, sn = L(() => {
			let e = o.apiBase ?? "", t = P.value ? F.subtitleTracks.value : ea(e, o.playbackSubtitleTracks ?? []);
			if (ln.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = ea(e, ln.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), cn = q(!1), ln = q([]), un = L(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(m.defaultSubtitleLang), t(m.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function dn(e) {
			ln.value.some((t) => t.url === e.url) || (ln.value = [...ln.value, e]);
		}
		let fn = !1, pn = !1;
		function mn() {
			if (fn) return;
			if (m.subtitlePreferenceSet) {
				fn = !0;
				return;
			}
			let e = sn.value.find((e) => e.default);
			if (!e) return;
			let t = Kt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), on = t.language, fn = !0);
		}
		function hn() {
			if (pn) return;
			let e = m.defaultAudioLang;
			if (!e) return;
			let t = nn.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = rn.value;
			r >= 0 && r < t.length || (bn(n), pn = !0);
		}
		let gn = L(() => Kt.value.some((e) => e.language === u.subtitleLang));
		function _n() {
			let e = O.value;
			Kt.value = se(e), qt.value = oe(e), Jt.value = ae(e), mn(), hn();
		}
		function vn() {
			if (gn.value) on = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = on && Kt.value.some((e) => e.language === on) ? on : Kt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let yn = null;
		function bn(e) {
			if (!tn.value) {
				if (Xt.value) F.setAudioTrack(e);
				else if (en.value) {
					if (e === rn.value) return;
					$t.value = e, yn = e, P.value = !0, Ge(O.value?.currentTime ?? 0);
				} else fe(O.value, e), Jt.value = e;
			}
		}
		Z(Xt, (e) => {
			if (!e || yn === null) return;
			let t = yn;
			yn = null, t >= 0 && t < F.audioTracks.value.length && F.setAudioTrack(t);
		}), Z(sn, () => {
			Ie(() => _n());
		}, { deep: !0 });
		let xn = null, Sn, Cn = L(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), wn = !1;
		function Tn() {
			if (!o.autoplay || wn || Qe.value || Ve.value) return;
			let e = O.value;
			if (!e || !e.paused) return;
			wn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function En() {
			Tn();
		}
		function Dn() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function On() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function kn() {
			let e = O.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function An(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function jn() {
			if ($ !== null && (clearInterval($), $ = null), Qn) {
				Qn = !1;
				let e = O.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Ht(), v.notifyTransportCommand("", "play");
		}
		function Mn() {
			u.pause(), u.setMediaPositionState(), M.value = !1, v.notifyTransportCommand("", "pause");
		}
		function Nn() {
			M.value = !0, lr(), A.value = !0;
		}
		function Fn() {
			M.value = !1, mr();
		}
		function In() {
			let e = O.value;
			e && (Ft !== null && e.currentTime > Lt && Gt(), u.updateProgress(e.currentTime, e.duration, An(e)), v.isInRoom && v.updateLocalPosition(e.currentTime));
		}
		function Ln() {
			let e = O.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, $e !== null && (e.currentTime = e.duration ? Math.min(e.duration, $e) : $e, $e = null), u.updateProgress(e.currentTime, e.duration, An(e)), u.setMediaPositionState(), _n());
		}
		function Rn() {
			let e = O.value;
			e && u.updateProgress(e.currentTime, e.duration, An(e));
		}
		function zn() {
			let e = O.value;
			e && (!Qn && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Bn() {
			let e = O.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Vn() {
			u.setMediaPositionState();
		}
		function Hn() {
			u.setMediaPositionState();
		}
		function Un(e) {
			let t = O.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, v.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Wn(e) {
			Un(u.position + e);
		}
		function Gn() {
			le.value = !0, mr();
		}
		function Kn() {
			le.value = !1, mr();
		}
		function qn(e) {
			let t = re.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(re[e] - u.rate) ? n : e, 0), n = re[Math.min(re.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function Jn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Un(t.startMs / 1e3);
		}
		function Yn() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Un(t.startMs / 1e3);
		}
		function Zn() {
			he.value?.toggleOpen();
		}
		let $ = null, Qn = !1;
		function $n() {
			let e = O.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			$ !== null && (clearInterval($), $ = null), Qn = !0;
			let t = .05;
			$ = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval($), $ = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		y({
			playPause: kn,
			seekBy: Wn,
			frameStep: (e) => {
				u.playing || Un(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: er,
			toggleFullscreen: nr,
			toggleCaptions: vn,
			toggleTheater: tr,
			togglePip: ir,
			skipIntro: Jn,
			skipOutro: Yn,
			sleepTimer: Zn,
			seekToPercent: (e) => Un(e * u.duration),
			speedStep: qn,
			toggleHelp: () => {
				ue.value = !ue.value;
			},
			toggleQuality: () => {
				P.value ? (_e.value = !_e.value, ge.value?.toggleMenu?.()) : ve.show({
					message: h("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ue.value && !Yt.value && !an.value && !be.value && !cn.value && !at.value });
		function er() {
			u.toggleMute();
		}
		function tr() {
			N.value = !N.value, c("theater", N.value);
		}
		Z(() => u.muted, (e) => {
			let t = O.value;
			t && t.muted !== e && (t.muted = e);
		}), Z(() => u.volume, (e) => {
			let t = O.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), Z(() => u.rate, (e) => {
			let t = O.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), Z(() => u.lastCommand, (e) => {
			e && (e.type === "seekTo" ? bt(e.value) : e.type === "seekBy" && bt(u.position + e.value));
		});
		function nr() {
			if (typeof document > "u") return;
			if (!me.value) {
				tr();
				return;
			}
			let e = k.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function rr() {
			ce.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function ir() {
			let e = O.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function ar() {
			de.value = !0;
		}
		function or() {
			de.value = !1;
		}
		let cr = 0;
		function lr() {
			Sn &&= (clearTimeout(Sn), void 0);
		}
		function ur(e) {
			Sn = setTimeout(dr, e);
		}
		function dr() {
			if (Sn = void 0, !u.playing || le.value || M.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - cr;
			t < e ? ur(e - t) : A.value = !1;
		}
		function pr() {
			lr(), !u.playing || le.value || M.value || ur(o.idleTimeout ?? 3e3);
		}
		function mr() {
			cr = Date.now(), A.value = !0, pr();
		}
		function hr() {
			cr = Date.now(), A.value && Sn !== void 0 || mr();
		}
		function yr(e) {
			g(e) && mr();
		}
		let xr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", wr = "data-phlix-prev-tabindex", Tr = "__phlix_no_tabindex__";
		function Er(e) {
			let t = k.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(xr) ? [n] : Array.from(n.querySelectorAll(xr));
				for (let n of t) if (e) {
					let e = n.getAttribute(wr);
					e === null || e === Tr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(wr);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(wr, n.getAttribute("tabindex") ?? Tr), n.setAttribute("tabindex", "-1"));
			}
		}
		Z(A, (e) => {
			typeof document < "u" && (Er(e), !e && document.activeElement instanceof HTMLElement && k.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Z(() => u.playing, (e) => {
			e ? (Qe.value = !1, Dt(), pr()) : (lr(), M.value = !1, A.value = !0);
		});
		let Dr = null;
		ze(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), b.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", rr), document.addEventListener("keydown", yr), pe.value = document.pictureInPictureEnabled === !0, me.value = document.fullscreenEnabled === !0), Dr = u.bindMediaSession({
				onPlay: () => void O.value?.play()?.catch(() => {}),
				onPause: () => O.value?.pause(),
				onSeek: (e) => Un(e),
				onNext: () => Et(),
				onPrevious: () => Dn()
			}), xn = O.value?.textTracks ?? null, xn?.addEventListener?.("addtrack", _n), xn?.addEventListener?.("removetrack", _n), _n(), P.value && Ge(Ze.value), Fe(o.media.id);
		}), Z(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), yt();
		}), Z(() => o.media?.id, () => {
			b.hydrate(o.media);
		}), Z(() => v.currentSession, (e) => {
			e && (e.state === "playing" ? (O.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (O.value?.pause(), u.pause()), v.updateLocalPosition(u.position), Math.abs(v.driftAmount) > 2 && bt(e.playbackPosition));
		});
		let Or = null;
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
				}), O.value?.play()?.catch(() => {}), u.play(), v.consumePendingPlayMedia(), Or = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			Or !== n && (Or = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Re(() => {
			Ae?.reportFinal?.(), lr(), Ct(), F.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", rr), document.removeEventListener("keydown", yr)), Dr?.(), xn?.removeEventListener?.("addtrack", _n), xn?.removeEventListener?.("removetrack", _n), $ !== null && (clearInterval($), $ = null), W !== null && (clearTimeout(W), W = null), Gt();
		}), (t, n) => (K(), B("div", {
			ref_key: "containerRef",
			ref: k,
			class: G(["player", {
				"is-chrome-hidden": !A.value,
				"is-theater": N.value
			}]),
			"data-player-surface": "",
			onPointermove: hr,
			onPointerdown: mr,
			onFocusin: mr
		}, [U(sr, {
			video: O.value,
			enabled: X(m).atmosphere,
			playing: X(u).playing,
			"reduced-motion": X(m).effectiveReducedMotion,
			intensity: Ce.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), V("div", ta, [
			V("video", {
				ref_key: "videoRef",
				ref: O,
				class: "player__video",
				src: Be.value,
				poster: X(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: jn,
				onPause: Mn,
				onTimeupdate: In,
				onLoadedmetadata: Ln,
				onCanplay: En,
				onWaiting: Nn,
				onStalled: Nn,
				onPlaying: Fn,
				onProgress: Rn,
				onVolumechange: zn,
				onRatechange: Bn,
				onSeeked: Vn,
				onDurationchange: Hn,
				onEnded: Tt,
				onError: Ot,
				onEnterpictureinpicture: ar,
				onLeavepictureinpicture: or,
				onClick: kn
			}, [(K(!0), B(I, null, J(sn.value, (e) => (K(), B("track", {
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
				V("div", da, [(K(!0), B(I, null, J(Cn.value, (e, t) => (K(), B(I, { key: t }, [t > 0 && !e.cert ? (K(), B("span", fa, "·")) : z("", !0), V("span", { class: G({ player__cert: e.cert }) }, Y(e.text), 3)], 64))), 128))])
			])]),
			Ve.value ? z("", !0) : (K(), B("div", pa, [
				A.value ? (K(), B("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(h)("player.seekBackward"),
					onClick: n[1] ||= Ue((e) => Wn(-10), ["stop"])
				}, [U(D, { name: "rewind" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ma)) : z("", !0),
				V("button", {
					type: "button",
					class: G(["player__bigplay", { "is-playing": X(u).playing }]),
					"aria-label": X(u).playing ? X(h)("player.pause") : X(h)("player.play"),
					onClick: Ue(kn, ["stop"])
				}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, ha),
				A.value ? (K(), B("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": X(h)("player.seekForward"),
					onClick: n[2] ||= Ue((e) => Wn(10), ["stop"])
				}, [U(D, { name: "forward" }), V("span", { class: "player__center-skip-count" }, Y(10))], 8, ga)) : z("", !0)
			])),
			U(Wt, {
				video: O.value,
				language: X(u).subtitleLang,
				"style-config": X(m).captionStyle,
				lifted: A.value,
				"controls-root": ie.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			Ve.value ? z("", !0) : (K(), B("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: ie,
				class: "player__controls",
				onClick: n[9] ||= Ue(() => {}, ["stop"])
			}, [
				U(x, {
					position: j.value,
					duration: X(u).duration,
					buffered: X(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Le.value,
					onSeek: Un,
					onScrubStart: Gn,
					onScrubEnd: Kn
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				X(m).showMarkerTimeline && e.markers && e.markers.length > 0 ? (K(), R(Fi, {
					key: 0,
					position: j.value,
					duration: X(u).duration,
					markers: e.markers,
					onSeek: Un,
					onSimilar: ut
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
						onClick: Dn
					}, [U(D, { name: "skip-back" })], 8, va)) : z("", !0),
					V("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": X(u).playing ? X(h)("player.pause") : X(h)("player.play"),
						onClick: kn
					}, [U(D, { name: X(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, ya),
					e.nextEpisode ? (K(), B("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(h)("player.nextEpisode"),
						onClick: On
					}, [U(D, { name: "skip-forward" })], 8, ba)) : z("", !0),
					V("span", xa, [
						H(Y(X(_)(j.value)), 1),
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
					U(jt),
					U(Mt),
					U(Ut, {
						ref_key: "qualityMenuRef",
						ref: ge,
						open: _e.value,
						"onUpdate:open": n[3] ||= (e) => _e.value = e,
						levels: X(F).levels.value,
						variants: X(F).variants.value,
						"current-level": X(F).currentLevel.value,
						"auto-enabled": X(F).autoEnabled.value,
						"active-height": X(F).activeLevelHeight.value,
						onSelect: qe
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
					U(Pn, {
						open: Yt.value,
						"onUpdate:open": n[4] ||= (e) => Yt.value = e,
						tracks: Kt.value,
						"audio-tracks": nn.value,
						"active-audio": rn.value,
						onSelectAudio: bn,
						onAddSubtitles: n[5] ||= (e) => cn.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					U(Di, {
						open: an.value,
						"onUpdate:open": n[6] ||= (e) => an.value = e,
						chapters: e.chapters ?? [],
						onSeek: Un
					}, null, 8, ["open", "chapters"]),
					U(Bi, {
						ref_key: "sleepTimerRef",
						ref: he,
						"on-expire": $n
					}, null, 512),
					V("button", {
						type: "button",
						class: G(["player__iconbtn player__syncplay", { "is-on": X(v).isInRoom }]),
						"aria-label": X(v).isInRoom ? X(h)("syncplay.inRoom") : X(h)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => be.value = !0
					}, [U(D, { name: "user" })], 10, wa),
					V("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": X(h)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => ue.value = !0
					}, [U(D, { name: "info" })], 8, Ta),
					pe.value ? (K(), B("button", {
						key: 3,
						type: "button",
						class: G(["player__iconbtn", { "is-on": de.value }]),
						"aria-label": de.value ? X(h)("player.exitPip") : X(h)("player.pip"),
						"aria-pressed": de.value,
						onClick: ir
					}, [U(D, { name: "pip" })], 10, Ea)) : z("", !0),
					V("button", {
						type: "button",
						class: G(["player__iconbtn", { "is-on": N.value }]),
						"aria-label": N.value ? X(h)("player.exitTheater") : X(h)("player.theater"),
						"aria-pressed": N.value,
						onClick: tr
					}, [U(D, { name: "theater" })], 10, Da),
					me.value ? (K(), B("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ce.value ? X(h)("player.exitFullscreen") : X(h)("player.fullscreen"),
						onClick: nr
					}, [U(D, { name: ce.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Oa)) : z("", !0)
				])
			], 512)),
			Ve.value ? z("", !0) : (K(), R(ci, {
				key: 3,
				position: j.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Un
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			Ve.value ? z("", !0) : (K(), R(mi, {
				key: 4,
				position: j.value,
				markers: e.markers,
				onSkip: Un
			}, null, 8, ["position", "markers"])),
			Qe.value && !Ve.value ? (K(), R(fr, {
				key: 5,
				seconds: Ze.value,
				onResume: xt,
				onRestart: St
			}, null, 8, ["seconds"])) : z("", !0),
			et.value && vt.value && !Ve.value ? (K(), R(Yr, {
				key: 6,
				media: vt.value,
				remaining: tt.value,
				total: X(8),
				counting: X(m).autoplay,
				onPlayNow: Et,
				onCancel: Dt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : z("", !0),
			U(ye, {
				modelValue: at.value,
				"onUpdate:modelValue": n[10] ||= (e) => at.value = e,
				title: `Similar ${rt.value ?? "marker"}s`,
				size: "lg",
				onClose: _t
			}, {
				default: Q(() => [V("div", ka, [ct.value ? (K(), B("div", Aa, [U(Se, { label: "Finding similar media" })])) : lt.value ? (K(), B("div", ja, [U(D, {
					name: "error",
					class: "similar-modal__state-icon"
				}), V("p", Ma, Y(lt.value), 1)])) : !ct.value && ot.value.length === 0 ? (K(), B("div", Na, [
					U(D, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					n[20] ||= V("p", { class: "similar-modal__state-title" }, "No similar media found", -1),
					n[21] ||= V("p", { class: "similar-modal__state-hint" }, "Try a different marker or position.", -1)
				])) : (K(), B("ul", Pa, [(K(!0), B(I, null, J(ot.value, (e) => (K(), B("li", {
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
			He.value ? (K(), R(si, {
				key: 7,
				title: e.media.name,
				progress: X(F).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : z("", !0),
			We.value ? (K(), R(ti, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Ke
			}, null, 8, ["title"])) : z("", !0),
			X(v).isInRoom ? (K(), R(C, {
				key: 9,
				position: j.value,
				duration: X(u).duration,
				"is-playing": X(u).playing,
				onSeek: Un,
				onPlay: n[13] ||= (e) => void O.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void O.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : z("", !0),
			X(v).isInRoom ? (K(), R(Qi, { key: 10 })) : z("", !0),
			U(we, {
				modelValue: be.value,
				"onUpdate:modelValue": n[15] ||= (e) => be.value = e,
				onJoined: xe
			}, null, 8, ["modelValue"]),
			U(kt, {
				open: ue.value,
				onClose: n[16] ||= (e) => ue.value = !1
			}, null, 8, ["open"]),
			U(Xn, {
				open: cn.value,
				"onUpdate:open": n[17] ||= (e) => cn.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": un.value,
				onAdded: dn
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-73acad79"]]), Ua = "blur(3px) saturate(1.35)";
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
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), p = i(), h = Ge(), g = Ke(), { t: _ } = a(), v = Pe("phlixConfig", null), y = l(), b = d(), x = m(), S = q(null), C = q(""), T = q(null), te = q([]), ne = q(null), E = q(null), D = q([]), re = q([]), O = q(!0), k = q(null), ie = q(!1), A = q(null), ae = q(!1), j = q(null), oe = q(null), se = L(() => String(h.params.id ?? ""));
		Ae(() => S.value?.name);
		let M = L(() => f(S.value?.poster_url) || ""), ce = q(null);
		Z(M, (e) => {
			if (ce.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Wa(e, document, t).then((t) => {
				M.value === e && (ce.value = t);
			});
		}, { immediate: !0 });
		let le = L(() => {
			let e = ce.value ?? M.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), ue = null, N = !1, de = !1, fe = 0;
		function pe(e) {
			return N || e.generation !== fe;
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
		function Ce(e, t) {
			j.value = De(e, t), oe.value = Oe(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && y.setQueue(r);
		}
		function we(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function I(e, t, n) {
			if (j.value = null, oe.value = null, !_e(t)) return;
			let r = we(t.id);
			if (r) {
				Ce(r, t.id);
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
				s.length && o.set(r.id, s), Ce(s, t.id);
			} catch (e) {
				if (i() || me(e)) return;
				j.value = null, oe.value = null;
			}
		}
		async function Ne() {
			let t = se.value;
			ue?.abort(), ue = typeof AbortController < "u" ? new AbortController() : null, fe += 1;
			let r = {
				generation: fe,
				controller: ue
			};
			if (de = !1, O.value = !0, k.value = null, te.value = [], ne.value = null, E.value = null, D.value = [], re.value = [], j.value = null, oe.value = null, y.hideMiniPlayer(), !t) {
				k.value = _("common.missingMediaId"), O.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				pe(r) || (te.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ne.value = ge(e?.intro_marker), E.value = ge(e?.outro_marker), D.value = wr(e?.audio_tracks), re.value = $e(e?.subtitle_tracks));
			}).catch(() => null);
			let a = je(t), o = Date.now();
			if (a && Me(a, o)) {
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
						A.value = e, ae.value = !0, O.value = !1;
						return;
					}
				}
				if (a) {
					W(i, a.item, r);
					return;
				}
				k.value = ee(t, v?.locale), O.value = !1;
				return;
			}
			if (!pe(r)) {
				if (s) F(t, s, o), W(i, s, r);
				else {
					if (a) {
						W(i, a.item, r);
						return;
					}
					k.value = _("player.transcodeBodyUntitled"), O.value = !1;
				}
			}
		}
		async function W(e, t, n) {
			S.value = t, b.hydrate(t), C.value = he(t), O.value = !1, _e(t) && (await I(e, t, n), pe(n) || oe.value) || ve(e, t, n);
		}
		function Fe(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !yr(t) || de || N) return;
			de = !0, e.stopPropagation();
			let r = se.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (N || se.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					C.value = he(e.item);
				} catch {
					if (await Ie(), N) return;
					let e = T.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		ze(() => {
			Ne(), T.value?.addEventListener("error", Fe, !0);
		}), Z(se, Ne), We(() => {
			y.current && y.streamUrl && y.showMiniPlayer();
		}), Re(() => {
			N = !0, T.value?.removeEventListener("error", Fe, !0), ue?.abort(), ue = null, x.reset();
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
			ie.value = e, x.setTheaterActive(e);
		}
		function Ue() {
			ae.value = !1, J();
		}
		return (e, t) => (K(), B("div", {
			ref_key: "pageEl",
			ref: T,
			class: G(["player-page", { "is-theater": ie.value }])
		}, [
			le.value && !O.value && !k.value ? (K(), B("div", {
				key: 0,
				class: G(["player-page__ambient", { "is-preblurred": ce.value }]),
				style: Le(le.value),
				"aria-hidden": "true"
			}, null, 6)) : z("", !0),
			V("div", Ga, [O.value ? (K(), B("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": X(_)("common.loading")
			}, [U(ke, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, Ka)) : k.value ? (K(), R(P, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: X(_)("player.transcodeHeading"),
				description: k.value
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
				"playback-subtitle-tracks": re.value,
				"prev-episode": j.value,
				"next-episode": oe.value,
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
				modelValue: ae.value,
				"onUpdate:modelValue": t[0] ||= (e) => ae.value = e,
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
				default: Q(() => [V("p", qa, Y(A.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { Ja as default };

//# sourceMappingURL=PlayerPage-CSF76YM2.js.map