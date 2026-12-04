import { M as e, o as t, t as n } from "./client-Bt3HbM1L.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-Cv_c630o.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-D92xJDuV.js";
import { i as d, n as f, o as p, s as m, t as h } from "./ThumbRating-BKkXTWf5.js";
import { S as g, _, a as v, b as y, g as b, h as x, i as S, m as C, n as w, p as T, r as E, v as D, x as O, y as ee } from "./cast-a8Usqn0S.js";
import { n as te, r as ne } from "./playerErrors-CStNygzT.js";
import { a as re, c as k, d as ie, f as A, g as j, h as M, l as ae, m as oe, o as se, p as ce, s as le } from "./usePreferencesStore-DsvUnnJJ.js";
import { t as ue } from "./useToastStore-C4gUSEOn.js";
import { d as N, f as P } from "./messages-otwvvF1J.js";
import { n as de, r as fe, t as pe } from "./Scrubber-DkkbsraN.js";
import { t as me } from "./IconButton-Ba8LwVIn.js";
import { i as he } from "./useFocusTrap-BqEcSVwv.js";
import { i as ge, n as _e, o as ve, r as ye, s as be, t as xe } from "./shortcuts-BKz61PD7.js";
import { t as Se } from "./Slider-Cm9bco-6.js";
import { t as Ce } from "./Select-C7uajBBf.js";
import { _ as we, a as Te, c as F, d as Ee, f as De, g as Oe, h as ke, i as Ae, l as je, m as Me, n as Ne, o as Pe, p as Fe, r as Ie, s as I, t as Le, u as Re, v as ze } from "./captions-CAf6rMsJ.js";
import { t as Be } from "./Modal-DysoVuB0.js";
import { t as Ve } from "./Button-CwZhd4pO.js";
import { t as He } from "./Chip-DToSYe5G.js";
import { t as Ue } from "./Spinner-CftQ87Tn.js";
import { t as We } from "./Badge-DMKatuAb.js";
import { t as Ge } from "./EmptyState-CSOPsLyB.js";
import { r as Ke } from "./wireErrors-Bk26I41o.js";
import { t as qe } from "./useSyncPlayStore-DGSOHp7k.js";
import { t as Je } from "./SyncPlayModal-bUW8liwT.js";
import { n as Ye, o as Xe, r as Ze, t as Qe } from "./episode-order-DBEVgrOE.js";
import { t as $e } from "./Skeleton-BA2JbByw.js";
import { i as et } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as L, Transition as tt, computed as R, createBlock as z, createCommentVNode as B, createElementBlock as V, createElementVNode as H, createTextVNode as U, createVNode as W, defineComponent as G, inject as nt, mergeModels as rt, nextTick as it, normalizeClass as K, normalizeStyle as at, onBeforeUnmount as ot, onMounted as st, onScopeDispose as ct, openBlock as q, ref as J, renderList as Y, shallowRef as lt, toDisplayString as X, toRef as ut, unref as Z, useModel as dt, watch as Q, withCtx as $, withKeys as ft, withModifiers as pt } from "vue";
import { onBeforeRouteLeave as mt, routerKey as ht, useRoute as gt, useRouter as _t } from "vue-router";
// src/composables/useLoudnessNormalization.ts
var vt = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function yt(e) {
	return e ? {
		mode: "client-compressor",
		source: "preferences",
		...vt
	} : null;
}
function bt(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function xt() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function St(e, t, n) {
	let r = n ?? xt();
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
function Ct(e) {
	let t = re(), n = lt("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!bt(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = yt(!0);
				if (t === null) return;
				if (r = St(e, t), r === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return Q([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), ct(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// src/components/player/transcode.ts
var wt = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Tt(e, t) {
	return typeof e == "string" && wt.has(e) ? e : t;
}
var Et = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function Dt(e, t = "") {
	return typeof e == "string" ? e : t;
}
function Ot(e) {
	return e === !0 || e === "true" || e === 1;
}
function kt(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function At(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = Dt(e.url ?? e.src);
		r !== "" && t.push({
			index: kt(e.index),
			language: Dt(e.language ?? e.lang ?? e.srclang),
			label: Dt(e.label),
			default: Ot(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function jt(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = kt(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: Dt(e.id),
			label: Dt(e.label),
			height: r,
			width: kt(e.width),
			bitrate: kt(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function Mt(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var Nt = .7, Pt = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], Ft = 1e7, It = "mobile-low";
function Lt(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * Nt;
}
function Rt(e) {
	let t = Lt(e);
	if (t === void 0 || t >= Ft) return;
	let n = It;
	for (let [e, r] of Pt) r <= t && (n = e);
	return n;
}
function zt(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function Bt(e) {
	let t = e ?? {};
	return {
		jobId: Dt(t.job_id ?? t.jobId),
		masterUrl: Dt(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: Tt(t.status, "running"),
		reused: Ot(t.reused),
		subtitles: At(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: jt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function Vt(e) {
	let t = e ?? {};
	return {
		jobId: Dt(t.job_id ?? t.jobId),
		status: Tt(t.status, "running"),
		playlistReady: Ot(t.playlist_ready ?? t.playlistReady),
		progress: kt(t.progress),
		masterUrl: Dt(t.master_url ?? t.masterUrl),
		subtitles: At(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: jt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function Ht(e) {
	return e.playlistReady || e.status === "completed";
}
function Ut(e) {
	return Et.has(e);
}
function Wt(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var Gt = "_master.m3u8";
function Kt(e) {
	let t = J("idle"), r = J(0), i = J([]), a = J([]), o = J(-1), s = J(!0), c = J(null), u = J(null), d = J([]), f = J(-1), p = J(!1), m = J(null), h = J(null);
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
			...e.url ? { url: Wt(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: Wt(n, e.playlistUrl) } : {}
		}));
		ae = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: Wt(n, e.url)
		}));
	}
	let w = e.attach ?? g, T = e.pollIntervalMs ?? 1e3, E = e.maxWaitMs ?? 12e4, D = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), O = Math.max(1, Math.ceil(E / Math.max(1, T))), ee = Math.max(1, e.maxConsecutivePollFailures ?? 3), te = Math.max(1, e.pollRetryBackoffMs ?? 500), ne = e.getToken ?? qt, re = e.probeRungPlaylist ?? ((e) => Zt(e, ne)), k = null, ie = null, A = null, j = null, M = !1, ae = [], oe = 0, se = null, ce = 0;
	function le() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function ue(n, a, o, s) {
		pe(), M = !1;
		let c = ++ce, u = () => M || c !== ce;
		se = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = le(), c = Bt(await i.post(Mt(a, o), void 0, se.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), m.value = c.jobId, h.value = Wt(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < O; e++) {
				let e;
				try {
					e = await i.get(zt(c.jobId), void 0, se.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= ee) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await D(te * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = Vt(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), Ut(t.status)) throw Error(`transcode ${t.status}`);
				if (Ht(t)) {
					d = !0;
					break;
				}
				if (await D(T), u()) return;
			}
			if (!d) throw Error("transcode timed out");
			let p = await w(n, h.value, {
				getToken: ne,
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
			k = p, ie = k.onLevelSwitched((e) => _(e)), A = k.onAudioTrackSwitched((e) => y(e)), j = k.onLevelLoaded(() => {
				y(), b();
			}), _(), y(), b();
			try {
				let e = l();
				e.hlsMasterUrl = h.value;
			} catch {}
			t.value = "ready";
		} catch {
			u() || (t.value = "error");
		}
	}
	function N(e) {
		k && (k.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function P(e) {
		k && (k.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		k && (k.setAudioTrack(e), y());
	}
	function fe(e) {
		if (!k || !h.value) return;
		let t = ae.find((t) => t.id === e), n = t?.playlistUrl ?? Yt(h.value, e), r = t?.url ?? Xt(h.value, e), i = ++oe;
		(async () => {
			let e;
			try {
				e = await re(n);
			} catch {
				e = "unknown";
			}
			!M && i === oe && k && (e === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), k.loadSource(r)) : k.loadSource(n), v());
		})();
	}
	function pe() {
		if (M = !0, oe++, se &&= (se.abort(), null), ie) {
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
		ae = [], m.value = null, h.value = null;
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
		setLevel: N,
		setNextLevel: P,
		setAudioTrack: de,
		jobId: m,
		masterUrl: h,
		loadVariantPlaylist: fe,
		start: ue,
		cleanup: pe,
		reset: me
	};
}
function qt() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function Jt(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function Yt(e, t) {
	let [n, r] = Jt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${Gt}${r}`;
}
function Xt(e, t) {
	let [n, r] = Jt(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function Zt(e, t) {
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
var Qt = ["aria-label"], $t = { class: "shortcuts__head" }, en = { class: "shortcuts__title" }, tn = { class: "shortcuts__grid" }, nn = { class: "shortcuts__keys" }, rn = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, an = {
	key: 1,
	class: "shortcuts__key"
}, on = { class: "shortcuts__label" }, sn = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => ye }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = J(null);
		return he(o, ut(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (q(), V("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= pt((e) => r("close"), ["self"])
		}, [H("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [H("div", $t, [H("h3", en, X(Z(i)("player.keyboard")), 1), W(me, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), H("ul", tn, [(q(!0), V(L, null, Y(e.shortcuts, (e) => (q(), V("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [H("span", nn, [(q(!0), V(L, null, Y(e.keys, (e, t) => (q(), V(L, { key: t }, [e === "–" ? (q(), V("span", rn, "–")) : (q(), V("kbd", an, [Z(xe)[e] ? (q(), z(N, {
			key: 0,
			name: Z(xe)[e],
			label: Z(_e)[e] ?? e
		}, null, 8, ["name", "label"])) : (q(), V(L, { key: 1 }, [U(X(e), 1)], 64))]))], 64))), 128))]), H("span", on, X(e.label), 1)]))), 128))])], 8, Qt)])) : B("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), cn = { class: "volume" }, ln = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = re(), { t: r } = a(), i = R(() => t.muted ? 0 : t.volume), o = R(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Q(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (q(), V("div", cn, [W(me, {
			name: o.value,
			label: Z(t).muted ? Z(r)("player.unmute") : Z(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => Z(t).toggleMute()
		}, null, 8, ["name", "label"]), W(Se, {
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
}), [["__scopeId", "data-v-e76a3b82"]]), un = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		return (e, t) => (q(), z(Ce, {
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
}), [["__scopeId", "data-v-4530b308"]]), dn = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "QualityMenu",
	props: /*@__PURE__*/ rt({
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
	emits: /*@__PURE__*/ rt(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, i = dt(e, "open"), o = J(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = re(), { t: f } = a(), p = R(() => M(r.levels)), m = R(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = ce(i.height);
				e.has(a) || n && k(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: oe(i.height)
				}));
			}
			return t;
		}), h = R(() => p.value.length >= 2 ? p.value : m.value), g = R(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = R(() => ae(r.levels, g.value)), v = R(() => g.value && _.value >= 0 ? {
			value: le,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = R(() => h.value.length >= 2), b = R(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: oe(r.activeHeight) })), x = R(() => [
			{
				value: se,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), S = R(() => r.autoEnabled ? se : v.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? le : A(r.levels, r.currentLevel));
		function C(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : k(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => y.value || i.value ? (q(), z(Ce, {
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
}), [["__scopeId", "data-v-58498bdd"]]), fn = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
			...je(n.styleConfig),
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
		Q(() => n.controlsRoot, p, { immediate: !0 }), ot(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return Me(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return Me(m);
			let t = n.video && typeof n.video.currentTime == "number" ? n.video.currentTime : 0;
			return ke(m, F(t, i.value));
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
				I(n.video, n.language);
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
			T(), I(n.video, n.language);
			let e = Oe(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = E(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Q(() => [n.video, n.language], D, { immediate: !0 }), Q(i, x), ot(T), t({ lines: a }), (t, n) => a.value.length ? (q(), V("div", {
			key: 0,
			class: K(["player__captions", { "is-lifted": e.lifted }]),
			style: at(c.value)
		}, [(q(!0), V(L, null, Y(a.value, (e, t) => (q(), V("p", {
			key: t,
			class: "player__caption-line"
		}, X(e), 1))), 128))], 6)) : B("", !0);
	}
}), [["__scopeId", "data-v-0c8b04d6"]]), pn = ["aria-label", "aria-expanded"], mn = ["aria-label"], hn = { class: "capmenu__head" }, gn = { class: "capmenu__title" }, _n = ["aria-label"], vn = ["aria-checked", "tabindex"], yn = { class: "capmenu__check" }, bn = { class: "capmenu__optlabel" }, xn = [
	"aria-checked",
	"tabindex",
	"onClick"
], Sn = { class: "capmenu__check" }, Cn = { class: "capmenu__optlabel" }, wn = { class: "capmenu__check" }, Tn = { class: "capmenu__optlabel" }, En = { class: "capmenu__title capmenu__title--sub" }, Dn = ["aria-label"], On = [
	"aria-checked",
	"tabindex",
	"onClick"
], kn = { class: "capmenu__check" }, An = { class: "capmenu__optlabel" }, jn = { class: "capmenu__field" }, Mn = { class: "capmenu__fieldlabel" }, Nn = ["aria-label"], Pn = ["aria-label"], Fn = { class: "capmenu__stepvalue" }, In = ["aria-label"], Ln = ["aria-label", "disabled"], Rn = { class: "capmenu__field" }, zn = { class: "capmenu__fieldlabel" }, Bn = ["aria-label"], Vn = ["aria-label"], Hn = { class: "capmenu__stepvalue" }, Un = ["aria-label"], Wn = ["aria-label", "disabled"], Gn = { class: "capmenu__title capmenu__title--sub" }, Kn = { class: "capmenu__style" }, qn = { class: "capmenu__field" }, Jn = { class: "capmenu__fieldlabel" }, Yn = { class: "capmenu__field" }, Xn = { class: "capmenu__fieldlabel" }, Zn = { class: "capmenu__field" }, Qn = { class: "capmenu__fieldlabel" }, $n = { class: "capmenu__field" }, er = { class: "capmenu__fieldlabel" }, tr = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		let n = e, r = t, i = l(), o = re(), { t: s } = a(), c = nt("phlixConfig", null), d = R(() => c?.locale ?? null), f = R(() => Fe(Ae, s)), p = R(() => Fe(Ne, s)), m = R(() => Fe(Le, s)), h = R(() => Fe(Ie, s)), g = J(null), _ = J(null), v = R(() => i.subtitleLang), y = R(() => n.tracks.some((e) => ze(e) === v.value)), b = R(() => y.value ? "captions" : "captions-off"), x = R(() => y.value ? n.tracks.findIndex((e) => ze(e) === v.value) + 1 : 0), S = R(() => n.activeAudio >= 0 ? n.activeAudio : 0);
		function C(e) {
			r("update:open", e);
		}
		function w() {
			C(!1);
		}
		function T(e) {
			i.setSubtitle(e), o.defaultSubtitleLang = e, o.subtitlePreferenceSet = !0;
		}
		function E(e) {
			r("select-audio", e);
		}
		function D() {
			r("add-subtitles"), w();
		}
		function O(e, t, n) {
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
			let t = O(e, n.tracks.length + 1, x.value);
			t !== null && T(t === 0 ? null : ze(n.tracks[t - 1]));
		}
		function te(e) {
			let t = O(e, n.audioTracks.length, S.value);
			t !== null && E(n.audioTracks[t].index);
		}
		function ne(e) {
			o.captionStyle = {
				...o.captionStyle,
				size: e
			};
		}
		function k(e) {
			o.captionStyle = {
				...o.captionStyle,
				textColor: String(e)
			};
		}
		function ie(e) {
			o.captionStyle = {
				...o.captionStyle,
				background: e
			};
		}
		function A(e) {
			o.captionStyle = {
				...o.captionStyle,
				edge: e
			};
		}
		function j(e) {
			i.setSubtitleOffset(i.subtitleOffset + e * u);
		}
		function M(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function ae() {
			i.setSubtitleOffset(0);
		}
		function oe() {
			i.setAudioOffset(0);
		}
		function se(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		he(_, ut(n, "open"), {
			lockScroll: !1,
			onEscape: () => (w(), !0)
		});
		function ce(e) {
			g.value && !g.value.contains(e.target) && w();
		}
		return Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ce, !0) : document.removeEventListener("pointerdown", ce, !0));
		}, { immediate: !0 }), ot(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ce, !0);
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
		}, [W(N, { name: b.value }, null, 8, ["name"])], 10, pn), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			H("div", hn, [H("h3", gn, X(Z(s)("player.subtitles")), 1), W(me, {
				name: "x",
				label: Z(s)("common.close"),
				size: "sm",
				onClick: w
			}, null, 8, ["label"])]),
			H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.subtitleTrack"),
				onKeydown: ee
			}, [H("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !y.value,
				tabindex: x.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => T(null)
			}, [H("span", yn, [y.value ? B("", !0) : (q(), z(N, {
				key: 0,
				name: "check"
			}))]), H("span", bn, X(Z(s)("player.off")), 1)], 8, vn), (q(!0), V(L, null, Y(e.tracks, (e, t) => (q(), V("button", {
				key: Z(ze)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": v.value === Z(ze)(e),
				tabindex: x.value === t + 1 ? 0 : -1,
				onClick: (t) => T(Z(ze)(e))
			}, [H("span", Sn, [v.value === Z(ze)(e) ? (q(), z(N, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", Cn, X(Z(we)(e, Z(s), d.value)), 1)], 8, xn))), 128))], 40, _n),
			H("button", {
				type: "button",
				class: "capmenu__add",
				onClick: D
			}, [H("span", wn, [W(N, { name: "plus" })]), H("span", Tn, X(Z(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (q(), V(L, { key: 0 }, [H("h3", En, X(Z(s)("player.audio")), 1), H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.audioTrack"),
				onKeydown: te
			}, [(q(!0), V(L, null, Y(e.audioTracks, (t) => (q(), V("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: S.value === t.index ? 0 : -1,
				onClick: (e) => E(t.index)
			}, [H("span", kn, [e.activeAudio === t.index ? (q(), z(N, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", An, X(Z(we)(t, Z(s), d.value)), 1)], 8, On))), 128))], 40, Dn)], 64)) : B("", !0),
			H("div", jn, [H("span", Mn, X(Z(s)("player.subtitleDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.subtitleDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => j(-1)
				}, "−", 8, Pn),
				H("span", Fn, X(Z(s)("player.delayValue", { offset: se(Z(i).subtitleOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => j(1)
				}, "+", 8, In),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => ae()
				}, "↺", 8, Ln)
			], 8, Nn)]),
			H("div", Rn, [H("span", zn, X(Z(s)("player.audioDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.audioDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[5] ||= (e) => M(-1)
				}, "−", 8, Vn),
				H("span", Hn, X(Z(s)("player.delayValue", { offset: se(Z(i).audioOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[6] ||= (e) => M(1)
				}, "+", 8, Un),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).audioOffset === 0,
					onClick: n[7] ||= (e) => oe()
				}, "↺", 8, Wn)
			], 8, Bn)]),
			H("h3", Gn, X(Z(s)("player.captionStyle")), 1),
			H("div", Kn, [
				H("div", qn, [H("span", Jn, X(Z(s)("player.size")), 1), W(Ce, {
					"model-value": Z(o).captionStyle.size,
					options: f.value,
					label: Z(s)("player.captionSize"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Yn, [H("span", Xn, X(Z(s)("player.color")), 1), W(Ce, {
					"model-value": Z(o).captionStyle.textColor,
					options: p.value,
					label: Z(s)("player.captionColor"),
					"onUpdate:modelValue": k
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Zn, [H("span", Qn, X(Z(s)("player.background")), 1), W(Ce, {
					"model-value": Z(o).captionStyle.background,
					options: m.value,
					label: Z(s)("player.captionBackground"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", $n, [H("span", er, X(Z(s)("player.edge")), 1), W(Ce, {
					"model-value": Z(o).captionStyle.edge,
					options: h.value,
					label: Z(s)("player.captionEdge"),
					"onUpdate:modelValue": A
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, mn)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), nr = { class: "subsearch" }, rr = { class: "subsearch__langs" }, ir = { class: "subsearch__legend" }, ar = { class: "subsearch__chips" }, or = { class: "subsearch__actions" }, sr = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, cr = {
	key: 2,
	class: "subsearch__prompt"
}, lr = {
	key: 3,
	class: "subsearch__list"
}, ur = { class: "subsearch__meta" }, dr = { class: "subsearch__release" }, fr = { class: "subsearch__signals" }, pr = { class: "subsearch__provider" }, mr = ["aria-label"], hr = {
	key: 2,
	class: "subsearch__stat"
}, gr = {
	key: 3,
	class: "subsearch__stat"
}, _r = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		let i = t, o = r, { t: s } = a(), c = ue(), l = nt("phlixConfig", null), u = R(() => l?.locale ?? null), d = [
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
					r ? c.warning(s("player.subtitleQuotaReset", { time: O(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
		}
		function O(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function ee(e) {
			let t = x(e);
			if (y.value.has(t) || b.value.has(t)) return;
			let n = new Set(y.value);
			n.add(t), y.value = n;
			try {
				let n = At([(await w().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(b.value);
				r.add(t), b.value = r;
				let a = Re(e.language, u.value);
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
		}, { immediate: !0 }), (e, n) => (q(), z(Be, {
			"model-value": t.open,
			title: Z(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: $(() => [W(Ve, {
				variant: "ghost",
				onClick: E
			}, {
				default: $(() => [U(X(Z(s)("common.close")), 1)]),
				_: 1
			})]),
			default: $(() => [H("div", nr, [
				H("fieldset", rr, [H("legend", ir, X(Z(s)("player.subtitleSearchLanguages")), 1), H("div", ar, [(q(!0), V(L, null, Y(f.value, (e) => (q(), z(He, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": Z(Re)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: $(() => [U(X(Z(Re)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				H("div", or, [W(Ve, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !C.value,
					onClick: T
				}, {
					default: $(() => [U(X(Z(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (q(), V("div", sr, [W(Ue, { label: Z(s)("player.subtitleSearching") }, null, 8, ["label"]), H("span", null, X(Z(s)("player.subtitleSearching")), 1)])) : _.value && S.value.length === 0 ? (q(), z(Ge, {
					key: 1,
					icon: "captions",
					title: Z(s)("player.subtitleSearchEmpty"),
					description: Z(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (q(), V("ul", lr, [(q(!0), V(L, null, Y(S.value, (e) => (q(), V("li", {
					key: x(e),
					class: "subsearch__item"
				}, [H("div", ur, [H("p", dr, X(e.releaseName || e.provider), 1), H("div", fr, [
					W(We, {
						tone: "neutral",
						size: "sm"
					}, {
						default: $(() => [U(X(Z(Re)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (q(), z(We, {
						key: 0,
						tone: "info",
						size: "sm",
						label: Z(s)("player.subtitleHearingImpairedFull")
					}, {
						default: $(() => [U(X(Z(s)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : B("", !0),
					H("span", pr, X(e.provider), 1),
					e.rating > 0 ? (q(), V("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": Z(s)("player.subtitleRating", { rating: e.rating })
					}, [W(N, { name: "star" }), U(" " + X(e.rating), 1)], 8, mr)) : B("", !0),
					e.downloadCount > 0 ? (q(), V("span", hr, X(Z(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : B("", !0),
					e.fps ? (q(), V("span", gr, X(Z(s)("player.subtitleFps", { fps: e.fps })), 1)) : B("", !0)
				])]), W(Ve, {
					variant: "outline",
					size: "sm",
					"left-icon": b.value.has(x(e)) ? "check" : "plus",
					loading: y.value.has(x(e)),
					disabled: y.value.has(x(e)) || b.value.has(x(e)),
					"aria-label": Z(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => ee(e)
				}, {
					default: $(() => [U(X(y.value.has(x(e)) ? Z(s)("player.subtitleAdding") : Z(s)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (q(), V("p", cr, X(Z(s)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-f0470f79"]]), vr = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function yr(e, t, n, r, i, a, o) {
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
		r: vr(d / m),
		g: vr(f / m),
		b: vr(p / m)
	};
}
function br(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: yr(e, t, n, 0, 0, r, n),
		right: yr(e, t, n, t - r, 0, t, n),
		center: yr(e, t, n, 0, 0, t, n)
	};
}
function xr({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var Sr = (e) => `${Math.round(e * 1e3) / 10}%`;
function Cr(e, t = 1) {
	return wr(e, t).map((e) => `radial-gradient(${Sr(e.rx)} ${Sr(e.ry)} at ${Sr(e.cx)} ${Sr(e.cy)}, ${xr(e.color, e.alpha)}, transparent ${Sr(e.stop)})`).join(", ");
}
function wr(e, t = 1) {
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
function Tr(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, xr(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function Er(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function Dr(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var Or = ["width", "height"], kr = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
			r.value = Dr(i);
		}
		let o = R(() => n.enabled && !n.reducedMotion && !r.value), s = R(() => Math.min(1, .85 * Math.max(0, n.intensity))), c = J(null), l = J(!1), u = J(null), d = null, f = null, p = !1;
		function m(e) {
			if (p || typeof document > "u") return !1;
			try {
				if (!f && (d = document.createElement("canvas"), d.width = 112, d.height = 72, f = d.getContext("2d"), !f)) throw Error("no 2d context");
				Tr(f, wr(e));
				let t = d;
				if (!t) throw Error("glow canvas missing");
				let n = u.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return Er(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = br(n, 32, 18);
				m(r) ? (l.value = !0, c.value = null) : (l.value = !1, c.value = Cr(r));
			} catch {
				v = !0, c.value = null, l.value = !1;
			}
		}
		function x(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let S = null, C = null, w = null, T = 0, E = !1;
		function D(e) {
			C = e, S = e.requestVideoFrameCallback(O);
		}
		function O(e) {
			if (!E) return;
			e - T >= 250 && (T = e, b());
			let t = n.video;
			x(t) && D(t);
		}
		function ee() {
			if (E || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (E = !0, T = 0, D(e)) : (b(), v || (E = !0, w = setInterval(b, 250)));
		}
		function te() {
			E = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Q(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			te(), e && t && ee();
		}, { immediate: !0 }), st(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), ot(() => {
			te(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let ne = R(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (q(), V("div", {
			class: K(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: at(o.value ? ne.value : void 0),
			"aria-hidden": "true"
		}, [H("canvas", {
			ref_key: "overlayRef",
			ref: u,
			class: "player__ambient-overlay",
			width: Z(112),
			height: Z(72),
			"aria-hidden": "true"
		}, null, 8, Or)], 6));
	}
}), [["__scopeId", "data-v-564a0b08"]]), Ar = ["aria-label"], jr = { class: "resume__label" }, Mr = { class: "resume__time numeric" }, Nr = { class: "resume__actions" }, Pr = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a(), i = R(() => r("player.resumeFrom").split("{time}"));
		return (t, a) => (q(), V("div", {
			class: "resume",
			role: "region",
			"aria-label": Z(r)("player.resumePlayback")
		}, [H("p", jr, [
			U(X(i.value[0]), 1),
			H("span", Mr, X(Z(fe)(e.seconds)), 1),
			U(X(i.value[1]), 1)
		]), H("div", Nr, [H("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [W(N, { name: "play" }), H("span", null, X(Z(r)("player.resume")), 1)]), H("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [W(N, { name: "rewind" }), H("span", null, X(Z(r)("player.startOver")), 1)])])], 8, Ar));
	}
}), [["__scopeId", "data-v-e3c7f803"]]), Fr = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], Ir = /* @__PURE__ */ new Set([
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
function Lr(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function Rr(...e) {
	return e.some((e) => Ir.has(Lr(e)));
}
function zr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
function Br(e) {
	return e?.error?.code === 2;
}
function Vr(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
}
var Hr = 3e4;
function Ur(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t !== "" && Xr.get(t) === "hevc";
}
function Wr(e) {
	let t = { forceTranscode: "1" };
	return Ur(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function Gr(e, t, n, r) {
	return t <= 0 || e - t < 3e4 ? !1 : n <= r;
}
function Kr(e) {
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
var qr = 2 * Math.PI * 15;
function Jr(e, t, n = qr) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var Yr = /* @__PURE__ */ new Map([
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
]), Xr = /* @__PURE__ */ new Map([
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
]), Zr = /* @__PURE__ */ new Set(["h264"]), Qr = /* @__PURE__ */ new Map([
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
function $r(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = Xr.get(t);
	return n === void 0 ? "transcode" : Zr.has(n) ? "direct" : "probe";
}
function ei(e) {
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
var ti = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function ni(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return ti.get(t) ?? "video/mp4";
}
function ri(e, t = "video/mp4") {
	let n = Yr.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function ii(e, t = "video/mp4") {
	if (!e) return !0;
	let n = ri(e, t);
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
async function ai(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = Xr.get(n), i = r === void 0 ? void 0 : Qr.get(r);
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
async function oi(e, t, n = "") {
	if (Rr(...e)) return !0;
	let r = e.map((e) => Lr(e)).find((e) => Fr.includes(e)) ?? "";
	if (!Fr.includes(r)) return !1;
	let i = ni(r), a = $r(n);
	if (a === "transcode" || a === "probe" && !await ai(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await ii(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var si = ["aria-label"], ci = ["src"], li = { class: "upnext__body" }, ui = { class: "upnext__eyebrow" }, di = { class: "upnext__title" }, fi = {
	key: 0,
	class: "upnext__cd numeric"
}, pi = { class: "upnext__actions" }, mi = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, hi = ["r"], gi = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], _i = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		let { t: n } = a(), { imgSrc: r } = s(), i = e, o = t, c = R(() => i.posterUrl ?? i.media.poster_url ?? null), l = R(() => Jr(i.remaining, i.total));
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
			}, null, 8, ci)) : B("", !0),
			H("div", li, [
				H("p", ui, X(Z(n)("player.upNext")), 1),
				H("h4", di, X(e.media.name), 1),
				e.counting ? (q(), V("p", fi, X(e.remaining > 0 ? Z(n)("player.startsIn", { count: e.remaining }) : Z(n)("player.startingNow")), 1)) : B("", !0),
				H("div", pi, [H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: i[0] ||= (e) => o("play-now")
				}, [W(N, { name: "play" }), H("span", null, X(Z(n)("player.playNow")), 1)]), H("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: i[1] ||= (e) => o("cancel")
				}, X(Z(n)("player.cancel")), 1)])
			]),
			e.counting ? (q(), V("svg", mi, [H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, hi), H("circle", {
				cx: "18",
				cy: "18",
				r: Z(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": Z(qr),
				"stroke-dashoffset": l.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, gi)])) : B("", !0)
		], 8, si));
	}
}), [["__scopeId", "data-v-2defeb5f"]]), vi = {
	class: "transcode",
	role: "alert"
}, yi = { class: "transcode__card" }, bi = { class: "transcode__heading" }, xi = { class: "transcode__body" }, Si = { class: "transcode__actions" }, Ci = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (q(), V("div", vi, [H("div", yi, [
			W(N, {
				name: "alert",
				class: "transcode__icon"
			}),
			H("h3", bi, X(Z(r)("player.transcodeHeading")), 1),
			H("p", xi, X(e.title ? Z(r)("player.transcodeBodyTitled", { title: e.title }) : Z(r)("player.transcodeBodyUntitled")), 1),
			H("div", Si, [H("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [W(N, { name: "refresh" }), H("span", null, X(Z(r)("common.retry")), 1)]), H("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [W(N, { name: "arrow-left" }), H("span", null, X(Z(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), wi = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, Ti = { class: "prep__card" }, Ei = { class: "prep__heading" }, Di = { class: "prep__body" }, Oi = ["aria-label", "aria-valuenow"], ki = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (q(), V("div", wi, [H("div", Ti, [
			W(N, {
				name: "spinner",
				class: "prep__spinner"
			}),
			H("h3", Ei, X(Z(n)("player.transcodePreparingHeading")), 1),
			H("p", Di, X(e.title ? Z(n)("player.transcodePreparingTitled", { title: e.title }) : Z(n)("player.transcodePreparingUntitled")), 1),
			H("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": Z(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [H("div", {
				class: "prep__bar-fill",
				style: at({ width: r() + "%" })
			}, null, 4)], 8, Oi),
			H("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [W(N, { name: "arrow-left" }), H("span", null, X(Z(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), Ai = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		return (e, t) => (q(), z(tt, { name: "skip" }, {
			default: $(() => [s.value ? (q(), V("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: pt(c, ["stop"])
			}, [H("span", null, X(s.value.label), 1), W(N, { name: "skip-forward" })])) : B("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), ji = ["aria-label"], Mi = ["onClick"], Ni = { class: "skip-controls__label" }, Pi = 5, Fi = 30, Ii = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
			let n = o(e.startMs), r = n - Pi, i = n + Fi;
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
			onClick: pt((t) => g(e), ["stop"])
		}, [H("span", Ni, X(f(e.type)), 1), W(N, { name: "skip-forward" })], 8, Mi))), 128))], 8, ji)) : B("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), Li = ["aria-label", "aria-expanded"], Ri = ["aria-label"], zi = { class: "chapterlist__head" }, Bi = { class: "chapterlist__title" }, Vi = ["aria-label"], Hi = ["onClick"], Ui = { class: "chapterlist__index" }, Wi = { class: "chapterlist__name" }, Gi = { class: "chapterlist__meta" }, Ki = { class: "chapterlist__time" }, qi = {
	key: 0,
	class: "chapterlist__duration"
}, Ji = {
	key: 1,
	class: "chapterlist__empty"
}, Yi = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = fe(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = fe(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = J(null), u = J(null);
		he(u, ut(n, "open"), {
			lockScroll: !1,
			onEscape: () => (o(), !0)
		});
		function d(e) {
			l.value && !l.value.contains(e.target) && o();
		}
		Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", d, !0) : document.removeEventListener("pointerdown", d, !0));
		}), ot(() => {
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
		}, [W(N, { name: "list" })], 10, Li), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.chapterList"),
			tabindex: "-1"
		}, [H("div", zi, [H("h3", Bi, X(Z(i)("player.chapters")), 1), W(me, {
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
			H("span", Ui, X(e.index), 1),
			H("span", Wi, X(e.label), 1),
			H("span", Gi, [H("span", Ki, X(e.startLabel), 1), e.durationLabel ? (q(), V("span", qi, "· " + X(e.durationLabel), 1)) : B("", !0)])
		], 8, Hi)]))), 128))], 8, Vi)) : (q(), V("p", Ji, X(Z(i)("player.noChapters")), 1))], 8, Ri)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-177e91a7"]]), Xi = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, Zi = { class: "marker-timeline__ticks" }, Qi = [
	"title",
	"aria-label",
	"onClick"
], $i = { class: "marker-timeline__tooltip" }, ea = { class: "marker-timeline__tooltip-label" }, ta = { class: "marker-timeline__tooltip-time numeric" }, na = ["onClick"], ra = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		}, [d.value ? (q(), V("div", Xi, [t[0] ||= H("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [H("polygon", { points: "5,3 19,12 5,21" })], -1), U(" " + X(f.value), 1)])) : B("", !0), H("div", Zi, [(q(!0), V(L, null, Y(l.value, (e) => (q(), V("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: at({ left: `${e.ratio * 100}%` })
		}, [H("button", {
			type: "button",
			class: K(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: at({ "--tick-color": e.color }),
			title: `${e.label} — ${Z(fe)(e.startSec)}`,
			"aria-label": `${e.label} at ${Z(fe)(e.startSec)}`,
			onClick: pt((t) => p(e), ["stop"])
		}, null, 14, Qi), H("span", $i, [
			H("span", ea, X(e.label), 1),
			H("span", ta, X(Z(fe)(e.startSec)), 1),
			H("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: pt((t) => m(e), ["stop"])
			}, X(Z(i)("player.findSimilar")), 9, na)
		])], 4))), 128))])], 2)) : B("", !0);
	}
}), [["__scopeId", "data-v-5b4a53d2"]]), ia = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], aa = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, oa = ["aria-label"], sa = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], ca = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
			h.value = !1, e && it(() => _.value?.focus());
		}
		function T(e, t = !0) {
			p(e), h.value = !1, t && it(() => _.value?.focus());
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
		function O(e) {
			g.value && e.target instanceof Node && !g.value.contains(e.target) && w(!1);
		}
		return Q(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", O, !0), it(() => S(x(), y.value))) : document.removeEventListener("pointerdown", O, !0));
		}), ot(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", O, !0);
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
			onKeydown: [ft(pt(C, ["prevent"]), ["down"]), ft(pt(C, ["prevent"]), ["up"])]
		}, [W(N, { name: "moon" }), l.value ? (q(), V("span", aa, X(m(c.value)), 1)) : B("", !0)], 42, ia), W(tt, { name: "dropdown" }, {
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
			}, X(e.label), 43, sa))), 128))], 40, oa)) : B("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), la = ["aria-label", "aria-expanded"], ua = ["aria-label"], da = { class: "castmenu__head" }, fa = { class: "castmenu__title" }, pa = {
	key: 0,
	class: "castmenu__state"
}, ma = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, ha = {
	key: 2,
	class: "castmenu__state"
}, ga = {
	key: 0,
	class: "castmenu__section"
}, _a = { class: "castmenu__title castmenu__title--sub" }, va = { class: "castmenu__group" }, ya = { class: "castmenu__name" }, ba = [
	"disabled",
	"aria-label",
	"onClick"
], xa = {
	key: 1,
	class: "castmenu__section"
}, Sa = { class: "castmenu__title castmenu__title--sub" }, Ca = { class: "castmenu__group" }, wa = { class: "castmenu__name" }, Ta = [
	"disabled",
	"aria-label",
	"onClick"
], Ea = {
	key: 2,
	class: "castmenu__section"
}, Da = { class: "castmenu__title castmenu__title--sub" }, Oa = { class: "castmenu__group" }, ka = { class: "castmenu__name" }, Aa = [
	"disabled",
	"aria-label",
	"onClick"
], ja = {
	key: 3,
	class: "castmenu__section"
}, Ma = { class: "castmenu__title castmenu__title--sub" }, Na = { class: "castmenu__group" }, Pa = { class: "castmenu__name" }, Fa = {
	key: 0,
	class: "castmenu__badge"
}, Ia = [
	"disabled",
	"aria-label",
	"onClick"
], La = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = ue(), s = nt("phlixConfig", null), c = J(null), l = J(null), u = J(!1), d = J(!1), f = J(!1), p = J([]), m = J([]), h = J([]), g = J([]), y = J([]), O = J(null), te = R(() => p.value.length + m.value.length + h.value.length + g.value.length), ne = (e, t) => `${e}:${t}`;
		function re(e, t) {
			return y.value.includes(ne(e, t)) ? !0 : e === "dlna" && g.value.some((e) => e.id === t && e.has_active_session);
		}
		async function k() {
			u.value = !0, f.value = !1;
			let [e, t, r, i] = await Promise.allSettled([
				E(n.apiBase),
				v(n.apiBase),
				w(n.apiBase),
				S(n.apiBase)
			]);
			p.value = e.status === "fulfilled" ? e.value : [], m.value = t.status === "fulfilled" ? t.value : [], h.value = r.status === "fulfilled" ? r.value : [], g.value = i.status === "fulfilled" ? i.value : [], f.value = [
				e,
				t,
				r,
				i
			].every((e) => e.status === "rejected"), u.value = !1, d.value = !0;
		}
		Q(() => n.open, (e) => {
			e && !u.value && (f.value || !d.value) && k();
		}, { immediate: !0 });
		function ie(e) {
			r("update:open", e);
		}
		function A() {
			ie(!1);
		}
		async function j(e, t, r) {
			if (O.value !== null) return;
			let a = ne(e, t), c = re(e, t);
			O.value = a;
			try {
				if (c) {
					if (e === "cast") await _(n.apiBase, t);
					else if (e === "airplay") await b(n.apiBase, t);
					else {
						await D(n.apiBase, t);
						let e = g.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					y.value = y.value.filter((e) => e !== a);
				} else {
					if (e === "cast") await ee(n.apiBase, t, {
						mediaUrl: n.mediaUrl,
						title: n.title,
						durationSeconds: n.durationSeconds > 0 ? n.durationSeconds : void 0
					});
					else if (e === "roku") await T(n.apiBase, t, {
						mediaUrl: n.mediaUrl,
						title: n.title
					});
					else if (e === "airplay") await C(n.apiBase, t, {
						audioUrl: n.mediaUrl,
						durationSeconds: n.durationSeconds > 0 ? n.durationSeconds : void 0
					});
					else {
						await x(n.apiBase, t, {
							mediaItemId: n.mediaItemId,
							uri: n.mediaUrl
						});
						let e = g.value.find((e) => e.id === t);
						e && (e.has_active_session = !0);
					}
					e !== "roku" && !y.value.includes(a) && (y.value = [...y.value, a]), o.show({
						message: i("player.castStarted", { device: r }),
						tone: "info",
						duration: 3e3
					});
				}
			} catch (e) {
				o.error(Ke(e, i(c ? "player.castStopFailed" : "player.castStartFailed"), s?.locale ?? null));
			} finally {
				O.value = null;
			}
		}
		he(l, ut(n, "open"), {
			lockScroll: !1,
			onEscape: () => (A(), !0)
		});
		function M(e) {
			c.value && !c.value.contains(e.target) && A();
		}
		return Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", M, !0) : document.removeEventListener("pointerdown", M, !0));
		}, { immediate: !0 }), ot(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", M, !0);
		}), (t, n) => (q(), V("div", {
			ref_key: "rootEl",
			ref: c,
			class: "castmenu"
		}, [H("button", {
			type: "button",
			class: K(["castmenu__btn", { "is-active": y.value.length > 0 }]),
			"aria-label": Z(i)("player.castButton"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: n[0] ||= (t) => ie(!e.open)
		}, [W(N, { name: "cast" })], 10, la), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: l,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.castMenuTitle"),
			tabindex: "-1"
		}, [H("div", da, [H("h3", fa, X(Z(i)("player.castMenuTitle")), 1), W(me, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: A
		}, null, 8, ["label"])]), u.value ? (q(), V("p", pa, X(Z(i)("player.castSearching")), 1)) : f.value ? (q(), V("p", ma, X(Z(i)("player.castLoadFailed")), 1)) : d.value && te.value === 0 ? (q(), V("p", ha, X(Z(i)("player.castNoneFound")), 1)) : d.value ? (q(), V(L, { key: 3 }, [
			p.value.length ? (q(), V("section", ga, [H("h4", _a, X(Z(i)("player.castFamilyChromecast")), 1), H("div", va, [(q(!0), V(L, null, Y(p.value, (e) => (q(), V("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [H("span", ya, X(e.name), 1), H("button", {
				type: "button",
				class: "castmenu__action",
				disabled: O.value !== null,
				"aria-label": `${re("cast", e.device_id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => j("cast", e.device_id, e.name)
			}, X(re("cast", e.device_id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")), 9, ba)]))), 128))])])) : B("", !0),
			h.value.length ? (q(), V("section", xa, [H("h4", Sa, X(Z(i)("player.castFamilyAirplay")), 1), H("div", Ca, [(q(!0), V(L, null, Y(h.value, (e) => (q(), V("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [H("span", wa, X(e.name), 1), H("button", {
				type: "button",
				class: "castmenu__action",
				disabled: O.value !== null,
				"aria-label": `${re("airplay", e.device_id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => j("airplay", e.device_id, e.name)
			}, X(re("airplay", e.device_id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")), 9, Ta)]))), 128))])])) : B("", !0),
			m.value.length ? (q(), V("section", Ea, [H("h4", Da, X(Z(i)("player.castFamilyRoku")), 1), H("div", Oa, [(q(!0), V(L, null, Y(m.value, (e) => (q(), V("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [H("span", ka, X(e.name), 1), H("button", {
				type: "button",
				class: "castmenu__action",
				disabled: O.value !== null,
				"aria-label": `${Z(i)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => j("roku", e.device_id, e.name)
			}, X(Z(i)("player.castTakeOver")), 9, Aa)]))), 128))])])) : B("", !0),
			g.value.length ? (q(), V("section", ja, [H("h4", Ma, X(Z(i)("player.castFamilyDlna")), 1), H("div", Na, [(q(!0), V(L, null, Y(g.value, (e) => (q(), V("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				H("span", Pa, X(e.name), 1),
				re("dlna", e.id) ? (q(), V("span", Fa, X(Z(i)("player.castActiveSession")), 1)) : B("", !0),
				H("button", {
					type: "button",
					class: "castmenu__action",
					disabled: O.value !== null,
					"aria-label": `${re("dlna", e.id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => j("dlna", e.id, e.name)
				}, X(re("dlna", e.id) ? Z(i)("player.castSendBack") : Z(i)("player.castTakeOver")), 9, Ia)
			]))), 128))])])) : B("", !0)
		], 64)) : B("", !0)], 8, ua)) : B("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), Ra = {
	key: 0,
	class: "syncplay-overlay"
}, za = { class: "syncplay-overlay__badge" }, Ba = { class: "syncplay-overlay__label" }, Va = { class: "syncplay-overlay__status-label" }, Ha = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, Ua = { class: "syncplay-overlay__reconnect-label" }, Wa = { class: "syncplay-overlay__members" }, Ga = { class: "syncplay-overlay__member-count" }, Ka = { class: "syncplay-overlay__member-list" }, qa = { class: "syncplay-overlay__member-name" }, Ja = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, Ya = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = qe(), o = r(), s = R(() => t.apiBase ?? o.value), c = R(() => i.currentRoom?.name ?? "SyncPlay"), l = R(() => i.onlineMembers.length), u = R(() => i.syncStatus), d = R(() => {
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
		return (e, t) => Z(i).isInRoom ? (q(), V("div", Ra, [
			H("div", za, [W(N, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), H("span", Ba, "SyncPlay: " + X(c.value), 1)]),
			H("div", { class: K(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [W(N, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), H("span", Va, X(d.value), 1)], 2),
			Z(i).reconnectExhausted ? (q(), V("div", Ha, [
				W(N, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				H("span", Ua, X(Z(n)("syncplay.reconnectExhausted")), 1),
				W(Ve, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: $(() => [U(X(Z(n)("common.retry")), 1)]),
					_: 1
				})
			])) : B("", !0),
			H("div", Wa, [H("span", Ga, [W(N, { name: "user" }), U(" " + X(Z(n)("syncplay.members", { count: l.value })), 1)]), H("ul", Ka, [(q(!0), V(L, null, Y(Z(i).onlineMembers.slice(0, 5), (e) => (q(), V("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= H("span", { class: "syncplay-overlay__member-dot" }, null, -1), H("span", qa, X(e.name), 1)]))), 128)), Z(i).onlineMembers.length > 5 ? (q(), V("li", Ja, X(Z(n)("syncplay.moreMembers", { count: Z(i).onlineMembers.length - 5 })), 1)) : B("", !0)])]),
			W(Ve, {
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
function Xa(e, t) {
	return String(o(e, t));
}
function Za(e, t) {
	let n = !1, r = t.map((t) => {
		let r = Xa(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var Qa = { class: "player__stage" }, $a = ["src", "poster"], eo = [
	"src",
	"srclang",
	"label"
], to = {
	key: 0,
	class: "player__buffering"
}, no = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, ro = { class: "player__meta" }, io = ["aria-label"], ao = { class: "player__meta-text" }, oo = { class: "player__eyebrow" }, so = { class: "player__title" }, co = { class: "player__sub numeric" }, lo = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, uo = {
	key: 1,
	class: "player__center"
}, fo = ["aria-label"], po = ["aria-label"], mo = ["aria-label"], ho = { class: "player__btnrow" }, go = ["aria-label"], _o = ["aria-label"], vo = ["aria-label"], yo = { class: "player__time numeric" }, bo = ["aria-label", "aria-pressed"], xo = ["title"], So = ["aria-label"], Co = ["aria-label"], wo = ["aria-label", "aria-pressed"], To = ["aria-label", "aria-pressed"], Eo = ["aria-label"], Do = { class: "similar-modal" }, Oo = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, ko = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, Ao = { class: "similar-modal__state-title" }, jo = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, Mo = { class: "similar-modal__state-title" }, No = { class: "similar-modal__state-hint" }, Po = {
	key: 3,
	class: "similar-modal__results"
}, Fo = ["onClick"], Io = { class: "similar-modal__poster" }, Lo = ["src", "alt"], Ro = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, zo = { class: "similar-modal__result-body" }, Bo = { class: "similar-modal__result-title" }, Vo = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, Ho = { key: 0 }, Uo = /*#__PURE__*/ P(/* @__PURE__ */ G({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), d = re(), { t: p } = a(), m = qe(), g = f(), _ = R(() => g.isFavorite(o.media.id)), v = R(() => g.likeLevel(o.media.id));
		function b() {
			g.toggleFavorite(o.media.id, Ie());
		}
		function x(e) {
			g.setLike(o.media.id, e, Ie());
		}
		let S = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], C = J(null), w = J(null), T = J(null), E = J(!0), D = R(() => Math.floor(u.position)), O = J(!1), ee = J(!1), te = J(!1), ne = J(!1), A = ve(), M = J(!1), ae = J(!1), oe = J(!1), ce = J(!1), P = J(null), me = J(null), he = J(!1), _e = J(!1), ye = R(() => Math.floor(u.duration || 0)), xe = ue(), Se = J(!1);
		function Ce(e) {
			xe.success(p("syncplay.joinedRoom", { name: e.name }));
		}
		let we = R(() => M.value ? 1.35 : 1), F = J(Rr(o.streamUrl, o.media.path)), Oe = R(() => ei(o.media.streams)), ke = 0;
		async function Ae() {
			let e = ++ke;
			if (F.value) return;
			let t = await oi([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Oe.value);
			if (e !== ke || !t || F.value) return;
			F.value = !0;
			let n = C.value?.currentTime ?? 0;
			Ye(n > 0 ? n : tt.value);
		}
		Q([() => o.playbackAudioTracks, Oe], () => {
			Ae();
		}, { immediate: !0 });
		let je = nt("phlixConfig", null), Me = r(), Ne = nt("resumeReporter", null), Fe = !1;
		function Ie() {
			return Me.value;
		}
		let I = Kt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: je?.playerHlsConfig
		}), Le = de({ apiBase: () => o.apiBase ?? "" }), Re = null;
		function ze(e) {
			Re !== null && clearTimeout(Re), Re = setTimeout(() => {
				Re = null, Le.fetch(e);
			}, 0);
		}
		let Ve = R(() => o.thumbnailAt ?? Le.thumbnailAt), He = R(() => F.value ? void 0 : o.streamUrl), We = R(() => F.value && I.state.value !== "ready"), Ge = R(() => F.value && (I.state.value === "preparing" || I.state.value === "idle")), Ke = R(() => F.value && I.state.value === "error");
		function Ye(e = 0) {
			let t = C.value, n = navigator.connection?.downlinkMax, r = Rt(n);
			t && I.start(t, o.media.id, r, e);
		}
		function Xe() {
			let e = C.value?.currentTime ?? 0;
			Ye(e > 0 ? e : tt.value);
		}
		function Ze(e) {
			u.quality === "original" && e !== "auto" ? I.loadVariantPlaylist(le) : typeof e == "string" && e !== "auto" ? I.loadVariantPlaylist(e) : I.setLevel(e);
		}
		let Qe = !1;
		function $e() {
			d.defaultQuality = se;
		}
		function et() {
			let e = I.levels.value;
			if (e.length === 0) return !1;
			let t = d.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = I.variants.value;
				if (!t || t.length === 0) return !1;
				if (ie(e, t)) I.loadVariantPlaylist(le);
				else {
					let t = j(e);
					t >= 0 && I.setNextLevel(t), $e();
				}
				return !0;
			}
			let n = k(e, t);
			return n >= 0 ? I.setNextLevel(n) : $e(), !0;
		}
		Q(() => I.levels.value, (e) => {
			Qe || e.length === 0 || et() && (Qe = !0);
		}), Q(() => I.variants.value, (e) => {
			!Qe && e?.length && it(() => {
				Qe || et() && (Qe = !0);
			});
		}, { deep: !0 });
		let tt = J(u.resumePositionFor(o.media.id) ?? 0), G = J(!F.value && tt.value > 0), rt = null, at = J(!1), ct = J(8), lt, ut = J(null), dt = J(0), ft = J(!1), mt = J([]), gt = J(!1), _t = J(null);
		function vt(e, t) {
			ut.value = e, dt.value = t, mt.value = [], _t.value = null, ft.value = !0, wt(e, t);
		}
		let yt = null, bt = null, xt = null;
		function St() {
			let e = o.apiBase ?? "";
			return (bt === null || xt !== e) && (bt = new n({ baseUrl: e }), xt = e), bt;
		}
		async function wt(e, t) {
			yt?.abort(), yt = new AbortController(), gt.value = !0, _t.value = null;
			try {
				let n = await St().searchByMarker(e, t, 30, 20, yt.signal);
				mt.value = Array.isArray(n.items) ? n.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				_t.value = p("player.similarFailed"), mt.value = [];
			} finally {
				gt.value = !1;
			}
		}
		function Tt() {
			yt?.abort(), ft.value = !1, mt.value = [], _t.value = null, ut.value = null;
		}
		let Et = nt(ht, null), Dt = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, Ot = R(() => ut.value ? p(Dt[ut.value]) : p("player.similarMedia"));
		function kt(e) {
			Tt(), Et?.hasRoute("player") && Et.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let At = R(() => u.upNext);
		function jt() {
			F.value = Rr(o.streamUrl, o.media.path), Ae(), tt.value = u.resumePositionFor(o.media.id) ?? 0, G.value = !F.value && tt.value > 0, rt = null, Nn = !1, xn = !1, vn.value = [], _n.value = !1, Sn = !1, rn.value = -1, On = null, Qe = !1, Fe = !1, Yt(), Ht = !1, Gt = 0, Wt = 0, Ft(), at.value = !1, I.reset(), C.value && (C.value.currentTime = 0), F.value && Ye(tt.value), ze(o.media.id);
		}
		function Mt(e) {
			let t = C.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : rt = n, m.notifyTransportCommand("", "seek", { position: n });
		}
		function Nt() {
			Mt(tt.value), G.value = !1, C.value?.play()?.catch(() => {});
		}
		function Pt() {
			rt = null, Mt(0), u.clearResume(o.media.id), G.value = !1, C.value?.play()?.catch(() => {});
		}
		function Ft() {
			lt &&= (clearInterval(lt), void 0);
		}
		function It() {
			ct.value = 8, Ft(), lt = setInterval(() => {
				--ct.value, ct.value <= 0 && (Ft(), zt());
			}, 1e3);
		}
		function Lt() {
			Fe || (Fe = !0, Ne?.finish()), vr(), E.value = !0, u.upNext && (at.value = !0, d.autoplay && It());
		}
		function zt() {
			Ft(), at.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Bt() {
			Ft(), at.value = !1;
		}
		function Vt() {
			if (F.value) return;
			let e = C.value, t = Br(e) && (e?.currentTime ?? 0) === 0;
			(zr(e) || t) && (qt(), Yt(), F.value = !0, Ye(e?.currentTime ?? 0));
		}
		let Ht = !1, Ut = null, Wt = 0, Gt = 0;
		function qt() {
			if (Ht) return;
			Ht = !0;
			let e = o.media?.id;
			e != null && e !== "" && St().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Wr({ videoCodec: Oe.value })).catch(() => {});
		}
		function Jt() {
			if (Ut !== null || Ht || F.value) return;
			let e = C.value;
			e && (Wt = Date.now(), Gt = e.currentTime, Ut = setTimeout(() => {
				Ut = null;
				let e = C.value;
				e && !F.value && Gr(Date.now(), Wt, e.currentTime, Gt) && (qt(), F.value = !0, Ye(e.currentTime));
			}, Hr));
		}
		function Yt() {
			Ut !== null && (clearTimeout(Ut), Ut = null);
		}
		let Xt = J([]), Zt = J([]), Qt = J(-1), $t = J(!1), en = R(() => I.state.value === "ready" && I.audioTracks.value.length > 0), tn = R(() => I.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), nn = R(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), rn = J(-1), an = R(() => !en.value && !F.value && Zt.value.length === 0 && nn.value.length > 1), on = R(() => Zt.value.length > 0 ? !1 : I.state.value === "ready" ? !en.value && I.hasAudio.value : !F.value && !an.value && nn.value.length === 1), cn = R(() => en.value ? tn.value : an.value ? nn.value : Zt.value.length > 0 ? Zt.value : on.value ? [{
			index: 0,
			language: "",
			label: p("player.audioOriginal"),
			kind: "audio"
		}] : Zt.value), pn = R(() => {
			if (en.value) return I.currentAudioTrack.value;
			if (an.value) {
				if (rn.value >= 0) return rn.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return Zt.value.length === 0 && on.value ? 0 : Qt.value;
		}), mn = J(!1), hn = u.subtitleLang, gn = R(() => {
			let e = o.apiBase ?? "", t = F.value ? I.subtitleTracks.value : Za(e, o.playbackSubtitleTracks ?? []);
			if (vn.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = Za(e, vn.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), _n = J(!1), vn = J([]), yn = R(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(d.defaultSubtitleLang), t(d.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function bn(e) {
			vn.value.some((t) => t.url === e.url) || (vn.value = [...vn.value, e]);
		}
		let xn = !1, Sn = !1;
		function Cn() {
			if (xn) return;
			if (d.subtitlePreferenceSet) {
				xn = !0;
				return;
			}
			let e = gn.value.find((e) => e.default);
			if (!e) return;
			let t = Xt.value.find((t) => t.language === (e.language || e.label));
			t && (u.setSubtitle(t.language), hn = t.language, xn = !0);
		}
		function wn() {
			if (Sn) return;
			let e = d.defaultAudioLang;
			if (!e) return;
			let t = cn.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			if (n < 0) return;
			let r = pn.value;
			r >= 0 && r < t.length || (kn(n), Sn = !0);
		}
		let Tn = R(() => Xt.value.some((e) => e.language === u.subtitleLang));
		function En() {
			let e = C.value;
			Xt.value = De(e), Zt.value = Ee(e), Qt.value = Te(e), Cn(), wn();
		}
		function Dn() {
			if (Tn.value) hn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = hn && Xt.value.some((e) => e.language === hn) ? hn : Xt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let On = null;
		function kn(e) {
			if (!on.value) {
				if (en.value) I.setAudioTrack(e);
				else if (an.value) {
					if (e === pn.value) return;
					rn.value = e, On = e, F.value = !0, Ye(C.value?.currentTime ?? 0);
				} else Pe(C.value, e), Qt.value = e;
			}
		}
		Q(en, (e) => {
			if (!e || On === null) return;
			let t = On;
			On = null, t >= 0 && t < I.audioTracks.value.length && I.setAudioTrack(t);
		}), Q(gn, () => {
			it(() => En());
		}, { deep: !0 });
		let An = null, jn, Mn = R(() => {
			let e = [];
			o.media.year && e.push({ text: String(o.media.year) }), o.media.rating && e.push({
				text: o.media.rating,
				cert: !0
			}), o.media.runtime && e.push({ text: `${o.media.runtime}m` });
			let t = o.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), Nn = !1;
		function Pn() {
			if (!o.autoplay || Nn || G.value || We.value) return;
			let e = C.value;
			if (!e || !e.paused) return;
			Nn = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (u.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function Fn() {
			Pn();
		}
		function In() {
			o.prevEpisode && c("play-episode", o.prevEpisode);
		}
		function Ln() {
			o.nextEpisode && c("play-episode", o.nextEpisode);
		}
		function Rn() {
			let e = C.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function zn(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function Bn() {
			if (or !== null && (clearInterval(or), or = null), sr) {
				sr = !1;
				let e = C.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Jt(), m.notifyTransportCommand("", "play");
		}
		function Vn() {
			u.pause(), u.setMediaPositionState(), O.value = !1, m.notifyTransportCommand("", "pause");
		}
		function Hn() {
			O.value = !0, vr(), E.value = !0;
		}
		function Un() {
			O.value = !1, Sr();
		}
		function Wn() {
			let e = C.value;
			e && (Ut !== null && e.currentTime > Gt && Yt(), u.updateProgress(e.currentTime, e.duration, zn(e)), m.isInRoom && m.updateLocalPosition(e.currentTime));
		}
		function Gn() {
			let e = C.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, rt !== null && (e.currentTime = e.duration ? Math.min(e.duration, rt) : rt, rt = null), u.updateProgress(e.currentTime, e.duration, zn(e)), u.setMediaPositionState(), En());
		}
		function Kn() {
			let e = C.value;
			e && u.updateProgress(e.currentTime, e.duration, zn(e));
		}
		function qn() {
			let e = C.value;
			e && (!sr && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function Jn() {
			let e = C.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Yn() {
			u.setMediaPositionState();
		}
		function Xn() {
			u.setMediaPositionState();
		}
		function Zn(e) {
			let t = C.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, m.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Qn(e) {
			Zn(u.position + e);
		}
		function $n() {
			te.value = !0, Sr();
		}
		function er() {
			te.value = !1, Sr();
		}
		function nr(e) {
			let t = S.reduce((e, t, n) => Math.abs(t - u.rate) < Math.abs(S[e] - u.rate) ? n : e, 0), n = S[Math.min(S.length - 1, Math.max(0, t + e))];
			u.setRate(n);
		}
		function rr() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Zn(t.startMs / 1e3);
		}
		function ir() {
			if (!o.markers) return;
			let e = u.position, t = o.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
			t && Zn(t.startMs / 1e3);
		}
		function ar() {
			P.value?.toggleOpen();
		}
		let or = null, sr = !1;
		function cr() {
			let e = C.value;
			if (!e) {
				u.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), u.pause();
				return;
			}
			or !== null && (clearInterval(or), or = null), sr = !0;
			let t = .05;
			or = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (clearInterval(or), or = null, e.volume = 0, e.pause(), u.pause());
			}, 50);
		}
		be({
			playPause: Rn,
			seekBy: Qn,
			frameStep: (e) => {
				u.playing || Zn(u.position + e / 30);
			},
			volumeBy: (e) => u.setVolume(u.volume + e),
			toggleMute: lr,
			toggleFullscreen: dr,
			toggleCaptions: Dn,
			toggleTheater: ur,
			togglePip: pr,
			skipIntro: rr,
			skipOutro: ir,
			sleepTimer: ar,
			seekToPercent: (e) => Zn(e * u.duration),
			speedStep: nr,
			toggleHelp: () => {
				ne.value = !ne.value;
			},
			toggleQuality: () => {
				F.value ? (he.value = !he.value, me.value?.toggleMenu?.()) : xe.show({
					message: p("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ne.value && !$t.value && !mn.value && !Se.value && !_n.value && !ft.value && !_e.value });
		function lr() {
			u.toggleMute();
		}
		function ur() {
			M.value = !M.value, c("theater", M.value);
		}
		Q(() => u.muted, (e) => {
			let t = C.value;
			t && t.muted !== e && (t.muted = e);
		}), Q(() => u.volume, (e) => {
			let t = C.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), Q(() => u.rate, (e) => {
			let t = C.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), Q(() => u.lastCommand, (e) => {
			e && (e.type === "seekTo" ? Mt(e.value) : e.type === "seekBy" && Mt(u.position + e.value));
		});
		function dr() {
			if (typeof document > "u") return;
			if (!ce.value) {
				ur();
				return;
			}
			let e = w.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function fr() {
			ee.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function pr() {
			let e = C.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function mr() {
			ae.value = !0;
		}
		function hr() {
			ae.value = !1;
		}
		let gr = 0;
		function vr() {
			jn &&= (clearTimeout(jn), void 0);
		}
		function yr(e) {
			jn = setTimeout(br, e);
		}
		function br() {
			if (jn = void 0, !u.playing || te.value || O.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - gr;
			t < e ? yr(e - t) : E.value = !1;
		}
		function xr() {
			vr(), !u.playing || te.value || O.value || yr(o.idleTimeout ?? 3e3);
		}
		function Sr() {
			gr = Date.now(), E.value = !0, xr();
		}
		function Cr() {
			gr = Date.now(), E.value && jn !== void 0 || Sr();
		}
		function wr(e) {
			ge(e) && Sr();
		}
		let Tr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", Er = "data-phlix-prev-tabindex", Dr = "__phlix_no_tabindex__";
		function Or(e) {
			let t = w.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Tr) ? [n] : Array.from(n.querySelectorAll(Tr));
				for (let n of t) if (e) {
					let e = n.getAttribute(Er);
					e === null || e === Dr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(Er);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(Er, n.getAttribute("tabindex") ?? Dr), n.setAttribute("tabindex", "-1"));
			}
		}
		Q(E, (e) => {
			typeof document < "u" && (Or(e), !e && document.activeElement instanceof HTMLElement && w.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Q(() => u.playing, (e) => {
			e ? (G.value = !1, Bt(), xr()) : (vr(), O.value = !1, E.value = !0);
		}), Ct(C);
		let Ar = null;
		st(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), g.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", fr), document.addEventListener("keydown", wr), oe.value = document.pictureInPictureEnabled === !0, ce.value = document.fullscreenEnabled === !0), Ar = u.bindMediaSession({
				onPlay: () => void C.value?.play()?.catch(() => {}),
				onPause: () => C.value?.pause(),
				onSeek: (e) => Zn(e),
				onNext: () => zt(),
				onPrevious: () => In()
			}), An = C.value?.textTracks ?? null, An?.addEventListener?.("addtrack", En), An?.addEventListener?.("removetrack", En), En(), F.value && Ye(tt.value), ze(o.media.id);
		}), Q(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), jt();
		}), Q(() => o.media?.id, () => {
			g.hydrate(o.media);
		}), Q(() => m.currentSession, (e) => {
			e && (e.state === "playing" ? (C.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (C.value?.pause(), u.pause()), m.updateLocalPosition(u.position), Math.abs(m.driftAmount) > 2 && Mt(e.playbackPosition));
		});
		let jr = null;
		return Q(() => m.pendingPlayMedia, async (e) => {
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
				if (m.pendingPlayMedia !== e) return;
			}
			if (t) {
				u.setCurrent(t, {
					resetPosition: !0,
					streamUrl: o.streamUrlFor?.(t) ?? ""
				}), C.value?.play()?.catch(() => {}), u.play(), m.consumePendingPlayMedia(), jr = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			jr !== n && (jr = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), ot(() => {
			Ne?.reportFinal?.(), vr(), Ft(), I.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", fr), document.removeEventListener("keydown", wr)), Ar?.(), An?.removeEventListener?.("addtrack", En), An?.removeEventListener?.("removetrack", En), or !== null && (clearInterval(or), or = null), Re !== null && (clearTimeout(Re), Re = null), Yt();
		}), (t, n) => (q(), V("div", {
			ref_key: "containerRef",
			ref: w,
			class: K(["player", {
				"is-chrome-hidden": !E.value,
				"is-theater": M.value
			}]),
			"data-player-surface": "",
			onPointermove: Cr,
			onPointerdown: Sr,
			onFocusin: Sr
		}, [W(kr, {
			video: C.value,
			enabled: Z(d).atmosphere,
			playing: Z(u).playing,
			"reduced-motion": Z(d).effectiveReducedMotion,
			intensity: we.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), H("div", Qa, [
			H("video", {
				ref_key: "videoRef",
				ref: C,
				class: "player__video",
				src: He.value,
				poster: Z(i)(e.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: Bn,
				onPause: Vn,
				onTimeupdate: Wn,
				onLoadedmetadata: Gn,
				onCanplay: Fn,
				onWaiting: Hn,
				onStalled: Hn,
				onPlaying: Un,
				onProgress: Kn,
				onVolumechange: qn,
				onRatechange: Jn,
				onSeeked: Yn,
				onDurationchange: Xn,
				onEnded: Lt,
				onError: Vt,
				onEnterpictureinpicture: mr,
				onLeavepictureinpicture: hr,
				onClick: Rn
			}, [(q(!0), V(L, null, Y(gn.value, (e) => (q(), V("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, eo))), 128))], 40, $a),
			n[21] ||= H("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			n[22] ||= H("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			O.value ? (q(), V("div", to, [W(Ue, {
				size: 38,
				label: Z(p)("player.buffering")
			}, null, 8, ["label"]), H("span", no, X(Z(p)("player.buffering")), 1)])) : B("", !0),
			H("div", ro, [H("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": Z(p)("player.back"),
				onClick: n[0] ||= pt((e) => c("back"), ["stop"])
			}, [W(N, { name: "arrow-left" })], 8, io), H("div", ao, [
				H("p", oo, X(Z(p)("player.nowPlaying")), 1),
				H("h2", so, X(e.media.name), 1),
				H("div", co, [(q(!0), V(L, null, Y(Mn.value, (e, t) => (q(), V(L, { key: t }, [t > 0 && !e.cert ? (q(), V("span", lo, "·")) : B("", !0), H("span", { class: K({ player__cert: e.cert }) }, X(e.text), 3)], 64))), 128))])
			])]),
			We.value ? B("", !0) : (q(), V("div", uo, [
				E.value ? (q(), V("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(p)("player.seekBackward"),
					onClick: n[1] ||= pt((e) => Qn(-10), ["stop"])
				}, [W(N, { name: "rewind" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, fo)) : B("", !0),
				H("button", {
					type: "button",
					class: K(["player__bigplay", { "is-playing": Z(u).playing }]),
					"aria-label": Z(u).playing ? Z(p)("player.pause") : Z(p)("player.play"),
					onClick: pt(Rn, ["stop"])
				}, [W(N, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, po),
				E.value ? (q(), V("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(p)("player.seekForward"),
					onClick: n[2] ||= pt((e) => Qn(10), ["stop"])
				}, [W(N, { name: "forward" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, mo)) : B("", !0)
			])),
			W(fn, {
				video: C.value,
				language: Z(u).subtitleLang,
				"style-config": Z(d).captionStyle,
				lifted: E.value,
				"controls-root": T.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			We.value ? B("", !0) : (q(), V("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: T,
				class: "player__controls",
				onClick: n[10] ||= pt(() => {}, ["stop"])
			}, [
				W(pe, {
					position: D.value,
					duration: Z(u).duration,
					buffered: Z(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Ve.value,
					onSeek: Zn,
					onScrubStart: $n,
					onScrubEnd: er
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				Z(d).showMarkerTimeline && e.markers && e.markers.length > 0 ? (q(), z(ra, {
					key: 0,
					position: D.value,
					duration: Z(u).duration,
					markers: e.markers,
					onSeek: Zn,
					onSimilar: vt
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : B("", !0),
				H("div", ho, [
					e.prevEpisode ? (q(), V("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(p)("player.previousEpisode"),
						onClick: In
					}, [W(N, { name: "skip-back" })], 8, go)) : B("", !0),
					H("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": Z(u).playing ? Z(p)("player.pause") : Z(p)("player.play"),
						onClick: Rn
					}, [W(N, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, _o),
					e.nextEpisode ? (q(), V("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(p)("player.nextEpisode"),
						onClick: Ln
					}, [W(N, { name: "skip-forward" })], 8, vo)) : B("", !0),
					H("span", yo, [
						U(X(Z(fe)(D.value)), 1),
						n[19] ||= H("span", { class: "player__sep" }, " / ", -1),
						U(X(Z(fe)(Z(u).duration)), 1)
					]),
					n[20] ||= H("span", { class: "player__grow" }, null, -1),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__favorite", { "is-on": _.value }]),
						"aria-label": _.value ? Z(p)("itemActions.removeFavorite") : Z(p)("itemActions.addFavorite"),
						"aria-pressed": _.value ? "true" : "false",
						onClick: b
					}, [W(N, { name: _.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, bo),
					W(h, {
						level: v.value,
						onCycle: x
					}, null, 8, ["level"]),
					W(ln),
					W(un),
					W(dn, {
						ref_key: "qualityMenuRef",
						ref: me,
						open: he.value,
						"onUpdate:open": n[3] ||= (e) => he.value = e,
						levels: Z(I).levels.value,
						variants: Z(I).variants.value,
						"current-level": Z(I).currentLevel.value,
						"auto-enabled": Z(I).autoEnabled.value,
						"active-height": Z(I).activeLevelHeight.value,
						onSelect: Ze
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
						title: Z(p)("player.qualityDirectStream")
					}, X(Z(p)("player.directStream")), 9, xo)),
					W(tr, {
						open: $t.value,
						"onUpdate:open": n[4] ||= (e) => $t.value = e,
						tracks: Xt.value,
						"audio-tracks": cn.value,
						"active-audio": pn.value,
						onSelectAudio: kn,
						onAddSubtitles: n[5] ||= (e) => _n.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					W(Yi, {
						open: mn.value,
						"onUpdate:open": n[6] ||= (e) => mn.value = e,
						chapters: e.chapters ?? [],
						onSeek: Zn
					}, null, 8, ["open", "chapters"]),
					W(ca, {
						ref_key: "sleepTimerRef",
						ref: P,
						"on-expire": cr
					}, null, 512),
					W(La, {
						open: _e.value,
						"onUpdate:open": n[7] ||= (e) => _e.value = e,
						"api-base": e.apiBase ?? "",
						"media-url": e.streamUrl,
						"media-item-id": e.media.id,
						title: e.media.name,
						"duration-seconds": ye.value
					}, null, 8, [
						"open",
						"api-base",
						"media-url",
						"media-item-id",
						"title",
						"duration-seconds"
					]),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__syncplay", { "is-on": Z(m).isInRoom }]),
						"aria-label": Z(m).isInRoom ? Z(p)("syncplay.inRoom") : Z(p)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => Se.value = !0
					}, [W(N, { name: "user" })], 10, So),
					H("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(p)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[9] ||= (e) => ne.value = !0
					}, [W(N, { name: "info" })], 8, Co),
					oe.value ? (q(), V("button", {
						key: 3,
						type: "button",
						class: K(["player__iconbtn", { "is-on": ae.value }]),
						"aria-label": ae.value ? Z(p)("player.exitPip") : Z(p)("player.pip"),
						"aria-pressed": ae.value,
						onClick: pr
					}, [W(N, { name: "pip" })], 10, wo)) : B("", !0),
					H("button", {
						type: "button",
						class: K(["player__iconbtn", { "is-on": M.value }]),
						"aria-label": M.value ? Z(p)("player.exitTheater") : Z(p)("player.theater"),
						"aria-pressed": M.value,
						onClick: ur
					}, [W(N, { name: "theater" })], 10, To),
					ce.value ? (q(), V("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ee.value ? Z(p)("player.exitFullscreen") : Z(p)("player.fullscreen"),
						onClick: dr
					}, [W(N, { name: ee.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Eo)) : B("", !0)
				])
			], 512)),
			We.value ? B("", !0) : (q(), z(Ai, {
				key: 3,
				position: D.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Zn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			We.value ? B("", !0) : (q(), z(Ii, {
				key: 4,
				position: D.value,
				markers: e.markers,
				onSkip: Zn
			}, null, 8, ["position", "markers"])),
			G.value && !We.value ? (q(), z(Pr, {
				key: 5,
				seconds: tt.value,
				onResume: Nt,
				onRestart: Pt
			}, null, 8, ["seconds"])) : B("", !0),
			at.value && At.value && !We.value ? (q(), z(_i, {
				key: 6,
				media: At.value,
				remaining: ct.value,
				total: Z(8),
				counting: Z(d).autoplay,
				onPlayNow: zt,
				onCancel: Bt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : B("", !0),
			W(Be, {
				modelValue: ft.value,
				"onUpdate:modelValue": n[11] ||= (e) => ft.value = e,
				title: Ot.value,
				size: "lg",
				onClose: Tt
			}, {
				default: $(() => [H("div", Do, [gt.value ? (q(), V("div", Oo, [W(Ue, { label: Z(p)("player.similarSearching") }, null, 8, ["label"])])) : _t.value ? (q(), V("div", ko, [W(N, {
					name: "error",
					class: "similar-modal__state-icon"
				}), H("p", Ao, X(_t.value), 1)])) : !gt.value && mt.value.length === 0 ? (q(), V("div", jo, [
					W(N, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					H("p", Mo, X(Z(p)("player.similarEmpty")), 1),
					H("p", No, X(Z(p)("player.similarEmptyHint")), 1)
				])) : (q(), V("ul", Po, [(q(!0), V(L, null, Y(mt.value, (e) => (q(), V("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [H("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => kt(e)
				}, [H("span", Io, [e.poster_url ? (q(), V("img", {
					key: 0,
					src: Z(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Lo)) : (q(), V("span", Ro, [W(N, { name: "film" })]))]), H("span", zo, [H("span", Bo, X(e.name), 1), e.year ? (q(), V("span", Vo, [U(X(e.year) + " ", 1), e.runtime ? (q(), V("span", Ho, " · " + X(e.runtime) + "m", 1)) : B("", !0)])) : B("", !0)])], 8, Fo)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Ge.value ? (q(), z(ki, {
				key: 7,
				title: e.media.name,
				progress: Z(I).progress.value,
				onBack: n[12] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : B("", !0),
			Ke.value ? (q(), z(Ci, {
				key: 8,
				title: e.media.name,
				onBack: n[13] ||= (e) => c("back"),
				onRetry: Xe
			}, null, 8, ["title"])) : B("", !0),
			Z(m).isInRoom ? (q(), z(y, {
				key: 9,
				position: D.value,
				duration: Z(u).duration,
				"is-playing": Z(u).playing,
				onSeek: Zn,
				onPlay: n[14] ||= (e) => void C.value?.play()?.catch(() => {}),
				onPause: n[15] ||= (e) => void C.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : B("", !0),
			Z(m).isInRoom ? (q(), z(Ya, { key: 10 })) : B("", !0),
			W(Je, {
				modelValue: Se.value,
				"onUpdate:modelValue": n[16] ||= (e) => Se.value = e,
				onJoined: Ce
			}, null, 8, ["modelValue"]),
			W(sn, {
				open: ne.value,
				shortcuts: Z(A),
				onClose: n[17] ||= (e) => ne.value = !1
			}, null, 8, ["open", "shortcuts"]),
			W(_r, {
				open: _n.value,
				"onUpdate:open": n[18] ||= (e) => _n.value = e,
				"media-id": e.media.id,
				"api-base": e.apiBase ?? "",
				"preferred-langs": yn.value,
				onAdded: bn
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-0973e3a4"]]), Wo = "blur(3px) saturate(1.35)";
async function Go(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = Wo), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var Ko = { class: "player-page__stage" }, qo = ["aria-label"], Jo = { class: "player-page__blocking-error" }, Yo = /*#__PURE__*/ P(/* @__PURE__ */ G({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: h } = s(), g = i(), _ = gt(), v = _t(), { t: y } = a(), b = nt("phlixConfig", null), x = l(), S = f(), C = O(), w = J(null), T = J(""), E = J(null), D = J([]), ee = J(null), re = J(null), k = J([]), ie = J([]), A = J(!0), j = J(null), M = J(!1), ae = J(null), oe = J(!1), se = J(null), ce = J(null), le = R(() => String(_.params.id ?? ""));
		et(() => w.value?.name);
		let ue = R(() => h(w.value?.poster_url) || ""), N = J(null);
		Q(ue, (e) => {
			if (N.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			Go(e, document, t).then((t) => {
				ue.value === e && (N.value = t);
			});
		}, { immediate: !0 });
		let P = R(() => {
			let e = N.value ?? ue.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), de = null, fe = !1, pe = !1, me = 0;
		function he(e) {
			return fe || e.generation !== me;
		}
		function ge(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function _e(e) {
			let t = g.value || u.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function ve(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function ye(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function be(e, t, n) {
			let r = () => he(n), i = t.genres?.[0];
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
				if (r() || ge(e)) return;
				x.setQueue([]);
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
			se.value = Ze(e, t), ce.value = Qe(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && x.setQueue(r);
		}
		function we(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Te(e, t, n) {
			if (se.value = null, ce.value = null, !ye(t)) return;
			let r = we(t.id);
			if (r) {
				Ce(r, t.id);
				return;
			}
			let i = () => he(n);
			try {
				let r = await Se(e, t, n.controller?.signal);
				if (i()) return;
				let a = await xe(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Xe(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => xe(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = Ye(a);
				s.length && o.set(r.id, s), Ce(s, t.id);
			} catch (e) {
				if (i() || ge(e)) return;
				se.value = null, ce.value = null;
			}
		}
		async function F() {
			let t = le.value;
			de?.abort(), de = typeof AbortController < "u" ? new AbortController() : null, me += 1;
			let r = {
				generation: me,
				controller: de
			};
			if (pe = !1, A.value = !0, j.value = null, D.value = [], ee.value = null, re.value = null, k.value = [], ie.value = [], se.value = null, ce.value = null, x.hideMiniPlayer(), !t) {
				j.value = y("common.missingMediaId"), A.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				he(r) || (D.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ee.value = ve(e?.intro_marker), re.value = ve(e?.outro_marker), k.value = Kr(e?.audio_tracks), ie.value = At(e?.subtitle_tracks));
			}).catch(() => null);
			let a = p(t), o = Date.now();
			if (a && m(a, o)) {
				Ee(i, a.item, r);
				return;
			}
			let s;
			try {
				s = (await i.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, r.controller?.signal)).item;
			} catch (t) {
				if (he(r) || ge(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = ne(t.body, b?.locale);
					if (e !== null) {
						ae.value = e, oe.value = !0, A.value = !1;
						return;
					}
				}
				if (a) {
					Ee(i, a.item, r);
					return;
				}
				j.value = te(t, b?.locale), A.value = !1;
				return;
			}
			if (!he(r)) {
				if (s) d(t, s, o), Ee(i, s, r);
				else {
					if (a) {
						Ee(i, a.item, r);
						return;
					}
					j.value = y("player.transcodeBodyUntitled"), A.value = !1;
				}
			}
		}
		async function Ee(e, t, n) {
			w.value = t, S.hydrate(t), T.value = _e(t), A.value = !1, ye(t) && (await Te(e, t, n), he(n) || ce.value) || be(e, t, n);
		}
		function De(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !Vr(t) || pe || fe) return;
			pe = !0, e.stopPropagation();
			let r = le.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (fe || le.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					T.value = _e(e.item);
				} catch {
					if (await it(), fe) return;
					let e = E.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		st(() => {
			F(), E.value?.addEventListener("error", De, !0);
		}), Q(le, F), mt(() => {
			x.current && x.streamUrl && x.showMiniPlayer();
		}), ot(() => {
			fe = !0, E.value?.removeEventListener("error", De, !0), de?.abort(), de = null, C.reset();
		});
		function Oe() {
			v?.back();
		}
		function ke(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ae(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function je(e) {
			M.value = e, C.setTheaterActive(e);
		}
		function Me() {
			oe.value = !1, Oe();
		}
		return (e, t) => (q(), V("div", {
			ref_key: "pageEl",
			ref: E,
			class: K(["player-page", { "is-theater": M.value }])
		}, [
			P.value && !A.value && !j.value ? (q(), V("div", {
				key: 0,
				class: K(["player-page__ambient", { "is-preblurred": N.value }]),
				style: at(P.value),
				"aria-hidden": "true"
			}, null, 6)) : B("", !0),
			H("div", Ko, [A.value ? (q(), V("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": Z(y)("common.loading")
			}, [W($e, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, qo)) : j.value ? (q(), z(Ge, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: Z(y)("player.transcodeHeading"),
				description: j.value
			}, {
				actions: $(() => [W(Ve, {
					variant: "solid",
					onClick: F
				}, {
					default: $(() => [U(X(Z(y)("common.retry")), 1)]),
					_: 1
				}), W(Ve, {
					variant: "ghost",
					onClick: Oe
				}, {
					default: $(() => [U(X(Z(y)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : w.value ? (q(), z(Uo, {
				key: 2,
				media: w.value,
				"stream-url": T.value,
				"stream-url-for": _e,
				"api-base": Z(u),
				chapters: D.value,
				"intro-marker": ee.value,
				"outro-marker": re.value,
				"playback-audio-tracks": k.value,
				"playback-subtitle-tracks": ie.value,
				"prev-episode": se.value,
				"next-episode": ce.value,
				autoplay: !0,
				onBack: Oe,
				onPlayNext: ke,
				onPlayEpisode: Ae,
				onTheater: je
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
			W(Be, {
				modelValue: oe.value,
				"onUpdate:modelValue": t[0] ||= (e) => oe.value = e,
				title: Z(y)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: $(() => [W(Ve, {
					variant: "solid",
					onClick: Me
				}, {
					default: $(() => [U(X(Z(y)("player.goBack")), 1)]),
					_: 1
				})]),
				default: $(() => [H("p", Jo, X(ae.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { Yo as default };

//# sourceMappingURL=PlayerPage-65bq8m-D.js.map