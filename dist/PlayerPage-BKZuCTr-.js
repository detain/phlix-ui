import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { N as P, o as F, t as I } from "./client-xVUBlPak.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-du0UkR0w.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { o as U, t as W } from "./usePlayerStore-CSvVmUAE.js";
import { t as ee } from "./useSyncPlayStore-CAHWg6DB.js";
import { t as te } from "./useToastStore-C-q9iRWV.js";
import { a as G, o as K, r as ne, t as re } from "./useUserItemDataStore-C9t59XpG.js";
import { t as ie } from "./usePlayerUiStore-DhKUwoxd.js";
import { n as ae, r as oe } from "./playerErrors-DZpNjdu6.js";
import { _ as se, a as ce, c as le, f as ue, g as de, h as fe, l as pe, m as q, o as me, p as he, s as ge, u as _e } from "./usePreferencesStore-C7JiIWty.js";
import { t as J } from "./Icon-CW9FfPUX.js";
import { t as et } from "./ThumbRating-bxl5BlWw.js";
import { i as tt, n as nt, r as rt, t as it } from "./VolumeControl-DyAPReRZ.js";
import { t as at } from "./hls-playback-Cl-wV0VX.js";
import { t as ot } from "./IconButton-8aotsTxz.js";
import { s as st } from "./useFocusTrap-Bhq5su6N.js";
import { i as ct, n as lt, o as ut, r as dt, s as ft, t as pt } from "./shortcuts-CuSeV4Y5.js";
import { t as Y } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as mt } from "./Select-DqEB1R3a.js";
import { _ as ht, a as gt, c as _t, d as en, f as tn, g as nn, h as X, i as rn, l as an, m as on, n as sn, o as cn, p as ln, r as un, s as dn, t as fn, u as Z, v as pn } from "./captions-D-0MSW6x.js";
import { t as mn } from "./Modal-wkBgQ-kM.js";
import { t as Q } from "./Button-CvISsL1K.js";
import { t as hn } from "./Chip-vLzrJ-GF.js";
import { t as gn } from "./Spinner-q4MCONFh.js";
import { t as _n } from "./Badge-CU4oiu5A.js";
import { t as er } from "./EmptyState-C6OX1yXY.js";
import { _ as tr, a as nr, b as rr, g as ir, h as ar, i as or, m as sr, n as cr, p as lr, r as ur, v as dr, y as fr } from "./cast-BQekbUQn.js";
import { a as pr, i as mr, n as hr, o as gr, r as _r, t as ei } from "./ambient-C0lwrtXy.js";
import { r as ti } from "./wireErrors-DSe3aD-u.js";
import { t as ni } from "./SyncPlayModal-Cui7tVgr.js";
import { n as ri, o as ii, r as ai, t as oi } from "./episode-order-DnHnQpR4.js";
import { t as si } from "./Skeleton-BYvmo4Wh.js";
import { i as ci } from "./usePageTitle-B0s_b3Ed.js";
// src/composables/useLoudnessNormalization.ts
var li = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function ui(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function di() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function fi(e, t, n) {
	let r = n ?? di();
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
function pi(e) {
	let t = ce(), n = x("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!ui(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...li
				};
				if (t === null) return;
				if ((r = fi(e, t)) === null) {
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
var mi = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function hi(e, t) {
	return typeof e == "string" && mi.has(e) ? e : t;
}
var gi = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function _i(e, t = "") {
	return typeof e == "string" ? e : t;
}
function ea(e) {
	return e === !0 || e === "true" || e === 1;
}
function ta(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function na(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = _i(e.url ?? e.src);
		r !== "" && t.push({
			index: ta(e.index),
			language: _i(e.language ?? e.lang ?? e.srclang),
			label: _i(e.label),
			default: ea(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function ra(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = ta(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: _i(e.id),
			label: _i(e.label),
			height: r,
			width: ta(e.width),
			bitrate: ta(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function ia(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var aa = .7, oa = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], sa = 1e7, ca = "mobile-low";
function la(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * aa;
	}(e);
	if (t === void 0 || t >= sa) return;
	let n = ca;
	for (let [e, r] of oa) r <= t && (n = e);
	return n;
}
function ua(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function da(e) {
	let t = e ?? {};
	return {
		jobId: _i(t.job_id ?? t.jobId),
		masterUrl: _i(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: hi(t.status, "running"),
		reused: ea(t.reused),
		subtitles: na(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: ra(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function fa(e) {
	let t = e ?? {};
	return {
		jobId: _i(t.job_id ?? t.jobId),
		status: hi(t.status, "running"),
		playlistReady: ea(t.playlist_ready ?? t.playlistReady),
		progress: ta(t.progress),
		masterUrl: _i(t.master_url ?? t.masterUrl),
		subtitles: na(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: ra(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function pa(e) {
	return e.playlistReady || e.status === "completed";
}
function ma(e) {
	return gi.has(e);
}
function ha(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var ga = "_master.m3u8", _a = 5e3;
function eo(e) {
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
			...e.url ? { url: ha(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: ha(n, e.playlistUrl) } : {}
		}));
		L = r, c.value = r;
	}
	function x(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: ha(n, e.url)
		}));
	}
	let S = e.attach ?? at, C = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, C))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? to, A = e.probeRungPlaylist ?? ((e, t) => io(e, k, t)), j = null, M = null, N = null, P = null, F = !1, L = [], R = 0, z = null, B = null, V = 0, H = null, W = null;
	function ee() {
		return typeof document > "u" || !document.hidden ? Promise.resolve() : new Promise((e) => {
			let t = () => {
				H &&= (document.removeEventListener("visibilitychange", H), null), W = null, e();
			};
			H = () => {
				document.hidden || t();
			}, W = t, document.addEventListener("visibilitychange", H);
		});
	}
	function te() {
		if (W) {
			let e = W;
			W = null, e();
		} else H &&= (document.removeEventListener("visibilitychange", H), null);
	}
	function G() {
		return e.client ?? new I({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function K() {
		if (F = !0, te(), R++, z) {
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
				let [n, r] = ro(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${ga}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = ro(e);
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
				}, _a);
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
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${_a} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
				let p = i.value, g = a.value, _ = o.value, v = s.value, y = c.value;
				try {
					t === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h();
				} catch (l) {
					console.error(`[phlix-ui] pinned-quality switch to rung "${e}" failed to load (${t === "absent" ? r : n}): ${String(l)} — the previous stream keeps playing and its quality state is restored.`), i.value = p, a.value = g, o.value = _, s.value = v, c.value = y;
				}
			})();
		},
		start: async function(i, a, o, s, c) {
			K(), F = !1;
			let l = ++V, u = () => F || l !== V;
			B = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h(), v();
			try {
				if (c && (await no(c.leg, Math.max(1, c.timeoutMs ?? 5e3)) === "timed_out" && console.debug(`[phlix-ui] S513 constraint leg did not settle within ${Math.max(1, c.timeoutMs ?? 5e3)} ms — issuing the transcode start without it; the constrained playback-info request is still in flight and its answer is the server's to apply.`), u())) return;
				let r = G(), l = da(await r.post(ia(a, o), void 0, B.signal));
				if (u()) return;
				if (!l.jobId || !l.masterUrl) throw Error("transcode start returned no job");
				x(l.subtitles), b(l.variants), f.value = l.jobId, p.value = ha(e.apiBase(), l.masterUrl);
				let d = l.status === "completed", h = 0;
				for (let e = 0; !d && e < E; e++) {
					if (await ee(), u()) return;
					let e;
					try {
						e = await r.get(ua(l.jobId), void 0, B.signal);
					} catch {
						if (u()) return;
						if ((h += 1) >= D) throw Error(`transcode status poll failed ${h} times in a row`);
						if (await T(O * 2 ** (h - 1)), u()) return;
						continue;
					}
					if (u()) return;
					let t = fa(e);
					if (h = 0, n.value = t.progress, x(t.subtitles), b(t.variants), ma(t.status)) throw Error(`transcode ${t.status}`);
					if (pa(t)) {
						d = !0;
						break;
					}
					if (await T(C), u()) return;
				}
				if (!d) throw Error("transcode timed out");
				let v = await S(i, p.value, {
					getToken: k,
					hlsConfig: e.hlsConfig,
					startPosition: s,
					onReady: () => {
						m(), g(), _();
					},
					onError: () => {
						u() || (t.value = "error");
					}
				});
				if (u()) {
					try {
						v.destroy();
					} catch {}
					return;
				}
				j = v, M = j.onLevelSwitched((e) => m(e)), N = j.onAudioTrackSwitched((e) => g(e)), P = j.onLevelLoaded(() => {
					g(), _();
				}), m(), g(), _();
				try {
					let e = U();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch {
				u() || (t.value = "error");
			}
		},
		cleanup: K,
		reset: function() {
			K(), t.value = "idle", n.value = 0, r.value = [], h(), v();
			try {
				U().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function to() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
async function no(e, t) {
	let n, r = new Promise((e) => {
		n = setTimeout(() => e(null), t);
	});
	try {
		let t = e.then(() => "settled", () => "settled");
		return await Promise.race([t, r]) === null ? "timed_out" : "resolved";
	} finally {
		n !== void 0 && clearTimeout(n);
	}
}
function ro(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function io(e, t, n) {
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
var ao = ["aria-label"], oo = { class: "shortcuts__head" }, so = { class: "shortcuts__title" }, co = { class: "shortcuts__grid" }, lo = { class: "shortcuts__keys" }, uo = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, fo = {
	key: 1,
	class: "shortcuts__key"
}, po = { class: "shortcuts__label" }, mo = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => dt }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return st(f, C(l, "open"), {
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
		}, [o("div", oo, [o("h3", so, S(w(d)("player.keyboard")), 1), c(ot, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", co, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", lo, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", uo, "–")) : (v(), a("kbd", fo, [w(pt)[t] ? (v(), r(J, {
			key: 0,
			name: w(pt)[t],
			label: w(lt)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", po, S(t.label), 1)]))), 128))])], 8, ao)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), ho = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SpeedMenu",
	props: {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	},
	emits: ["update:open"],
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
		], i = U(), { t: a } = z(), o = T(e, "open"), s = n(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function c(e) {
			i.setRate(Number(e));
		}
		return (e, t) => (v(), r(mt, {
			class: "speed-menu",
			tone: "glass",
			"model-value": w(i).rate,
			options: s.value,
			label: w(a)("player.playbackSpeed"),
			open: o.value,
			"onUpdate:open": t[0] ||= (e) => o.value = e,
			"onUpdate:modelValue": c
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		]));
	}
}), [["__scopeId", "data-v-7e93c571"]]), go = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let o = e, s = T(e, "open"), c = y(null), l = a, u = U(), d = ce(), { t: f } = z(), p = n(() => de(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = q(r.height);
				e.has(i) || n && pe(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: fe(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => _e(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: ge,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: fe(o.activeHeight) })), C = n(() => [
			{
				value: me,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? me : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? ge : he(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : pe(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(mt, {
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
}), [["__scopeId", "data-v-9e09f6bb"]]), _o = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: r }) {
		let o = t, s = U(), c = n(() => s.subtitleOffset + s.audioOffset), l = y([]);
		function u(e) {
			return `${e.length} ${e.join("\0")}`;
		}
		let d = u(l.value);
		function f(e) {
			let t = u(e);
			t !== d && (d = t, l.value = e);
		}
		let g = y(0), _ = n(() => o.lifted ? g.value : 0), x = n(() => ({
			...an(o.styleConfig),
			"--phlix-sub-offset": `${_.value}px`
		})), C = null;
		function w() {
			let e = o.controlsRoot;
			g.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function T() {
			C?.disconnect(), C = null;
		}
		E(() => o.controlsRoot, function() {
			T(), w();
			let e = o.controlsRoot;
			e && typeof ResizeObserver < "u" && (C = new ResizeObserver(() => w()), C.observe(e));
		}, { immediate: !0 }), h(T);
		let D = null, O = null, k = null;
		function A() {
			if (!D) return [];
			if (c.value === 0) return on(D);
			let e = D.cues;
			if (!e || typeof e.length != "number") return on(D);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return X(D, _t(t, c.value));
		}
		let j = null;
		function M() {
			f(A());
		}
		function N() {
			j?.removeEventListener?.("timeupdate", M), j = null;
		}
		function P() {
			let e = o.video, t = c.value !== 0 && !!D && !!e && typeof e.addEventListener == "function";
			t && e && j !== e ? (N(), e.addEventListener("timeupdate", M), j = e) : !t && j && N(), f(A());
		}
		function F() {
			f(A());
		}
		function I() {
			k != null && (clearTimeout(k), k = null);
		}
		function L() {
			I(), k = setTimeout(() => {
				if (k = null, !D) return;
				dn(o.video, o.language);
				let e = A();
				e.length && f(e);
			}, 0);
		}
		function R() {
			I(), N(), D?.removeEventListener("cuechange", F), O?.removeEventListener("load", F), D = null, O = null;
		}
		function z(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		return E(() => [o.video, o.language], function() {
			R(), dn(o.video, o.language);
			let e = nn(o.video, o.language);
			if (e) {
				if (D = e, e.addEventListener("cuechange", F), f(A()), !l.value.length) {
					let t = z(o.video, e);
					t && t.readyState !== 2 && (O = t, t.addEventListener("load", F));
				}
				L(), P();
			} else f([]);
		}, { immediate: !0 }), E(c, P), h(R), r({ lines: l }), (n, r) => l.value.length ? (v(), a("div", {
			key: 0,
			class: p(["player__captions", { "is-lifted": t.lifted }]),
			style: m(x.value)
		}, [(v(!0), a(e, null, b(l.value, (e, t) => (v(), a("p", {
			key: t,
			class: "player__caption-line"
		}, S(e), 1))), 128))], 6)) : i("", !0);
	}
}), [["__scopeId", "data-v-a87f67c3"]]), es = ["aria-label", "aria-expanded"], ts = ["aria-label"], ns = { class: "capmenu__head" }, rs = { class: "capmenu__title" }, is = ["aria-label"], as = ["aria-checked", "tabindex"], os = { class: "capmenu__check" }, ss = { class: "capmenu__optlabel" }, cs = [
	"aria-checked",
	"tabindex",
	"onClick"
], ls = { class: "capmenu__check" }, us = { class: "capmenu__optlabel" }, ds = { class: "capmenu__check" }, fs = { class: "capmenu__optlabel" }, ps = { class: "capmenu__title capmenu__title--sub" }, ms = ["aria-label"], hs = [
	"aria-checked",
	"tabindex",
	"onClick"
], gs = { class: "capmenu__check" }, _s = { class: "capmenu__optlabel" }, ec = { class: "capmenu__field" }, tc = { class: "capmenu__fieldlabel" }, nc = ["aria-label"], rc = ["aria-label"], ic = { class: "capmenu__stepvalue" }, ac = ["aria-label"], oc = ["aria-label", "disabled"], sc = { class: "capmenu__field" }, cc = { class: "capmenu__fieldlabel" }, lc = ["aria-label"], uc = ["aria-label"], dc = { class: "capmenu__stepvalue" }, fc = ["aria-label"], pc = ["aria-label", "disabled"], mc = { class: "capmenu__title capmenu__title--sub" }, hc = { class: "capmenu__style" }, gc = { class: "capmenu__field" }, _c = { class: "capmenu__fieldlabel" }, el = { class: "capmenu__field" }, tl = { class: "capmenu__fieldlabel" }, nl = { class: "capmenu__field" }, rl = { class: "capmenu__fieldlabel" }, il = { class: "capmenu__field" }, $ = { class: "capmenu__fieldlabel" }, al = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let l = t, d = s, f = U(), m = ce(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => ln(rn, g)), D = n(() => ln(sn, g)), O = n(() => ln(fn, g)), k = n(() => ln(un, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => pn(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => pn(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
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
		function ee(e, t, n) {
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
		function te(e) {
			let t = ee(e, l.tracks.length + 1, F.value);
			t !== null && B(t === 0 ? null : pn(l.tracks[t - 1]));
		}
		function G(e) {
			let t = ee(e, l.audioTracks.length, I.value);
			t !== null && V(l.audioTracks[t].index);
		}
		function K(e) {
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
		function oe(e) {
			f.setAudioOffset(f.audioOffset + e * W);
		}
		function se(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		st(j, C(l, "open"), {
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
		}, [c(J, { name: P.value }, null, 8, ["name"])], 10, es), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", ns, [o("h3", rs, S(w(g)("player.subtitles")), 1), c(ot, {
				name: "x",
				label: w(g)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.subtitleTrack"),
				onKeydown: te
			}, [o("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !N.value,
				tabindex: F.value === 0 ? 0 : -1,
				onClick: s[1] ||= (e) => B(null)
			}, [o("span", os, [N.value ? i("", !0) : (v(), r(J, {
				key: 0,
				name: "check"
			}))]), o("span", ss, S(w(g)("player.off")), 1)], 8, as), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(pn)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(pn)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(pn)(e))
			}, [o("span", ls, [M.value === w(pn)(e) ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", us, S(w(ht)(e, w(g), x.value)), 1)], 8, cs))), 128))], 40, is),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", ds, [c(J, { name: "plus" })]), o("span", fs, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", ps, S(w(g)("player.audio")), 1), o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.audioTrack"),
				onKeydown: G
			}, [(v(!0), a(e, null, b(t.audioTracks, (e) => (v(), a("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: I.value === e.index ? 0 : -1,
				onClick: (t) => V(e.index)
			}, [o("span", gs, [t.activeAudio === e.index ? (v(), r(J, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", _s, S(w(ht)(e, w(g), x.value)), 1)], 8, hs))), 128))], 40, ms)], 64)) : i("", !0),
			o("div", ec, [o("span", tc, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => ae(-1)
				}, "−", 8, rc),
				o("span", ic, S(w(g)("player.delayValue", { offset: se(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => ae(1)
				}, "+", 8, ac),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, oc)
			], 8, nc)]),
			o("div", sc, [o("span", cc, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => oe(-1)
				}, "−", 8, uc),
				o("span", dc, S(w(g)("player.delayValue", { offset: se(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => oe(1)
				}, "+", 8, fc),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, pc)
			], 8, lc)]),
			o("h3", mc, S(w(g)("player.captionStyle")), 1),
			o("div", hc, [
				o("div", gc, [o("span", _c, S(w(g)("player.size")), 1), c(mt, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": K
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", el, [o("span", tl, S(w(g)("player.color")), 1), c(mt, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", nl, [o("span", rl, S(w(g)("player.background")), 1), c(mt, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", il, [o("span", $, S(w(g)("player.edge")), 1), c(mt, {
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
		], 8, ts)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-b2c6263c"]]), ol = { class: "subsearch" }, sl = { class: "subsearch__langs" }, cl = { class: "subsearch__legend" }, ll = { class: "subsearch__chips" }, ul = { class: "subsearch__actions" }, dl = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, fl = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, pl = { class: "subsearch__error-text" }, ml = {
	key: 3,
	class: "subsearch__prompt"
}, hl = {
	key: 4,
	class: "subsearch__list"
}, gl = { class: "subsearch__meta" }, _l = { class: "subsearch__release" }, eu = { class: "subsearch__signals" }, tu = { class: "subsearch__provider" }, nu = ["aria-label"], ru = {
	key: 2,
	class: "subsearch__stat"
}, iu = {
	key: 3,
	class: "subsearch__stat"
}, au = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let d = t, f = l, { t: p } = z(), m = te(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
		async function G(e) {
			let t = L(e);
			if (N.value.has(t) || F.value.has(t)) return;
			let n = new Set(N.value);
			n.add(t), N.value = n;
			try {
				let n = na([(await V().downloadSubtitle(d.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(F.value);
				r.add(t), F.value = r;
				let i = Z(e.language, g.value);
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
		}, { immediate: !0 }), E(() => d.mediaId, K), (n, l) => (v(), r(mn, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(Q, {
				variant: "ghost",
				onClick: U
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", ol, [
				o("fieldset", sl, [o("legend", cl, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", ll, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(hn, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(Z)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(Z)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", ul, [c(Q, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !B.value,
					onClick: H
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", dl, [c(gn, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : A.value ? (v(), a("div", fl, [
					c(J, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					o("span", pl, S(w(p)("player.subtitleSearchError")), 1),
					c(Q, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: H
					}, {
						default: D(() => [s(S(w(p)("common.retry")), 1)]),
						_: 1
					})
				])) : k.value && R.value.length === 0 ? (v(), r(er, {
					key: 2,
					icon: "captions",
					title: w(p)("player.subtitleSearchEmpty"),
					description: w(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", hl, [(v(!0), a(e, null, b(R.value, (e) => (v(), a("li", {
					key: L(e),
					class: "subsearch__item"
				}, [o("div", gl, [o("p", _l, S(e.releaseName || e.provider), 1), o("div", eu, [
					c(_n, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(Z)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (v(), r(_n, {
						key: 0,
						tone: "info",
						size: "sm",
						label: w(p)("player.subtitleHearingImpairedFull")
					}, {
						default: D(() => [s(S(w(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : i("", !0),
					o("span", tu, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(J, { name: "star" }), s(" " + S(e.rating), 1)], 8, nu)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", ru, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", iu, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(Q, {
					variant: "outline",
					size: "sm",
					"left-icon": F.value.has(L(e)) ? "check" : "plus",
					loading: N.value.has(L(e)),
					disabled: N.value.has(L(e)) || F.value.has(L(e)),
					"aria-label": w(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => G(e)
				}, {
					default: D(() => [s(S(N.value.has(L(e)) ? w(p)("player.subtitleAdding") : w(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (v(), a("p", ml, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), ou = ["width", "height"], su = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			s.value = mr(c);
		}
		let u = n(() => r.enabled && !r.reducedMotion && !s.value && (!i || r.tvOptIn)), d = n(() => Math.min(1, .85 * Math.max(0, r.intensity))), f = y(null), _ = y(!1), b = y(null), x = null, S = null, C = !1;
		function T(e) {
			if (C || typeof document > "u") return !1;
			try {
				if (!S && (x = document.createElement("canvas"), x.width = 112, x.height = 72, !(S = x.getContext("2d")))) throw Error("no 2d context");
				pr(S, ei(e));
				let t = x;
				if (!t) throw Error("glow canvas missing");
				let n = b.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return _r(t, r), !0;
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
				let { data: n } = t.getImageData(0, 0, 32, 18), r = gr(n, 32, 18);
				T(r) ? (_.value = !0, f.value = null) : (_.value = !1, f.value = hr(r));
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
		function ee() {
			if (z || !u.value || !r.video) return;
			let e = r.video;
			N(e) ? (z = !0, R = 0, B(e)) : document.hidden ? (z = !0, L = !0) : (M(), A || (z = !0, L = !0, H()));
		}
		function te() {
			z = !1, L = !1, P != null && F && F.cancelVideoFrameCallback(P), P = null, F = null, U();
		}
		E(() => [
			u.value,
			r.playing,
			r.video
		], ([e, t]) => {
			te(), e && t && ee();
		}, { immediate: !0 });
		let G = !1;
		g(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", W);
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				G || (c = e, l(), c.addEventListener?.("chargingchange", l), c.addEventListener?.("levelchange", l));
			}).catch(() => {});
		}), h(() => {
			G = !0, te(), typeof document < "u" && document.removeEventListener("visibilitychange", W), c?.removeEventListener?.("chargingchange", l), c?.removeEventListener?.("levelchange", l);
		});
		let K = n(() => {
			let e = { opacity: String(d.value) };
			return !_.value && f.value && (e.background = f.value), e;
		});
		return t({ sampleNow: M }), (e, t) => (v(), a("div", {
			class: p(["player__ambient", {
				"is-active": u.value,
				"is-bitmap": u.value && _.value
			}]),
			style: m(u.value ? K.value : void 0),
			"aria-hidden": "true"
		}, [o("canvas", {
			ref_key: "overlayRef",
			ref: b,
			class: "player__ambient-overlay",
			width: w(112),
			height: w(72),
			"aria-hidden": "true"
		}, null, 8, ou)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), cu = ["aria-label"], lu = { class: "resume__label" }, uu = { class: "resume__time numeric" }, du = { class: "resume__actions" }, fu = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", lu, [
			s(S(l.value[0]), 1),
			o("span", uu, S(w(tt)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", du, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(J, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(J, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, cu));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), pu = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], mu = /* @__PURE__ */ new Set([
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
function hu(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function gu(...e) {
	return e.some((e) => mu.has(hu(e)));
}
var _u = 3e4;
function ed(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && ad.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function td(e) {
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
var nd = 2 * Math.PI * 15;
function rd(e, t, n = nd) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var id = /* @__PURE__ */ new Map([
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
]), ad = /* @__PURE__ */ new Map([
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
]), od = /* @__PURE__ */ new Set(["h264"]), sd = /* @__PURE__ */ new Map([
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
function cd(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = ad.get(t);
	return n === void 0 ? "transcode" : od.has(n) ? "direct" : "probe";
}
function ld(e) {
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
var ud = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function dd(e, t = "video/mp4") {
	let n = id.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function fd(e, t = "video/mp4") {
	if (!e) return !0;
	let n = dd(e, t);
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
async function pd(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = ad.get(n), i = r === void 0 ? void 0 : sd.get(r);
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
async function md(e, t, n = "") {
	if (gu(...e)) return !0;
	let r = e.map((e) => hu(e)).find((e) => pu.includes(e)) ?? "";
	if (!pu.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return ud.get(t) ?? "video/mp4";
	}(r), a = cd(n);
	if (a === "transcode" || a === "probe" && !await pd(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await fd(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var hd = ["aria-label"], gd = ["src"], _d = { class: "upnext__body" }, ef = { class: "upnext__eyebrow" }, tf = { class: "upnext__title" }, nf = {
	key: 0,
	class: "upnext__cd numeric"
}, rf = { class: "upnext__actions" }, af = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, of = ["r"], sf = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], cf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => rd(l.remaining, l.total));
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
			}, null, 8, gd)) : i("", !0),
			o("div", _d, [
				o("p", ef, S(w(r)("player.upNext")), 1),
				o("h4", tf, S(e.media.name), 1),
				e.counting ? (v(), a("p", nf, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", rf, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(J, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", af, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, of), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(nd),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, sf)])) : i("", !0)
		], 8, hd));
	}
}), [["__scopeId", "data-v-356d9735"]]), lf = {
	class: "transcode",
	role: "alert"
}, uf = { class: "transcode__card" }, df = { class: "transcode__heading" }, ff = { class: "transcode__body" }, pf = { class: "transcode__actions" }, mf = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = z();
		return (t, i) => (v(), a("div", lf, [o("div", uf, [
			c(J, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", df, S(w(r)("player.transcodeHeading")), 1),
			o("p", ff, S(e.title ? w(r)("player.transcodeBodyTitled", { title: e.title }) : w(r)("player.transcodeBodyUntitled")), 1),
			o("div", pf, [o("button", {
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
}), [["__scopeId", "data-v-e7de5c54"]]), hf = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, gf = { class: "prep__card" }, _f = { class: "prep__heading" }, ep = { class: "prep__body" }, tp = ["aria-label", "aria-valuenow"], np = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", hf, [o("div", gf, [
			c(J, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", _f, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", ep, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, tp),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(J, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), rp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
}), [["__scopeId", "data-v-6363ccc6"]]), ip = ["aria-label"], ap = ["onClick"], op = { class: "skip-controls__label" }, sp = 5, cp = 30, lp = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = d(e.startMs), r = n - sp, i = n + cp;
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
		}, [o("span", op, S(h(e.type)), 1), c(J, { name: "skip-forward" })], 8, ap))), 128))], 8, ip)) : i("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), up = ["aria-label", "aria-expanded"], dp = ["aria-label"], fp = { class: "chapterlist__head" }, pp = { class: "chapterlist__title" }, mp = ["aria-label"], hp = ["onClick"], gp = { class: "chapterlist__index" }, _p = { class: "chapterlist__name" }, em = { class: "chapterlist__meta" }, tm = { class: "chapterlist__time" }, nm = {
	key: 0,
	class: "chapterlist__duration"
}, rm = {
	key: 1,
	class: "chapterlist__empty"
}, im = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = tt(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = tt(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		st(_, C(s, "open"), {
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
		}, [c(J, { name: "list" })], 10, up), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", fp, [o("h3", pp, S(w(u)("player.chapters")), 1), c(ot, {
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
			o("span", gp, S(e.index), 1),
			o("span", _p, S(e.label), 1),
			o("span", em, [o("span", tm, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", nm, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, hp)]))), 128))], 8, mp)) : (v(), a("p", rm, S(w(u)("player.noChapters")), 1))], 8, dp)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-7c82401b"]]), am = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, om = { class: "marker-timeline__ticks" }, sm = [
	"title",
	"aria-label",
	"onClick"
], cm = { class: "marker-timeline__tooltip" }, lm = { class: "marker-timeline__tooltip-label" }, um = { class: "marker-timeline__tooltip-time numeric" }, dm = ["onClick"], fm = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		}, [_.value ? (v(), a("div", am, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", om, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ insetInlineStart: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(tt)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(tt)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, sm), o("span", cm, [
			o("span", lm, S(e.label), 1),
			o("span", um, S(w(tt)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, dm)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), pm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], mm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, hm = ["aria-label"], gm = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], _m = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SleepTimer",
	props: /*@__PURE__*/ d({ onExpire: { type: Function } }, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: ["update:open"],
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
		function A() {
			C &&= (clearInterval(C), void 0);
		}
		function j(e) {
			g.value = e, e === 0 ? (A(), _.value = 0) : function(e) {
				A(), _.value = e, e <= 0 || (C = setInterval(() => {
					--_.value, _.value <= 0 && (A(), _.value = 0, l.onExpire());
				}, 1e3));
			}(e);
		}
		function M(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let N = T(r, "open"), P = y(null), F = y(null), I = y(null), L = y(0);
		function R() {
			x.value ? (j(0), N.value = !1) : N.value = !N.value;
		}
		function B() {
			return Array.from(I.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function V(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function H() {
			let e = m.value.findIndex((e) => e.value === g.value);
			L.value = e >= 0 ? e : 0, N.value = !0;
		}
		function U(e) {
			N.value = !1, e && f(() => F.value?.focus());
		}
		function W(e, t = !0) {
			j(e), N.value = !1, t && f(() => F.value?.focus());
		}
		function ee(e) {
			let t = B();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), V(t, L.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), V(t, L.value - 1);
					break;
				case "Home":
					e.preventDefault(), V(t, 0);
					break;
				case "End":
					e.preventDefault(), V(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), W(m.value[L.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), U(!0);
					break;
				case "Tab": U(!1);
			}
		}
		function te(e) {
			P.value && e.target instanceof Node && !P.value.contains(e.target) && U(!1);
		}
		return E(N, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", te, !0), f(() => V(B(), L.value))) : document.removeEventListener("pointerdown", te, !0));
		}), h(() => {
			A(), typeof document < "u" && document.removeEventListener("pointerdown", te, !0);
		}), s({ toggleOpen: R }), (n, r) => (v(), a("div", {
			ref_key: "rootEl",
			ref: P,
			class: p(["sleep-timer", { "is-active": x.value }])
		}, [o("button", {
			ref_key: "triggerEl",
			ref: F,
			type: "button",
			class: p(["sleep-timer__trigger", { "is-active": x.value }]),
			"aria-label": x.value ? w(u)("player.sleepTimerRemaining", { time: M(_.value) }) : w(u)("player.sleepTimer"),
			"aria-expanded": N.value,
			"aria-haspopup": "listbox",
			"aria-controls": N.value ? "sleep-timer-menu" : void 0,
			onClick: R,
			onKeydown: [O(k(H, ["prevent"]), ["down"]), O(k(H, ["prevent"]), ["up"])]
		}, [c(J, { name: "moon" }), x.value ? (v(), a("span", mm, S(M(_.value)), 1)) : i("", !0)], 42, pm), c(t, { name: "dropdown" }, {
			default: D(() => [N.value ? (v(), a("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: I,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": w(u)("player.sleepTimer"),
				onKeydown: ee
			}, [(v(!0), a(e, null, b(m.value, (e, t) => (v(), a("li", {
				key: e.value,
				class: p(["sleep-timer__option", { "is-selected": g.value === e.value }]),
				role: "option",
				"aria-selected": g.value === e.value,
				tabindex: L.value === t ? 0 : -1,
				onFocus: (e) => function(e) {
					L.value = e;
				}(t),
				onClick: (t) => W(e.value)
			}, S(e.label), 43, gm))), 128))], 40, hm)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-4712c217"]]), eh = ["aria-label", "aria-expanded"], th = ["aria-label"], nh = { class: "castmenu__head" }, rh = { class: "castmenu__title" }, ih = {
	key: 0,
	class: "castmenu__state"
}, ah = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, oh = {
	key: 2,
	class: "castmenu__state"
}, sh = {
	key: 0,
	class: "castmenu__section"
}, ch = { class: "castmenu__title castmenu__title--sub" }, lh = { class: "castmenu__group" }, uh = { class: "castmenu__name" }, dh = [
	"disabled",
	"aria-label",
	"onClick"
], fh = {
	key: 1,
	class: "castmenu__section"
}, ph = { class: "castmenu__title castmenu__title--sub" }, mh = { class: "castmenu__group" }, hh = { class: "castmenu__name" }, gh = [
	"disabled",
	"aria-label",
	"onClick"
], _h = {
	key: 2,
	class: "castmenu__section"
}, eg = { class: "castmenu__title castmenu__title--sub" }, tg = { class: "castmenu__group" }, ng = { class: "castmenu__name" }, rg = [
	"disabled",
	"aria-label",
	"onClick"
], ig = {
	key: 3,
	class: "castmenu__section"
}, ag = { class: "castmenu__title castmenu__title--sub" }, og = { class: "castmenu__group" }, sg = { class: "castmenu__name" }, cg = {
	key: 0,
	class: "castmenu__badge"
}, lg = [
	"disabled",
	"aria-label",
	"onClick"
], ug = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let s = t, l = r, { t: d } = z(), f = te(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
		function I(e, t) {
			return M.value.includes(F(e, t)) ? !0 : e === "dlna" && j.value.some((e) => e.id === t && e.has_active_session);
		}
		async function L() {
			x.value = !0, D.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				ur(s.apiBase),
				nr(s.apiBase),
				cr(s.apiBase),
				or(s.apiBase)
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
					if (e === "cast") await tr(s.apiBase, t);
					else if (e === "airplay") await ir(s.apiBase, t);
					else {
						await dr(s.apiBase, t);
						let e = j.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					M.value = M.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await fr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else if (e === "roku") await lr(s.apiBase, t, {
						mediaUrl: s.mediaUrl,
						title: s.title
					});
					else if (e === "airplay") await sr(s.apiBase, t, {
						audioUrl: s.mediaUrl,
						durationSeconds: s.durationSeconds > 0 ? s.durationSeconds : void 0
					});
					else {
						await ar(s.apiBase, t, {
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
				f.error(ti(e, d(i ? "player.castStopFailed" : "player.castStartFailed"), m?.locale ?? null));
			} finally {
				N.value = null;
			}
		}
		st(_, C(s, "open"), {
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
		}, [c(J, { name: "cast" })], 10, eh), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", nh, [o("h3", rh, S(w(d)("player.castMenuTitle")), 1), c(ot, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", ih, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", ah, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", oh, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", sh, [o("h4", ch, S(w(d)("player.castFamilyChromecast")), 1), o("div", lh, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", uh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, dh)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", fh, [o("h4", ph, S(w(d)("player.castFamilyAirplay")), 1), o("div", mh, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", hh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, gh)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", _h, [o("h4", eg, S(w(d)("player.castFamilyRoku")), 1), o("div", tg, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", ng, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, rg)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", ig, [o("h4", ag, S(w(d)("player.castFamilyDlna")), 1), o("div", og, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", sg, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", cg, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, lg)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, th)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), dg = {
	key: 0,
	class: "syncplay-overlay"
}, fg = { class: "syncplay-overlay__badge" }, pg = { class: "syncplay-overlay__label" }, mg = { class: "syncplay-overlay__status-label" }, hg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, gg = { class: "syncplay-overlay__reconnect-label" }, _g = { class: "syncplay-overlay__members" }, e_ = { class: "syncplay-overlay__member-count" }, t_ = { class: "syncplay-overlay__member-list" }, n_ = { class: "syncplay-overlay__member-name" }, r_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, i_ = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let r = t, { t: l } = z(), u = ee(), d = L(), f = n(() => r.apiBase ?? d.value), m = n(() => u.currentRoom?.name ?? "SyncPlay"), h = n(() => u.onlineMembers.length), g = n(() => u.syncStatus), _ = n(() => {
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
		return (t, n) => w(u).isInRoom ? (v(), a("div", dg, [
			o("div", fg, [c(J, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", pg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(J, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", mg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", hg, [
				c(J, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", gg, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(Q, {
					variant: "ghost",
					size: "sm",
					onClick: C
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			o("div", _g, [o("span", e_, [c(J, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", t_, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", n_, S(e.name ?? l("syncplay.unknownMember")), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", r_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(Q, {
				variant: "ghost",
				size: "sm",
				onClick: x
			}, {
				default: D(() => [s(S(w(l)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : i("", !0);
	}
}), [["__scopeId", "data-v-a740c0ac"]]);
function a_(e, t) {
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
var o_ = { class: "player__stage" }, s_ = ["src", "poster"], c_ = [
	"src",
	"srclang",
	"label"
], l_ = {
	key: 0,
	class: "player__buffering"
}, u_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, d_ = { class: "player__meta" }, f_ = ["aria-label"], p_ = { class: "player__meta-text" }, m_ = { class: "player__eyebrow" }, h_ = { class: "player__title" }, g_ = { class: "player__sub numeric" }, __ = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, e1 = {
	key: 1,
	class: "player__center"
}, t1 = ["aria-label"], n1 = ["aria-label"], r1 = ["aria-label"], i1 = { class: "player__btnrow" }, a1 = ["aria-label"], o1 = ["aria-label"], s1 = ["aria-label"], c1 = { class: "player__time numeric" }, l1 = ["aria-label", "aria-pressed"], u1 = ["title"], d1 = ["aria-label"], f1 = ["aria-label"], p1 = ["aria-label", "aria-pressed"], m1 = ["aria-label", "aria-pressed"], h1 = ["aria-label"], g1 = { class: "similar-modal" }, _1 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, e0 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, t0 = { class: "similar-modal__state-title" }, n0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, r0 = { class: "similar-modal__state-title" }, i0 = { class: "similar-modal__state-hint" }, a0 = {
	key: 3,
	class: "similar-modal__results"
}, o0 = ["onClick"], s0 = { class: "similar-modal__poster" }, c0 = ["src", "alt"], l0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, u0 = { class: "similar-modal__result-body" }, d0 = { class: "similar-modal__result-title" }, f0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, p0 = { key: 0 }, m0 = /*#__PURE__*/ Y(/* @__PURE__ */ l({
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
		let { imgSrc: d } = V(), m = t, _ = l, x = U(), C = ce(), { t: T } = z(), O = ee(), A = re(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
		function P() {
			A.toggleFavorite(m.media.id, fn());
		}
		function F(e) {
			A.setLike(m.media.id, e, fn());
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
		], B = y(null), H = y(null), W = y(null), G = y(!0), K = n(() => Math.floor(x.position)), ne = y(!1), ie = y(!1), ae = y(!1), oe = y(!1), de = ut(), fe = y(!1), q = y(!1), he = y(!1), _e = y(!1), at = y(null), ot = y(null), st = y(!1), lt = y(!1), dt = y(!1), pt = y(!1), Y = n(() => Math.floor(x.duration || 0)), mt = te(), ht = y(!1);
		function _t(e) {
			mt.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let nn = n(() => fe.value ? 1.35 : 1), X = y(gu(m.streamUrl, m.media.path)), rn = n(() => ld(m.media.streams)), an = 0;
		async function on() {
			let e = ++an;
			if (X.value) return;
			let t = await md([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], rn.value);
			if (e !== an || !t || X.value) return;
			X.value = !0;
			let n = B.value?.currentTime ?? 0;
			ar(n > 0 ? n : dr.value);
		}
		E([() => m.playbackAudioTracks, rn], () => {
			on();
		}, { immediate: !0 });
		let sn = u("phlixConfig", null), ln = L(), un = u("resumeReporter", null), dn = !1;
		function fn() {
			return ln.value;
		}
		let Z = eo({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: sn?.playerHlsConfig
		}), pn = rt({ apiBase: () => m.apiBase ?? "" }), Q = null;
		function hn(e) {
			Q !== null && clearTimeout(Q), Q = setTimeout(() => {
				Q = null, pn.fetch(e);
			}, 0);
		}
		let _n = n(() => m.thumbnailAt ?? pn.thumbnailAt), er = n(() => X.value ? void 0 : m.streamUrl), tr = n(() => X.value && Z.state.value !== "ready"), nr = n(() => X.value && (Z.state.value === "preparing" || Z.state.value === "idle")), ir = n(() => X.value && Z.state.value === "error");
		function ar(e = 0, t) {
			let n = B.value, r = la(navigator.connection?.downlinkMax);
			n && Z.start(n, m.media.id, r, e, t ? { leg: t } : void 0);
		}
		function or() {
			let e = B.value?.currentTime ?? 0;
			ar(e > 0 ? e : dr.value);
		}
		function sr(e) {
			x.quality === "original" && e !== "auto" ? Z.loadVariantPlaylist(ge) : le(e) ? Z.setLevel(e) : Z.loadVariantPlaylist(e);
		}
		let cr = !1;
		function lr() {
			C.defaultQuality = me;
		}
		function ur() {
			let e = Z.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = Z.variants.value;
				if (!t || t.length === 0) return !1;
				if (ue(e, t)) Z.loadVariantPlaylist(ge);
				else {
					let t = se(e);
					t >= 0 && Z.setNextLevel(t), lr();
				}
				return !0;
			}
			let n = pe(e, t);
			return n >= 0 ? Z.setNextLevel(n) : lr(), !0;
		}
		E(() => Z.levels.value, (e) => {
			cr || e.length === 0 || ur() && (cr = !0);
		}), E(() => Z.variants.value, (e) => {
			!cr && e?.length && f(() => {
				cr || ur() && (cr = !0);
			});
		}, { deep: !0 });
		let dr = y(x.resumePositionFor(m.media.id) ?? 0), fr = y(!X.value && dr.value > 0), pr = null, mr = y(!1), hr = y(8), gr, _r = y(null), ei = y(0), ti = y(!1), ri = y([]), ii = y(!1), ai = y(null);
		function oi(e, t) {
			_r.value = e, ei.value = t, ri.value = [], ai.value = null, ti.value = !0, di(e, t);
		}
		let si = null, ci = null, li = null;
		function ui() {
			let e = m.apiBase ?? "";
			return (ci === null || li !== e) && (ci = new I({ baseUrl: e }), li = e), ci;
		}
		async function di(e, t) {
			si?.abort();
			let n = si = new AbortController();
			ii.value = !0, ai.value = null;
			try {
				let r = await ui().searchByMarker(e, t, 30, 20, n.signal);
				ri.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				ai.value = T("player.similarFailed"), ri.value = [];
			} finally {
				si === n && (ii.value = !1);
			}
		}
		function fi() {
			si?.abort(), ti.value = !1, ri.value = [], ai.value = null, _r.value = null;
		}
		function mi() {
			_r.value !== null && di(_r.value, ei.value);
		}
		let hi = u(j, null), gi = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, _i = n(() => _r.value ? T(gi[_r.value]) : T("player.similarMedia")), ea = n(() => x.upNext);
		function ta() {
			X.value = gu(m.streamUrl, m.media.path), on(), dr.value = x.resumePositionFor(m.media.id) ?? 0, fr.value = !X.value && dr.value > 0, pr = null, tc = !1, cs = !1, as.value = [], is.value = !1, ls = !1, lo.value = -1, ms = null, cr = !1, dn = !1, to(), da = !1, fa = null, ha = 0, ma = 0, aa(), mr.value = !1, Z.reset(), B.value && (B.value.currentTime = 0), X.value && ar(dr.value), hn(m.media.id);
		}
		function na(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : pr = n, O.notifyTransportCommand("", "seek", { position: n });
		}
		function ra() {
			na(dr.value), fr.value = !1, B.value?.play()?.catch(() => {});
		}
		function ia() {
			pr = null, na(0), x.clearResume(m.media.id), fr.value = !1, B.value?.play()?.catch(() => {});
		}
		function aa() {
			gr &&= (clearInterval(gr), void 0);
		}
		function oa() {
			dn || (dn = !0, un?.finish()), hl(), G.value = !0, x.upNext && (mr.value = !0, C.autoplay && (hr.value = 8, aa(), gr = setInterval(() => {
				--hr.value, hr.value <= 0 && (aa(), sa());
			}, 1e3)));
		}
		function sa() {
			aa(), mr.value = !1;
			let e = x.next(m.streamUrlFor);
			e && _("play-next", e);
		}
		function ca() {
			aa(), mr.value = !1;
		}
		function ua() {
			if (X.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			if (function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) {
				let t = ga();
				to(), X.value = !0, ar(e?.currentTime ?? 0, t);
			}
		}
		let da = !1, fa = null, pa = null, ma = 0, ha = 0;
		function ga() {
			if (da) return fa;
			da = !0;
			let e = m.media?.id;
			return e == null || e === "" ? null : fa = ui().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, ed({ videoCodec: rn.value })).catch(() => {});
		}
		function _a() {
			if (pa !== null || da || X.value) return;
			let e = B.value;
			e && (ma = Date.now(), ha = e.currentTime, pa = setTimeout(() => {
				pa = null;
				let e = B.value;
				if (e && !X.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), ma, e.currentTime, ha)) {
					let t = ga();
					X.value = !0, ar(e.currentTime, t);
				}
			}, _u));
		}
		function to() {
			pa !== null && (clearTimeout(pa), pa = null);
		}
		let no = y([]), ro = y([]), io = y(-1), ao = y(!1), oo = n(() => Z.state.value === "ready" && Z.audioTracks.value.length > 0), so = n(() => Z.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), co = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), lo = y(-1), uo = n(() => !oo.value && !X.value && ro.value.length === 0 && co.value.length > 1), fo = n(() => ro.value.length > 0 ? !1 : Z.state.value === "ready" ? !oo.value && Z.hasAudio.value : !X.value && !uo.value && co.value.length === 1), po = n(() => oo.value ? so.value : uo.value ? co.value : ro.value.length > 0 ? ro.value : fo.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : ro.value), es = n(() => {
			if (oo.value) return Z.currentAudioTrack.value;
			if (uo.value) {
				if (lo.value >= 0) return lo.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return ro.value.length === 0 && fo.value ? 0 : io.value;
		}), ts = y(!1), ns = x.subtitleLang, rs = n(() => {
			let e = m.apiBase ?? "", t = X.value ? Z.subtitleTracks.value : a_(e, m.playbackSubtitleTracks ?? []);
			if (as.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = a_(e, as.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), is = y(!1), as = y([]), os = n(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(C.defaultSubtitleLang), t(C.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function ss(e) {
			let t = e.url.split("?")[0];
			as.value.some((e) => e.url.split("?")[0] === t) || (as.value = [...as.value, e]);
		}
		let cs = !1, ls = !1;
		function us() {
			if (cs) return;
			if (C.subtitlePreferenceSet) {
				cs = !0;
				return;
			}
			let e = rs.value.find((e) => e.default);
			if (!e) return;
			let t = no.value.find((t) => t.language === (e.language || e.label));
			t && (x.setSubtitle(t.language), ns = t.language, cs = !0);
		}
		function ds() {
			if (ls) return;
			let e = C.defaultAudioLang;
			if (!e || uo.value) return;
			let t = po.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			n < 0 || (hs(n), ls = !0);
		}
		let fs = n(() => no.value.some((e) => e.language === x.subtitleLang));
		function ps() {
			let e = B.value;
			no.value = tn(e), ro.value = en(e), io.value = gt(e), us(), ds();
		}
		let ms = null;
		function hs(e) {
			if (!fo.value) {
				if (ls = !0, oo.value) Z.setAudioTrack(e);
				else if (uo.value) {
					if (e === es.value) return;
					lo.value = e, ms = e, X.value = !0, ar(B.value?.currentTime ?? 0);
				} else cn(B.value, e), io.value = e;
			}
		}
		E(oo, (e) => {
			if (!e || ms === null) return;
			let t = ms;
			ms = null, t >= 0 && t < Z.audioTracks.value.length && Z.setAudioTrack(t);
		}), E(rs, () => {
			f(() => ps());
		}, { deep: !0 });
		let gs = null, _s, ec = n(() => {
			let e = [];
			m.media.year && e.push({ text: String(m.media.year) }), m.media.rating && e.push({
				text: m.media.rating,
				cert: !0
			}), m.media.runtime && e.push({ text: `${m.media.runtime}m` });
			let t = m.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), tc = !1;
		function nc() {
			if (!m.autoplay || tc || fr.value || tr.value) return;
			let e = B.value;
			if (!e || !e.paused) return;
			tc = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (x.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function rc() {
			nc();
		}
		function ic() {
			m.prevEpisode && _("play-episode", m.prevEpisode);
		}
		function ac() {
			m.nextEpisode && _("play-episode", m.nextEpisode);
		}
		function oc() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), ga());
			}) : e.pause());
		}
		function sc(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function cc() {
			if ($ !== null && (clearInterval($), $ = null), ol) {
				ol = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), _a(), O.notifyTransportCommand("", "play");
		}
		function lc() {
			x.pause(), x.setMediaPositionState(), ne.value = !1, O.notifyTransportCommand("", "pause");
		}
		function uc() {
			ne.value = !0, hl(), G.value = !0;
			let e = B.value;
			e && e.currentTime > 0 && _a();
		}
		function dc() {
			ne.value = !1, tu();
		}
		function fc() {
			let e = B.value;
			e && (pa !== null && e.currentTime > ha && to(), x.updateProgress(e.currentTime, e.duration, sc(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function pc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, pr !== null && (e.currentTime = e.duration ? Math.min(e.duration, pr) : pr, pr = null), x.updateProgress(e.currentTime, e.duration, sc(e), !0), x.setMediaPositionState(), ps());
		}
		function mc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, sc(e));
		}
		function hc() {
			let e = B.value;
			e && (!ol && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
		}
		function gc() {
			let e = B.value;
			e && e.playbackRate !== x.rate && x.setRate(e.playbackRate), x.setMediaPositionState();
		}
		function _c() {
			x.setMediaPositionState();
		}
		function el() {
			x.setMediaPositionState();
		}
		function tl(e) {
			let t = B.value;
			if (t && x.duration > 0) {
				let n = Math.min(x.duration, Math.max(0, e));
				t.currentTime = n, O.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function nl(e) {
			tl(x.position + e);
		}
		function rl() {
			ae.value = !0, tu();
		}
		function il() {
			ae.value = !1, tu();
		}
		let $ = null, ol = !1;
		function sl() {
			let e = B.value;
			if (!e) {
				x.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), x.pause();
				return;
			}
			$ !== null && (clearInterval($), $ = null), ol = !0;
			let t = .05;
			$ = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : ($ !== null && clearInterval($), $ = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		ft({
			playPause: oc,
			seekBy: nl,
			frameStep: (e) => {
				x.playing || tl(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: ll,
			toggleCaptions: function() {
				if (fs.value) ns = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = ns && no.value.some((e) => e.language === ns) ? ns : no.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: cl,
			togglePip: dl,
			skipIntro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && tl(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && tl(t.startMs / 1e3);
			},
			sleepTimer: function() {
				at.value?.toggleOpen();
			},
			seekToPercent: (e) => tl(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				oe.value = !oe.value;
			},
			toggleQuality: () => {
				X.value ? (st.value = !st.value, ot.value?.toggleMenu?.()) : mt.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !oe.value && !ao.value && !ts.value && !ht.value && !is.value && !ti.value && !pt.value && !st.value && !lt.value && !dt.value });
		function cl() {
			fe.value = !fe.value, _("theater", fe.value);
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
			e && (e.type === "seekTo" ? na(e.value) : e.type === "seekBy" && na(x.position + e.value));
		});
		function ll() {
			if (typeof document > "u") return;
			if (!_e.value) {
				cl();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function ul() {
			ie.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function dl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function fl() {
			q.value = !0;
		}
		function pl() {
			q.value = !1;
		}
		let ml = 0;
		function hl() {
			_s &&= (clearTimeout(_s), void 0);
		}
		function gl(e) {
			_s = setTimeout(_l, e);
		}
		function _l() {
			if (_s = void 0, !x.playing || ae.value || ne.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - ml;
			t < e ? gl(e - t) : G.value = !1;
		}
		function eu() {
			hl(), !x.playing || ae.value || ne.value || gl(m.idleTimeout ?? 3e3);
		}
		function tu() {
			ml = Date.now(), G.value = !0, eu();
		}
		function nu() {
			ml = Date.now(), G.value && _s !== void 0 || tu();
		}
		function ru(e) {
			ct(e) && tu();
		}
		let iu = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", ou = "data-phlix-prev-tabindex", cu = "__phlix_no_tabindex__";
		function lu(e) {
			let t = H.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(iu) ? [n] : Array.from(n.querySelectorAll(iu));
				for (let n of t) if (e) {
					let e = n.getAttribute(ou);
					e === null || e === cu ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(ou);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(ou, n.getAttribute("tabindex") ?? cu), n.setAttribute("tabindex", "-1"));
			}
		}
		E(G, (e) => {
			typeof document < "u" && (lu(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (fr.value = !1, ca(), eu()) : (hl(), ne.value = !1, G.value = !0);
		}), pi(B);
		let uu = null;
		g(() => {
			x.fullPlayerMounted = !0, x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", ul), document.addEventListener("keydown", ru), he.value = document.pictureInPictureEnabled === !0, _e.value = document.fullscreenEnabled === !0), uu = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => tl(e),
				onNext: () => sa(),
				onPrevious: () => ic()
			}), gs = B.value?.textTracks ?? null, gs?.addEventListener?.("addtrack", ps), gs?.addEventListener?.("removetrack", ps), ps(), X.value && ar(dr.value), hn(m.media.id);
		}), E(() => m.media, (e) => {
			x.setCurrent(e, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), ta();
		}), E(() => m.media?.id, () => {
			A.hydrate(m.media);
		}), E(() => O.currentSession, (e) => {
			e && (e.state === "playing" ? (B.value?.play()?.catch(() => {}), x.play()) : e.state === "paused" && (B.value?.pause(), x.pause()), O.updateLocalPosition(x.position), Math.abs(O.driftAmount) > 2 && na(e.playbackPosition));
		});
		let du = null;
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
				}), B.value?.play()?.catch(() => {}), x.play(), O.consumePendingPlayMedia(), du = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			du !== n && (du = n, _("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), h(() => {
			un?.reportFinal?.(), x.fullPlayerMounted = !1, hl(), aa(), Z.cleanup(), x.miniPlayer || (x.hlsMasterUrl = ""), typeof document < "u" && (document.removeEventListener("fullscreenchange", ul), document.removeEventListener("keydown", ru)), uu?.(), gs?.removeEventListener?.("addtrack", ps), gs?.removeEventListener?.("removetrack", ps), $ !== null && (clearInterval($), $ = null), Q !== null && (clearTimeout(Q), Q = null), to(), si?.abort();
		}), (n, l) => (v(), a("div", {
			ref_key: "containerRef",
			ref: H,
			class: p(["player", {
				"is-chrome-hidden": !G.value,
				"is-theater": fe.value
			}]),
			"data-player-surface": "",
			onPointermove: nu,
			onPointerdown: tu,
			onFocusin: tu
		}, [c(su, {
			video: B.value,
			enabled: w(C).atmosphere,
			"tv-opt-in": w(C).atmosphere,
			playing: w(x).playing,
			"reduced-motion": w(C).effectiveReducedMotion,
			intensity: nn.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), o("div", o_, [
			o("video", {
				ref_key: "videoRef",
				ref: B,
				class: "player__video",
				src: er.value,
				poster: w(d)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: cc,
				onPause: lc,
				onTimeupdate: fc,
				onLoadedmetadata: pc,
				onCanplay: rc,
				onWaiting: uc,
				onStalled: uc,
				onPlaying: dc,
				onProgress: mc,
				onVolumechange: hc,
				onRatechange: gc,
				onSeeked: _c,
				onDurationchange: el,
				onEnded: oa,
				onError: ua,
				onEnterpictureinpicture: fl,
				onLeavepictureinpicture: pl,
				onClick: oc
			}, [(v(!0), a(e, null, b(rs.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, c_))), 128))], 40, s_),
			l[23] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[24] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			ne.value ? (v(), a("div", l_, [c(gn, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", u_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", d_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(J, { name: "arrow-left" })], 8, f_), o("div", p_, [
				o("p", m_, S(w(T)("player.nowPlaying")), 1),
				o("h2", h_, S(t.media.name), 1),
				o("div", g_, [(v(!0), a(e, null, b(ec.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", __, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			tr.value ? i("", !0) : (v(), a("div", e1, [
				G.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => nl(-10), ["stop"])
				}, [c(J, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, t1)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(oc, ["stop"])
				}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, n1),
				G.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => nl(10), ["stop"])
				}, [c(J, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, r1)) : i("", !0)
			])),
			c(_o, {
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
			tr.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: W,
				class: "player__controls",
				onClick: l[12] ||= k(() => {}, ["stop"])
			}, [
				c(nt, {
					position: K.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": _n.value,
					onSeek: tl,
					onScrubStart: rl,
					onScrubEnd: il
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(fm, {
					key: 0,
					position: K.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: tl,
					onSimilar: oi
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", i1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: ic
					}, [c(J, { name: "skip-back" })], 8, a1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: oc
					}, [c(J, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, o1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: ac
					}, [c(J, { name: "skip-forward" })], 8, s1)) : i("", !0),
					o("span", c1, [
						s(S(w(tt)(K.value)), 1),
						l[21] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(tt)(w(x).duration)), 1)
					]),
					l[22] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(J, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, l1),
					c(et, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(it),
					c(ho, {
						open: lt.value,
						"onUpdate:open": l[3] ||= (e) => lt.value = e
					}, null, 8, ["open"]),
					c(go, {
						ref_key: "qualityMenuRef",
						ref: ot,
						open: st.value,
						"onUpdate:open": l[4] ||= (e) => st.value = e,
						levels: w(Z).levels.value,
						variants: w(Z).variants.value,
						"current-level": w(Z).currentLevel.value,
						"auto-enabled": w(Z).autoEnabled.value,
						"active-height": w(Z).activeLevelHeight.value,
						onSelect: sr
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					X.value ? i("", !0) : (v(), a("span", {
						key: 2,
						class: "player__direct-badge",
						title: w(T)("player.qualityDirectStream")
					}, S(w(T)("player.directStream")), 9, u1)),
					c(al, {
						open: ao.value,
						"onUpdate:open": l[5] ||= (e) => ao.value = e,
						tracks: no.value,
						"audio-tracks": po.value,
						"active-audio": es.value,
						onSelectAudio: hs,
						onAddSubtitles: l[6] ||= (e) => is.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					c(im, {
						open: ts.value,
						"onUpdate:open": l[7] ||= (e) => ts.value = e,
						chapters: t.chapters ?? [],
						onSeek: tl
					}, null, 8, ["open", "chapters"]),
					c(_m, {
						ref_key: "sleepTimerRef",
						ref: at,
						open: dt.value,
						"onUpdate:open": l[8] ||= (e) => dt.value = e,
						"on-expire": sl
					}, null, 8, ["open"]),
					c(ug, {
						open: pt.value,
						"onUpdate:open": l[9] ||= (e) => pt.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": Y.value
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
						onClick: l[10] ||= (e) => ht.value = !0
					}, [c(J, { name: "user" })], 10, d1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[11] ||= (e) => oe.value = !0
					}, [c(J, { name: "info" })], 8, f1),
					he.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": q.value }]),
						"aria-label": q.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": q.value,
						onClick: dl
					}, [c(J, { name: "pip" })], 10, p1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": fe.value }]),
						"aria-label": fe.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": fe.value,
						onClick: cl
					}, [c(J, { name: "theater" })], 10, m1),
					_e.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": ie.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: ll
					}, [c(J, { name: ie.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, h1)) : i("", !0)
				])
			], 512)),
			tr.value ? i("", !0) : (v(), r(rp, {
				key: 3,
				position: K.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: tl
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			tr.value ? i("", !0) : (v(), r(lp, {
				key: 4,
				position: K.value,
				markers: t.markers,
				onSkip: tl
			}, null, 8, ["position", "markers"])),
			fr.value && !tr.value ? (v(), r(fu, {
				key: 5,
				seconds: dr.value,
				onResume: ra,
				onRestart: ia
			}, null, 8, ["seconds"])) : i("", !0),
			mr.value && ea.value && !tr.value ? (v(), r(cf, {
				key: 6,
				media: ea.value,
				remaining: hr.value,
				total: w(8),
				counting: w(C).autoplay,
				onPlayNow: sa,
				onCancel: ca
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : i("", !0),
			c(mn, {
				modelValue: ti.value,
				"onUpdate:modelValue": l[13] ||= (e) => ti.value = e,
				title: _i.value,
				size: "lg",
				onClose: fi
			}, {
				default: D(() => [o("div", g1, [ii.value ? (v(), a("div", _1, [c(gn, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : ai.value ? (v(), a("div", e0, [
					c(J, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", t0, S(ai.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: mi
					}, S(w(T)("common.retry")), 1)
				])) : !ii.value && ri.value.length === 0 ? (v(), a("div", n0, [
					c(J, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", r0, S(w(T)("player.similarEmpty")), 1),
					o("p", i0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", a0, [(v(!0), a(e, null, b(ri.value, (e) => (v(), a("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [o("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						fi(), hi?.hasRoute("player") && hi.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [o("span", s0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, c0)) : (v(), a("span", l0, [c(J, { name: "film" })]))]), o("span", u0, [o("span", d0, S(e.name), 1), e.year ? (v(), a("span", f0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", p0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, o0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			nr.value ? (v(), r(np, {
				key: 7,
				title: t.media.name,
				progress: w(Z).progress.value,
				onBack: l[14] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			ir.value ? (v(), r(mf, {
				key: 8,
				title: t.media.name,
				onBack: l[15] ||= (e) => _("back"),
				onRetry: or
			}, null, 8, ["title"])) : i("", !0),
			w(O).isInRoom ? (v(), r(rr, {
				key: 9,
				position: K.value,
				duration: w(x).duration,
				"is-playing": w(x).playing,
				onSeek: tl,
				onPlay: l[16] ||= (e) => void B.value?.play()?.catch(() => {}),
				onPause: l[17] ||= (e) => void B.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : i("", !0),
			w(O).isInRoom ? (v(), r(i_, { key: 10 })) : i("", !0),
			c(ni, {
				modelValue: ht.value,
				"onUpdate:modelValue": l[18] ||= (e) => ht.value = e,
				onJoined: _t
			}, null, 8, ["modelValue"]),
			c(mo, {
				open: oe.value,
				shortcuts: w(de),
				onClose: l[19] ||= (e) => oe.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(au, {
				open: is.value,
				"onUpdate:open": l[20] ||= (e) => is.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": os.value,
				onAdded: ss
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-c544b8b6"]]), h0 = "blur(3px) saturate(1.35)";
async function g0(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = h0), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var _0 = { class: "player-page__stage" }, ev = ["aria-label"], tv = { class: "player-page__blocking-error" }, nv = /*#__PURE__*/ Y(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = U(), k = ee(), j = te(), F = re(), B = ie(), W = y(null), se = y(""), ce = y(null), le = y([]), ue = y(null), de = y(null), fe = y([]), pe = y([]), q = y(!0), me = y(null), he = y(!1), ge = y(null), _e = y(!1), J = y(null), et = y(null), tt = n(() => String(b.params.id ?? ""));
		ci(() => W.value?.name);
		let nt = n(() => d(W.value?.poster_url) || ""), rt = y(null);
		E(nt, (e) => {
			if (rt.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			g0(e, document, t).then((t) => {
				nt.value === e && (rt.value = t);
			});
		}, { immediate: !0 });
		let it = n(() => {
			let e = rt.value ?? nt.value;
			if (e) return { backgroundImage: `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")` };
		}), at = null, ot = !1, st = !1, ct = 0;
		function lt(e) {
			return ot || e.generation !== ct;
		}
		function ut(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function dt(e) {
			let t = _.value || l.value;
			return e.stream_url ? /^https?:\/\//.test(e.stream_url) ? e.stream_url : `${t}${e.stream_url}` : `${t}/media/${encodeURIComponent(e.id)}/stream`;
		}
		function ft(e) {
			return e ? {
				start: e.start_seconds,
				end: e.end_seconds
			} : null;
		}
		function pt(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function Y(e, t, n) {
			let r = () => lt(n), i = t.genres?.[0];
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
				if (r() || ut(e)) return;
				O.setQueue([]);
			}
		}
		async function mt(e, t, n) {
			let r = H(l.value, {
				parentId: t,
				limit: 100,
				sort: "name",
				order: "asc"
			});
			return (await e.get(r, void 0, n)).items ?? [];
		}
		async function ht(e, t, n) {
			let r = t;
			for (let t = 0; t < 4 && r.parent_id; t += 1) {
				let t = (await e.get(`/api/v1/media/${encodeURIComponent(r.parent_id)}`, void 0, n)).item;
				if (!t || (r = t, t.type === "series")) break;
			}
			return r;
		}
		function gt(e, t) {
			J.value = ai(e, t), et.value = oi(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function _t(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function en(e, n, r) {
			if (J.value = null, et.value = null, !pt(n)) return;
			let i = _t(n.id);
			if (i) {
				gt(i, n.id);
				return;
			}
			let a = () => lt(r);
			try {
				let i = await ht(e, n, r.controller?.signal);
				if (a()) return;
				let o = await mt(e, i.id, r.controller?.signal);
				if (a()) return;
				if (ii(o)) {
					let t = o.filter((e) => e.type === "season"), n = await Promise.all(t.map((t) => mt(e, t.id, r.controller?.signal).catch(() => [])));
					if (a()) return;
					o = [...o.filter((e) => e.type !== "season"), ...n.flat()];
				}
				let s = ri(o);
				s.length && t.set(i.id, s), gt(s, n.id);
			} catch (e) {
				if (a() || ut(e)) return;
				J.value = null, et.value = null;
			}
		}
		async function tn() {
			let e = tt.value;
			at?.abort(), at = typeof AbortController < "u" ? new AbortController() : null, ct += 1;
			let t = {
				generation: ct,
				controller: at
			};
			if (st = !1, q.value = !0, me.value = null, le.value = [], ue.value = null, de.value = null, fe.value = [], pe.value = [], J.value = null, et.value = null, O.hideMiniPlayer(), !e) {
				me.value = C("common.missingMediaId"), q.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			n.get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, void 0, t.controller?.signal).then((e) => {
				lt(t) || (le.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), ue.value = ft(e?.intro_marker), de.value = ft(e?.outro_marker), fe.value = td(e?.audio_tracks), pe.value = na(e?.subtitle_tracks));
			}).catch(() => null);
			let r = G(e), i = Date.now(), a;
			if (r && K(r, i)) nn(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (lt(t) || ut(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = oe(e.body, T?.locale);
						if (t !== null) {
							ge.value = t, _e.value = !0, q.value = !1;
							return;
						}
					}
					if (r) {
						nn(n, r.item, t);
						return;
					}
					me.value = ae(e, T?.locale), q.value = !1;
					return;
				}
				if (!lt(t)) {
					if (a) ne(e, a, i), nn(n, a, t);
					else {
						if (r) {
							nn(n, r.item, t);
							return;
						}
						me.value = C("player.transcodeBodyUntitled"), q.value = !1;
					}
				}
			}
		}
		async function nn(e, t, n) {
			W.value = t, F.hydrate(t), se.value = dt(t), q.value = !1, pt(t) && (await en(e, t, n), lt(n) || et.value) || Y(e, t, n);
		}
		async function X(e) {
			if (ot) return null;
			let t = new I({ baseUrl: l.value }), n;
			try {
				n = await t.get(`/api/v1/media/${encodeURIComponent(e.mediaId)}`);
			} catch {
				return null;
			}
			let r = n?.item ?? null;
			return !r || ot || k.pendingPlayMedia?.mediaId !== e.mediaId ? null : (ne(r.id, r, Date.now()), F.hydrate(r), W.value = r, se.value = dt(r), r);
		}
		function rn(e, t) {
			j.warning(C("player.pendingPlayFailed", { title: t })), k.consumePendingPlayMedia();
		}
		function an(e) {
			let t = e.target;
			if (!(t instanceof HTMLVideoElement) || !function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4 || t === 2 && (e?.currentTime ?? 0) === 0;
			}(t) || st || ot) return;
			st = !0, e.stopPropagation();
			let n = tt.value;
			(async () => {
				try {
					let e = await new I({ baseUrl: l.value }).get(`/api/v1/media/${encodeURIComponent(n)}`);
					if (ot || tt.value !== n || !e || !e.item) throw Error("stream re-resolve unavailable");
					se.value = dt(e.item);
				} catch {
					if (await f(), ot) return;
					let e = ce.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			tn(), ce.value?.addEventListener("error", an, !0);
		}), E(tt, tn), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			ot = !0, ce.value?.removeEventListener("error", an, !0), at?.abort(), at = null, B.reset();
		});
		function on() {
			x?.back();
		}
		function sn(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function cn(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function ln(e) {
			he.value = e, B.setTheaterActive(e);
		}
		function un() {
			_e.value = !1, on();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: ce,
			class: p(["player-page", { "is-theater": he.value }])
		}, [
			it.value && !q.value && !me.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": rt.value }]),
				style: m(it.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", _0, [q.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(si, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, ev)) : me.value ? (v(), r(er, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: me.value,
				role: "alert"
			}, {
				actions: D(() => [c(Q, {
					variant: "solid",
					onClick: tn
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(Q, {
					variant: "ghost",
					onClick: on
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : W.value ? (v(), r(m0, {
				key: 2,
				media: W.value,
				"stream-url": se.value,
				"stream-url-for": dt,
				"resolve-pending-media": X,
				"api-base": w(l),
				chapters: le.value,
				"intro-marker": ue.value,
				"outro-marker": de.value,
				"playback-audio-tracks": fe.value,
				"playback-subtitle-tracks": pe.value,
				"prev-episode": J.value,
				"next-episode": et.value,
				autoplay: !0,
				onBack: on,
				onPlayNext: sn,
				onPlayEpisode: cn,
				onPendingMedia: rn,
				onTheater: ln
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
			c(mn, {
				modelValue: _e.value,
				"onUpdate:modelValue": t[0] ||= (e) => _e.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(Q, {
					variant: "solid",
					onClick: un
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", tv, S(ge.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-f68ba516"]]);
export { nv as default };

//# sourceMappingURL=PlayerPage-BKZuCTr-.js.map