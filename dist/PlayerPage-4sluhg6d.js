import { M as e, o as t, t as n } from "./client-BnjOmKxh.js";
import { n as r, r as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { r as o, t as s } from "./useImageSrc-CSM61b-l.js";
import { n as c } from "./media-query-D7hrCu8r.js";
import { a as l, t as u } from "./usePlayerStore-Ds65t_a3.js";
import { n as d, t as f } from "./ThumbRating-D-IBAWD_.js";
import { n as p, r as m, t as h } from "./SyncPlayControls-qheC41Ku.js";
import { n as g, r as _ } from "./playerErrors-BxWqtdfu.js";
import { a as v } from "./usePreferencesStore-C5XByv3M.js";
import { t as y } from "./useToastStore-C4gUSEOn.js";
import { d as b, f as x } from "./messages-Ca6dwCDv.js";
import { n as S, r as C, t as w } from "./Scrubber-BGaUCc0q.js";
import { t as T } from "./IconButton-V5CNsbhk.js";
import { i as E } from "./useFocusTrap-BqEcSVwv.js";
import { i as ee, n as te, o as ne, r as D, s as re, t as O } from "./shortcuts-CF1at6o3.js";
import { t as k } from "./Slider-Qa4DyZ-W.js";
import { t as ie } from "./Select-CP6rhuYs.js";
import { _ as A, a as ae, c as j, d as oe, f as se, g as M, h as ce, i as le, l as N, m as ue, n as de, o as fe, p as P, r as pe, s as me, t as he, u as ge, v as _e } from "./captions-Bp3qdmWO.js";
import { t as ve } from "./Modal-DLTjSKBY.js";
import { t as ye } from "./Button-Cw7aBDq5.js";
import { t as be } from "./Chip-35-nqvHE.js";
import { t as xe } from "./Spinner-Ddx9twB8.js";
import { t as Se } from "./Badge-DFbUExY4.js";
import { t as Ce } from "./EmptyState-Cz57Fqfn.js";
import { t as we } from "./useSyncPlayStore-Gz_oPn74.js";
import { t as Te } from "./SyncPlayModal-B-w_B0j0.js";
import { n as F, o as Ee, r as De, t as Oe } from "./episode-order-DBEVgrOE.js";
import { t as ke } from "./Skeleton-D_aTkTGr.js";
import { i as Ae } from "./usePageTitle-j6j9gAmo.js";
import { n as je, r as Me, t as Ne } from "./useMediaItemCache-Dlmfchnm.js";
import { Fragment as I, Transition as L, computed as R, createBlock as z, createCommentVNode as B, createElementBlock as V, createElementVNode as H, createTextVNode as U, createVNode as W, defineComponent as G, inject as Pe, mergeModels as Fe, nextTick as Ie, normalizeClass as K, normalizeStyle as Le, onBeforeUnmount as Re, onMounted as ze, onScopeDispose as Be, openBlock as q, ref as J, renderList as Y, shallowRef as Ve, toDisplayString as X, toRef as He, unref as Z, useModel as Ue, watch as Q, withCtx as $, withKeys as We, withModifiers as Ge } from "vue";
import { onBeforeRouteLeave as Ke, routerKey as qe, useRoute as Je, useRouter as Ye } from "vue-router";
// src/composables/useLoudnessNormalization.ts
var Xe = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function Ze(e) {
	return e ? {
		mode: "client-compressor",
		source: "preferences",
		...Xe
	} : null;
}
function Qe(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function $e() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function et(e, t, n) {
	let r = n ?? $e();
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
function tt(e) {
	let t = v(), n = Ve("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!Qe(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = Ze(!0);
				if (t === null) return;
				if (r = et(e, t), r === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return Q([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), Be(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
// src/components/player/transcode.ts
var nt = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function rt(e, t) {
	return typeof e == "string" && nt.has(e) ? e : t;
}
var it = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function at(e, t = "") {
	return typeof e == "string" ? e : t;
}
function ot(e) {
	return e === !0 || e === "true" || e === 1;
}
function st(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function ct(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = at(e.url ?? e.src);
		r !== "" && t.push({
			index: st(e.index),
			language: at(e.language ?? e.lang ?? e.srclang),
			label: at(e.label),
			default: ot(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function lt(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = st(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: at(e.id),
			label: at(e.label),
			height: r,
			width: st(e.width),
			bitrate: st(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function ut(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var dt = .7, ft = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], pt = 1e7, mt = "mobile-low";
function ht(e) {
	if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * dt;
}
function gt(e) {
	let t = ht(e);
	if (t === void 0 || t >= pt) return;
	let n = mt;
	for (let [e, r] of ft) r <= t && (n = e);
	return n;
}
function _t(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function vt(e) {
	let t = e ?? {};
	return {
		jobId: at(t.job_id ?? t.jobId),
		masterUrl: at(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: rt(t.status, "running"),
		reused: ot(t.reused),
		subtitles: ct(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: lt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function yt(e) {
	let t = e ?? {};
	return {
		jobId: at(t.job_id ?? t.jobId),
		status: rt(t.status, "running"),
		playlistReady: ot(t.playlist_ready ?? t.playlistReady),
		progress: st(t.progress),
		masterUrl: at(t.master_url ?? t.masterUrl),
		subtitles: ct(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: lt(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function bt(e) {
	return e.playlistReady || e.status === "completed";
}
function xt(e) {
	return it.has(e);
}
function St(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var Ct = "_master.m3u8";
function wt(e) {
	let t = J("idle"), r = J(0), i = J([]), a = J([]), o = J(-1), s = J(!0), c = J(null), u = J(null), d = J([]), f = J(-1), p = J(!1), h = J(null), g = J(null);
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
			...e.url ? { url: St(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: St(n, e.playlistUrl) } : {}
		}));
		oe = r, u.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		i.value = t.map((e) => ({
			...e,
			url: St(n, e.url)
		}));
	}
	let w = e.attach ?? m, T = e.pollIntervalMs ?? 1e3, E = e.maxWaitMs ?? 12e4, ee = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), te = Math.max(1, Math.ceil(E / Math.max(1, T))), ne = Math.max(1, e.maxConsecutivePollFailures ?? 3), D = Math.max(1, e.pollRetryBackoffMs ?? 500), re = e.getToken ?? Tt, O = e.probeRungPlaylist ?? ((e) => kt(e, re)), k = null, ie = null, A = null, ae = null, j = !1, oe = [], se = 0, M = null, ce = 0;
	function le() {
		return e.client ?? new n({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	async function N(n, a, o, s) {
		pe(), j = !1;
		let c = ++ce, u = () => j || c !== ce;
		M = new AbortController(), t.value = "preparing", r.value = 0, i.value = [], v();
		try {
			let i = le(), c = vt(await i.post(ut(a, o), void 0, M.signal));
			if (u()) return;
			if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
			C(c.subtitles), S(c.variants), h.value = c.jobId, g.value = St(e.apiBase(), c.masterUrl);
			let d = c.status === "completed", f = 0;
			for (let e = 0; !d && e < te; e++) {
				let e;
				try {
					e = await i.get(_t(c.jobId), void 0, M.signal);
				} catch {
					if (u()) return;
					if (f += 1, f >= ne) throw Error(`transcode status poll failed ${f} times in a row`);
					if (await ee(D * 2 ** (f - 1)), u()) return;
					continue;
				}
				if (u()) return;
				let t = yt(e);
				if (f = 0, r.value = t.progress, C(t.subtitles), S(t.variants), xt(t.status)) throw Error(`transcode ${t.status}`);
				if (bt(t)) {
					d = !0;
					break;
				}
				if (await ee(T), u()) return;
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
	function ue(e) {
		k && (k.setCurrentLevel(e === "auto" ? -1 : e), _());
	}
	function de(e) {
		k && (k.setNextLevel(e === "auto" ? -1 : e), _());
	}
	function fe(e) {
		k && (k.setAudioTrack(e), y());
	}
	function P(e) {
		if (!k || !g.value) return;
		let t = oe.find((t) => t.id === e), n = t?.playlistUrl ?? Dt(g.value, e), r = t?.url ?? Ot(g.value, e), i = ++se;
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
	function pe() {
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
		oe = [], h.value = null, g.value = null;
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
		setLevel: ue,
		setNextLevel: de,
		setAudioTrack: fe,
		jobId: h,
		masterUrl: g,
		loadVariantPlaylist: P,
		start: N,
		cleanup: pe,
		reset: me
	};
}
function Tt() {
	try {
		return t().getAccessToken();
	} catch {
		return null;
	}
}
function Et(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
function Dt(e, t) {
	let [n, r] = Et(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}${Ct}${r}`;
}
function Ot(e, t) {
	let [n, r] = Et(e);
	return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
}
async function kt(e, t) {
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
var At = ["aria-label"], jt = { class: "shortcuts__head" }, Mt = { class: "shortcuts__title" }, Nt = { class: "shortcuts__grid" }, Pt = { class: "shortcuts__keys" }, Ft = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, It = {
	key: 1,
	class: "shortcuts__key"
}, Lt = { class: "shortcuts__label" }, Rt = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => D }
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: i } = a(), o = J(null);
		return E(o, He(n, "open"), {
			lockScroll: !1,
			onEscape: () => (r("close"), !0)
		}), (t, n) => e.open ? (q(), V("div", {
			key: 0,
			class: "shortcuts",
			onClick: n[1] ||= Ge((e) => r("close"), ["self"])
		}, [H("div", {
			ref_key: "panelEl",
			ref: o,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [H("div", jt, [H("h3", Mt, X(Z(i)("player.keyboard")), 1), W(T, {
			name: "x",
			label: Z(i)("common.close"),
			size: "sm",
			onClick: n[0] ||= (e) => r("close")
		}, null, 8, ["label"])]), H("ul", Nt, [(q(!0), V(I, null, Y(e.shortcuts, (e) => (q(), V("li", {
			key: e.id,
			class: "shortcuts__row"
		}, [H("span", Pt, [(q(!0), V(I, null, Y(e.keys, (e, t) => (q(), V(I, { key: t }, [e === "–" ? (q(), V("span", Ft, "–")) : (q(), V("kbd", It, [Z(O)[e] ? (q(), z(b, {
			key: 0,
			name: Z(O)[e],
			label: Z(te)[e] ?? e
		}, null, 8, ["name", "label"])) : (q(), V(I, { key: 1 }, [U(X(e), 1)], 64))]))], 64))), 128))]), H("span", Lt, X(e.label), 1)]))), 128))])], 8, At)])) : B("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), zt = { class: "volume" }, Bt = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "VolumeControl",
	setup(e) {
		let t = l(), n = v(), { t: r } = a(), i = R(() => t.muted ? 0 : t.volume), o = R(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function s(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return Q(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (q(), V("div", zt, [W(T, {
			name: o.value,
			label: Z(t).muted ? Z(r)("player.unmute") : Z(r)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => Z(t).toggleMute()
		}, null, 8, ["name", "label"]), W(k, {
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
}), [["__scopeId", "data-v-e76a3b82"]]), Vt = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		return (e, t) => (q(), z(ie, {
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
}), [["__scopeId", "data-v-4530b308"]]), Ht = "auto", Ut = "original";
function Wt(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function Gt(e) {
	return e >= 2160 ? "4K" : Wt(e);
}
function Kt(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = Wt(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: Gt(r.height)
		}));
	}
	return n;
}
function qt(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) Wt(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function Jt(e, t) {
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
function Yt(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function Xt(e, t) {
	let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
	return !!n && Jt(e, n) >= 0;
}
function Zt(e, t) {
	if (t < 0) return Ht;
	let n = e.find((e) => e.index === t);
	return n ? Wt(n.height) : Ht;
}
// src/components/player/QualityMenu.vue
var Qt = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		let r = e, i = Ue(e, "open"), o = J(null);
		function s() {
			o.value?.toggleMenu();
		}
		let c = n, u = l(), d = v(), { t: f } = a(), p = R(() => Kt(r.levels)), m = R(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!r.variants) return [];
			let n = p.value.length >= 2;
			for (let i of [...r.variants].sort((e, t) => t.height - e.height)) {
				let a = Wt(i.height);
				e.has(a) || n && qt(r.levels, a) < 0 || (e.add(a), t.push({
					value: a,
					label: Gt(i.height)
				}));
			}
			return t;
		}), h = R(() => p.value.length >= 2 ? p.value : m.value), g = R(() => r.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = R(() => Jt(r.levels, g.value)), y = R(() => g.value && _.value >= 0 ? {
			value: Ut,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), b = R(() => h.value.length >= 2), x = R(() => r.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: Gt(r.activeHeight) })), S = R(() => [
			{
				value: Ht,
				label: x.value
			},
			...y.value ? [y.value] : [],
			...h.value
		]), C = R(() => r.autoEnabled ? Ht : y.value && r.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? Ut : Zt(r.levels, r.currentLevel));
		function w(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, c("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : qt(r.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? c("select", n) : c("select", t);
		}
		return t({ toggleMenu: s }), (e, t) => b.value || i.value ? (q(), z(ie, {
			key: 0,
			ref_key: "selectRef",
			ref: o,
			class: "quality-menu",
			tone: "glass",
			"model-value": C.value,
			options: S.value,
			label: Z(f)("player.quality"),
			open: i.value,
			"onUpdate:open": t[0] ||= (e) => i.value = e,
			"onUpdate:modelValue": w
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : B("", !0);
	}
}), [["__scopeId", "data-v-58498bdd"]]), $t = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		Q(() => n.controlsRoot, p, { immediate: !0 }), Re(f);
		let m = null, h = null, g = null;
		function _() {
			if (!m) return [];
			if (i.value === 0) return ue(m);
			let e = m.cues;
			if (!e || typeof e.length != "number") return ue(m);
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
			let e = M(n.video, n.language);
			if (e) {
				if (m = e, e.addEventListener("cuechange", S), a.value = _(), !a.value.length) {
					let t = E(n.video, e);
					t && t.readyState !== 2 && (h = t, t.addEventListener("load", S));
				}
				w(), x();
			} else a.value = [];
		}
		return Q(() => [n.video, n.language], ee, { immediate: !0 }), Q(i, x), Re(T), t({ lines: a }), (t, n) => a.value.length ? (q(), V("div", {
			key: 0,
			class: K(["player__captions", { "is-lifted": e.lifted }]),
			style: Le(c.value)
		}, [(q(!0), V(I, null, Y(a.value, (e, t) => (q(), V("p", {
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
], _n = { class: "capmenu__check" }, vn = { class: "capmenu__optlabel" }, yn = { class: "capmenu__field" }, bn = { class: "capmenu__fieldlabel" }, xn = ["aria-label"], Sn = ["aria-label"], Cn = { class: "capmenu__stepvalue" }, wn = ["aria-label"], Tn = ["aria-label", "disabled"], En = { class: "capmenu__field" }, Dn = { class: "capmenu__fieldlabel" }, On = ["aria-label"], kn = ["aria-label"], An = { class: "capmenu__stepvalue" }, jn = ["aria-label"], Mn = ["aria-label", "disabled"], Nn = { class: "capmenu__title capmenu__title--sub" }, Pn = { class: "capmenu__style" }, Fn = { class: "capmenu__field" }, In = { class: "capmenu__fieldlabel" }, Ln = { class: "capmenu__field" }, Rn = { class: "capmenu__fieldlabel" }, zn = { class: "capmenu__field" }, Bn = { class: "capmenu__fieldlabel" }, Vn = { class: "capmenu__field" }, Hn = { class: "capmenu__fieldlabel" }, Un = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		let n = e, r = t, i = l(), o = v(), { t: s } = a(), c = Pe("phlixConfig", null), d = R(() => c?.locale ?? null), f = R(() => P(le, s)), p = R(() => P(de, s)), m = R(() => P(he, s)), h = R(() => P(pe, s)), g = J(null), _ = J(null), y = R(() => i.subtitleLang), x = R(() => n.tracks.some((e) => _e(e) === y.value)), S = R(() => x.value ? "captions" : "captions-off"), C = R(() => x.value ? n.tracks.findIndex((e) => _e(e) === y.value) + 1 : 0), w = R(() => n.activeAudio >= 0 ? n.activeAudio : 0);
		function ee(e) {
			r("update:open", e);
		}
		function te() {
			ee(!1);
		}
		function ne(e) {
			i.setSubtitle(e), o.defaultSubtitleLang = e, o.subtitlePreferenceSet = !0;
		}
		function D(e) {
			r("select-audio", e);
		}
		function re() {
			r("add-subtitles"), te();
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
		function k(e) {
			let t = O(e, n.tracks.length + 1, C.value);
			t !== null && ne(t === 0 ? null : _e(n.tracks[t - 1]));
		}
		function ae(e) {
			let t = O(e, n.audioTracks.length, w.value);
			t !== null && D(n.audioTracks[t].index);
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
		function N(e) {
			i.setAudioOffset(i.audioOffset + e * u);
		}
		function ue() {
			i.setSubtitleOffset(0);
		}
		function fe() {
			i.setAudioOffset(0);
		}
		function me(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		E(_, He(n, "open"), {
			lockScroll: !1,
			onEscape: () => (te(), !0)
		});
		function ge(e) {
			g.value && !g.value.contains(e.target) && te();
		}
		return Q(() => n.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ge, !0) : document.removeEventListener("pointerdown", ge, !0));
		}, { immediate: !0 }), Re(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ge, !0);
		}), (t, n) => (q(), V("div", {
			ref_key: "rootEl",
			ref: g,
			class: "capmenu"
		}, [H("button", {
			type: "button",
			class: K(["capmenu__btn", { "is-active": x.value }]),
			"aria-label": x.value ? Z(s)("player.captionsOn") : Z(s)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": e.open,
			onClick: n[0] ||= (t) => ee(!e.open)
		}, [W(b, { name: S.value }, null, 8, ["name"])], 10, en), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(s)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			H("div", nn, [H("h3", rn, X(Z(s)("player.subtitles")), 1), W(T, {
				name: "x",
				label: Z(s)("common.close"),
				size: "sm",
				onClick: te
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
				"aria-checked": !x.value,
				tabindex: C.value === 0 ? 0 : -1,
				onClick: n[1] ||= (e) => ne(null)
			}, [H("span", sn, [x.value ? B("", !0) : (q(), z(b, {
				key: 0,
				name: "check"
			}))]), H("span", cn, X(Z(s)("player.off")), 1)], 8, on), (q(!0), V(I, null, Y(e.tracks, (e, t) => (q(), V("button", {
				key: Z(_e)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": y.value === Z(_e)(e),
				tabindex: C.value === t + 1 ? 0 : -1,
				onClick: (t) => ne(Z(_e)(e))
			}, [H("span", un, [y.value === Z(_e)(e) ? (q(), z(b, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", dn, X(Z(A)(e, Z(s), d.value)), 1)], 8, ln))), 128))], 40, an),
			H("button", {
				type: "button",
				class: "capmenu__add",
				onClick: re
			}, [H("span", fn, [W(b, { name: "plus" })]), H("span", pn, X(Z(s)("player.addSubtitles")), 1)]),
			e.audioTracks.length > 0 ? (q(), V(I, { key: 0 }, [H("h3", mn, X(Z(s)("player.audio")), 1), H("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": Z(s)("player.audioTrack"),
				onKeydown: ae
			}, [(q(!0), V(I, null, Y(e.audioTracks, (t) => (q(), V("button", {
				key: t.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": e.activeAudio === t.index,
				tabindex: w.value === t.index ? 0 : -1,
				onClick: (e) => D(t.index)
			}, [H("span", _n, [e.activeAudio === t.index ? (q(), z(b, {
				key: 0,
				name: "check"
			})) : B("", !0)]), H("span", vn, X(Z(A)(t, Z(s), d.value)), 1)], 8, gn))), 128))], 40, hn)], 64)) : B("", !0),
			H("div", yn, [H("span", bn, X(Z(s)("player.subtitleDelay")), 1), H("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": Z(s)("player.subtitleDelay")
			}, [
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayDecrease"),
					onClick: n[2] ||= (e) => ce(-1)
				}, "−", 8, Sn),
				H("span", Cn, X(Z(s)("player.delayValue", { offset: me(Z(i).subtitleOffset) })), 1),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": Z(s)("player.delayIncrease"),
					onClick: n[3] ||= (e) => ce(1)
				}, "+", 8, wn),
				H("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": Z(s)("player.delayReset"),
					disabled: Z(i).subtitleOffset === 0,
					onClick: n[4] ||= (e) => ue()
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
				H("span", An, X(Z(s)("player.delayValue", { offset: me(Z(i).audioOffset) })), 1),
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
					onClick: n[7] ||= (e) => fe()
				}, "↺", 8, Mn)
			], 8, On)]),
			H("h3", Nn, X(Z(s)("player.captionStyle")), 1),
			H("div", Pn, [
				H("div", Fn, [H("span", In, X(Z(s)("player.size")), 1), W(ie, {
					"model-value": Z(o).captionStyle.size,
					options: f.value,
					label: Z(s)("player.captionSize"),
					"onUpdate:modelValue": j
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Ln, [H("span", Rn, X(Z(s)("player.color")), 1), W(ie, {
					"model-value": Z(o).captionStyle.textColor,
					options: p.value,
					label: Z(s)("player.captionColor"),
					"onUpdate:modelValue": oe
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", zn, [H("span", Bn, X(Z(s)("player.background")), 1), W(ie, {
					"model-value": Z(o).captionStyle.background,
					options: m.value,
					label: Z(s)("player.captionBackground"),
					"onUpdate:modelValue": se
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				H("div", Vn, [H("span", Hn, X(Z(s)("player.edge")), 1), W(ie, {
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
}, ar = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		let i = t, o = r, { t: s } = a(), c = y(), l = Pe("phlixConfig", null), u = R(() => l?.locale ?? null), d = [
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
		let g = J(!1), _ = J(!1), v = J([]), x = J(/* @__PURE__ */ new Set()), S = J(/* @__PURE__ */ new Set());
		function C(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let w = R(() => [...v.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), T = R(() => p.value.size > 0 && !g.value);
		function E() {
			return i.client ?? new n({ baseUrl: i.apiBase ?? "" });
		}
		async function ee() {
			if (T.value) {
				g.value = !0, _.value = !0;
				try {
					v.value = await E().searchSubtitles(i.mediaId, [...p.value]);
				} catch {
					v.value = [], c.error(s("player.subtitleSearchError"));
				} finally {
					g.value = !1;
				}
			}
		}
		function te() {
			o("update:open", !1);
		}
		function ne(t) {
			if (t instanceof e) {
				if (t.status === 429) {
					let e = t.body && typeof t.body == "object" ? t.body : {}, n = typeof e.downloadsRemaining == "number" ? e.downloadsRemaining : null, r = typeof e.resetTimeUtc == "string" ? e.resetTimeUtc : null;
					r ? c.warning(s("player.subtitleQuotaReset", { time: D(r) })) : n === null ? c.warning(s("player.subtitleQuota")) : c.warning(s("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (t.status === 404) {
					c.error(s("player.subtitleAddNotFound"));
					return;
				}
			}
			c.error(s("player.subtitleAddError"));
		}
		function D(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function re(e) {
			let t = C(e);
			if (x.value.has(t) || S.value.has(t)) return;
			let n = new Set(x.value);
			n.add(t), x.value = n;
			try {
				let n = ct([(await E().downloadSubtitle(i.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(S.value);
				r.add(t), S.value = r;
				let a = ge(e.language, u.value);
				c.success(a ? s("player.subtitleAdded", { language: a }) : s("player.subtitleAddedGeneric")), n && o("added", n);
			} catch (e) {
				ne(e);
			} finally {
				let e = new Set(x.value);
				e.delete(t), x.value = e;
			}
		}
		return Q(() => i.open, (e) => {
			e && (m(), v.value = [], _.value = !1, g.value = !1, x.value = /* @__PURE__ */ new Set(), S.value = /* @__PURE__ */ new Set());
		}, { immediate: !0 }), (e, n) => (q(), z(ve, {
			"model-value": t.open,
			title: Z(s)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": n[0] ||= (e) => o("update:open", e)
		}, {
			footer: $(() => [W(ye, {
				variant: "ghost",
				onClick: te
			}, {
				default: $(() => [U(X(Z(s)("common.close")), 1)]),
				_: 1
			})]),
			default: $(() => [H("div", Wn, [
				H("fieldset", Gn, [H("legend", Kn, X(Z(s)("player.subtitleSearchLanguages")), 1), H("div", qn, [(q(!0), V(I, null, Y(f.value, (e) => (q(), z(be, {
					key: e,
					selected: p.value.has(e),
					size: "md",
					"aria-label": Z(ge)(e, u.value),
					"onUpdate:selected": (t) => h(e)
				}, {
					default: $(() => [U(X(Z(ge)(e, u.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				H("div", Jn, [W(ye, {
					variant: "solid",
					"left-icon": "search",
					loading: g.value,
					disabled: !T.value,
					onClick: ee
				}, {
					default: $(() => [U(X(Z(s)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				g.value ? (q(), V("div", Yn, [W(xe, { label: Z(s)("player.subtitleSearching") }, null, 8, ["label"]), H("span", null, X(Z(s)("player.subtitleSearching")), 1)])) : _.value && w.value.length === 0 ? (q(), z(Ce, {
					key: 1,
					icon: "captions",
					title: Z(s)("player.subtitleSearchEmpty"),
					description: Z(s)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : _.value ? (q(), V("ul", Zn, [(q(!0), V(I, null, Y(w.value, (e) => (q(), V("li", {
					key: C(e),
					class: "subsearch__item"
				}, [H("div", Qn, [H("p", $n, X(e.releaseName || e.provider), 1), H("div", er, [
					W(Se, {
						tone: "neutral",
						size: "sm"
					}, {
						default: $(() => [U(X(Z(ge)(e.language, u.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (q(), z(Se, {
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
					}, [W(b, { name: "star" }), U(" " + X(e.rating), 1)], 8, nr)) : B("", !0),
					e.downloadCount > 0 ? (q(), V("span", rr, X(Z(s)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : B("", !0),
					e.fps ? (q(), V("span", ir, X(Z(s)("player.subtitleFps", { fps: e.fps })), 1)) : B("", !0)
				])]), W(ye, {
					variant: "outline",
					size: "sm",
					"left-icon": S.value.has(C(e)) ? "check" : "plus",
					loading: x.value.has(C(e)),
					disabled: x.value.has(C(e)) || S.value.has(C(e)),
					"aria-label": Z(s)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => re(e)
				}, {
					default: $(() => [U(X(x.value.has(C(e)) ? Z(s)("player.subtitleAdding") : Z(s)("player.subtitleAdd")), 1)]),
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
var gr = ["width", "height"], _r = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		function ee(e) {
			C = e, S = e.requestVideoFrameCallback(te);
		}
		function te(e) {
			if (!E) return;
			e - T >= 250 && (T = e, b());
			let t = n.video;
			x(t) && ee(t);
		}
		function ne() {
			if (E || !o.value || !n.video) return;
			let e = n.video;
			x(e) ? (E = !0, T = 0, ee(e)) : (b(), v || (E = !0, w = setInterval(b, 250)));
		}
		function D() {
			E = !1, S != null && C && C.cancelVideoFrameCallback(S), S = null, C = null, w != null && (clearInterval(w), w = null);
		}
		Q(() => [
			o.value,
			n.playing,
			n.video
		], ([e, t]) => {
			D(), e && t && ne();
		}, { immediate: !0 }), ze(() => {
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				i = e, a(), i.addEventListener?.("chargingchange", a), i.addEventListener?.("levelchange", a);
			}).catch(() => {});
		}), Re(() => {
			D(), i?.removeEventListener?.("chargingchange", a), i?.removeEventListener?.("levelchange", a);
		});
		let re = R(() => {
			let e = { opacity: String(s.value) };
			return !l.value && c.value && (e.background = c.value), e;
		});
		return t({ sampleNow: b }), (e, t) => (q(), V("div", {
			class: K(["player__ambient", {
				"is-active": o.value,
				"is-bitmap": o.value && l.value
			}]),
			style: Le(o.value ? re.value : void 0),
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
}), [["__scopeId", "data-v-564a0b08"]]), vr = ["aria-label"], yr = { class: "resume__label" }, br = { class: "resume__time numeric" }, xr = { class: "resume__actions" }, Sr = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
			H("span", br, X(Z(C)(e.seconds)), 1),
			U(X(i.value[1]), 1)
		]), H("div", xr, [H("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: a[0] ||= (e) => n("resume")
		}, [W(b, { name: "play" }), H("span", null, X(Z(r)("player.resume")), 1)]), H("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: a[1] ||= (e) => n("restart")
		}, [W(b, { name: "rewind" }), H("span", null, X(Z(r)("player.startOver")), 1)])])], 8, vr));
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
], ai = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
				}, [W(b, { name: "play" }), H("span", null, X(Z(n)("player.playNow")), 1)]), H("button", {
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
}, si = { class: "transcode__card" }, ci = { class: "transcode__heading" }, li = { class: "transcode__body" }, ui = { class: "transcode__actions" }, di = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = a();
		return (t, i) => (q(), V("div", oi, [H("div", si, [
			W(b, {
				name: "alert",
				class: "transcode__icon"
			}),
			H("h3", ci, X(Z(r)("player.transcodeHeading")), 1),
			H("p", li, X(e.title ? Z(r)("player.transcodeBodyTitled", { title: e.title }) : Z(r)("player.transcodeBodyUntitled")), 1),
			H("div", ui, [H("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [W(b, { name: "refresh" }), H("span", null, X(Z(r)("common.retry")), 1)]), H("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [W(b, { name: "arrow-left" }), H("span", null, X(Z(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), fi = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, pi = { class: "prep__card" }, mi = { class: "prep__heading" }, hi = { class: "prep__body" }, gi = ["aria-label", "aria-valuenow"], _i = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = a(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (q(), V("div", fi, [H("div", pi, [
			W(b, {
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
				style: Le({ width: r() + "%" })
			}, null, 4)], 8, gi),
			H("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [W(b, { name: "arrow-left" }), H("span", null, X(Z(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), vi = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
				onClick: Ge(c, ["stop"])
			}, [H("span", null, X(s.value.label), 1), W(b, { name: "skip-forward" })])) : B("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-d3fc1b53"]]), yi = ["aria-label"], bi = ["onClick"], xi = { class: "skip-controls__label" }, Si = 5, Ci = 30, wi = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		}, [(q(!0), V(I, null, Y(h.value, (e) => (q(), V("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: Ge((t) => g(e), ["stop"])
		}, [H("span", xi, X(f(e.type)), 1), W(b, { name: "skip-forward" })], 8, bi))), 128))], 8, yi)) : B("", !0);
	}
}), [["__scopeId", "data-v-1a82344a"]]), Ti = ["aria-label", "aria-expanded"], Ei = ["aria-label"], Di = { class: "chapterlist__head" }, Oi = { class: "chapterlist__title" }, ki = ["aria-label"], Ai = ["onClick"], ji = { class: "chapterlist__index" }, Mi = { class: "chapterlist__name" }, Ni = { class: "chapterlist__meta" }, Pi = { class: "chapterlist__time" }, Fi = {
	key: 0,
	class: "chapterlist__duration"
}, Ii = {
	key: 1,
	class: "chapterlist__empty"
}, Li = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = C(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = C(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), l = J(null), u = J(null);
		E(u, He(n, "open"), {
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
		}, [W(b, { name: "list" })], 10, Ti), e.open ? (q(), V("div", {
			key: 0,
			ref_key: "panelEl",
			ref: u,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": Z(i)("player.chapterList"),
			tabindex: "-1"
		}, [H("div", Di, [H("h3", Oi, X(Z(i)("player.chapters")), 1), W(T, {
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
], Vi = { class: "marker-timeline__tooltip" }, Hi = { class: "marker-timeline__tooltip-label" }, Ui = { class: "marker-timeline__tooltip-time numeric" }, Wi = ["onClick"], Gi = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		}, [H("polygon", { points: "5,3 19,12 5,21" })], -1), U(" " + X(f.value), 1)])) : B("", !0), H("div", zi, [(q(!0), V(I, null, Y(l.value, (e) => (q(), V("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: Le({ left: `${e.ratio * 100}%` })
		}, [H("button", {
			type: "button",
			class: K(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: Le({ "--tick-color": e.color }),
			title: `${e.label} — ${Z(C)(e.startSec)}`,
			"aria-label": `${e.label} at ${Z(C)(e.startSec)}`,
			onClick: Ge((t) => p(e), ["stop"])
		}, null, 14, Bi), H("span", Vi, [
			H("span", Hi, X(e.label), 1),
			H("span", Ui, X(Z(C)(e.startSec)), 1),
			H("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: Ge((t) => m(e), ["stop"])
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
], Xi = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		function x() {
			l.value ? (p(0), h.value = !1) : h.value = !h.value;
		}
		function S() {
			return Array.from(v.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function C(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function w() {
			let e = o.value.findIndex((e) => e.value === s.value);
			y.value = e >= 0 ? e : 0, h.value = !0;
		}
		function T(e) {
			h.value = !1, e && Ie(() => _.value?.focus());
		}
		function E(e, t = !0) {
			p(e), h.value = !1, t && Ie(() => _.value?.focus());
		}
		function ee(e) {
			let t = S();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), C(t, y.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), C(t, y.value - 1);
					break;
				case "Home":
					e.preventDefault(), C(t, 0);
					break;
				case "End":
					e.preventDefault(), C(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), E(o.value[y.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), T(!0);
					break;
				case "Tab": T(!1);
			}
		}
		function te(e) {
			y.value = e;
		}
		function ne(e) {
			g.value && e.target instanceof Node && !g.value.contains(e.target) && T(!1);
		}
		return Q(h, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", ne, !0), Ie(() => C(S(), y.value))) : document.removeEventListener("pointerdown", ne, !0));
		}), Re(() => {
			d(), typeof document < "u" && document.removeEventListener("pointerdown", ne, !0);
		}), t({ toggleOpen: x }), (e, t) => (q(), V("div", {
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
			onClick: x,
			onKeydown: [We(Ge(w, ["prevent"]), ["down"]), We(Ge(w, ["prevent"]), ["up"])]
		}, [W(b, { name: "moon" }), l.value ? (q(), V("span", qi, X(m(c.value)), 1)) : B("", !0)], 42, Ki), W(L, { name: "dropdown" }, {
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
				onClick: (t) => E(e.value)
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
}, ca = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let t = e, { t: n } = a(), i = we(), o = r(), s = R(() => t.apiBase ?? o.value), c = R(() => i.currentRoom?.name ?? "SyncPlay"), l = R(() => i.onlineMembers.length), u = R(() => i.syncStatus), d = R(() => {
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
			H("div", Qi, [W(b, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), H("span", $i, "SyncPlay: " + X(c.value), 1)]),
			H("div", { class: K(["syncplay-overlay__status", `syncplay-overlay__status--${u.value}`]) }, [W(b, {
				name: f.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), H("span", ea, X(d.value), 1)], 2),
			Z(i).reconnectExhausted ? (q(), V("div", ta, [
				W(b, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				H("span", na, X(Z(n)("syncplay.reconnectExhausted")), 1),
				W(ye, {
					variant: "ghost",
					size: "sm",
					onClick: m
				}, {
					default: $(() => [U(X(Z(n)("common.retry")), 1)]),
					_: 1
				})
			])) : B("", !0),
			H("div", ra, [H("span", ia, [W(b, { name: "user" }), U(" " + X(Z(n)("syncplay.members", { count: l.value })), 1)]), H("ul", aa, [(q(!0), V(I, null, Y(Z(i).onlineMembers.slice(0, 5), (e) => (q(), V("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [t[0] ||= H("span", { class: "syncplay-overlay__member-dot" }, null, -1), H("span", oa, X(e.name), 1)]))), 128)), Z(i).onlineMembers.length > 5 ? (q(), V("li", sa, X(Z(n)("syncplay.moreMembers", { count: Z(i).onlineMembers.length - 5 })), 1)) : B("", !0)])]),
			W(ye, {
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
}, eo = { key: 0 }, to = /*#__PURE__*/ x(/* @__PURE__ */ G({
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
		let { imgSrc: i } = s(), o = e, c = t, u = l(), p = v(), { t: m } = a(), g = we(), _ = d(), x = R(() => _.isFavorite(o.media.id)), T = R(() => _.likeLevel(o.media.id));
		function E() {
			_.toggleFavorite(o.media.id, Ne());
		}
		function te(e) {
			_.setLike(o.media.id, e, Ne());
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
		], O = J(null), k = J(null), ie = J(null), A = J(!0), j = R(() => Math.floor(u.position)), M = J(!1), ce = J(!1), le = J(!1), N = J(!1), ue = ne(), de = J(!1), P = J(!1), pe = J(!1), me = J(!1), he = J(null), ge = J(null), _e = J(!1), ye = y(), be = J(!1);
		function Se(e) {
			ye.success(m("syncplay.joinedRoom", { name: e.name }));
		}
		let Ce = R(() => de.value ? 1.35 : 1), F = J(Er(o.streamUrl, o.media.path)), Ee = R(() => Hr(o.media.streams)), De = 0;
		async function Oe() {
			let e = ++De;
			if (F.value) return;
			let t = await Jr([o.streamUrl, o.media.path], o.playbackAudioTracks ?? [], Ee.value);
			if (e !== De || !t || F.value) return;
			F.value = !0;
			let n = O.value?.currentTime ?? 0;
			Ke(n > 0 ? n : $e.value);
		}
		Q([() => o.playbackAudioTracks, Ee], () => {
			Oe();
		}, { immediate: !0 });
		let ke = Pe("phlixConfig", null), Ae = r(), je = Pe("resumeReporter", null), Me = !1;
		function Ne() {
			return Ae.value;
		}
		let L = wt({
			apiBase: () => o.apiBase ?? "",
			hlsConfig: ke?.playerHlsConfig
		}), G = S({ apiBase: () => o.apiBase ?? "" }), Fe = null;
		function Le(e) {
			Fe !== null && clearTimeout(Fe), Fe = setTimeout(() => {
				Fe = null, G.fetch(e);
			}, 0);
		}
		let Be = R(() => o.thumbnailAt ?? G.thumbnailAt), Ve = R(() => F.value ? void 0 : o.streamUrl), He = R(() => F.value && L.state.value !== "ready"), Ue = R(() => F.value && (L.state.value === "preparing" || L.state.value === "idle")), We = R(() => F.value && L.state.value === "error");
		function Ke(e = 0) {
			let t = O.value, n = navigator.connection?.downlinkMax, r = gt(n);
			t && L.start(t, o.media.id, r, e);
		}
		function Je() {
			let e = O.value?.currentTime ?? 0;
			Ke(e > 0 ? e : $e.value);
		}
		function Ye(e) {
			u.quality === "original" && e !== "auto" ? L.loadVariantPlaylist(Ut) : typeof e == "string" && e !== "auto" ? L.loadVariantPlaylist(e) : L.setLevel(e);
		}
		let Xe = !1;
		function Ze() {
			p.defaultQuality = Ht;
		}
		function Qe() {
			let e = L.levels.value;
			if (e.length === 0) return !1;
			let t = p.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = L.variants.value;
				if (!t || t.length === 0) return !1;
				if (Xt(e, t)) L.loadVariantPlaylist(Ut);
				else {
					let t = Yt(e);
					t >= 0 && L.setNextLevel(t), Ze();
				}
				return !0;
			}
			let n = qt(e, t);
			return n >= 0 ? L.setNextLevel(n) : Ze(), !0;
		}
		Q(() => L.levels.value, (e) => {
			Xe || e.length === 0 || Qe() && (Xe = !0);
		}), Q(() => L.variants.value, (e) => {
			!Xe && e?.length && Ie(() => {
				Xe || Qe() && (Xe = !0);
			});
		}, { deep: !0 });
		let $e = J(u.resumePositionFor(o.media.id) ?? 0), et = J(!F.value && $e.value > 0), nt = null, rt = J(!1), it = J(8), at, ot = J(null), st = J(0), ct = J(!1), lt = J([]), ut = J(!1), dt = J(null);
		function ft(e, t) {
			ot.value = e, st.value = t, lt.value = [], dt.value = null, ct.value = !0, vt(e, t);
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
				dt.value = m("player.similarFailed"), lt.value = [];
			} finally {
				ut.value = !1;
			}
		}
		function yt() {
			pt?.abort(), ct.value = !1, lt.value = [], dt.value = null, ot.value = null;
		}
		let bt = Pe(qe, null), xt = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, St = R(() => ot.value ? m(xt[ot.value]) : m("player.similarMedia"));
		function Ct(e) {
			yt(), bt?.hasRoute("player") && bt.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		let Tt = R(() => u.upNext);
		function Et() {
			F.value = Er(o.streamUrl, o.media.path), Oe(), $e.value = u.resumePositionFor(o.media.id) ?? 0, et.value = !F.value && $e.value > 0, nt = null, jn = !1, yn = !1, gn.value = [], hn.value = !1, bn = !1, sn.value = -1, En = null, Xe = !1, Me = !1, Jt(), It = !1, Wt = 0, zt = 0, At(), rt.value = !1, L.reset(), O.value && (O.value.currentTime = 0), F.value && Ke($e.value), Le(o.media.id);
		}
		function Dt(e) {
			let t = O.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : nt = n, g.notifyTransportCommand("", "seek", { position: n });
		}
		function Ot() {
			Dt($e.value), et.value = !1, O.value?.play()?.catch(() => {});
		}
		function kt() {
			nt = null, Dt(0), u.clearResume(o.media.id), et.value = !1, O.value?.play()?.catch(() => {});
		}
		function At() {
			at &&= (clearInterval(at), void 0);
		}
		function jt() {
			it.value = 8, At(), at = setInterval(() => {
				--it.value, it.value <= 0 && (At(), Nt());
			}, 1e3);
		}
		function Mt() {
			Me || (Me = !0, je?.finish()), gr(), A.value = !0, u.upNext && (rt.value = !0, p.autoplay && jt());
		}
		function Nt() {
			At(), rt.value = !1;
			let e = u.next(o.streamUrlFor);
			e && c("play-next", e);
		}
		function Pt() {
			At(), rt.value = !1;
		}
		function Ft() {
			if (F.value) return;
			let e = O.value, t = Or(e) && (e?.currentTime ?? 0) === 0;
			(Dr(e) || t) && (Gt(), Jt(), F.value = !0, Ke(e?.currentTime ?? 0));
		}
		let It = !1, Lt = null, zt = 0, Wt = 0;
		function Gt() {
			if (It) return;
			It = !0;
			let e = o.media?.id;
			e != null && e !== "" && _t().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, Mr({ videoCodec: Ee.value })).catch(() => {});
		}
		function Kt() {
			if (Lt !== null || It || F.value) return;
			let e = O.value;
			e && (zt = Date.now(), Wt = e.currentTime, Lt = setTimeout(() => {
				Lt = null;
				let e = O.value;
				e && !F.value && Nr(Date.now(), zt, e.currentTime, Wt) && (Gt(), F.value = !0, Ke(e.currentTime));
			}, Ar));
		}
		function Jt() {
			Lt !== null && (clearTimeout(Lt), Lt = null);
		}
		let Zt = J([]), en = J([]), tn = J(-1), nn = J(!1), rn = R(() => L.state.value === "ready" && L.audioTracks.value.length > 0), an = R(() => L.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), on = R(() => (o.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), sn = J(-1), cn = R(() => !rn.value && !F.value && en.value.length === 0 && on.value.length > 1), ln = R(() => en.value.length > 0 ? !1 : L.state.value === "ready" ? !rn.value && L.hasAudio.value : !F.value && !cn.value && on.value.length === 1), un = R(() => rn.value ? an.value : cn.value ? on.value : en.value.length > 0 ? en.value : ln.value ? [{
			index: 0,
			language: "",
			label: m("player.audioOriginal"),
			kind: "audio"
		}] : en.value), dn = R(() => {
			if (rn.value) return L.currentAudioTrack.value;
			if (cn.value) {
				if (sn.value >= 0) return sn.value;
				let e = (o.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : o.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return en.value.length === 0 && ln.value ? 0 : tn.value;
		}), fn = J(!1), pn = u.subtitleLang, mn = R(() => {
			let e = o.apiBase ?? "", t = F.value ? L.subtitleTracks.value : ua(e, o.playbackSubtitleTracks ?? []);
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
			let t = Zt.value.find((t) => t.language === (e.language || e.label));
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
		let Cn = R(() => Zt.value.some((e) => e.language === u.subtitleLang));
		function wn() {
			let e = O.value;
			Zt.value = se(e), en.value = oe(e), tn.value = ae(e), xn(), Sn();
		}
		function Tn() {
			if (Cn.value) pn = u.subtitleLang, u.setSubtitle(null);
			else {
				let e = pn && Zt.value.some((e) => e.language === pn) ? pn : Zt.value[0]?.language ?? null;
				u.setSubtitle(e);
			}
			c("captions");
		}
		let En = null;
		function Dn(e) {
			if (!ln.value) {
				if (rn.value) L.setAudioTrack(e);
				else if (cn.value) {
					if (e === dn.value) return;
					sn.value = e, En = e, F.value = !0, Ke(O.value?.currentTime ?? 0);
				} else fe(O.value, e), tn.value = e;
			}
		}
		Q(rn, (e) => {
			if (!e || En === null) return;
			let t = En;
			En = null, t >= 0 && t < L.audioTracks.value.length && L.setAudioTrack(t);
		}), Q(mn, () => {
			Ie(() => wn());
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
			if (!o.autoplay || jn || et.value || He.value) return;
			let e = O.value;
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
			let e = O.value;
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
				let e = O.value;
				e && Math.abs(e.volume - u.volume) > .001 && (e.volume = u.volume);
			}
			u.play(), u.setMediaPositionState(), Kt(), g.notifyTransportCommand("", "play");
		}
		function zn() {
			u.pause(), u.setMediaPositionState(), M.value = !1, g.notifyTransportCommand("", "pause");
		}
		function Bn() {
			M.value = !0, gr(), A.value = !0;
		}
		function Vn() {
			M.value = !1, xr();
		}
		function Hn() {
			let e = O.value;
			e && (Lt !== null && e.currentTime > Wt && Jt(), u.updateProgress(e.currentTime, e.duration, Ln(e)), g.isInRoom && g.updateLocalPosition(e.currentTime));
		}
		function Wn() {
			let e = O.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, nt !== null && (e.currentTime = e.duration ? Math.min(e.duration, nt) : nt, nt = null), u.updateProgress(e.currentTime, e.duration, Ln(e)), u.setMediaPositionState(), wn());
		}
		function Gn() {
			let e = O.value;
			e && u.updateProgress(e.currentTime, e.duration, Ln(e));
		}
		function Kn() {
			let e = O.value;
			e && (!or && Math.abs(e.volume - u.volume) > .001 && u.setVolume(e.volume), e.muted !== u.muted && u.toggleMute());
		}
		function qn() {
			let e = O.value;
			e && e.playbackRate !== u.rate && u.setRate(e.playbackRate), u.setMediaPositionState();
		}
		function Jn() {
			u.setMediaPositionState();
		}
		function Yn() {
			u.setMediaPositionState();
		}
		function Xn(e) {
			let t = O.value;
			if (t && u.duration > 0) {
				let n = Math.min(u.duration, Math.max(0, e));
				t.currentTime = n, g.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function Zn(e) {
			Xn(u.position + e);
		}
		function Qn() {
			le.value = !0, xr();
		}
		function $n() {
			le.value = !1, xr();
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
			he.value?.toggleOpen();
		}
		let ir = null, or = !1;
		function sr() {
			let e = O.value;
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
		re({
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
				N.value = !N.value;
			},
			toggleQuality: () => {
				F.value ? (_e.value = !_e.value, ge.value?.toggleMenu?.()) : ye.show({
					message: m("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !N.value && !nn.value && !fn.value && !be.value && !hn.value && !ct.value });
		function cr() {
			u.toggleMute();
		}
		function lr() {
			de.value = !de.value, c("theater", de.value);
		}
		Q(() => u.muted, (e) => {
			let t = O.value;
			t && t.muted !== e && (t.muted = e);
		}), Q(() => u.volume, (e) => {
			let t = O.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), Q(() => u.rate, (e) => {
			let t = O.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), Q(() => u.lastCommand, (e) => {
			e && (e.type === "seekTo" ? Dt(e.value) : e.type === "seekBy" && Dt(u.position + e.value));
		});
		function ur() {
			if (typeof document > "u") return;
			if (!me.value) {
				lr();
				return;
			}
			let e = k.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function dr() {
			ce.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function fr() {
			let e = O.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			c("pip");
		}
		function pr() {
			P.value = !0;
		}
		function mr() {
			P.value = !1;
		}
		let hr = 0;
		function gr() {
			kn &&= (clearTimeout(kn), void 0);
		}
		function vr(e) {
			kn = setTimeout(yr, e);
		}
		function yr() {
			if (kn = void 0, !u.playing || le.value || M.value) return;
			let e = o.idleTimeout ?? 3e3, t = Date.now() - hr;
			t < e ? vr(e - t) : A.value = !1;
		}
		function br() {
			gr(), !u.playing || le.value || M.value || vr(o.idleTimeout ?? 3e3);
		}
		function xr() {
			hr = Date.now(), A.value = !0, br();
		}
		function Cr() {
			hr = Date.now(), A.value && kn !== void 0 || xr();
		}
		function wr(e) {
			ee(e) && xr();
		}
		let Tr = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", kr = "data-phlix-prev-tabindex", jr = "__phlix_no_tabindex__";
		function Pr(e) {
			let t = k.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(Tr) ? [n] : Array.from(n.querySelectorAll(Tr));
				for (let n of t) if (e) {
					let e = n.getAttribute(kr);
					e === null || e === jr ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(kr);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(kr, n.getAttribute("tabindex") ?? jr), n.setAttribute("tabindex", "-1"));
			}
		}
		Q(A, (e) => {
			typeof document < "u" && (Pr(e), !e && document.activeElement instanceof HTMLElement && k.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), Q(() => u.playing, (e) => {
			e ? (et.value = !1, Pt(), br()) : (gr(), M.value = !1, A.value = !0);
		}), tt(O);
		let Fr = null;
		ze(() => {
			u.setCurrent(o.media, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), _.hydrate(o.media), typeof document < "u" && (document.addEventListener("fullscreenchange", dr), document.addEventListener("keydown", wr), pe.value = document.pictureInPictureEnabled === !0, me.value = document.fullscreenEnabled === !0), Fr = u.bindMediaSession({
				onPlay: () => void O.value?.play()?.catch(() => {}),
				onPause: () => O.value?.pause(),
				onSeek: (e) => Xn(e),
				onNext: () => Nt(),
				onPrevious: () => Pn()
			}), On = O.value?.textTracks ?? null, On?.addEventListener?.("addtrack", wn), On?.addEventListener?.("removetrack", wn), wn(), F.value && Ke($e.value), Le(o.media.id);
		}), Q(() => o.media, (e) => {
			u.setCurrent(e, {
				resetPosition: !1,
				streamUrl: o.streamUrl
			}), Et();
		}), Q(() => o.media?.id, () => {
			_.hydrate(o.media);
		}), Q(() => g.currentSession, (e) => {
			e && (e.state === "playing" ? (O.value?.play()?.catch(() => {}), u.play()) : e.state === "paused" && (O.value?.pause(), u.pause()), g.updateLocalPosition(u.position), Math.abs(g.driftAmount) > 2 && Dt(e.playbackPosition));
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
				}), O.value?.play()?.catch(() => {}), u.play(), g.consumePendingPlayMedia(), Ir = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			Ir !== n && (Ir = n, c("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), Re(() => {
			je?.reportFinal?.(), gr(), At(), L.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", dr), document.removeEventListener("keydown", wr)), Fr?.(), On?.removeEventListener?.("addtrack", wn), On?.removeEventListener?.("removetrack", wn), ir !== null && (clearInterval(ir), ir = null), Fe !== null && (clearTimeout(Fe), Fe = null), Jt();
		}), (t, n) => (q(), V("div", {
			ref_key: "containerRef",
			ref: k,
			class: K(["player", {
				"is-chrome-hidden": !A.value,
				"is-theater": de.value
			}]),
			"data-player-surface": "",
			onPointermove: Cr,
			onPointerdown: xr,
			onFocusin: xr
		}, [W(_r, {
			video: O.value,
			enabled: Z(p).atmosphere,
			playing: Z(u).playing,
			"reduced-motion": Z(p).effectiveReducedMotion,
			intensity: Ce.value
		}, null, 8, [
			"video",
			"enabled",
			"playing",
			"reduced-motion",
			"intensity"
		]), H("div", da, [
			H("video", {
				ref_key: "videoRef",
				ref: O,
				class: "player__video",
				src: Ve.value,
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
				onEnded: Mt,
				onError: Ft,
				onEnterpictureinpicture: pr,
				onLeavepictureinpicture: mr,
				onClick: In
			}, [(q(!0), V(I, null, Y(mn.value, (e) => (q(), V("track", {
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
			M.value ? (q(), V("div", ma, [W(xe, {
				size: 38,
				label: Z(m)("player.buffering")
			}, null, 8, ["label"]), H("span", ha, X(Z(m)("player.buffering")), 1)])) : B("", !0),
			H("div", ga, [H("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": Z(m)("player.back"),
				onClick: n[0] ||= Ge((e) => c("back"), ["stop"])
			}, [W(b, { name: "arrow-left" })], 8, _a), H("div", va, [
				H("p", ya, X(Z(m)("player.nowPlaying")), 1),
				H("h2", ba, X(e.media.name), 1),
				H("div", xa, [(q(!0), V(I, null, Y(An.value, (e, t) => (q(), V(I, { key: t }, [t > 0 && !e.cert ? (q(), V("span", Sa, "·")) : B("", !0), H("span", { class: K({ player__cert: e.cert }) }, X(e.text), 3)], 64))), 128))])
			])]),
			He.value ? B("", !0) : (q(), V("div", Ca, [
				A.value ? (q(), V("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(m)("player.seekBackward"),
					onClick: n[1] ||= Ge((e) => Zn(-10), ["stop"])
				}, [W(b, { name: "rewind" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, wa)) : B("", !0),
				H("button", {
					type: "button",
					class: K(["player__bigplay", { "is-playing": Z(u).playing }]),
					"aria-label": Z(u).playing ? Z(m)("player.pause") : Z(m)("player.play"),
					onClick: Ge(In, ["stop"])
				}, [W(b, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 10, Ta),
				A.value ? (q(), V("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": Z(m)("player.seekForward"),
					onClick: n[2] ||= Ge((e) => Zn(10), ["stop"])
				}, [W(b, { name: "forward" }), H("span", { class: "player__center-skip-count" }, X(10))], 8, Ea)) : B("", !0)
			])),
			W($t, {
				video: O.value,
				language: Z(u).subtitleLang,
				"style-config": Z(p).captionStyle,
				lifted: A.value,
				"controls-root": ie.value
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
				ref: ie,
				class: "player__controls",
				onClick: n[9] ||= Ge(() => {}, ["stop"])
			}, [
				W(w, {
					position: j.value,
					duration: Z(u).duration,
					buffered: Z(u).buffered,
					chapters: e.chapters,
					"thumbnail-at": Be.value,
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
					position: j.value,
					duration: Z(u).duration,
					markers: e.markers,
					onSeek: Xn,
					onSimilar: ft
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
					}, [W(b, { name: "skip-back" })], 8, Oa)) : B("", !0),
					H("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": Z(u).playing ? Z(m)("player.pause") : Z(m)("player.play"),
						onClick: In
					}, [W(b, { name: Z(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, ka),
					e.nextEpisode ? (q(), V("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(m)("player.nextEpisode"),
						onClick: Fn
					}, [W(b, { name: "skip-forward" })], 8, Aa)) : B("", !0),
					H("span", ja, [
						U(X(Z(C)(j.value)), 1),
						n[18] ||= H("span", { class: "player__sep" }, " / ", -1),
						U(X(Z(C)(Z(u).duration)), 1)
					]),
					n[19] ||= H("span", { class: "player__grow" }, null, -1),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__favorite", { "is-on": x.value }]),
						"aria-label": x.value ? Z(m)("itemActions.removeFavorite") : Z(m)("itemActions.addFavorite"),
						"aria-pressed": x.value ? "true" : "false",
						onClick: E
					}, [W(b, { name: x.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Ma),
					W(f, {
						level: T.value,
						onCycle: te
					}, null, 8, ["level"]),
					W(Bt),
					W(Vt),
					W(Qt, {
						ref_key: "qualityMenuRef",
						ref: ge,
						open: _e.value,
						"onUpdate:open": n[3] ||= (e) => _e.value = e,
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
						title: Z(m)("player.qualityDirectStream")
					}, X(Z(m)("player.directStream")), 9, Na)),
					W(Un, {
						open: nn.value,
						"onUpdate:open": n[4] ||= (e) => nn.value = e,
						tracks: Zt.value,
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
						ref: he,
						"on-expire": sr
					}, null, 512),
					H("button", {
						type: "button",
						class: K(["player__iconbtn player__syncplay", { "is-on": Z(g).isInRoom }]),
						"aria-label": Z(g).isInRoom ? Z(m)("syncplay.inRoom") : Z(m)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: n[7] ||= (e) => be.value = !0
					}, [W(b, { name: "user" })], 10, Pa),
					H("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": Z(m)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: n[8] ||= (e) => N.value = !0
					}, [W(b, { name: "info" })], 8, Fa),
					pe.value ? (q(), V("button", {
						key: 3,
						type: "button",
						class: K(["player__iconbtn", { "is-on": P.value }]),
						"aria-label": P.value ? Z(m)("player.exitPip") : Z(m)("player.pip"),
						"aria-pressed": P.value,
						onClick: fr
					}, [W(b, { name: "pip" })], 10, Ia)) : B("", !0),
					H("button", {
						type: "button",
						class: K(["player__iconbtn", { "is-on": de.value }]),
						"aria-label": de.value ? Z(m)("player.exitTheater") : Z(m)("player.theater"),
						"aria-pressed": de.value,
						onClick: lr
					}, [W(b, { name: "theater" })], 10, La),
					me.value ? (q(), V("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ce.value ? Z(m)("player.exitFullscreen") : Z(m)("player.fullscreen"),
						onClick: ur
					}, [W(b, { name: ce.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, Ra)) : B("", !0)
				])
			], 512)),
			He.value ? B("", !0) : (q(), z(vi, {
				key: 3,
				position: j.value,
				"intro-marker": e.introMarker,
				"outro-marker": e.outroMarker,
				onSkip: Xn
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			He.value ? B("", !0) : (q(), z(wi, {
				key: 4,
				position: j.value,
				markers: e.markers,
				onSkip: Xn
			}, null, 8, ["position", "markers"])),
			et.value && !He.value ? (q(), z(Sr, {
				key: 5,
				seconds: $e.value,
				onResume: Ot,
				onRestart: kt
			}, null, 8, ["seconds"])) : B("", !0),
			rt.value && Tt.value && !He.value ? (q(), z(ai, {
				key: 6,
				media: Tt.value,
				remaining: it.value,
				total: Z(8),
				counting: Z(p).autoplay,
				onPlayNow: Nt,
				onCancel: Pt
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : B("", !0),
			W(ve, {
				modelValue: ct.value,
				"onUpdate:modelValue": n[10] ||= (e) => ct.value = e,
				title: St.value,
				size: "lg",
				onClose: yt
			}, {
				default: $(() => [H("div", za, [ut.value ? (q(), V("div", Ba, [W(xe, { label: Z(m)("player.similarSearching") }, null, 8, ["label"])])) : dt.value ? (q(), V("div", Va, [W(b, {
					name: "error",
					class: "similar-modal__state-icon"
				}), H("p", Ha, X(dt.value), 1)])) : !ut.value && lt.value.length === 0 ? (q(), V("div", Ua, [
					W(b, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					H("p", Wa, X(Z(m)("player.similarEmpty")), 1),
					H("p", Ga, X(Z(m)("player.similarEmptyHint")), 1)
				])) : (q(), V("ul", Ka, [(q(!0), V(I, null, Y(lt.value, (e) => (q(), V("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [H("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => Ct(e)
				}, [H("span", Ja, [e.poster_url ? (q(), V("img", {
					key: 0,
					src: Z(i)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, Ya)) : (q(), V("span", Xa, [W(b, { name: "film" })]))]), H("span", Za, [H("span", Qa, X(e.name), 1), e.year ? (q(), V("span", $a, [U(X(e.year) + " ", 1), e.runtime ? (q(), V("span", eo, " · " + X(e.runtime) + "m", 1)) : B("", !0)])) : B("", !0)])], 8, qa)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			Ue.value ? (q(), z(_i, {
				key: 7,
				title: e.media.name,
				progress: Z(L).progress.value,
				onBack: n[11] ||= (e) => c("back")
			}, null, 8, ["title", "progress"])) : B("", !0),
			We.value ? (q(), z(di, {
				key: 8,
				title: e.media.name,
				onBack: n[12] ||= (e) => c("back"),
				onRetry: Je
			}, null, 8, ["title"])) : B("", !0),
			Z(g).isInRoom ? (q(), z(h, {
				key: 9,
				position: j.value,
				duration: Z(u).duration,
				"is-playing": Z(u).playing,
				onSeek: Xn,
				onPlay: n[13] ||= (e) => void O.value?.play()?.catch(() => {}),
				onPause: n[14] ||= (e) => void O.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : B("", !0),
			Z(g).isInRoom ? (q(), z(ca, { key: 10 })) : B("", !0),
			W(Te, {
				modelValue: be.value,
				"onUpdate:modelValue": n[15] ||= (e) => be.value = e,
				onJoined: Se
			}, null, 8, ["modelValue"]),
			W(Rt, {
				open: N.value,
				shortcuts: Z(ue),
				onClose: n[16] ||= (e) => N.value = !1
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
var io = { class: "player-page__stage" }, ao = ["aria-label"], oo = { class: "player-page__blocking-error" }, so = /*#__PURE__*/ x(/* @__PURE__ */ G({
	__name: "PlayerPage",
	setup(t) {
		let o = /* @__PURE__ */ new Map(), u = r(), { imgSrc: f } = s(), m = i(), h = Je(), v = Ye(), { t: y } = a(), b = Pe("phlixConfig", null), x = l(), S = d(), C = p(), w = J(null), T = J(""), E = J(null), ee = J([]), te = J(null), ne = J(null), D = J([]), re = J([]), O = J(!0), k = J(null), ie = J(!1), A = J(null), ae = J(!1), j = J(null), oe = J(null), se = R(() => String(h.params.id ?? ""));
		Ae(() => w.value?.name);
		let M = R(() => f(w.value?.poster_url) || ""), ce = J(null);
		Q(M, (e) => {
			if (ce.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			ro(e, document, t).then((t) => {
				M.value === e && (ce.value = t);
			});
		}, { immediate: !0 });
		let le = R(() => {
			let e = ce.value ?? M.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), N = null, ue = !1, de = !1, fe = 0;
		function P(e) {
			return ue || e.generation !== fe;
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
			let r = () => P(n), i = t.genres?.[0];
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
		async function be(e, t, n) {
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
			j.value = De(e, t), oe.value = Oe(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && x.setQueue(r);
		}
		function we(e) {
			for (let t of o.values()) if (t.some((t) => t.id === e)) return t;
			return null;
		}
		async function Te(e, t, n) {
			if (j.value = null, oe.value = null, !ge(t)) return;
			let r = we(t.id);
			if (r) {
				Se(r, t.id);
				return;
			}
			let i = () => P(n);
			try {
				let r = await xe(e, t, n.controller?.signal);
				if (i()) return;
				let a = await be(e, r.id, n.controller?.signal);
				if (i()) return;
				if (Ee(a)) {
					let t = a.filter((e) => e.type === "season"), r = await Promise.all(t.map((t) => be(e, t.id, n.controller?.signal).catch(() => [])));
					if (i()) return;
					a = [...a.filter((e) => e.type !== "season"), ...r.flat()];
				}
				let s = F(a);
				s.length && o.set(r.id, s), Se(s, t.id);
			} catch (e) {
				if (i() || pe(e)) return;
				j.value = null, oe.value = null;
			}
		}
		async function I() {
			let t = se.value;
			N?.abort(), N = typeof AbortController < "u" ? new AbortController() : null, fe += 1;
			let r = {
				generation: fe,
				controller: N
			};
			if (de = !1, O.value = !0, k.value = null, ee.value = [], te.value = null, ne.value = null, D.value = [], re.value = [], j.value = null, oe.value = null, x.hideMiniPlayer(), !t) {
				k.value = y("common.missingMediaId"), O.value = !1;
				return;
			}
			let i = new n({ baseUrl: u.value });
			i.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, r.controller?.signal).then((e) => {
				P(r) || (ee.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), te.value = he(e?.intro_marker), ne.value = he(e?.outro_marker), D.value = Pr(e?.audio_tracks), re.value = ct(e?.subtitle_tracks));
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
				if (P(r) || pe(t)) return;
				if (t instanceof e && (t.status === 403 || t.status === 429)) {
					let e = _(t.body, b?.locale);
					if (e !== null) {
						A.value = e, ae.value = !0, O.value = !1;
						return;
					}
				}
				if (a) {
					L(i, a.item, r);
					return;
				}
				k.value = g(t, b?.locale), O.value = !1;
				return;
			}
			if (!P(r)) {
				if (s) Ne(t, s, o), L(i, s, r);
				else {
					if (a) {
						L(i, a.item, r);
						return;
					}
					k.value = y("player.transcodeBodyUntitled"), O.value = !1;
				}
			}
		}
		async function L(e, t, n) {
			w.value = t, S.hydrate(t), T.value = me(t), O.value = !1, ge(t) && (await Te(e, t, n), P(n) || oe.value) || _e(e, t, n);
		}
		function G(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !kr(t) || de || ue) return;
			de = !0, e.stopPropagation();
			let r = se.value;
			(async () => {
				try {
					let e = await new n({ baseUrl: u.value }).get(`/api/v1/media/${encodeURIComponent(r)}`);
					if (ue || se.value !== r || !e || !e.item) throw Error("stream re-resolve unavailable");
					T.value = me(e.item);
				} catch {
					if (await Ie(), ue) return;
					let e = E.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		ze(() => {
			I(), E.value?.addEventListener("error", G, !0);
		}), Q(se, I), Ke(() => {
			x.current && x.streamUrl && x.showMiniPlayer();
		}), Re(() => {
			ue = !0, E.value?.removeEventListener("error", G, !0), N?.abort(), N = null, C.reset();
		});
		function Fe() {
			v?.back();
		}
		function Be(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Y(e) {
			v?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function Ve(e) {
			ie.value = e, C.setTheaterActive(e);
		}
		function He() {
			ae.value = !1, Fe();
		}
		return (e, t) => (q(), V("div", {
			ref_key: "pageEl",
			ref: E,
			class: K(["player-page", { "is-theater": ie.value }])
		}, [
			le.value && !O.value && !k.value ? (q(), V("div", {
				key: 0,
				class: K(["player-page__ambient", { "is-preblurred": ce.value }]),
				style: Le(le.value),
				"aria-hidden": "true"
			}, null, 6)) : B("", !0),
			H("div", io, [O.value ? (q(), V("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": Z(y)("common.loading")
			}, [W(ke, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, ao)) : k.value ? (q(), z(Ce, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: Z(y)("player.transcodeHeading"),
				description: k.value
			}, {
				actions: $(() => [W(ye, {
					variant: "solid",
					onClick: I
				}, {
					default: $(() => [U(X(Z(y)("common.retry")), 1)]),
					_: 1
				}), W(ye, {
					variant: "ghost",
					onClick: Fe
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
				chapters: ee.value,
				"intro-marker": te.value,
				"outro-marker": ne.value,
				"playback-audio-tracks": D.value,
				"playback-subtitle-tracks": re.value,
				"prev-episode": j.value,
				"next-episode": oe.value,
				autoplay: !0,
				onBack: Fe,
				onPlayNext: Be,
				onPlayEpisode: Y,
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
			W(ve, {
				modelValue: ae.value,
				"onUpdate:modelValue": t[0] ||= (e) => ae.value = e,
				title: Z(y)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: $(() => [W(ye, {
					variant: "solid",
					onClick: He
				}, {
					default: $(() => [U(X(Z(y)("player.goBack")), 1)]),
					_: 1
				})]),
				default: $(() => [H("p", oo, X(A.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-2a6448cc"]]);
export { so as default };

//# sourceMappingURL=PlayerPage-4sluhg6d.js.map