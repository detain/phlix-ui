import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { N as P, o as F, t as I } from "./client-CV4M6f86.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-CcIAZYvI.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { o as U, t as W } from "./usePlayerStore-bZI2L_dj.js";
import { a as G, o as ee, r as K, t as te } from "./useUserItemDataStore-DIoSnlUG.js";
import { t as ne } from "./usePlayerUiStore-DhKUwoxd.js";
import { n as re, r as ie } from "./playerErrors-DsSCVKwq.js";
import { _ as ae, a as oe, c as se, f as ce, g as le, h as q, l as ue, m as de, o as fe, p as pe, s as me, u as he } from "./usePreferencesStore-mpfVu2sR.js";
import { t as ge } from "./useToastStore-C-q9iRWV.js";
import { n as J, t as Y } from "./Icon-CkPyiVbe.js";
import { t as _e } from "./ThumbRating-CQwdZhcf.js";
import { i as X, n as et, r as tt, t as nt } from "./VolumeControl-KjvRxAIo.js";
import { t as rt } from "./hls-playback-C3boh18E.js";
import { t as it } from "./IconButton-MY9-2Fnv.js";
import { s as at } from "./useFocusTrap-P4kHjTIV.js";
import { i as ot, n as st, o as ct, r as lt, s as ut, t as dt } from "./shortcuts-CC4wpQJF.js";
import { t as ft } from "./Select-DXKQXCRv.js";
import { _ as pt, a as mt, c as Z, d as ht, f as gt, g as _t, h as en, i as tn, l as nn, m as rn, n as an, o as on, p as sn, r as cn, s as Q, t as ln, u as un, v as dn } from "./captions-BtFbSe1G.js";
import { t as fn } from "./Modal-r0XrTzSe.js";
import { t as pn } from "./Button-D2q2A-Hr.js";
import { t as mn } from "./Chip-UqAAibkC.js";
import { t as hn } from "./Spinner-__rUFi3w.js";
import { t as gn } from "./Badge-D8IkWnLr.js";
import { t as _n } from "./EmptyState-CWbF6ybR.js";
import { _ as er, a as tr, b as nr, g as rr, h as ir, i as ar, m as or, n as sr, p as cr, r as lr, v as ur, y as dr } from "./cast-DS-hxUrx.js";
import { r as fr } from "./wireErrors-Cm6rYI1z.js";
import { t as pr } from "./useSyncPlayStore-DlIo4qCS.js";
import { t as mr } from "./SyncPlayModal-Dv1LNuOg.js";
import { n as hr, o as gr, r as _r, t as ei } from "./episode-order-DnHnQpR4.js";
import { t as ti } from "./Skeleton-C0xAhLqP.js";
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
	let t = oe(), n = x("off"), r = null, i = null, a = (e, t) => {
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
var ua = "_master.m3u8", da = 5e3;
function fa(e) {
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
	let S = e.attach ?? rt, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? pa, A = e.probeRungPlaylist ?? ((e, t) => ha(e, k, t)), j = null, M = null, N = null, P = null, F = !1, L = [], R = 0, z = null, B = null, V = 0, H = null, W = null;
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
				let [n, r] = ma(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${ua}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = ma(e);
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
				}, da);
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
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${da} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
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
				let r = K(), c = aa(await r.post(gi(a, o), void 0, B.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				x(c.subtitles), b(c.variants), f.value = c.jobId, p.value = la(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					if (await G(), l()) return;
					let e;
					try {
						e = await r.get(ia(c.jobId), void 0, B.signal);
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
function pa() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
function ma(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function ha(e, t, n) {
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
var ga = ["aria-label"], _a = { class: "shortcuts__head" }, eo = { class: "shortcuts__title" }, to = { class: "shortcuts__grid" }, no = { class: "shortcuts__keys" }, ro = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, io = {
	key: 1,
	class: "shortcuts__key"
}, ao = { class: "shortcuts__label" }, oo = /*#__PURE__*/ J(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => lt }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return at(f, C(l, "open"), {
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
		}, [o("div", _a, [o("h3", eo, S(w(d)("player.keyboard")), 1), c(it, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", to, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", no, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", ro, "–")) : (v(), a("kbd", io, [w(dt)[t] ? (v(), r(Y, {
			key: 0,
			name: w(dt)[t],
			label: w(st)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", ao, S(t.label), 1)]))), 128))])], 8, ga)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), so = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		return (e, t) => (v(), r(ft, {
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
}), [["__scopeId", "data-v-4530b308"]]), co = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let o = e, s = T(e, "open"), c = y(null), l = a, u = U(), d = oe(), { t: f } = z(), p = n(() => le(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = de(r.height);
				e.has(i) || n && ue(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: q(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => he(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: me,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: q(o.activeHeight) })), C = n(() => [
			{
				value: fe,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? fe : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? me : pe(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : ue(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(ft, {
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
}), [["__scopeId", "data-v-9e09f6bb"]]), lo = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
			...nn(o.styleConfig),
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
			if (c.value === 0) return rn(C);
			let e = C.cues;
			if (!e || typeof e.length != "number") return rn(C);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return en(C, Z(t, c.value));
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
				Q(o.video, o.language);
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
			F(), Q(o.video, o.language);
			let e = _t(o.video, o.language);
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
}), [["__scopeId", "data-v-0c8b04d6"]]), uo = ["aria-label", "aria-expanded"], fo = ["aria-label"], po = { class: "capmenu__head" }, mo = { class: "capmenu__title" }, ho = ["aria-label"], go = ["aria-checked", "tabindex"], _o = { class: "capmenu__check" }, es = { class: "capmenu__optlabel" }, ts = [
	"aria-checked",
	"tabindex",
	"onClick"
], ns = { class: "capmenu__check" }, rs = { class: "capmenu__optlabel" }, is = { class: "capmenu__check" }, as = { class: "capmenu__optlabel" }, os = { class: "capmenu__title capmenu__title--sub" }, ss = ["aria-label"], cs = [
	"aria-checked",
	"tabindex",
	"onClick"
], ls = { class: "capmenu__check" }, us = { class: "capmenu__optlabel" }, ds = { class: "capmenu__field" }, fs = { class: "capmenu__fieldlabel" }, ps = ["aria-label"], ms = ["aria-label"], hs = { class: "capmenu__stepvalue" }, gs = ["aria-label"], _s = ["aria-label", "disabled"], ec = { class: "capmenu__field" }, tc = { class: "capmenu__fieldlabel" }, nc = ["aria-label"], rc = ["aria-label"], ic = { class: "capmenu__stepvalue" }, ac = ["aria-label"], oc = ["aria-label", "disabled"], sc = { class: "capmenu__title capmenu__title--sub" }, cc = { class: "capmenu__style" }, lc = { class: "capmenu__field" }, uc = { class: "capmenu__fieldlabel" }, dc = { class: "capmenu__field" }, fc = { class: "capmenu__fieldlabel" }, pc = { class: "capmenu__field" }, mc = { class: "capmenu__fieldlabel" }, hc = { class: "capmenu__field" }, gc = { class: "capmenu__fieldlabel" }, _c = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let l = t, d = s, f = U(), m = oe(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => sn(tn, g)), D = n(() => sn(an, g)), O = n(() => sn(ln, g)), k = n(() => sn(cn, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => dn(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => dn(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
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
			t !== null && B(t === 0 ? null : dn(l.tracks[t - 1]));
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
		function ae(e) {
			f.setSubtitleOffset(f.subtitleOffset + e * W);
		}
		function se(e) {
			f.setAudioOffset(f.audioOffset + e * W);
		}
		function ce(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		at(j, C(l, "open"), {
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
		}, [c(Y, { name: P.value }, null, 8, ["name"])], 10, uo), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", po, [o("h3", mo, S(w(g)("player.subtitles")), 1), c(it, {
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
			}, [o("span", _o, [N.value ? i("", !0) : (v(), r(Y, {
				key: 0,
				name: "check"
			}))]), o("span", es, S(w(g)("player.off")), 1)], 8, go), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(dn)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(dn)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(dn)(e))
			}, [o("span", ns, [M.value === w(dn)(e) ? (v(), r(Y, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", rs, S(w(pt)(e, w(g), x.value)), 1)], 8, ts))), 128))], 40, ho),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", is, [c(Y, { name: "plus" })]), o("span", as, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", os, S(w(g)("player.audio")), 1), o("div", {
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
			}, [o("span", ls, [t.activeAudio === e.index ? (v(), r(Y, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", us, S(w(pt)(e, w(g), x.value)), 1)], 8, cs))), 128))], 40, ss)], 64)) : i("", !0),
			o("div", ds, [o("span", fs, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => ae(-1)
				}, "−", 8, ms),
				o("span", hs, S(w(g)("player.delayValue", { offset: ce(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => ae(1)
				}, "+", 8, gs),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, _s)
			], 8, ps)]),
			o("div", ec, [o("span", tc, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => se(-1)
				}, "−", 8, rc),
				o("span", ic, S(w(g)("player.delayValue", { offset: ce(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => se(1)
				}, "+", 8, ac),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, oc)
			], 8, nc)]),
			o("h3", sc, S(w(g)("player.captionStyle")), 1),
			o("div", cc, [
				o("div", lc, [o("span", uc, S(w(g)("player.size")), 1), c(ft, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", dc, [o("span", fc, S(w(g)("player.color")), 1), c(ft, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", pc, [o("span", mc, S(w(g)("player.background")), 1), c(ft, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", hc, [o("span", gc, S(w(g)("player.edge")), 1), c(ft, {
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
		], 8, fo)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), el = { class: "subsearch" }, tl = { class: "subsearch__langs" }, nl = { class: "subsearch__legend" }, $ = { class: "subsearch__chips" }, rl = { class: "subsearch__actions" }, il = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, al = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, ol = { class: "subsearch__error-text" }, sl = {
	key: 3,
	class: "subsearch__prompt"
}, cl = {
	key: 4,
	class: "subsearch__list"
}, ll = { class: "subsearch__meta" }, ul = { class: "subsearch__release" }, dl = { class: "subsearch__signals" }, fl = { class: "subsearch__provider" }, pl = ["aria-label"], ml = {
	key: 2,
	class: "subsearch__stat"
}, hl = {
	key: 3,
	class: "subsearch__stat"
}, gl = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let d = t, f = l, { t: p } = z(), m = ge(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
				let n = mi([(await V().downloadSubtitle(d.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(F.value);
				r.add(t), F.value = r;
				let i = un(e.language, g.value);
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
		}, { immediate: !0 }), E(() => d.mediaId, K), (n, l) => (v(), r(fn, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(pn, {
				variant: "ghost",
				onClick: U
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", el, [
				o("fieldset", tl, [o("legend", nl, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", $, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(mn, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(un)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(un)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", rl, [c(pn, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !B.value,
					onClick: H
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", il, [c(hn, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : A.value ? (v(), a("div", al, [
					c(Y, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					o("span", ol, S(w(p)("player.subtitleSearchError")), 1),
					c(pn, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: H
					}, {
						default: D(() => [s(S(w(p)("common.retry")), 1)]),
						_: 1
					})
				])) : k.value && R.value.length === 0 ? (v(), r(_n, {
					key: 2,
					icon: "captions",
					title: w(p)("player.subtitleSearchEmpty"),
					description: w(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", cl, [(v(!0), a(e, null, b(R.value, (e) => (v(), a("li", {
					key: L(e),
					class: "subsearch__item"
				}, [o("div", ll, [o("p", ul, S(e.releaseName || e.provider), 1), o("div", dl, [
					c(gn, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(un)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (v(), r(gn, {
						key: 0,
						tone: "info",
						size: "sm",
						label: w(p)("player.subtitleHearingImpairedFull")
					}, {
						default: D(() => [s(S(w(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : i("", !0),
					o("span", fl, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(Y, { name: "star" }), s(" " + S(e.rating), 1)], 8, pl)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", ml, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", hl, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(pn, {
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
				])]))), 128))])) : (v(), a("p", sl, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), _l = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function eu(e, t, n, r, i, a, o) {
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
		r: _l(d / m),
		g: _l(f / m),
		b: _l(p / m)
	};
}
function tu(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: eu(e, t, n, 0, 0, r, n),
		right: eu(e, t, n, t - r, 0, t, n),
		center: eu(e, t, n, 0, 0, t, n)
	};
}
function nu({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var ru = (e) => `${Math.round(e * 1e3) / 10}%`;
function iu(e, t = 1) {
	return au(e, t).map((e) => `radial-gradient(${ru(e.rx)} ${ru(e.ry)} at ${ru(e.cx)} ${ru(e.cy)}, ${nu(e.color, e.alpha)}, transparent ${ru(e.stop)})`).join(", ");
}
function au(e, t = 1) {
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
function ou(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, nu(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function su(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var cu = ["width", "height"], lu = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
				ou(S, au(e));
				let t = x;
				if (!t) throw Error("glow canvas missing");
				let n = b.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return su(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = tu(n, 32, 18);
				T(r) ? (_.value = !0, f.value = null) : (_.value = !1, f.value = iu(r));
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
		}, null, 8, cu)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), uu = ["aria-label"], du = { class: "resume__label" }, fu = { class: "resume__time numeric" }, pu = { class: "resume__actions" }, mu = /*#__PURE__*/ J(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", du, [
			s(S(l.value[0]), 1),
			o("span", fu, S(w(X)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", pu, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(Y, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(Y, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, uu));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), hu = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], gu = /* @__PURE__ */ new Set([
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
function _u(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function ed(...e) {
	return e.some((e) => gu.has(_u(e)));
}
var td = 3e4;
function nd(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && sd.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function rd(e) {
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
var id = 2 * Math.PI * 15;
function ad(e, t, n = id) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var od = /* @__PURE__ */ new Map([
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
]), sd = /* @__PURE__ */ new Map([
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
]), cd = /* @__PURE__ */ new Set(["h264"]), ld = /* @__PURE__ */ new Map([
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
function ud(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = sd.get(t);
	return n === void 0 ? "transcode" : cd.has(n) ? "direct" : "probe";
}
function dd(e) {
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
var fd = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function pd(e, t = "video/mp4") {
	let n = od.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function md(e, t = "video/mp4") {
	if (!e) return !0;
	let n = pd(e, t);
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
async function hd(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = sd.get(n), i = r === void 0 ? void 0 : ld.get(r);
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
async function gd(e, t, n = "") {
	if (ed(...e)) return !0;
	let r = e.map((e) => _u(e)).find((e) => hu.includes(e)) ?? "";
	if (!hu.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return fd.get(t) ?? "video/mp4";
	}(r), a = ud(n);
	if (a === "transcode" || a === "probe" && !await hd(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await md(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var _d = ["aria-label"], ef = ["src"], tf = { class: "upnext__body" }, nf = { class: "upnext__eyebrow" }, rf = { class: "upnext__title" }, af = {
	key: 0,
	class: "upnext__cd numeric"
}, of = { class: "upnext__actions" }, sf = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, cf = ["r"], lf = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], uf = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => ad(l.remaining, l.total));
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
			}, null, 8, ef)) : i("", !0),
			o("div", tf, [
				o("p", nf, S(w(r)("player.upNext")), 1),
				o("h4", rf, S(e.media.name), 1),
				e.counting ? (v(), a("p", af, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", of, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(Y, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", sf, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, cf), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(id),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, lf)])) : i("", !0)
		], 8, _d));
	}
}), [["__scopeId", "data-v-356d9735"]]), df = {
	class: "transcode",
	role: "alert"
}, ff = { class: "transcode__card" }, pf = { class: "transcode__heading" }, mf = { class: "transcode__body" }, hf = { class: "transcode__actions" }, gf = /*#__PURE__*/ J(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = z();
		return (t, i) => (v(), a("div", df, [o("div", ff, [
			c(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", pf, S(w(r)("player.transcodeHeading")), 1),
			o("p", mf, S(e.title ? w(r)("player.transcodeBodyTitled", { title: e.title }) : w(r)("player.transcodeBodyUntitled")), 1),
			o("div", hf, [o("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [c(Y, { name: "refresh" }), o("span", null, S(w(r)("common.retry")), 1)]), o("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [c(Y, { name: "arrow-left" }), o("span", null, S(w(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), _f = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, ep = { class: "prep__card" }, tp = { class: "prep__heading" }, np = { class: "prep__body" }, rp = ["aria-label", "aria-valuenow"], ip = /*#__PURE__*/ J(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", _f, [o("div", ep, [
			c(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", tp, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", np, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, rp),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(Y, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), ap = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
			}, [o("span", null, S(p.value.label), 1), c(Y, { name: "skip-forward" })])) : i("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6363ccc6"]]), op = ["aria-label"], sp = ["onClick"], cp = { class: "skip-controls__label" }, lp = 5, up = 30, dp = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
			let n = d(e.startMs), r = n - lp, i = n + up;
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
		}, [o("span", cp, S(h(e.type)), 1), c(Y, { name: "skip-forward" })], 8, sp))), 128))], 8, op)) : i("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), fp = ["aria-label", "aria-expanded"], pp = ["aria-label"], mp = { class: "chapterlist__head" }, hp = { class: "chapterlist__title" }, gp = ["aria-label"], _p = ["onClick"], em = { class: "chapterlist__index" }, tm = { class: "chapterlist__name" }, nm = { class: "chapterlist__meta" }, rm = { class: "chapterlist__time" }, im = {
	key: 0,
	class: "chapterlist__duration"
}, am = {
	key: 1,
	class: "chapterlist__empty"
}, om = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = X(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = X(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		at(_, C(s, "open"), {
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
		}, [c(Y, { name: "list" })], 10, fp), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", mp, [o("h3", hp, S(w(u)("player.chapters")), 1), c(it, {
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
			o("span", em, S(e.index), 1),
			o("span", tm, S(e.label), 1),
			o("span", nm, [o("span", rm, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", im, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, _p)]))), 128))], 8, gp)) : (v(), a("p", am, S(w(u)("player.noChapters")), 1))], 8, pp)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-7c82401b"]]), sm = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, cm = { class: "marker-timeline__ticks" }, lm = [
	"title",
	"aria-label",
	"onClick"
], um = { class: "marker-timeline__tooltip" }, dm = { class: "marker-timeline__tooltip-label" }, fm = { class: "marker-timeline__tooltip-time numeric" }, pm = ["onClick"], mm = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		}, [_.value ? (v(), a("div", sm, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", cm, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ insetInlineStart: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(X)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(X)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, lm), o("span", um, [
			o("span", dm, S(e.label), 1),
			o("span", fm, S(w(X)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, pm)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), hm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], gm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, _m = ["aria-label"], eh = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], th = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		}, [c(Y, { name: "moon" }), x.value ? (v(), a("span", gm, S(j(_.value)), 1)) : i("", !0)], 42, hm), c(t, { name: "dropdown" }, {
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
			}, S(e.label), 43, eh))), 128))], 40, _m)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), nh = ["aria-label", "aria-expanded"], rh = ["aria-label"], ih = { class: "castmenu__head" }, ah = { class: "castmenu__title" }, oh = {
	key: 0,
	class: "castmenu__state"
}, sh = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, ch = {
	key: 2,
	class: "castmenu__state"
}, lh = {
	key: 0,
	class: "castmenu__section"
}, uh = { class: "castmenu__title castmenu__title--sub" }, dh = { class: "castmenu__group" }, fh = { class: "castmenu__name" }, ph = [
	"disabled",
	"aria-label",
	"onClick"
], mh = {
	key: 1,
	class: "castmenu__section"
}, hh = { class: "castmenu__title castmenu__title--sub" }, gh = { class: "castmenu__group" }, _h = { class: "castmenu__name" }, eg = [
	"disabled",
	"aria-label",
	"onClick"
], tg = {
	key: 2,
	class: "castmenu__section"
}, ng = { class: "castmenu__title castmenu__title--sub" }, rg = { class: "castmenu__group" }, ig = { class: "castmenu__name" }, ag = [
	"disabled",
	"aria-label",
	"onClick"
], og = {
	key: 3,
	class: "castmenu__section"
}, sg = { class: "castmenu__title castmenu__title--sub" }, cg = { class: "castmenu__group" }, lg = { class: "castmenu__name" }, ug = {
	key: 0,
	class: "castmenu__badge"
}, dg = [
	"disabled",
	"aria-label",
	"onClick"
], fg = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let s = t, l = r, { t: d } = z(), f = ge(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
		function I(e, t) {
			return M.value.includes(F(e, t)) ? !0 : e === "dlna" && j.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			x.value = !0, D.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				lr(s.apiBase),
				tr(s.apiBase),
				sr(s.apiBase),
				ar(s.apiBase)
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
					if (e === "cast") await er(s.apiBase, t);
					else if (e === "airplay") await rr(s.apiBase, t);
					else {
						await ur(s.apiBase, t);
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					M.value = M.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await dr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else if (e === "roku") await cr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title
					});
					else if (e === "airplay") await or(s.apiBase, t, {
						audioUrl: s.mediaUrl,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else {
						await ir(s.apiBase, t, {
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
		at(_, C(s, "open"), {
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
		}, [c(Y, { name: "cast" })], 10, nh), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", ih, [o("h3", ah, S(w(d)("player.castMenuTitle")), 1), c(it, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", oh, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", sh, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", ch, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", lh, [o("h4", uh, S(w(d)("player.castFamilyChromecast")), 1), o("div", dh, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", fh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, ph)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", mh, [o("h4", hh, S(w(d)("player.castFamilyAirplay")), 1), o("div", gh, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", _h, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, eg)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", tg, [o("h4", ng, S(w(d)("player.castFamilyRoku")), 1), o("div", rg, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", ig, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, ag)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", og, [o("h4", sg, S(w(d)("player.castFamilyDlna")), 1), o("div", cg, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", lg, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", ug, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, dg)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, rh)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), pg = {
	key: 0,
	class: "syncplay-overlay"
}, mg = { class: "syncplay-overlay__badge" }, hg = { class: "syncplay-overlay__label" }, gg = { class: "syncplay-overlay__status-label" }, _g = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, e_ = { class: "syncplay-overlay__reconnect-label" }, t_ = { class: "syncplay-overlay__members" }, n_ = { class: "syncplay-overlay__member-count" }, r_ = { class: "syncplay-overlay__member-list" }, i_ = { class: "syncplay-overlay__member-name" }, a_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, o_ = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		return (t, n) => w(u).isInRoom ? (v(), a("div", pg, [
			o("div", mg, [c(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", hg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(Y, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", gg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", _g, [
				c(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", e_, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(pn, {
					variant: "ghost",
					size: "sm",
					onClick: C
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			o("div", t_, [o("span", n_, [c(Y, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", r_, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", i_, S(e.name), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", a_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(pn, {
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
function s_(e, t) {
	let n = !1, r = t.map((t) => {
		let r = function(e, t) {
			return B(e, t);
		}(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var c_ = { class: "player__stage" }, l_ = ["src", "poster"], u_ = [
	"src",
	"srclang",
	"label"
], d_ = {
	key: 0,
	class: "player__buffering"
}, f_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, p_ = { class: "player__meta" }, m_ = ["aria-label"], h_ = { class: "player__meta-text" }, g_ = { class: "player__eyebrow" }, __ = { class: "player__title" }, e1 = { class: "player__sub numeric" }, t1 = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, n1 = {
	key: 1,
	class: "player__center"
}, r1 = ["aria-label"], i1 = ["aria-label"], a1 = ["aria-label"], o1 = { class: "player__btnrow" }, s1 = ["aria-label"], c1 = ["aria-label"], l1 = ["aria-label"], u1 = { class: "player__time numeric" }, d1 = ["aria-label", "aria-pressed"], f1 = ["title"], p1 = ["aria-label"], m1 = ["aria-label"], h1 = ["aria-label", "aria-pressed"], g1 = ["aria-label", "aria-pressed"], _1 = ["aria-label"], e0 = { class: "similar-modal" }, t0 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, n0 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, r0 = { class: "similar-modal__state-title" }, i0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, a0 = { class: "similar-modal__state-title" }, o0 = { class: "similar-modal__state-hint" }, s0 = {
	key: 3,
	class: "similar-modal__results"
}, c0 = ["onClick"], l0 = { class: "similar-modal__poster" }, u0 = ["src", "alt"], d0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, f0 = { class: "similar-modal__result-body" }, p0 = { class: "similar-modal__result-title" }, m0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, h0 = { key: 0 }, g0 = /*#__PURE__*/ J(/* @__PURE__ */ l({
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
		let { imgSrc: d } = V(), m = t, _ = l, x = U(), C = oe(), { t: T } = z(), O = pr(), A = te(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
		function P() {
			A.toggleFavorite(m.media.id, cn());
		}
		function F(e) {
			A.setLike(m.media.id, e, cn());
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
		], B = y(null), H = y(null), W = y(null), G = y(!0), ee = n(() => Math.floor(x.position)), K = y(!1), ne = y(!1), re = y(!1), ie = y(!1), le = ct(), q = y(!1), de = y(!1), pe = y(!1), he = y(!1), J = y(null), rt = y(null), it = y(!1), at = y(!1), st = n(() => Math.floor(x.duration || 0)), lt = ge(), dt = y(!1);
		function ft(e) {
			lt.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let pt = n(() => q.value ? 1.35 : 1), Z = y(ed(m.streamUrl, m.media.path)), _t = n(() => dd(m.media.streams)), en = 0;
		async function tn() {
			let e = ++en;
			if (Z.value) return;
			let t = await gd([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], _t.value);
			if (e !== en || !t || Z.value) return;
			Z.value = !0;
			let n = B.value?.currentTime ?? 0;
			tr(n > 0 ? n : cr.value);
		}
		E([() => m.playbackAudioTracks, _t], () => {
			tn();
		}, { immediate: !0 });
		let nn = u("phlixConfig", null), rn = L(), an = u("resumeReporter", null), sn = !1;
		function cn() {
			return rn.value;
		}
		let Q = fa({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: nn?.playerHlsConfig
		}), ln = tt({ apiBase: () => m.apiBase ?? "" }), un = null;
		function dn(e) {
			un !== null && clearTimeout(un), un = setTimeout(() => {
				un = null, ln.fetch(e);
			}, 0);
		}
		let pn = n(() => m.thumbnailAt ?? ln.thumbnailAt), mn = n(() => Z.value ? void 0 : m.streamUrl), gn = n(() => Z.value && Q.state.value !== "ready"), _n = n(() => Z.value && (Q.state.value === "preparing" || Q.state.value === "idle")), er = n(() => Z.value && Q.state.value === "error");
		function tr(e = 0) {
			let t = B.value, n = ra(navigator.connection?.downlinkMax);
			t && Q.start(t, m.media.id, n, e);
		}
		function rr() {
			let e = B.value?.currentTime ?? 0;
			tr(e > 0 ? e : cr.value);
		}
		function ir(e) {
			x.quality === "original" && e !== "auto" ? Q.loadVariantPlaylist(me) : se(e) ? Q.setLevel(e) : Q.loadVariantPlaylist(e);
		}
		let ar = !1;
		function or() {
			C.defaultQuality = fe;
		}
		function sr() {
			let e = Q.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = Q.variants.value;
				if (!t || t.length === 0) return !1;
				if (ce(e, t)) Q.loadVariantPlaylist(me);
				else {
					let t = ae(e);
					t >= 0 && Q.setNextLevel(t), or();
				}
				return !0;
			}
			let n = ue(e, t);
			return n >= 0 ? Q.setNextLevel(n) : or(), !0;
		}
		E(() => Q.levels.value, (e) => {
			ar || e.length === 0 || sr() && (ar = !0);
		}), E(() => Q.variants.value, (e) => {
			!ar && e?.length && f(() => {
				ar || sr() && (ar = !0);
			});
		}, { deep: !0 });
		let cr = y(x.resumePositionFor(m.media.id) ?? 0), lr = y(!Z.value && cr.value > 0), ur = null, dr = y(!1), fr = y(8), hr, gr = y(null), _r = y(0), ei = y(!1), ti = y([]), ni = y(!1), ri = y(null);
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
			Z.value = ed(m.streamUrl, m.media.path), tn(), cr.value = x.resumePositionFor(m.media.id) ?? 0, lr.value = !Z.value && cr.value > 0, ur = null, gs = !1, as = !1, ns.value = [], ts.value = !1, os = !1, uo.value = -1, ds = null, ar = !1, sn = !1, ga(), la = !1, pa = 0, da = 0, ia(), dr.value = !1, Q.reset(), B.value && (B.value.currentTime = 0), Z.value && tr(cr.value), dn(m.media.id);
		}
		function ea(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : ur = n, O.notifyTransportCommand("", "seek", { position: n });
		}
		function ta() {
			ea(cr.value), lr.value = !1, B.value?.play()?.catch(() => {});
		}
		function na() {
			ur = null, ea(0), x.clearResume(m.media.id), lr.value = !1, B.value?.play()?.catch(() => {});
		}
		function ia() {
			hr &&= (clearInterval(hr), void 0);
		}
		function aa() {
			sn || (sn = !0, an?.finish()), fl(), G.value = !0, x.upNext && (dr.value = !0, C.autoplay && (fr.value = 8, ia(), hr = setInterval(() => {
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
			if (Z.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) && (ma(), ga(), Z.value = !0, tr(e?.currentTime ?? 0));
		}
		let la = !1, ua = null, da = 0, pa = 0;
		function ma() {
			if (la) return;
			la = !0;
			let e = m.media?.id;
			e != null && e !== "" && li().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, nd({ videoCodec: _t.value })).catch(() => {});
		}
		function ha() {
			if (ua !== null || la || Z.value) return;
			let e = B.value;
			e && (da = Date.now(), pa = e.currentTime, ua = setTimeout(() => {
				ua = null;
				let e = B.value;
				e && !Z.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), da, e.currentTime, pa) && (ma(), Z.value = !0, tr(e.currentTime));
			}, td));
		}
		function ga() {
			ua !== null && (clearTimeout(ua), ua = null);
		}
		let _a = y([]), eo = y([]), to = y(-1), no = y(!1), ro = n(() => Q.state.value === "ready" && Q.audioTracks.value.length > 0), io = n(() => Q.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), ao = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), uo = y(-1), fo = n(() => !ro.value && !Z.value && eo.value.length === 0 && ao.value.length > 1), po = n(() => eo.value.length > 0 ? !1 : Q.state.value === "ready" ? !ro.value && Q.hasAudio.value : !Z.value && !fo.value && ao.value.length === 1), mo = n(() => ro.value ? io.value : fo.value ? ao.value : eo.value.length > 0 ? eo.value : po.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : eo.value), ho = n(() => {
			if (ro.value) return Q.currentAudioTrack.value;
			if (fo.value) {
				if (uo.value >= 0) return uo.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return eo.value.length === 0 && po.value ? 0 : to.value;
		}), go = y(!1), _o = x.subtitleLang, es = n(() => {
			let e = m.apiBase ?? "", t = Z.value ? Q.subtitleTracks.value : s_(e, m.playbackSubtitleTracks ?? []);
			if (ns.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = s_(e, ns.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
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
			_a.value = gt(e), eo.value = ht(e), to.value = mt(e), ss(), cs();
		}
		let ds = null;
		function fs(e) {
			if (!po.value) {
				if (ro.value) Q.setAudioTrack(e);
				else if (fo.value) {
					if (e === ho.value) return;
					uo.value = e, ds = e, Z.value = !0, tr(B.value?.currentTime ?? 0);
				} else on(B.value, e), to.value = e;
			}
		}
		E(ro, (e) => {
			if (!e || ds === null) return;
			let t = ds;
			ds = null, t >= 0 && t < Q.audioTracks.value.length && Q.setAudioTrack(t);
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
			if (!m.autoplay || gs || lr.value || gn.value) return;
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
			if ($ !== null && (clearInterval($), $ = null), rl) {
				rl = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), ha(), O.notifyTransportCommand("", "play");
		}
		function oc() {
			x.pause(), x.setMediaPositionState(), K.value = !1, O.notifyTransportCommand("", "pause");
		}
		function sc() {
			K.value = !0, fl(), G.value = !0;
		}
		function cc() {
			K.value = !1, _l();
		}
		function lc() {
			let e = B.value;
			e && (ua !== null && e.currentTime > pa && ga(), x.updateProgress(e.currentTime, e.duration, ic(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function uc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, ur !== null && (e.currentTime = e.duration ? Math.min(e.duration, ur) : ur, ur = null), x.updateProgress(e.currentTime, e.duration, ic(e), !0), x.setMediaPositionState(), us());
		}
		function dc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, ic(e));
		}
		function fc() {
			let e = B.value;
			e && (!rl && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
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
		function gc(e) {
			let t = B.value;
			if (t && x.duration > 0) {
				let n = Math.min(x.duration, Math.max(0, e));
				t.currentTime = n, O.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function el(e) {
			gc(x.position + e);
		}
		function tl() {
			re.value = !0, _l();
		}
		function nl() {
			re.value = !1, _l();
		}
		let $ = null, rl = !1;
		function il() {
			let e = B.value;
			if (!e) {
				x.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), x.pause();
				return;
			}
			$ !== null && (clearInterval($), $ = null), rl = !0;
			let t = .05;
			$ = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : ($ !== null && clearInterval($), $ = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		ut({
			playPause: rc,
			seekBy: el,
			frameStep: (e) => {
				x.playing || gc(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: ol,
			toggleCaptions: function() {
				if (ls.value) _o = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = _o && _a.value.some((e) => e.language === _o) ? _o : _a.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: al,
			togglePip: cl,
			skipIntro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && gc(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && gc(t.startMs / 1e3);
			},
			sleepTimer: function() {
				J.value?.toggleOpen();
			},
			seekToPercent: (e) => gc(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				ie.value = !ie.value;
			},
			toggleQuality: () => {
				Z.value ? (it.value = !it.value, rt.value?.toggleMenu?.()) : lt.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ie.value && !no.value && !go.value && !dt.value && !ts.value && !ei.value && !at.value });
		function al() {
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
			e && (e.type === "seekTo" ? ea(e.value) : e.type === "seekBy" && ea(x.position + e.value));
		});
		function ol() {
			if (typeof document > "u") return;
			if (!he.value) {
				al();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function sl() {
			ne.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function cl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function ll() {
			de.value = !0;
		}
		function ul() {
			de.value = !1;
		}
		let dl = 0;
		function fl() {
			ms &&= (clearTimeout(ms), void 0);
		}
		function pl(e) {
			ms = setTimeout(ml, e);
		}
		function ml() {
			if (ms = void 0, !x.playing || re.value || K.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - dl;
			t < e ? pl(e - t) : G.value = !1;
		}
		function hl() {
			fl(), !x.playing || re.value || K.value || pl(m.idleTimeout ?? 3e3);
		}
		function _l() {
			dl = Date.now(), G.value = !0, hl();
		}
		function eu() {
			dl = Date.now(), G.value && ms !== void 0 || _l();
		}
		function tu(e) {
			ot(e) && _l();
		}
		let nu = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", ru = "data-phlix-prev-tabindex", iu = "__phlix_no_tabindex__";
		function au(e) {
			let t = H.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(nu) ? [n] : Array.from(n.querySelectorAll(nu));
				for (let n of t) if (e) {
					let e = n.getAttribute(ru);
					e === null || e === iu ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(ru);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(ru, n.getAttribute("tabindex") ?? iu), n.setAttribute("tabindex", "-1"));
			}
		}
		E(G, (e) => {
			typeof document < "u" && (au(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (lr.value = !1, sa(), hl()) : (fl(), K.value = !1, G.value = !0);
		}), si(B);
		let ou = null;
		g(() => {
			x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", sl), document.addEventListener("keydown", tu), pe.value = document.pictureInPictureEnabled === !0, he.value = document.fullscreenEnabled === !0), ou = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => gc(e),
				onNext: () => oa(),
				onPrevious: () => tc()
			}), ps = B.value?.textTracks ?? null, ps?.addEventListener?.("addtrack", us), ps?.addEventListener?.("removetrack", us), us(), Z.value && tr(cr.value), dn(m.media.id);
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
			an?.reportFinal?.(), fl(), ia(), Q.cleanup(), typeof document < "u" && (document.removeEventListener("fullscreenchange", sl), document.removeEventListener("keydown", tu)), ou?.(), ps?.removeEventListener?.("addtrack", us), ps?.removeEventListener?.("removetrack", us), $ !== null && (clearInterval($), $ = null), un !== null && (clearTimeout(un), un = null), ga(), ai?.abort();
		}), (n, l) => (v(), a("div", {
			ref_key: "containerRef",
			ref: H,
			class: p(["player", {
				"is-chrome-hidden": !G.value,
				"is-theater": q.value
			}]),
			"data-player-surface": "",
			onPointermove: eu,
			onPointerdown: _l,
			onFocusin: _l
		}, [c(lu, {
			video: B.value,
			enabled: w(C).atmosphere,
			"tv-opt-in": w(C).atmosphere,
			playing: w(x).playing,
			"reduced-motion": w(C).effectiveReducedMotion,
			intensity: pt.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), o("div", c_, [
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
				onEnterpictureinpicture: ll,
				onLeavepictureinpicture: ul,
				onClick: rc
			}, [(v(!0), a(e, null, b(es.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, u_))), 128))], 40, l_),
			l[21] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[22] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			K.value ? (v(), a("div", d_, [c(hn, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", f_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", p_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(Y, { name: "arrow-left" })], 8, m_), o("div", h_, [
				o("p", g_, S(w(T)("player.nowPlaying")), 1),
				o("h2", __, S(t.media.name), 1),
				o("div", e1, [(v(!0), a(e, null, b(hs.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", t1, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			gn.value ? i("", !0) : (v(), a("div", n1, [
				G.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => el(-10), ["stop"])
				}, [c(Y, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, r1)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(rc, ["stop"])
				}, [c(Y, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, i1),
				G.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => el(10), ["stop"])
				}, [c(Y, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, a1)) : i("", !0)
			])),
			c(lo, {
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
			gn.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: W,
				class: "player__controls",
				onClick: l[10] ||= k(() => {}, ["stop"])
			}, [
				c(et, {
					position: ee.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": pn.value,
					onSeek: gc,
					onScrubStart: tl,
					onScrubEnd: nl
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(mm, {
					key: 0,
					position: ee.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: gc,
					onSimilar: ii
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", o1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: tc
					}, [c(Y, { name: "skip-back" })], 8, s1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: rc
					}, [c(Y, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, c1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: nc
					}, [c(Y, { name: "skip-forward" })], 8, l1)) : i("", !0),
					o("span", u1, [
						s(S(w(X)(ee.value)), 1),
						l[19] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(X)(w(x).duration)), 1)
					]),
					l[20] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(Y, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, d1),
					c(_e, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(nt),
					c(so),
					c(co, {
						ref_key: "qualityMenuRef",
						ref: rt,
						open: it.value,
						"onUpdate:open": l[3] ||= (e) => it.value = e,
						levels: w(Q).levels.value,
						variants: w(Q).variants.value,
						"current-level": w(Q).currentLevel.value,
						"auto-enabled": w(Q).autoEnabled.value,
						"active-height": w(Q).activeLevelHeight.value,
						onSelect: ir
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					Z.value ? i("", !0) : (v(), a("span", {
						key: 2,
						class: "player__direct-badge",
						title: w(T)("player.qualityDirectStream")
					}, S(w(T)("player.directStream")), 9, f1)),
					c(_c, {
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
					c(om, {
						open: go.value,
						"onUpdate:open": l[6] ||= (e) => go.value = e,
						chapters: t.chapters ?? [],
						onSeek: gc
					}, null, 8, ["open", "chapters"]),
					c(th, {
						ref_key: "sleepTimerRef",
						ref: J,
						"on-expire": il
					}, null, 512),
					c(fg, {
						open: at.value,
						"onUpdate:open": l[7] ||= (e) => at.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": st.value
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
						onClick: l[8] ||= (e) => dt.value = !0
					}, [c(Y, { name: "user" })], 10, p1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[9] ||= (e) => ie.value = !0
					}, [c(Y, { name: "info" })], 8, m1),
					pe.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": de.value }]),
						"aria-label": de.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": de.value,
						onClick: cl
					}, [c(Y, { name: "pip" })], 10, h1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": q.value }]),
						"aria-label": q.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": q.value,
						onClick: al
					}, [c(Y, { name: "theater" })], 10, g1),
					he.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ne.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: ol
					}, [c(Y, { name: ne.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, _1)) : i("", !0)
				])
			], 512)),
			gn.value ? i("", !0) : (v(), r(ap, {
				key: 3,
				position: ee.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: gc
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			gn.value ? i("", !0) : (v(), r(dp, {
				key: 4,
				position: ee.value,
				markers: t.markers,
				onSkip: gc
			}, null, 8, ["position", "markers"])),
			lr.value && !gn.value ? (v(), r(mu, {
				key: 5,
				seconds: cr.value,
				onResume: ta,
				onRestart: na
			}, null, 8, ["seconds"])) : i("", !0),
			dr.value && gi.value && !gn.value ? (v(), r(uf, {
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
			c(fn, {
				modelValue: ei.value,
				"onUpdate:modelValue": l[11] ||= (e) => ei.value = e,
				title: hi.value,
				size: "lg",
				onClose: di
			}, {
				default: D(() => [o("div", e0, [ni.value ? (v(), a("div", t0, [c(hn, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : ri.value ? (v(), a("div", n0, [
					c(Y, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", r0, S(ri.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: fi
					}, S(w(T)("common.retry")), 1)
				])) : !ni.value && ti.value.length === 0 ? (v(), a("div", i0, [
					c(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", a0, S(w(T)("player.similarEmpty")), 1),
					o("p", o0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", s0, [(v(!0), a(e, null, b(ti.value, (e) => (v(), a("li", {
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
				}, [o("span", l0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, u0)) : (v(), a("span", d0, [c(Y, { name: "film" })]))]), o("span", f0, [o("span", p0, S(e.name), 1), e.year ? (v(), a("span", m0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", h0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, c0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			_n.value ? (v(), r(ip, {
				key: 7,
				title: t.media.name,
				progress: w(Q).progress.value,
				onBack: l[12] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			er.value ? (v(), r(gf, {
				key: 8,
				title: t.media.name,
				onBack: l[13] ||= (e) => _("back"),
				onRetry: rr
			}, null, 8, ["title"])) : i("", !0),
			w(O).isInRoom ? (v(), r(nr, {
				key: 9,
				position: ee.value,
				duration: w(x).duration,
				"is-playing": w(x).playing,
				onSeek: gc,
				onPlay: l[14] ||= (e) => void B.value?.play()?.catch(() => {}),
				onPause: l[15] ||= (e) => void B.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : i("", !0),
			w(O).isInRoom ? (v(), r(o_, { key: 10 })) : i("", !0),
			c(mr, {
				modelValue: dt.value,
				"onUpdate:modelValue": l[16] ||= (e) => dt.value = e,
				onJoined: ft
			}, null, 8, ["modelValue"]),
			c(oo, {
				open: ie.value,
				shortcuts: w(le),
				onClose: l[17] ||= (e) => ie.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(gl, {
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
}), [["__scopeId", "data-v-f3284597"]]), _0 = "blur(3px) saturate(1.35)";
async function ev(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = _0), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var tv = { class: "player-page__stage" }, nv = ["aria-label"], rv = { class: "player-page__blocking-error" }, iv = /*#__PURE__*/ J(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = U(), k = te(), j = ne(), F = y(null), B = y(""), W = y(null), ae = y([]), oe = y(null), se = y(null), ce = y([]), le = y([]), q = y(!0), ue = y(null), de = y(!1), fe = y(null), pe = y(!1), me = y(null), he = y(null), ge = n(() => String(b.params.id ?? ""));
		ni(() => F.value?.name);
		let J = n(() => d(F.value?.poster_url) || ""), Y = y(null);
		E(J, (e) => {
			if (Y.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			ev(e, document, t).then((t) => {
				J.value === e && (Y.value = t);
			});
		}, { immediate: !0 });
		let _e = n(() => {
			let e = Y.value ?? J.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), X = null, et = !1, tt = !1, nt = 0;
		function rt(e) {
			return et || e.generation !== nt;
		}
		function it(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function at(e) {
			let t = _.value || l.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function ot(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function st(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function ct(e, t, n) {
			let r = () => rt(n), i = t.genres?.[0];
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
				if (r() || it(e)) return;
				O.setQueue([]);
			}
		}
		async function lt(e, t, n) {
			let r = H(l.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function ut(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function dt(e, t) {
			me.value = _r(e, t), he.value = ei(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function ft(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function pt(e, n, r) {
			if (me.value = null, he.value = null, !st(n)) return;
			let i = ft(n.id);
			if (i) {
				dt(i, n.id);
				return;
			}
			let a = () => rt(r);
			try {
				let i = await ut(e, n, r.controller?.signal);
				if (a()) return;
				let o = await lt(e, i.id, r.controller?.signal);
				if (a()) return;
				if (gr(o)) {
					let t = o.filter((e) => e.type === "season"), n = await Promise.all(t.map((t) => lt(e, t.id, r.controller?.signal).catch(() => [])));
					if (a()) return;
					o = [...o.filter((e) => e.type !== "season"), ...n.flat()];
				}
				let s = hr(o);
				s.length && t.set(i.id, s), dt(s, n.id);
			} catch (e) {
				if (a() || it(e)) return;
				me.value = null, he.value = null;
			}
		}
		async function mt() {
			let e = ge.value;
			X?.abort(), X = typeof AbortController < "u" ? new AbortController() : null, nt += 1;
			let t = {
				generation: nt,
				controller: X
			};
			if (tt = !1, q.value = !0, ue.value = null, ae.value = [], oe.value = null, se.value = null, ce.value = [], le.value = [], me.value = null, he.value = null, O.hideMiniPlayer(), !e) {
				ue.value = C("common.missingMediaId"), q.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			n.get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, void 0, t.controller?.signal).then((e) => {
				rt(t) || (ae.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), oe.value = ot(e?.intro_marker), se.value = ot(e?.outro_marker), ce.value = rd(e?.audio_tracks), le.value = mi(e?.subtitle_tracks));
			}).catch(() => null);
			let r = G(e), i = Date.now(), a;
			if (r && ee(r, i)) Z(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (rt(t) || it(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = ie(e.body, T?.locale);
						if (t !== null) {
							fe.value = t, pe.value = !0, q.value = !1;
							return;
						}
					}
					if (r) {
						Z(n, r.item, t);
						return;
					}
					ue.value = re(e, T?.locale), q.value = !1;
					return;
				}
				if (!rt(t)) {
					if (a) K(e, a, i), Z(n, a, t);
					else {
						if (r) {
							Z(n, r.item, t);
							return;
						}
						ue.value = C("player.transcodeBodyUntitled"), q.value = !1;
					}
				}
			}
		}
		async function Z(e, t, n) {
			F.value = t, k.hydrate(t), B.value = at(t), q.value = !1, st(t) && (await pt(e, t, n), rt(n) || he.value) || ct(e, t, n);
		}
		function ht(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
			}(t) || tt || et) return;
			tt = !0, e.stopPropagation();
			let n = ge.value;
			(async () => {
				try {
					let e = await new I({ baseUrl: l.value }).get(`/api/v1/media/${encodeURIComponent(n)}`);
					if (et || ge.value !== n || !e || !e.item) throw Error("stream re-resolve unavailable");
					B.value = at(e.item);
				} catch {
					if (await f(), et) return;
					let e = W.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			mt(), W.value?.addEventListener("error", ht, !0);
		}), E(ge, mt), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			et = !0, W.value?.removeEventListener("error", ht, !0), X?.abort(), X = null, j.reset();
		});
		function gt() {
			x?.back();
		}
		function _t(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function en(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function tn(e) {
			de.value = e, j.setTheaterActive(e);
		}
		function nn() {
			pe.value = !1, gt();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: W,
			class: p(["player-page", { "is-theater": de.value }])
		}, [
			_e.value && !q.value && !ue.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": Y.value }]),
				style: m(_e.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", tv, [q.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(ti, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, nv)) : ue.value ? (v(), r(_n, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: ue.value,
				role: "alert"
			}, {
				actions: D(() => [c(pn, {
					variant: "solid",
					onClick: mt
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(pn, {
					variant: "ghost",
					onClick: gt
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : F.value ? (v(), r(g0, {
				key: 2,
				media: F.value,
				"stream-url": B.value,
				"stream-url-for": at,
				"api-base": w(l),
				chapters: ae.value,
				"intro-marker": oe.value,
				"outro-marker": se.value,
				"playback-audio-tracks": ce.value,
				"playback-subtitle-tracks": le.value,
				"prev-episode": me.value,
				"next-episode": he.value,
				autoplay: !0,
				onBack: gt,
				onPlayNext: _t,
				onPlayEpisode: en,
				onTheater: tn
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
			c(fn, {
				modelValue: pe.value,
				"onUpdate:modelValue": t[0] ||= (e) => pe.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(pn, {
					variant: "solid",
					onClick: nn
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", rv, S(fe.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-680bc67f"]]);
export { iv as default };

//# sourceMappingURL=PlayerPage-C4aS-vuN.js.map