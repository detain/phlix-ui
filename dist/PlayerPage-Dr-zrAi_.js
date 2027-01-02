import { Fragment as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, mergeModels as d, nextTick as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, onScopeDispose as _, openBlock as v, ref as y, renderList as b, shallowRef as x, toDisplayString as S, toRef as C, unref as w, useModel as T, watch as E, withCtx as D, withKeys as O, withModifiers as k } from "vue";
import { onBeforeRouteLeave as A, routerKey as j, useRoute as M, useRouter as N } from "vue-router";
import { N as P, o as F, t as I } from "./client-56H697Xo.js";
import { n as L, r as R } from "./useApiBase-BXD5Hbq6.js";
import { n as z } from "./useMessages-DsjD9pAf.js";
import { r as B, t as V } from "./useImageSrc-CaP_4WBe.js";
import { n as H } from "./media-query-BSZV7EI8.js";
import { o as U, t as W } from "./usePlayerStore-CM0tpEVF.js";
import { t as G } from "./useSyncPlayStore-Clkf-Zcz.js";
import { t as K } from "./useToastStore-C-q9iRWV.js";
import { a as q, o as ee, r as te, t as ne } from "./useUserItemDataStore-wFzumJjy.js";
import { t as re } from "./usePlayerUiStore-DhKUwoxd.js";
import { n as ie, r as ae } from "./playerErrors-BQWfD8qt.js";
import { _ as oe, a as se, c as ce, f as le, g as ue, h as de, l as fe, m as J, o as pe, p as me, s as he, u as ge } from "./usePreferencesStore-C7JiIWty.js";
import { t as Y } from "./Icon-CW9FfPUX.js";
import { t as _e } from "./ThumbRating-Crb0U6-U.js";
import { i as et, n as tt, r as nt, t as rt } from "./VolumeControl-BAn0gQR6.js";
import { t as it } from "./hls-playback-DcW4cTGl.js";
import { t as at } from "./IconButton-8aotsTxz.js";
import { s as ot } from "./useFocusTrap-Bhq5su6N.js";
import { i as st, n as ct, o as lt, r as ut, s as dt, t as ft } from "./shortcuts-uSgyiC26.js";
import { t as X } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as pt } from "./Select-CCCPy7Dv.js";
import { _ as mt, a as ht, c as gt, d as _t, f as en, g as tn, h as nn, i as Z, l as rn, m as an, n as on, o as sn, p as cn, r as ln, s as un, t as dn, u as fn, v as Q } from "./captions-DC6OmrAl.js";
import { t as pn } from "./Modal-DC1pWQ7U.js";
import { t as mn } from "./Button-CvISsL1K.js";
import { t as hn } from "./Chip-B9I0MaD7.js";
import { t as gn } from "./Spinner-BX5AdmOo.js";
import { t as _n } from "./Badge-CU4oiu5A.js";
import { t as er } from "./EmptyState-C6OX1yXY.js";
import { _ as tr, a as nr, b as rr, g as ir, h as ar, i as or, m as sr, n as cr, p as lr, r as ur, v as dr, y as fr } from "./cast-mOpYVWXk.js";
import { a as pr, i as mr, n as hr, o as gr, r as _r, t as ei } from "./ambient-C0lwrtXy.js";
import { r as ti } from "./wireErrors-spflSUqr.js";
import { t as ni } from "./SyncPlayModal-CXB67qHA.js";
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
	let t = se(), n = x("off"), r = null, i = null, a = (e, t) => {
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
	let t = y("idle"), n = y(0), r = y([]), i = y([]), a = y(-1), o = y(!0), s = y(null), c = y(null), l = y([]), u = y(-1), d = y(!1), f = y(null), p = y(null), m = y(null);
	function h(e) {
		m.value = e, console.error(`[phlix-ui] transcode failed${e.code === null ? "" : ` (HTTP ${e.code})`}: ${e.message}`);
	}
	function g(e) {
		if (!N) return;
		i.value = N.levels, a.value = N.getCurrentLevel(), o.value = N.autoLevelEnabled;
		let t = e ?? N.getCurrentLevel(), n = t >= 0 ? i.value.find((e) => e.index === t) : void 0;
		s.value = n ? n.height : null;
	}
	function _() {
		i.value = [], a.value = -1, o.value = !0, s.value = null, c.value = null;
	}
	function v(e) {
		N && (l.value = N.audioTracks, u.value = e ?? N.getCurrentAudioTrack());
	}
	function b() {
		N && (d.value = N.hasAudio());
	}
	function x() {
		l.value = [], u.value = -1, d.value = !1;
	}
	function S(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: ha(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: ha(n, e.playlistUrl) } : {}
		}));
		z = r, c.value = r;
	}
	function C(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: ha(n, e.url)
		}));
	}
	let w = e.attach ?? it, T = e.pollIntervalMs ?? 1e3, E = e.maxWaitMs ?? 12e4, D = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), O = Math.max(1, Math.ceil(E / Math.max(1, T))), k = Math.max(1, e.maxConsecutivePollFailures ?? 3), A = Math.max(1, e.pollRetryBackoffMs ?? 500), j = e.getToken ?? no, M = e.probeRungPlaylist ?? ((e, t) => ao(e, j, t)), N = null, P = null, F = null, L = null, R = !1, z = [], B = 0, V = null, H = null, W = 0, G = null, K = null;
	function q() {
		return typeof document > "u" || !document.hidden ? Promise.resolve() : new Promise((e) => {
			let t = () => {
				G &&= (document.removeEventListener("visibilitychange", G), null), K = null, e();
			};
			G = () => {
				document.hidden || t();
			}, K = t, document.addEventListener("visibilitychange", G);
		});
	}
	function ee() {
		if (K) {
			let e = K;
			K = null, e();
		} else G &&= (document.removeEventListener("visibilitychange", G), null);
	}
	function te() {
		return e.client ?? new I({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function ne() {
		if (R = !0, ee(), B++, V) {
			try {
				V.abort();
			} catch {}
			V = null;
		}
		if (H &&= (H.abort(), null), P) {
			try {
				P();
			} catch {}
			P = null;
		}
		if (F) {
			try {
				F();
			} catch {}
			F = null;
		}
		if (L) {
			try {
				L();
			} catch {}
			L = null;
		}
		if (N) {
			try {
				N.destroy();
			} catch {}
			N = null;
		}
		z = [], f.value = null, p.value = null;
	}
	return {
		state: t,
		progress: n,
		lastError: m,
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
			N && (N.setCurrentLevel(e === "auto" ? -1 : e), g());
		},
		setNextLevel: function(e) {
			N && (N.setNextLevel(e === "auto" ? -1 : e), g());
		},
		setAudioTrack: function(e) {
			N && (N.setAudioTrack(e), v());
		},
		jobId: f,
		masterUrl: p,
		loadVariantPlaylist: function(e) {
			if (!N || !p.value) return;
			let t = z.find((t) => t.id === e), n = t?.playlistUrl ?? function(e, t) {
				let [n, r] = io(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${ga}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = io(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
			}(p.value, e), l = ++B;
			if (V) try {
				V.abort();
			} catch {}
			let u = new AbortController();
			V = u;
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
					let e = await Promise.race([M(n, u.signal), m]);
					t = e === null ? "unknown" : e;
				} catch {
					t = "unknown";
				} finally {
					f !== void 0 && clearTimeout(f);
				}
				if (R || l !== B || !N) return;
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${_a} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
				let p = i.value, h = a.value, g = o.value, v = s.value, y = c.value;
				try {
					t === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), N.loadSource(r)) : N.loadSource(n), _();
				} catch (l) {
					console.error(`[phlix-ui] pinned-quality switch to rung "${e}" failed to load (${t === "absent" ? r : n}): ${String(l)} — the previous stream keeps playing and its quality state is restored.`), i.value = p, a.value = h, o.value = g, s.value = v, c.value = y;
				}
			})();
		},
		start: async function(i, a, o, s, c) {
			ne(), R = !1;
			let l = ++W, u = () => R || l !== W;
			H = new AbortController(), t.value = "preparing", n.value = 0, m.value = null, r.value = [], _(), x();
			try {
				if (c && (await ro(c.leg, Math.max(1, c.timeoutMs ?? 5e3)) === "timed_out" && console.debug(`[phlix-ui] S513 constraint leg did not settle within ${Math.max(1, c.timeoutMs ?? 5e3)} ms — issuing the transcode start without it; the constrained playback-info request is still in flight and its answer is the server's to apply.`), u())) return;
				let r = te(), l = da(await r.post(ia(a, o), void 0, H.signal));
				if (u()) return;
				if (!l.jobId || !l.masterUrl) throw Error("transcode start returned no job");
				C(l.subtitles), S(l.variants), f.value = l.jobId, p.value = ha(e.apiBase(), l.masterUrl);
				let d = l.status === "completed", m = 0;
				for (let e = 0; !d && e < O; e++) {
					if (await q(), u()) return;
					let e;
					try {
						e = await r.get(ua(l.jobId), void 0, H.signal);
					} catch (e) {
						if (u()) return;
						if ((m += 1) >= k) throw Error(`transcode status poll failed ${m} times in a row`, { cause: e });
						if (await D(A * 2 ** (m - 1)), u()) return;
						continue;
					}
					if (u()) return;
					let t = fa(e);
					if (m = 0, n.value = t.progress, C(t.subtitles), S(t.variants), ma(t.status)) throw Error(`transcode ${t.status}`);
					if (pa(t)) {
						d = !0;
						break;
					}
					if (await D(T), u()) return;
				}
				if (!d) throw Error("transcode timed out");
				let _ = await w(i, p.value, {
					getToken: j,
					hlsConfig: e.hlsConfig,
					startPosition: s,
					onReady: () => {
						g(), v(), b();
					},
					onError: (e) => {
						u() || (h({
							message: e,
							code: null,
							body: null
						}), t.value = "error");
					},
					onAuthExpired: async () => {
						if (u()) return !1;
						let e = te();
						return typeof e.refreshToken == "function" && e.refreshToken();
					}
				});
				if (u()) {
					try {
						_.destroy();
					} catch {}
					return;
				}
				N = _, P = N.onLevelSwitched((e) => g(e)), F = N.onAudioTrackSwitched((e) => v(e)), L = N.onLevelLoaded(() => {
					v(), b();
				}), g(), v(), b();
				try {
					let e = U();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch (e) {
				u() || (h(to(e)), t.value = "error");
			}
		},
		cleanup: ne,
		reset: function() {
			ne(), t.value = "idle", n.value = 0, m.value = null, r.value = [], _(), x();
			try {
				U().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function to(e) {
	if (e instanceof P) return {
		message: e.message,
		code: e.status,
		body: e.body
	};
	if (e instanceof Error) {
		let t = e.cause;
		return t instanceof P ? {
			message: e.message,
			code: t.status,
			body: t.body
		} : {
			message: e.message,
			code: null,
			body: null
		};
	}
	return {
		message: String(e),
		code: null,
		body: null
	};
}
function no() {
	try {
		return F().getAccessToken();
	} catch {
		return null;
	}
}
async function ro(e, t) {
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
function io(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function ao(e, t, n) {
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
var oo = ["aria-label"], so = { class: "shortcuts__head" }, co = { class: "shortcuts__title" }, lo = { class: "shortcuts__grid" }, uo = { class: "shortcuts__keys" }, fo = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, po = {
	key: 1,
	class: "shortcuts__key"
}, mo = { class: "shortcuts__label" }, ho = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => ut }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let l = t, u = n, { t: d } = z(), f = y(null);
		return ot(f, C(l, "open"), {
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
		}, [o("div", so, [o("h3", co, S(w(d)("player.keyboard")), 1), c(at, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: l[0] ||= (e) => u("close")
		}, null, 8, ["label"])]), o("ul", lo, [(v(!0), a(e, null, b(t.shortcuts, (t) => (v(), a("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [o("span", uo, [(v(!0), a(e, null, b(t.keys, (t, n) => (v(), a(e, { key: n }, [t === "–" ? (v(), a("span", fo, "–")) : (v(), a("kbd", po, [w(ft)[t] ? (v(), r(Y, {
			key: 0,
			name: w(ft)[t],
			label: w(ct)[t] ?? t
		}, null, 8, ["name", "label"])) : (v(), a(e, { key: 1 }, [s(S(t), 1)], 64))]))], 64))), 128))]), o("span", mo, S(t.label), 1)]))), 128))])], 8, oo)])) : i("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]), go = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		return (e, t) => (v(), r(pt, {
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
}), [["__scopeId", "data-v-7e93c571"]]), _o = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let o = e, s = T(e, "open"), c = y(null), l = a, u = U(), d = se(), { t: f } = z(), p = n(() => ue(o.levels)), m = n(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = J(r.height);
				e.has(i) || n && fe(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: de(r.height)
				}));
			}
			return t;
		}), h = n(() => p.value.length >= 2 ? p.value : m.value), g = n(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = n(() => ge(o.levels, g.value)), b = n(() => g.value && _.value >= 0 ? {
			value: he,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), x = n(() => h.value.length >= 2), S = n(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: de(o.activeHeight) })), C = n(() => [
			{
				value: pe,
				label: S.value
			},
			...b.value ? [b.value] : [],
			...h.value
		]), E = n(() => o.autoEnabled ? pe : b.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? he : me(o.levels, o.currentLevel));
		function D(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : fe(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => x.value || s.value ? (v(), r(pt, {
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
}), [["__scopeId", "data-v-9e09f6bb"]]), es = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
			...rn(o.styleConfig),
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
			if (c.value === 0) return an(D);
			let e = D.cues;
			if (!e || typeof e.length != "number") return an(D);
			let t = o.video && typeof o.video.currentTime == "number" ? o.video.currentTime : 0;
			return nn(D, gt(t, c.value));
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
				un(o.video, o.language);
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
			R(), un(o.video, o.language);
			let e = tn(o.video, o.language);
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
}), [["__scopeId", "data-v-a87f67c3"]]), ts = ["aria-label", "aria-expanded"], ns = ["aria-label"], rs = { class: "capmenu__head" }, is = { class: "capmenu__title" }, as = ["aria-label"], os = ["aria-checked", "tabindex"], ss = { class: "capmenu__check" }, cs = { class: "capmenu__optlabel" }, ls = [
	"aria-checked",
	"tabindex",
	"onClick"
], us = { class: "capmenu__check" }, ds = { class: "capmenu__optlabel" }, fs = { class: "capmenu__check" }, ps = { class: "capmenu__optlabel" }, ms = { class: "capmenu__title capmenu__title--sub" }, hs = ["aria-label"], gs = [
	"aria-checked",
	"tabindex",
	"onClick"
], _s = { class: "capmenu__check" }, ec = { class: "capmenu__optlabel" }, tc = { class: "capmenu__field" }, nc = { class: "capmenu__fieldlabel" }, rc = ["aria-label"], ic = ["aria-label"], ac = { class: "capmenu__stepvalue" }, oc = ["aria-label"], sc = ["aria-label", "disabled"], cc = { class: "capmenu__field" }, lc = { class: "capmenu__fieldlabel" }, uc = ["aria-label"], dc = ["aria-label"], fc = { class: "capmenu__stepvalue" }, pc = ["aria-label"], mc = ["aria-label", "disabled"], hc = { class: "capmenu__title capmenu__title--sub" }, gc = { class: "capmenu__style" }, _c = { class: "capmenu__field" }, el = { class: "capmenu__fieldlabel" }, tl = { class: "capmenu__field" }, nl = { class: "capmenu__fieldlabel" }, rl = { class: "capmenu__field" }, il = { class: "capmenu__fieldlabel" }, al = { class: "capmenu__field" }, ol = { class: "capmenu__fieldlabel" }, sl = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let l = t, d = s, f = U(), m = se(), { t: g } = z(), _ = u("phlixConfig", null), x = n(() => _?.locale ?? null), T = n(() => cn(Z, g)), D = n(() => cn(on, g)), O = n(() => cn(dn, g)), k = n(() => cn(ln, g)), A = y(null), j = y(null), M = n(() => f.subtitleLang), N = n(() => l.tracks.some((e) => Q(e) === M.value)), P = n(() => N.value ? "captions" : "captions-off"), F = n(() => N.value ? l.tracks.findIndex((e) => Q(e) === M.value) + 1 : 0), I = n(() => l.activeAudio >= 0 ? l.activeAudio : 0);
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
		function K(e) {
			let t = G(e, l.tracks.length + 1, F.value);
			t !== null && B(t === 0 ? null : Q(l.tracks[t - 1]));
		}
		function q(e) {
			let t = G(e, l.audioTracks.length, I.value);
			t !== null && V(l.audioTracks[t].index);
		}
		function ee(e) {
			m.captionStyle = {
				...m.captionStyle,
				size: e
			};
		}
		function te(e) {
			m.captionStyle = {
				...m.captionStyle,
				textColor: String(e)
			};
		}
		function ne(e) {
			m.captionStyle = {
				...m.captionStyle,
				background: e
			};
		}
		function re(e) {
			m.captionStyle = {
				...m.captionStyle,
				edge: e
			};
		}
		function ie(e) {
			f.setSubtitleOffset(f.subtitleOffset + e * W);
		}
		function ae(e) {
			f.setAudioOffset(f.audioOffset + e * W);
		}
		function oe(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		ot(j, C(l, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function ce(e) {
			A.value && !A.value.contains(e.target) && R();
		}
		return E(() => l.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ce, !0) : document.removeEventListener("pointerdown", ce, !0));
		}, { immediate: !0 }), h(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ce, !0);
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
		}, [c(Y, { name: P.value }, null, 8, ["name"])], 10, ts), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: j,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(g)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			o("div", rs, [o("h3", is, S(w(g)("player.subtitles")), 1), c(at, {
				name: "x",
				label: w(g)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.subtitleTrack"),
				onKeydown: K
			}, [o("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !N.value,
				tabindex: F.value === 0 ? 0 : -1,
				onClick: s[1] ||= (e) => B(null)
			}, [o("span", ss, [N.value ? i("", !0) : (v(), r(Y, {
				key: 0,
				name: "check"
			}))]), o("span", cs, S(w(g)("player.off")), 1)], 8, os), (v(!0), a(e, null, b(t.tracks, (e, t) => (v(), a("button", {
				key: w(Q)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": M.value === w(Q)(e),
				tabindex: F.value === t + 1 ? 0 : -1,
				onClick: (t) => B(w(Q)(e))
			}, [o("span", us, [M.value === w(Q)(e) ? (v(), r(Y, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", ds, S(w(mt)(e, w(g), x.value)), 1)], 8, ls))), 128))], 40, as),
			o("button", {
				type: "button",
				class: "capmenu__add",
				onClick: H
			}, [o("span", fs, [c(Y, { name: "plus" })]), o("span", ps, S(w(g)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (v(), a(e, { key: 0 }, [o("h3", ms, S(w(g)("player.audio")), 1), o("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": w(g)("player.audioTrack"),
				onKeydown: q
			}, [(v(!0), a(e, null, b(t.audioTracks, (e) => (v(), a("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: I.value === e.index ? 0 : -1,
				onClick: (t) => V(e.index)
			}, [o("span", _s, [t.activeAudio === e.index ? (v(), r(Y, {
				key: 0,
				name: "check"
			})) : i("", !0)]), o("span", ec, S(w(mt)(e, w(g), x.value)), 1)], 8, gs))), 128))], 40, hs)], 64)) : i("", !0),
			o("div", tc, [o("span", nc, S(w(g)("player.subtitleDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.subtitleDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[2] ||= (e) => ie(-1)
				}, "−", 8, ic),
				o("span", ac, S(w(g)("player.delayValue", { offset: oe(w(f).subtitleOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[3] ||= (e) => ie(1)
				}, "+", 8, oc),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).subtitleOffset === 0,
					onClick: s[4] ||= (e) => (f.setSubtitleOffset(0), void 0)
				}, "↺", 8, sc)
			], 8, rc)]),
			o("div", cc, [o("span", lc, S(w(g)("player.audioDelay")), 1), o("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": w(g)("player.audioDelay")
			}, [
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayDecrease"),
					onClick: s[5] ||= (e) => ae(-1)
				}, "−", 8, dc),
				o("span", fc, S(w(g)("player.delayValue", { offset: oe(w(f).audioOffset) })), 1),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": w(g)("player.delayIncrease"),
					onClick: s[6] ||= (e) => ae(1)
				}, "+", 8, pc),
				o("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": w(g)("player.delayReset"),
					disabled: w(f).audioOffset === 0,
					onClick: s[7] ||= (e) => (f.setAudioOffset(0), void 0)
				}, "↺", 8, mc)
			], 8, uc)]),
			o("h3", hc, S(w(g)("player.captionStyle")), 1),
			o("div", gc, [
				o("div", _c, [o("span", el, S(w(g)("player.size")), 1), c(pt, {
					"model-value": w(m).captionStyle.size,
					options: T.value,
					label: w(g)("player.captionSize"),
					"onUpdate:modelValue": ee
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", tl, [o("span", nl, S(w(g)("player.color")), 1), c(pt, {
					"model-value": w(m).captionStyle.textColor,
					options: D.value,
					label: w(g)("player.captionColor"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", rl, [o("span", il, S(w(g)("player.background")), 1), c(pt, {
					"model-value": w(m).captionStyle.background,
					options: O.value,
					label: w(g)("player.captionBackground"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				o("div", al, [o("span", ol, S(w(g)("player.edge")), 1), c(pt, {
					"model-value": w(m).captionStyle.edge,
					options: k.value,
					label: w(g)("player.captionEdge"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, ns)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-b2c6263c"]]), $ = { class: "subsearch" }, cl = { class: "subsearch__langs" }, ll = { class: "subsearch__legend" }, ul = { class: "subsearch__chips" }, dl = { class: "subsearch__actions" }, fl = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, pl = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, ml = { class: "subsearch__error-text" }, hl = {
	key: 3,
	class: "subsearch__prompt"
}, gl = {
	key: 4,
	class: "subsearch__list"
}, _l = { class: "subsearch__meta" }, eu = { class: "subsearch__release" }, tu = { class: "subsearch__signals" }, nu = { class: "subsearch__provider" }, ru = ["aria-label"], iu = {
	key: 2,
	class: "subsearch__stat"
}, au = {
	key: 3,
	class: "subsearch__stat"
}, ou = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let d = t, f = l, { t: p } = z(), m = K(), h = u("phlixConfig", null), g = n(() => h?.locale ?? null), _ = [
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
		async function q(e) {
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
				let i = fn(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && f("added", n);
			} catch (e) {
				W(e);
			} finally {
				let e = new Set(N.value);
				e.delete(t), N.value = e;
			}
		}
		function ee() {
			M++, T(), j.value = [], k.value = !1, A.value = !1, O.value = !1, N.value = /* @__PURE__ */ new Set(), F.value = /* @__PURE__ */ new Set();
		}
		return E(() => d.open, (e) => {
			e && ee();
		}, { immediate: !0 }), E(() => d.mediaId, ee), (n, l) => (v(), r(pn, {
			"model-value": t.open,
			title: w(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": l[0] ||= (e) => f("update:open", e)
		}, {
			footer: D(() => [c(mn, {
				variant: "ghost",
				onClick: U
			}, {
				default: D(() => [s(S(w(p)("common.close")), 1)]),
				_: 1
			})]),
			default: D(() => [o("div", $, [
				o("fieldset", cl, [o("legend", ll, S(w(p)("player.subtitleSearchLanguages")), 1), o("div", ul, [(v(!0), a(e, null, b(x.value, (e) => (v(), r(hn, {
					key: e,
					selected: C.value.has(e),
					size: "md",
					"aria-label": w(fn)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(C.value);
						t.has(e) ? t.delete(e) : t.add(e), C.value = t;
					}(e)
				}, {
					default: D(() => [s(S(w(fn)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				o("div", dl, [c(mn, {
					variant: "solid",
					"left-icon": "search",
					loading: O.value,
					disabled: !B.value,
					onClick: H
				}, {
					default: D(() => [s(S(w(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				O.value ? (v(), a("div", fl, [c(gn, { label: w(p)("player.subtitleSearching") }, null, 8, ["label"]), o("span", null, S(w(p)("player.subtitleSearching")), 1)])) : A.value ? (v(), a("div", pl, [
					c(Y, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					o("span", ml, S(w(p)("player.subtitleSearchError")), 1),
					c(mn, {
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
				}, null, 8, ["title", "description"])) : k.value ? (v(), a("ul", gl, [(v(!0), a(e, null, b(R.value, (e) => (v(), a("li", {
					key: L(e),
					class: "subsearch__item"
				}, [o("div", _l, [o("p", eu, S(e.releaseName || e.provider), 1), o("div", tu, [
					c(_n, {
						tone: "neutral",
						size: "sm"
					}, {
						default: D(() => [s(S(w(fn)(e.language, g.value)), 1)]),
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
					o("span", nu, S(e.provider), 1),
					e.rating > 0 ? (v(), a("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": w(p)("player.subtitleRating", { rating: e.rating })
					}, [c(Y, { name: "star" }), s(" " + S(e.rating), 1)], 8, ru)) : i("", !0),
					e.downloadCount > 0 ? (v(), a("span", iu, S(w(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : i("", !0),
					e.fps ? (v(), a("span", au, S(w(p)("player.subtitleFps", { fps: e.fps })), 1)) : i("", !0)
				])]), c(mn, {
					variant: "outline",
					size: "sm",
					"left-icon": F.value.has(L(e)) ? "check" : "plus",
					loading: N.value.has(L(e)),
					disabled: N.value.has(L(e)) || F.value.has(L(e)),
					"aria-label": w(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => q(e)
				}, {
					default: D(() => [s(S(N.value.has(L(e)) ? w(p)("player.subtitleAdding") : w(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (v(), a("p", hl, S(w(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), su = ["width", "height"], cu = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		function G() {
			if (z || !u.value || !r.video) return;
			let e = r.video;
			N(e) ? (z = !0, R = 0, B(e)) : document.hidden ? (z = !0, L = !0) : (M(), A || (z = !0, L = !0, H()));
		}
		function K() {
			z = !1, L = !1, P != null && F && F.cancelVideoFrameCallback(P), P = null, F = null, U();
		}
		E(() => [
			u.value,
			r.playing,
			r.video
		], ([e, t]) => {
			K(), e && t && G();
		}, { immediate: !0 });
		let q = !1;
		g(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", W);
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				q || (c = e, l(), c.addEventListener?.("chargingchange", l), c.addEventListener?.("levelchange", l));
			}).catch(() => {});
		}), h(() => {
			q = !0, K(), typeof document < "u" && document.removeEventListener("visibilitychange", W), c?.removeEventListener?.("chargingchange", l), c?.removeEventListener?.("levelchange", l);
		});
		let ee = n(() => {
			let e = { opacity: String(d.value) };
			return !_.value && f.value && (e.background = f.value), e;
		});
		return t({ sampleNow: M }), (e, t) => (v(), a("div", {
			class: p(["player__ambient", {
				"is-active": u.value,
				"is-bitmap": u.value && _.value
			}]),
			style: m(u.value ? ee.value : void 0),
			"aria-hidden": "true"
		}, [o("canvas", {
			ref_key: "overlayRef",
			ref: b,
			class: "player__ambient-overlay",
			width: w(112),
			height: w(72),
			"aria-hidden": "true"
		}, null, 8, su)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), lu = ["aria-label"], uu = { class: "resume__label" }, du = { class: "resume__time numeric" }, fu = { class: "resume__actions" }, pu = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let r = t, { t: i } = z(), l = n(() => i("player.resumeFrom").split("{time}"));
		return (t, n) => (v(), a("div", {
			class: "resume",
			role: "region",
			"aria-label": w(i)("player.resumePlayback")
		}, [o("p", uu, [
			s(S(l.value[0]), 1),
			o("span", du, S(w(et)(e.seconds)), 1),
			s(S(l.value[1]), 1)
		]), o("div", fu, [o("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: n[0] ||= (e) => r("resume")
		}, [c(Y, { name: "play" }), o("span", null, S(w(i)("player.resume")), 1)]), o("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: n[1] ||= (e) => r("restart")
		}, [c(Y, { name: "rewind" }), o("span", null, S(w(i)("player.startOver")), 1)])])], 8, lu));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), mu = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], hu = /* @__PURE__ */ new Set([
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
function gu(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function _u(...e) {
	return e.some((e) => hu.has(gu(e)));
}
var ed = 3e4;
function td(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && od.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
function nd(e) {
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
var rd = 2 * Math.PI * 15;
function id(e, t, n = rd) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var ad = /* @__PURE__ */ new Map([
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
]), od = /* @__PURE__ */ new Map([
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
]), sd = /* @__PURE__ */ new Set(["h264"]), cd = /* @__PURE__ */ new Map([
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
function ld(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = od.get(t);
	return n === void 0 ? "transcode" : sd.has(n) ? "direct" : "probe";
}
function ud(e) {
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
var dd = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function fd(e, t = "video/mp4") {
	let n = ad.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function pd(e, t = "video/mp4") {
	if (!e) return !0;
	let n = fd(e, t);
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
async function md(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = od.get(n), i = r === void 0 ? void 0 : cd.get(r);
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
async function hd(e, t, n = "") {
	if (_u(...e)) return !0;
	let r = e.map((e) => gu(e)).find((e) => mu.includes(e)) ?? "";
	if (!mu.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return dd.get(t) ?? "video/mp4";
	}(r), a = ld(n);
	if (a === "transcode" || a === "probe" && !await md(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await pd(e.codec, i)) return !0;
	}
	return !1;
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var gd = ["aria-label"], _d = ["src"], ef = { class: "upnext__body" }, tf = { class: "upnext__eyebrow" }, nf = { class: "upnext__title" }, rf = {
	key: 0,
	class: "upnext__cd numeric"
}, af = { class: "upnext__actions" }, of = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, sf = ["r"], cf = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], lf = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let { t: r } = z(), { imgSrc: s } = V(), l = e, u = t, d = n(() => l.posterUrl ?? l.media.poster_url ?? null), f = n(() => id(l.remaining, l.total));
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
			}, null, 8, _d)) : i("", !0),
			o("div", ef, [
				o("p", tf, S(w(r)("player.upNext")), 1),
				o("h4", nf, S(e.media.name), 1),
				e.counting ? (v(), a("p", rf, S(e.remaining > 0 ? w(r)("player.startsIn", { count: e.remaining }) : w(r)("player.startingNow")), 1)) : i("", !0),
				o("div", af, [o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: n[0] ||= (e) => u("play-now")
				}, [c(Y, { name: "play" }), o("span", null, S(w(r)("player.playNow")), 1)]), o("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: n[1] ||= (e) => u("cancel")
				}, S(w(r)("player.cancel")), 1)])
			]),
			e.counting ? (v(), a("svg", of, [o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, sf), o("circle", {
				cx: "18",
				cy: "18",
				r: w(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": w(rd),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, cf)])) : i("", !0)
		], 8, gd));
	}
}), [["__scopeId", "data-v-356d9735"]]), uf = {
	class: "transcode",
	role: "alert"
}, df = { class: "transcode__card" }, ff = { class: "transcode__heading" }, pf = { class: "transcode__body" }, mf = { class: "transcode__actions" }, hf = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "TranscodeNotice",
	props: {
		title: {},
		blockingMessage: {}
	},
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let r = e, s = t, { t: l } = z(), u = n(() => typeof r.blockingMessage == "string" && r.blockingMessage !== "");
		return (t, n) => (v(), a("div", uf, [o("div", df, [
			c(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			o("h3", ff, S(w(l)("player.transcodeHeading")), 1),
			o("p", pf, S(u.value ? e.blockingMessage : e.title ? w(l)("player.transcodeBodyTitled", { title: e.title }) : w(l)("player.transcodeBodyUntitled")), 1),
			o("div", mf, [u.value ? i("", !0) : (v(), a("button", {
				key: 0,
				type: "button",
				class: "transcode__retry",
				onClick: n[0] ||= (e) => s("retry")
			}, [c(Y, { name: "refresh" }), o("span", null, S(w(l)("common.retry")), 1)])), o("button", {
				type: "button",
				class: "transcode__back",
				onClick: n[1] ||= (e) => s("back")
			}, [c(Y, { name: "arrow-left" }), o("span", null, S(w(l)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-6090e3eb"]]), gf = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, _f = { class: "prep__card" }, ep = { class: "prep__heading" }, tp = { class: "prep__body" }, np = ["aria-label", "aria-valuenow"], rp = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = z(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (v(), a("div", gf, [o("div", _f, [
			c(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			o("h3", ep, S(w(n)("player.transcodePreparingHeading")), 1),
			o("p", tp, S(e.title ? w(n)("player.transcodePreparingTitled", { title: e.title }) : w(n)("player.transcodePreparingUntitled")), 1),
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
			}, null, 4)], 8, np),
			o("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [c(Y, { name: "arrow-left" }), o("span", null, S(w(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), ip = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
}), [["__scopeId", "data-v-6363ccc6"]]), ap = ["aria-label"], op = ["onClick"], sp = { class: "skip-controls__label" }, cp = 5, lp = 30, up = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
			let n = d(e.startMs), r = n - cp, i = n + lp;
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
		}, [o("span", sp, S(h(e.type)), 1), c(Y, { name: "skip-forward" })], 8, op))), 128))], 8, ap)) : i("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), dp = ["aria-label", "aria-expanded"], fp = ["aria-label"], pp = { class: "chapterlist__head" }, mp = { class: "chapterlist__title" }, hp = ["aria-label"], gp = ["onClick"], _p = { class: "chapterlist__index" }, em = { class: "chapterlist__name" }, tm = { class: "chapterlist__meta" }, nm = { class: "chapterlist__time" }, rm = {
	key: 0,
	class: "chapterlist__duration"
}, im = {
	key: 1,
	class: "chapterlist__empty"
}, am = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = et(e.start), a;
			if (e.end != null && e.end > e.start) {
				let t = e.end - e.start;
				a = et(t);
			}
			return {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), g = y(null), _ = y(null);
		ot(_, C(s, "open"), {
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
		}, [c(Y, { name: "list" })], 10, dp), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(u)("player.chapterList"),
			tabindex: "-1"
		}, [o("div", pp, [o("h3", mp, S(w(u)("player.chapters")), 1), c(at, {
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
			o("span", _p, S(e.index), 1),
			o("span", em, S(e.label), 1),
			o("span", tm, [o("span", nm, S(e.startLabel), 1), e.durationLabel ? (v(), a("span", rm, "· " + S(e.durationLabel), 1)) : i("", !0)])
		], 8, gp)]))), 128))], 8, hp)) : (v(), a("p", im, S(w(u)("player.noChapters")), 1))], 8, fp)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-7c82401b"]]), om = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, sm = { class: "marker-timeline__ticks" }, cm = [
	"title",
	"aria-label",
	"onClick"
], lm = { class: "marker-timeline__tooltip" }, um = { class: "marker-timeline__tooltip-label" }, dm = { class: "marker-timeline__tooltip-time numeric" }, fm = ["onClick"], pm = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		}, [_.value ? (v(), a("div", om, [n[0] ||= o("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [o("polygon", { points: "5,3 19,12 5,21" })], -1), s(" " + S(y.value), 1)])) : i("", !0), o("div", sm, [(v(!0), a(e, null, b(h.value, (e) => (v(), a("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: m({ insetInlineStart: `${e.ratio * 100}%` })
		}, [o("button", {
			type: "button",
			class: p(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: m({ "--tick-color": e.color }),
			title: `${e.label} — ${w(et)(e.startSec)}`,
			"aria-label": `${e.label} at ${w(et)(e.startSec)}`,
			onClick: k((t) => function(e) {
				l("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, cm), o("span", lm, [
			o("span", um, S(e.label), 1),
			o("span", dm, S(w(et)(e.startSec)), 1),
			o("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: k((t) => function(e) {
					l("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, S(w(u)("player.findSimilar")), 9, fm)
		])], 4))), 128))])], 2)) : i("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), mm = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], hm = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, gm = ["aria-label"], _m = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], eh = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		function G(e) {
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
		function K(e) {
			P.value && e.target instanceof Node && !P.value.contains(e.target) && U(!1);
		}
		return E(N, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", K, !0), f(() => V(B(), L.value))) : document.removeEventListener("pointerdown", K, !0));
		}), h(() => {
			A(), typeof document < "u" && document.removeEventListener("pointerdown", K, !0);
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
		}, [c(Y, { name: "moon" }), x.value ? (v(), a("span", hm, S(M(_.value)), 1)) : i("", !0)], 42, mm), c(t, { name: "dropdown" }, {
			default: D(() => [N.value ? (v(), a("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: I,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": w(u)("player.sleepTimer"),
				onKeydown: G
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
			}, S(e.label), 43, _m))), 128))], 40, gm)) : i("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-4712c217"]]), th = ["aria-label", "aria-expanded"], nh = ["aria-label"], rh = { class: "castmenu__head" }, ih = { class: "castmenu__title" }, ah = {
	key: 0,
	class: "castmenu__state"
}, oh = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, sh = {
	key: 2,
	class: "castmenu__state"
}, ch = {
	key: 0,
	class: "castmenu__section"
}, lh = { class: "castmenu__title castmenu__title--sub" }, uh = { class: "castmenu__group" }, dh = { class: "castmenu__name" }, fh = [
	"disabled",
	"aria-label",
	"onClick"
], ph = {
	key: 1,
	class: "castmenu__section"
}, mh = { class: "castmenu__title castmenu__title--sub" }, hh = { class: "castmenu__group" }, gh = { class: "castmenu__name" }, _h = [
	"disabled",
	"aria-label",
	"onClick"
], eg = {
	key: 2,
	class: "castmenu__section"
}, tg = { class: "castmenu__title castmenu__title--sub" }, ng = { class: "castmenu__group" }, rg = { class: "castmenu__name" }, ig = [
	"disabled",
	"aria-label",
	"onClick"
], ag = {
	key: 3,
	class: "castmenu__section"
}, og = { class: "castmenu__title castmenu__title--sub" }, sg = { class: "castmenu__group" }, cg = { class: "castmenu__name" }, lg = {
	key: 0,
	class: "castmenu__badge"
}, ug = [
	"disabled",
	"aria-label",
	"onClick"
], dg = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let s = t, l = r, { t: d } = z(), f = K(), m = u("phlixConfig", null), g = y(null), _ = y(null), x = y(!1), T = y(!1), D = y(!1), O = y([]), k = y([]), A = y([]), j = y([]), M = y([]), N = y(null), P = n(() => O.value.length + k.value.length + A.value.length + j.value.length), F = (e, t) => `${e}:${t}`;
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
		ot(_, C(s, "open"), {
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
		}, [c(Y, { name: "cast" })], 10, th), t.open ? (v(), a("div", {
			key: 0,
			ref_key: "panelEl",
			ref: _,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": w(d)("player.castMenuTitle"),
			tabindex: "-1"
		}, [o("div", rh, [o("h3", ih, S(w(d)("player.castMenuTitle")), 1), c(at, {
			name: "x",
			label: w(d)("common.close"),
			size: "sm",
			onClick: B
		}, null, 8, ["label"])]), x.value ? (v(), a("p", ah, S(w(d)("player.castSearching")), 1)) : D.value ? (v(), a("p", oh, S(w(d)("player.castLoadFailed")), 1)) : T.value && P.value === 0 ? (v(), a("p", sh, S(w(d)("player.castNoneFound")), 1)) : T.value ? (v(), a(e, { key: 3 }, [
			O.value.length ? (v(), a("section", ch, [o("h4", lh, S(w(d)("player.castFamilyChromecast")), 1), o("div", uh, [(v(!0), a(e, null, b(O.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", dh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("cast", e.device_id, e.name)
			}, S(I("cast", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, fh)]))), 128))])])) : i("", !0),
			A.value.length ? (v(), a("section", ph, [o("h4", mh, S(w(d)("player.castFamilyAirplay")), 1), o("div", hh, [(v(!0), a(e, null, b(A.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", gh, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("airplay", e.device_id, e.name)
			}, S(I("airplay", e.device_id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, _h)]))), 128))])])) : i("", !0),
			k.value.length ? (v(), a("section", eg, [o("h4", tg, S(w(d)("player.castFamilyRoku")), 1), o("div", ng, [(v(!0), a(e, null, b(k.value, (e) => (v(), a("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [o("span", rg, S(e.name), 1), o("button", {
				type: "button",
				class: "castmenu__action",
				disabled: N.value !== null,
				"aria-label": `${w(d)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => V("roku", e.device_id, e.name)
			}, S(w(d)("player.castTakeOver")), 9, ig)]))), 128))])])) : i("", !0),
			j.value.length ? (v(), a("section", ag, [o("h4", og, S(w(d)("player.castFamilyDlna")), 1), o("div", sg, [(v(!0), a(e, null, b(j.value, (e) => (v(), a("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				o("span", cg, S(e.name), 1),
				I("dlna", e.id) ? (v(), a("span", lg, S(w(d)("player.castActiveSession")), 1)) : i("", !0),
				o("button", {
					type: "button",
					class: "castmenu__action",
					disabled: N.value !== null,
					"aria-label": `${I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => V("dlna", e.id, e.name)
				}, S(I("dlna", e.id) ? w(d)("player.castSendBack") : w(d)("player.castTakeOver")), 9, ug)
			]))), 128))])])) : i("", !0)
		], 64)) : i("", !0)], 8, nh)) : i("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), fg = {
	key: 0,
	class: "syncplay-overlay"
}, pg = { class: "syncplay-overlay__badge" }, mg = { class: "syncplay-overlay__label" }, hg = { class: "syncplay-overlay__status-label" }, gg = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, _g = { class: "syncplay-overlay__reconnect-label" }, e_ = {
	key: 1,
	class: "syncplay-overlay__parse",
	role: "status"
}, t_ = { class: "syncplay-overlay__parse-label" }, n_ = { class: "syncplay-overlay__members" }, r_ = { class: "syncplay-overlay__member-count" }, i_ = { class: "syncplay-overlay__member-list" }, a_ = { class: "syncplay-overlay__member-name" }, o_ = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, s_ = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let r = t, { t: l } = z(), u = G(), d = L(), f = n(() => r.apiBase ?? d.value), m = n(() => u.currentRoom?.name ?? "SyncPlay"), h = n(() => u.onlineMembers.length), g = n(() => u.syncStatus), _ = n(() => {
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
		}), x = n(() => u.syncPlayParseErrors);
		async function C() {
			await u.leaveRoom(f.value);
		}
		function T() {
			u.retryRealtimeConnection();
		}
		return (t, n) => w(u).isInRoom ? (v(), a("div", fg, [
			o("div", pg, [c(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), o("span", mg, "SyncPlay: " + S(m.value), 1)]),
			o("div", { class: p(["syncplay-overlay__status", `syncplay-overlay__status--${g.value}`]) }, [c(Y, {
				name: y.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), o("span", hg, S(_.value), 1)], 2),
			w(u).reconnectExhausted ? (v(), a("div", gg, [
				c(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				o("span", _g, S(w(l)("syncplay.reconnectExhausted")), 1),
				c(mn, {
					variant: "ghost",
					size: "sm",
					onClick: T
				}, {
					default: D(() => [s(S(w(l)("common.retry")), 1)]),
					_: 1
				})
			])) : i("", !0),
			x.value > 0 ? (v(), a("div", e_, [c(Y, {
				name: "alert",
				class: "syncplay-overlay__parse-icon"
			}), o("span", t_, S(w(l)("syncplay.malformedFrames", { count: x.value })), 1)])) : i("", !0),
			o("div", n_, [o("span", r_, [c(Y, { name: "user" }), s(" " + S(w(l)("syncplay.members", { count: h.value })), 1)]), o("ul", i_, [(v(!0), a(e, null, b(w(u).onlineMembers.slice(0, 5), (e) => (v(), a("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= o("span", { class: "syncplay-overlay__member-dot" }, null, -1), o("span", a_, S(e.name ?? l("syncplay.unknownMember")), 1)]))), 128)), w(u).onlineMembers.length > 5 ? (v(), a("li", o_, S(w(l)("syncplay.moreMembers", { count: w(u).onlineMembers.length - 5 })), 1)) : i("", !0)])]),
			c(mn, {
				variant: "ghost",
				size: "sm",
				onClick: C
			}, {
				default: D(() => [s(S(w(l)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : i("", !0);
	}
}), [["__scopeId", "data-v-7294aeca"]]);
function c_(e, t) {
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
var l_ = { class: "player__stage" }, u_ = ["src", "poster"], d_ = [
	"src",
	"srclang",
	"label"
], f_ = {
	key: 0,
	class: "player__buffering"
}, p_ = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, m_ = { class: "player__meta" }, h_ = ["aria-label"], g_ = { class: "player__meta-text" }, __ = { class: "player__eyebrow" }, e1 = { class: "player__title" }, t1 = { class: "player__sub numeric" }, n1 = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, r1 = {
	key: 1,
	class: "player__center"
}, i1 = ["aria-label"], a1 = ["aria-label"], o1 = ["aria-label"], s1 = { class: "player__btnrow" }, c1 = ["aria-label"], l1 = ["aria-label"], u1 = ["aria-label"], d1 = { class: "player__time numeric" }, f1 = ["aria-label", "aria-pressed"], p1 = ["title"], m1 = ["aria-label"], h1 = ["aria-label"], g1 = ["aria-label", "aria-pressed"], _1 = ["aria-label", "aria-pressed"], e0 = ["aria-label"], t0 = { class: "similar-modal" }, n0 = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, r0 = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, i0 = { class: "similar-modal__state-title" }, a0 = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, o0 = { class: "similar-modal__state-title" }, s0 = { class: "similar-modal__state-hint" }, c0 = {
	key: 3,
	class: "similar-modal__results"
}, l0 = ["onClick"], u0 = { class: "similar-modal__poster" }, d0 = ["src", "alt"], f0 = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, p0 = { class: "similar-modal__result-body" }, m0 = { class: "similar-modal__result-title" }, h0 = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, g0 = { key: 0 }, _0 = /*#__PURE__*/ X(/* @__PURE__ */ l({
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
		let { imgSrc: d } = V(), m = t, _ = l, x = U(), C = se(), { t: T } = z(), O = G(), A = ne(), M = n(() => A.isFavorite(m.media.id)), N = n(() => A.likeLevel(m.media.id));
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
		], B = y(null), H = y(null), W = y(null), q = y(!0), ee = n(() => Math.floor(x.position)), te = y(!1), re = y(!1), ie = y(!1), ue = y(!1), de = lt(), J = y(!1), me = y(!1), ge = y(!1), it = y(!1), at = y(null), ot = y(null), ct = y(!1), ut = y(!1), ft = y(!1), X = y(!1), pt = n(() => Math.floor(x.duration || 0)), mt = K(), gt = y(!1);
		function tn(e) {
			mt.success(T("syncplay.joinedRoom", { name: e.name }));
		}
		let nn = n(() => J.value ? 1.35 : 1), Z = y(_u(m.streamUrl, m.media.path)), rn = n(() => ud(m.media.streams)), an = 0;
		async function on() {
			let e = ++an;
			if (Z.value) return;
			let t = await hd([m.streamUrl, m.media.path], m.playbackAudioTracks ?? [], rn.value);
			if (e !== an || !t || Z.value) return;
			Z.value = !0;
			let n = B.value?.currentTime ?? 0;
			sr(n > 0 ? n : pr.value);
		}
		E([() => m.playbackAudioTracks, rn], () => {
			on();
		}, { immediate: !0 });
		let cn = u("phlixConfig", null), ln = L(), un = u("resumeReporter", null), dn = !1;
		function fn() {
			return ln.value;
		}
		let Q = eo({
			apiBase: () => m.apiBase ?? "",
			hlsConfig: cn?.playerHlsConfig
		}), mn = nt({ apiBase: () => m.apiBase ?? "" }), hn = null;
		function _n(e) {
			hn !== null && clearTimeout(hn), hn = setTimeout(() => {
				hn = null, mn.fetch(e);
			}, 0);
		}
		let er = n(() => m.thumbnailAt ?? mn.thumbnailAt), tr = n(() => Z.value ? void 0 : m.streamUrl), nr = n(() => Z.value && Q.state.value !== "ready"), ir = n(() => Z.value && (Q.state.value === "preparing" || Q.state.value === "idle")), ar = n(() => Z.value && Q.state.value === "error"), or = n(() => {
			let e = Q.lastError.value;
			return e === null || e.code !== 403 && e.code !== 429 ? null : ae(e.body, cn?.locale);
		});
		function sr(e = 0, t) {
			let n = B.value, r = la(navigator.connection?.downlinkMax);
			n && Q.start(n, m.media.id, r, e, t ? { leg: t } : void 0);
		}
		function cr() {
			let e = B.value?.currentTime ?? 0;
			sr(e > 0 ? e : pr.value);
		}
		function lr(e) {
			x.quality === "original" && e !== "auto" ? Q.loadVariantPlaylist(he) : ce(e) ? Q.setLevel(e) : Q.loadVariantPlaylist(e);
		}
		let ur = !1;
		function dr() {
			C.defaultQuality = pe;
		}
		function fr() {
			let e = Q.levels.value;
			if (e.length === 0) return !1;
			let t = C.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = Q.variants.value;
				if (!t || t.length === 0) return !1;
				if (le(e, t)) Q.loadVariantPlaylist(he);
				else {
					let t = oe(e);
					t >= 0 && Q.setNextLevel(t), dr();
				}
				return !0;
			}
			let n = fe(e, t);
			return n >= 0 ? Q.setNextLevel(n) : dr(), !0;
		}
		E(() => Q.levels.value, (e) => {
			ur || e.length === 0 || fr() && (ur = !0);
		}), E(() => Q.variants.value, (e) => {
			!ur && e?.length && f(() => {
				ur || fr() && (ur = !0);
			});
		}, { deep: !0 });
		let pr = y(x.resumePositionFor(m.media.id) ?? 0), mr = y(!Z.value && pr.value > 0), hr = null, gr = y(!1), _r = y(8), ei, ti = y(null), ri = y(0), ii = y(!1), ai = y([]), oi = y(!1), si = y(null);
		function ci(e, t) {
			ti.value = e, ri.value = t, ai.value = [], si.value = null, ii.value = !0, mi(e, t);
		}
		let li = null, ui = null, di = null;
		function fi() {
			let e = m.apiBase ?? "";
			return (ui === null || di !== e) && (ui = new I({ baseUrl: e }), di = e), ui;
		}
		async function mi(e, t) {
			li?.abort();
			let n = li = new AbortController();
			oi.value = !0, si.value = null;
			try {
				let r = await fi().searchByMarker(e, t, 30, 20, n.signal);
				ai.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				si.value = T("player.similarFailed"), ai.value = [];
			} finally {
				li === n && (oi.value = !1);
			}
		}
		function hi() {
			li?.abort(), ii.value = !1, ai.value = [], si.value = null, ti.value = null;
		}
		function gi() {
			ti.value !== null && mi(ti.value, ri.value);
		}
		let _i = u(j, null), ea = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, ta = n(() => ti.value ? T(ea[ti.value]) : T("player.similarMedia")), na = n(() => x.upNext);
		function ra() {
			Z.value = _u(m.streamUrl, m.media.path), on(), pr.value = x.resumePositionFor(m.media.id) ?? 0, mr.value = !Z.value && pr.value > 0, hr = null, rc = !1, us = !1, ss.value = [], os.value = !1, ds = !1, fo.value = -1, gs = null, ur = !1, dn = !1, ro(), pa = !1, ma = null, _a = 0, ga = 0, sa(), gr.value = !1, Q.reset(), B.value && (B.value.currentTime = 0), Z.value && sr(pr.value), _n(m.media.id);
		}
		function ia(e) {
			let t = B.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : hr = n, O.notifyTransportCommand("seek", { position: n });
		}
		function aa() {
			ia(pr.value), mr.value = !1, B.value?.play()?.catch(() => {});
		}
		function oa() {
			hr = null, ia(0), x.clearResume(m.media.id), mr.value = !1, B.value?.play()?.catch(() => {});
		}
		function sa() {
			ei &&= (clearInterval(ei), void 0);
		}
		function ca() {
			dn || (dn = !0, un?.finish()), _l(), q.value = !0, x.upNext && (gr.value = !0, C.autoplay && (_r.value = 8, sa(), ei = setInterval(() => {
				--_r.value, _r.value <= 0 && (sa(), ua());
			}, 1e3)));
		}
		function ua() {
			sa(), gr.value = !1;
			let e = x.next(m.streamUrlFor);
			e && _("play-next", e);
		}
		function da() {
			sa(), gr.value = !1;
		}
		function fa() {
			if (Z.value) return;
			let e = B.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			if (function(e) {
				let t = e?.error?.code;
				return t === 3 || t === 4;
			}(e) || t) {
				let t = to();
				ro(), Z.value = !0, sr(e?.currentTime ?? 0, t);
			}
		}
		let pa = !1, ma = null, ha = null, ga = 0, _a = 0;
		function to() {
			if (pa) return ma;
			pa = !0;
			let e = m.media?.id;
			return e == null || e === "" ? null : ma = fi().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, td({ videoCodec: rn.value })).catch(() => {});
		}
		function no() {
			if (ha !== null || pa || Z.value) return;
			let e = B.value;
			e && (ga = Date.now(), _a = e.currentTime, ha = setTimeout(() => {
				ha = null;
				let e = B.value;
				if (e && !Z.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), ga, e.currentTime, _a)) {
					let t = to();
					Z.value = !0, sr(e.currentTime, t);
				}
			}, ed));
		}
		function ro() {
			ha !== null && (clearTimeout(ha), ha = null);
		}
		let io = y([]), ao = y([]), oo = y(-1), so = y(!1), co = n(() => Q.state.value === "ready" && Q.audioTracks.value.length > 0), lo = n(() => Q.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), uo = n(() => (m.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), fo = y(-1), po = n(() => !co.value && !Z.value && ao.value.length === 0 && uo.value.length > 1), mo = n(() => ao.value.length > 0 ? !1 : Q.state.value === "ready" ? !co.value && Q.hasAudio.value : !Z.value && !po.value && uo.value.length === 1), ts = n(() => co.value ? lo.value : po.value ? uo.value : ao.value.length > 0 ? ao.value : mo.value ? [{
			index: 0,
			language: "",
			label: T("player.audioOriginal"),
			kind: "audio"
		}] : ao.value), ns = n(() => {
			if (co.value) return Q.currentAudioTrack.value;
			if (po.value) {
				if (fo.value >= 0) return fo.value;
				let e = (m.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : m.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return ao.value.length === 0 && mo.value ? 0 : oo.value;
		}), rs = y(!1), is = x.subtitleLang, as = n(() => {
			let e = m.apiBase ?? "", t = Z.value ? Q.subtitleTracks.value : c_(e, m.playbackSubtitleTracks ?? []);
			if (ss.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = c_(e, ss.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), os = y(!1), ss = y([]), cs = n(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(C.defaultSubtitleLang), t(C.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function ls(e) {
			let t = e.url.split("?")[0];
			ss.value.some((e) => e.url.split("?")[0] === t) || (ss.value = [...ss.value, e]);
		}
		let us = !1, ds = !1;
		function fs() {
			if (us) return;
			if (C.subtitlePreferenceSet) {
				us = !0;
				return;
			}
			let e = as.value.find((e) => e.default);
			if (!e) return;
			let t = io.value.find((t) => t.language === (e.language || e.label));
			t && (x.setSubtitle(t.language), is = t.language, us = !0);
		}
		function ps() {
			if (ds) return;
			let e = C.defaultAudioLang;
			if (!e || po.value) return;
			let t = ts.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			n < 0 || (_s(n), ds = !0);
		}
		let ms = n(() => io.value.some((e) => e.language === x.subtitleLang));
		function hs() {
			let e = B.value;
			io.value = en(e), ao.value = _t(e), oo.value = ht(e), fs(), ps();
		}
		let gs = null;
		function _s(e) {
			if (!mo.value) {
				if (ds = !0, co.value) Q.setAudioTrack(e);
				else if (po.value) {
					if (e === ns.value) return;
					fo.value = e, gs = e, Z.value = !0, sr(B.value?.currentTime ?? 0);
				} else sn(B.value, e), oo.value = e;
			}
		}
		E(co, (e) => {
			if (!e || gs === null) return;
			let t = gs;
			gs = null, t >= 0 && t < Q.audioTracks.value.length && Q.setAudioTrack(t);
		}), E(as, () => {
			f(() => hs());
		}, { deep: !0 });
		let ec = null, tc, nc = n(() => {
			let e = [];
			m.media.year && e.push({ text: String(m.media.year) }), m.media.rating && e.push({
				text: m.media.rating,
				cert: !0
			}), m.media.runtime && e.push({ text: `${m.media.runtime}m` });
			let t = m.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), rc = !1;
		function ic() {
			if (!m.autoplay || rc || mr.value || nr.value) return;
			let e = B.value;
			if (!e || !e.paused) return;
			rc = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (x.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function ac() {
			ic();
		}
		function oc() {
			m.prevEpisode && _("play-episode", m.prevEpisode);
		}
		function sc() {
			m.nextEpisode && _("play-episode", m.nextEpisode);
		}
		function cc() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), to());
			}) : e.pause());
		}
		function lc(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function uc() {
			if ($ !== null && (clearInterval($), $ = null), cl) {
				cl = !1;
				let e = B.value;
				e && Math.abs(e.volume - x.volume) > .001 && (e.volume = x.volume);
			}
			x.play(), x.setMediaPositionState(), no(), O.notifyTransportCommand("play");
		}
		function dc() {
			x.pause(), x.setMediaPositionState(), te.value = !1, O.notifyTransportCommand("pause");
		}
		function fc() {
			te.value = !0, _l(), q.value = !0;
			let e = B.value;
			e && e.currentTime > 0 && no();
		}
		function pc() {
			te.value = !1, ru();
		}
		function mc() {
			let e = B.value;
			e && (ha !== null && e.currentTime > _a && ro(), x.updateProgress(e.currentTime, e.duration, lc(e)), O.isInRoom && O.updateLocalPosition(e.currentTime));
		}
		function hc() {
			let e = B.value;
			e && (e.volume = x.volume, e.muted = x.muted, e.playbackRate = x.rate, hr !== null && (e.currentTime = e.duration ? Math.min(e.duration, hr) : hr, hr = null), x.updateProgress(e.currentTime, e.duration, lc(e), !0), x.setMediaPositionState(), hs());
		}
		function gc() {
			let e = B.value;
			e && x.updateProgress(e.currentTime, e.duration, lc(e));
		}
		function _c() {
			let e = B.value;
			e && (!cl && Math.abs(e.volume - x.volume) > .001 && x.setVolume(e.volume), e.muted !== x.muted && x.toggleMute());
		}
		function el() {
			let e = B.value;
			e && e.playbackRate !== x.rate && x.setRate(e.playbackRate), x.setMediaPositionState();
		}
		function tl() {
			x.setMediaPositionState();
		}
		function nl() {
			x.setMediaPositionState();
		}
		function rl(e) {
			let t = B.value;
			if (t && x.duration > 0) {
				let n = Math.min(x.duration, Math.max(0, e));
				t.currentTime = n, O.notifyTransportCommand("seek", { position: n });
			}
		}
		function il(e) {
			rl(x.position + e);
		}
		function al() {
			ie.value = !0, ru();
		}
		function ol() {
			ie.value = !1, ru();
		}
		let $ = null, cl = !1;
		function ll() {
			let e = B.value;
			if (!e) {
				x.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), x.pause();
				return;
			}
			$ !== null && (clearInterval($), $ = null), cl = !0;
			let t = .05;
			$ = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : ($ !== null && clearInterval($), $ = null, e.volume = 0, e.pause(), x.pause());
			}, 50);
		}
		dt({
			playPause: cc,
			seekBy: il,
			frameStep: (e) => {
				x.playing || rl(x.position + e / 30);
			},
			volumeBy: (e) => x.setVolume(x.volume + e),
			toggleMute: function() {
				x.toggleMute();
			},
			toggleFullscreen: dl,
			toggleCaptions: function() {
				if (ms.value) is = x.subtitleLang, x.setSubtitle(null);
				else {
					let e = is && io.value.some((e) => e.language === is) ? is : io.value[0]?.language ?? null;
					x.setSubtitle(e);
				}
				_("captions");
			},
			toggleTheater: ul,
			togglePip: pl,
			skipIntro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && rl(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!m.markers) return;
				let e = x.position, t = m.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && rl(t.startMs / 1e3);
			},
			sleepTimer: function() {
				at.value?.toggleOpen();
			},
			seekToPercent: (e) => rl(e * x.duration),
			speedStep: function(e) {
				let t = R.reduce((e, t, n) => Math.abs(t - x.rate) < Math.abs(R[e] - x.rate) ? n : e, 0), n = R[Math.min(R.length - 1, Math.max(0, t + e))];
				x.setRate(n);
			},
			toggleHelp: () => {
				ue.value = !ue.value;
			},
			toggleQuality: () => {
				Z.value ? (ct.value = !ct.value, ot.value?.toggleMenu?.()) : mt.show({
					message: T("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !ue.value && !so.value && !rs.value && !gt.value && !os.value && !ii.value && !X.value && !ct.value && !ut.value && !ft.value });
		function ul() {
			J.value = !J.value, _("theater", J.value);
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
			e && (e.type === "seekTo" ? ia(e.value) : e.type === "seekBy" && ia(x.position + e.value));
		});
		function dl() {
			if (typeof document > "u") return;
			if (!it.value) {
				ul();
				return;
			}
			let e = H.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function fl() {
			re.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function pl() {
			let e = B.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			_("pip");
		}
		function ml() {
			me.value = !0;
		}
		function hl() {
			me.value = !1;
		}
		let gl = 0;
		function _l() {
			tc &&= (clearTimeout(tc), void 0);
		}
		function eu(e) {
			tc = setTimeout(tu, e);
		}
		function tu() {
			if (tc = void 0, !x.playing || ie.value || te.value) return;
			let e = m.idleTimeout ?? 3e3, t = Date.now() - gl;
			t < e ? eu(e - t) : q.value = !1;
		}
		function nu() {
			_l(), !x.playing || ie.value || te.value || eu(m.idleTimeout ?? 3e3);
		}
		function ru() {
			gl = Date.now(), q.value = !0, nu();
		}
		function iu() {
			gl = Date.now(), q.value && tc !== void 0 || ru();
		}
		function au(e) {
			st(e) && ru();
		}
		let su = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", lu = "data-phlix-prev-tabindex", uu = "__phlix_no_tabindex__";
		function du(e) {
			let t = H.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(su) ? [n] : Array.from(n.querySelectorAll(su));
				for (let n of t) if (e) {
					let e = n.getAttribute(lu);
					e === null || e === uu ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(lu);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(lu, n.getAttribute("tabindex") ?? uu), n.setAttribute("tabindex", "-1"));
			}
		}
		E(q, (e) => {
			typeof document < "u" && (du(e), !e && document.activeElement instanceof HTMLElement && H.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), E(() => x.playing, (e) => {
			e ? (mr.value = !1, da(), nu()) : (_l(), te.value = !1, q.value = !0);
		}), pi(B);
		let fu = null;
		g(() => {
			x.fullPlayerMounted = !0, x.setCurrent(m.media, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), A.hydrate(m.media), typeof document < "u" && (document.addEventListener("fullscreenchange", fl), document.addEventListener("keydown", au), ge.value = document.pictureInPictureEnabled === !0, it.value = document.fullscreenEnabled === !0), fu = x.bindMediaSession({
				onPlay: () => void B.value?.play()?.catch(() => {}),
				onPause: () => B.value?.pause(),
				onSeek: (e) => rl(e),
				onNext: () => ua(),
				onPrevious: () => oc()
			}), ec = B.value?.textTracks ?? null, ec?.addEventListener?.("addtrack", hs), ec?.addEventListener?.("removetrack", hs), hs(), Z.value && sr(pr.value), _n(m.media.id);
		}), E(() => m.media, (e) => {
			x.setCurrent(e, {
				resetPosition: !1,
				streamUrl: m.streamUrl
			}), ra();
		}), E(() => m.media?.id, () => {
			A.hydrate(m.media);
		}), E(() => O.currentSession, (e) => {
			e && (e.state === "playing" ? (B.value?.play()?.catch(() => {}), x.play()) : e.state === "paused" && (B.value?.pause(), x.pause()), O.updateLocalPosition(x.position), Math.abs(O.driftAmount) > 2 && ia(e.playbackPosition));
		});
		let mu = null;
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
				}), B.value?.play()?.catch(() => {}), x.play(), O.consumePendingPlayMedia(), mu = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			mu !== n && (mu = n, _("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), h(() => {
			un?.reportFinal?.(), x.fullPlayerMounted = !1, _l(), sa(), Q.cleanup(), x.miniPlayer || (x.hlsMasterUrl = ""), typeof document < "u" && (document.removeEventListener("fullscreenchange", fl), document.removeEventListener("keydown", au)), fu?.(), ec?.removeEventListener?.("addtrack", hs), ec?.removeEventListener?.("removetrack", hs), $ !== null && (clearInterval($), $ = null), hn !== null && (clearTimeout(hn), hn = null), ro(), li?.abort();
		}), (n, l) => (v(), a("div", {
			ref_key: "containerRef",
			ref: H,
			class: p(["player", {
				"is-chrome-hidden": !q.value,
				"is-theater": J.value
			}]),
			"data-player-surface": "",
			onPointermove: iu,
			onPointerdown: ru,
			onFocusin: ru
		}, [c(cu, {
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
		]), o("div", l_, [
			o("video", {
				ref_key: "videoRef",
				ref: B,
				class: "player__video",
				src: tr.value,
				poster: w(d)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: uc,
				onPause: dc,
				onTimeupdate: mc,
				onLoadedmetadata: hc,
				onCanplay: ac,
				onWaiting: fc,
				onStalled: fc,
				onPlaying: pc,
				onProgress: gc,
				onVolumechange: _c,
				onRatechange: el,
				onSeeked: tl,
				onDurationchange: nl,
				onEnded: ca,
				onError: fa,
				onEnterpictureinpicture: ml,
				onLeavepictureinpicture: hl,
				onClick: cc
			}, [(v(!0), a(e, null, b(as.value, (e) => (v(), a("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, d_))), 128))], 40, u_),
			l[23] ||= o("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			l[24] ||= o("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			te.value ? (v(), a("div", f_, [c(gn, {
				size: 38,
				label: w(T)("player.buffering")
			}, null, 8, ["label"]), o("span", p_, S(w(T)("player.buffering")), 1)])) : i("", !0),
			o("div", m_, [o("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": w(T)("player.back"),
				onClick: l[0] ||= k((e) => _("back"), ["stop"])
			}, [c(Y, { name: "arrow-left" })], 8, h_), o("div", g_, [
				o("p", __, S(w(T)("player.nowPlaying")), 1),
				o("h2", e1, S(t.media.name), 1),
				o("div", t1, [(v(!0), a(e, null, b(nc.value, (t, n) => (v(), a(e, { key: n }, [n > 0 && !t.cert ? (v(), a("span", n1, "·")) : i("", !0), o("span", { class: p({ player__cert: t.cert }) }, S(t.text), 3)], 64))), 128))])
			])]),
			nr.value ? i("", !0) : (v(), a("div", r1, [
				q.value ? (v(), a("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekBackward"),
					onClick: l[1] ||= k((e) => il(-10), ["stop"])
				}, [c(Y, { name: "rewind" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, i1)) : i("", !0),
				o("button", {
					type: "button",
					class: p(["player__bigplay", { "is-playing": w(x).playing }]),
					"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
					onClick: k(cc, ["stop"])
				}, [c(Y, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 10, a1),
				q.value ? (v(), a("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": w(T)("player.seekForward"),
					onClick: l[2] ||= k((e) => il(10), ["stop"])
				}, [c(Y, { name: "forward" }), o("span", { class: "player__center-skip-count" }, S(10))], 8, o1)) : i("", !0)
			])),
			c(es, {
				video: B.value,
				language: w(x).subtitleLang,
				"style-config": w(C).captionStyle,
				lifted: q.value,
				"controls-root": W.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			nr.value ? i("", !0) : (v(), a("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: W,
				class: "player__controls",
				onClick: l[12] ||= k(() => {}, ["stop"])
			}, [
				c(tt, {
					position: ee.value,
					duration: w(x).duration,
					buffered: w(x).buffered,
					chapters: t.chapters,
					"thumbnail-at": er.value,
					onSeek: rl,
					onScrubStart: al,
					onScrubEnd: ol
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				w(C).showMarkerTimeline && t.markers && t.markers.length > 0 ? (v(), r(pm, {
					key: 0,
					position: ee.value,
					duration: w(x).duration,
					markers: t.markers,
					onSeek: rl,
					onSimilar: ci
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : i("", !0),
				o("div", s1, [
					t.prevEpisode ? (v(), a("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.previousEpisode"),
						onClick: oc
					}, [c(Y, { name: "skip-back" })], 8, c1)) : i("", !0),
					o("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": w(x).playing ? w(T)("player.pause") : w(T)("player.play"),
						onClick: cc
					}, [c(Y, { name: w(x).playing ? "pause" : "play" }, null, 8, ["name"])], 8, l1),
					t.nextEpisode ? (v(), a("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.nextEpisode"),
						onClick: sc
					}, [c(Y, { name: "skip-forward" })], 8, u1)) : i("", !0),
					o("span", d1, [
						s(S(w(et)(ee.value)), 1),
						l[21] ||= o("span", { class: "player__sep" }, " / ", -1),
						s(S(w(et)(w(x).duration)), 1)
					]),
					l[22] ||= o("span", { class: "player__grow" }, null, -1),
					o("button", {
						type: "button",
						class: p(["player__iconbtn player__favorite", { "is-on": M.value }]),
						"aria-label": M.value ? w(T)("itemActions.removeFavorite") : w(T)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: P
					}, [c(Y, { name: M.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, f1),
					c(_e, {
						level: N.value,
						onCycle: F
					}, null, 8, ["level"]),
					c(rt),
					c(go, {
						open: ut.value,
						"onUpdate:open": l[3] ||= (e) => ut.value = e
					}, null, 8, ["open"]),
					c(_o, {
						ref_key: "qualityMenuRef",
						ref: ot,
						open: ct.value,
						"onUpdate:open": l[4] ||= (e) => ct.value = e,
						levels: w(Q).levels.value,
						variants: w(Q).variants.value,
						"current-level": w(Q).currentLevel.value,
						"auto-enabled": w(Q).autoEnabled.value,
						"active-height": w(Q).activeLevelHeight.value,
						onSelect: lr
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
					}, S(w(T)("player.directStream")), 9, p1)),
					c(sl, {
						open: so.value,
						"onUpdate:open": l[5] ||= (e) => so.value = e,
						tracks: io.value,
						"audio-tracks": ts.value,
						"active-audio": ns.value,
						onSelectAudio: _s,
						onAddSubtitles: l[6] ||= (e) => os.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					c(am, {
						open: rs.value,
						"onUpdate:open": l[7] ||= (e) => rs.value = e,
						chapters: t.chapters ?? [],
						onSeek: rl
					}, null, 8, ["open", "chapters"]),
					c(eh, {
						ref_key: "sleepTimerRef",
						ref: at,
						open: ft.value,
						"onUpdate:open": l[8] ||= (e) => ft.value = e,
						"on-expire": ll
					}, null, 8, ["open"]),
					c(dg, {
						open: X.value,
						"onUpdate:open": l[9] ||= (e) => X.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": pt.value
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
						onClick: l[10] ||= (e) => gt.value = !0
					}, [c(Y, { name: "user" })], 10, m1),
					o("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": w(T)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: l[11] ||= (e) => ue.value = !0
					}, [c(Y, { name: "info" })], 8, h1),
					ge.value ? (v(), a("button", {
						key: 3,
						type: "button",
						class: p(["player__iconbtn", { "is-on": me.value }]),
						"aria-label": me.value ? w(T)("player.exitPip") : w(T)("player.pip"),
						"aria-pressed": me.value,
						onClick: pl
					}, [c(Y, { name: "pip" })], 10, g1)) : i("", !0),
					o("button", {
						type: "button",
						class: p(["player__iconbtn", { "is-on": J.value }]),
						"aria-label": J.value ? w(T)("player.exitTheater") : w(T)("player.theater"),
						"aria-pressed": J.value,
						onClick: ul
					}, [c(Y, { name: "theater" })], 10, _1),
					it.value ? (v(), a("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": re.value ? w(T)("player.exitFullscreen") : w(T)("player.fullscreen"),
						onClick: dl
					}, [c(Y, { name: re.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, e0)) : i("", !0)
				])
			], 512)),
			nr.value ? i("", !0) : (v(), r(ip, {
				key: 3,
				position: ee.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: rl
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			nr.value ? i("", !0) : (v(), r(up, {
				key: 4,
				position: ee.value,
				markers: t.markers,
				onSkip: rl
			}, null, 8, ["position", "markers"])),
			mr.value && !nr.value ? (v(), r(pu, {
				key: 5,
				seconds: pr.value,
				onResume: aa,
				onRestart: oa
			}, null, 8, ["seconds"])) : i("", !0),
			gr.value && na.value && !nr.value ? (v(), r(lf, {
				key: 6,
				media: na.value,
				remaining: _r.value,
				total: w(8),
				counting: w(C).autoplay,
				onPlayNow: ua,
				onCancel: da
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : i("", !0),
			c(pn, {
				modelValue: ii.value,
				"onUpdate:modelValue": l[13] ||= (e) => ii.value = e,
				title: ta.value,
				size: "lg",
				onClose: hi
			}, {
				default: D(() => [o("div", t0, [oi.value ? (v(), a("div", n0, [c(gn, { label: w(T)("player.similarSearching") }, null, 8, ["label"])])) : si.value ? (v(), a("div", r0, [
					c(Y, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					o("p", i0, S(si.value), 1),
					o("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: gi
					}, S(w(T)("common.retry")), 1)
				])) : !oi.value && ai.value.length === 0 ? (v(), a("div", a0, [
					c(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					o("p", o0, S(w(T)("player.similarEmpty")), 1),
					o("p", s0, S(w(T)("player.similarEmptyHint")), 1)
				])) : (v(), a("ul", c0, [(v(!0), a(e, null, b(ai.value, (e) => (v(), a("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [o("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						hi(), _i?.hasRoute("player") && _i.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [o("span", u0, [e.poster_url ? (v(), a("img", {
					key: 0,
					src: w(d)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, d0)) : (v(), a("span", f0, [c(Y, { name: "film" })]))]), o("span", p0, [o("span", m0, S(e.name), 1), e.year ? (v(), a("span", h0, [s(S(e.year) + " ", 1), e.runtime ? (v(), a("span", g0, " · " + S(e.runtime) + "m", 1)) : i("", !0)])) : i("", !0)])], 8, l0)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			ir.value ? (v(), r(rp, {
				key: 7,
				title: t.media.name,
				progress: w(Q).progress.value,
				onBack: l[14] ||= (e) => _("back")
			}, null, 8, ["title", "progress"])) : i("", !0),
			ar.value ? (v(), r(hf, {
				key: 8,
				title: t.media.name,
				"blocking-message": or.value,
				onBack: l[15] ||= (e) => _("back"),
				onRetry: cr
			}, null, 8, ["title", "blocking-message"])) : i("", !0),
			w(O).isInRoom ? (v(), r(rr, {
				key: 9,
				position: ee.value,
				duration: w(x).duration,
				"is-playing": w(x).playing,
				onSeek: rl,
				onPlay: l[16] ||= (e) => void B.value?.play()?.catch(() => {}),
				onPause: l[17] ||= (e) => void B.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : i("", !0),
			w(O).isInRoom ? (v(), r(s_, { key: 10 })) : i("", !0),
			c(ni, {
				modelValue: gt.value,
				"onUpdate:modelValue": l[18] ||= (e) => gt.value = e,
				onJoined: tn
			}, null, 8, ["modelValue"]),
			c(ho, {
				open: ue.value,
				shortcuts: w(de),
				onClose: l[19] ||= (e) => ue.value = !1
			}, null, 8, ["open", "shortcuts"]),
			c(ou, {
				open: os.value,
				"onUpdate:open": l[20] ||= (e) => os.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": cs.value,
				onAdded: ls
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-20df24dc"]]), ev = "blur(3px) saturate(1.35)";
async function tv(e, t = document, n = 16 / 9) {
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
		"filter" in c && (c.filter = ev), c.drawImage(r, (64 - u) / 2 - 4, (o - d) / 2 - 4, u + 8, d + 8), "filter" in c && (c.filter = "none"), c.globalCompositeOperation = "destination-in", c.save(), c.translate(32, o / 2), c.scale(32 * Math.SQRT2, o / 2 * Math.SQRT2);
		let f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
		return f.addColorStop(0, "rgba(0, 0, 0, 1)"), f.addColorStop(.75, "rgba(0, 0, 0, 0)"), c.fillStyle = f, c.fillRect(-1, -1, 2, 2), c.restore(), c.globalCompositeOperation = "source-over", s.toDataURL("image/png");
	} catch {
		return null;
	}
}
// src/pages/PlayerPage.vue?vue&type=script&setup=true&lang.ts
var nv = { class: "player-page__stage" }, rv = ["aria-label"], iv = { class: "player-page__blocking-error" }, av = /*#__PURE__*/ X(/* @__PURE__ */ l({
	__name: "PlayerPage",
	setup(e) {
		let t = /* @__PURE__ */ new Map(), l = L(), { imgSrc: d } = V(), _ = R(), b = M(), x = N(), { t: C } = z(), T = u("phlixConfig", null), O = U(), k = G(), j = K(), F = ne(), B = re(), W = y(null), oe = y(""), se = y(null), ce = y([]), le = y(null), ue = y(null), de = y([]), fe = y([]), J = y(!0), pe = y(null), me = y(!1), he = y(null), ge = y(!1), Y = y(null), _e = y(null), et = n(() => String(b.params.id ?? "")), tt = n(() => W.value?.id ?? et.value);
		ci(() => W.value?.name);
		let nt = n(() => d(W.value?.poster_url) || ""), rt = y(null);
		E(nt, (e) => {
			if (rt.value = null, !e) return;
			let t = typeof window < "u" && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
			tv(e, document, t).then((t) => {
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
		function X(e) {
			return e.type === "episode" || (e.episode_number ?? null) !== null;
		}
		async function pt(e, t, n) {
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
			Y.value = ai(e, t), _e.value = oi(e, t);
			let n = e.findIndex((e) => e.id === t), r = n >= 0 ? e.slice(n + 1) : [];
			r.length && O.setQueue(r);
		}
		function _t(e) {
			for (let n of t.values()) if (n.some((t) => t.id === e)) return n;
			return null;
		}
		async function en(e, n, r) {
			if (Y.value = null, _e.value = null, !X(n)) return;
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
				Y.value = null, _e.value = null;
			}
		}
		function tn() {
			ce.value = [], le.value = null, ue.value = null, de.value = [], fe.value = [], Y.value = null, _e.value = null;
		}
		function nn(e, t, n) {
			e.get(`/api/v1/media/${encodeURIComponent(t)}/playback-info`, void 0, n.controller?.signal).then((e) => {
				lt(n) || (ce.value = (e?.chapters ?? []).map((e) => ({
					start: e.start_seconds,
					end: e.end_seconds,
					title: e.title ?? void 0
				})), le.value = ft(e?.intro_marker), ue.value = ft(e?.outro_marker), de.value = nd(e?.audio_tracks), fe.value = na(e?.subtitle_tracks));
			}).catch(() => null);
		}
		async function Z() {
			let e = et.value;
			at?.abort(), at = typeof AbortController < "u" ? new AbortController() : null, ct += 1;
			let t = {
				generation: ct,
				controller: at
			};
			if (st = !1, J.value = !0, pe.value = null, tn(), O.hideMiniPlayer(), !e) {
				pe.value = C("common.missingMediaId"), J.value = !1;
				return;
			}
			let n = new I({ baseUrl: l.value });
			nn(n, e, t);
			let r = q(e), i = Date.now(), a;
			if (r && ee(r, i)) rn(n, r.item, t);
			else {
				try {
					a = (await n.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t.controller?.signal)).item;
				} catch (e) {
					if (lt(t) || ut(e)) return;
					if (e instanceof P && (e.status === 403 || e.status === 429)) {
						let t = ae(e.body, T?.locale);
						if (t !== null) {
							he.value = t, ge.value = !0, J.value = !1;
							return;
						}
					}
					if (r) {
						rn(n, r.item, t);
						return;
					}
					pe.value = ie(e, T?.locale), J.value = !1;
					return;
				}
				if (!lt(t)) {
					if (a) te(e, a, i), rn(n, a, t);
					else {
						if (r) {
							rn(n, r.item, t);
							return;
						}
						pe.value = C("player.transcodeBodyUntitled"), J.value = !1;
					}
				}
			}
		}
		async function rn(e, t, n) {
			W.value = t, F.hydrate(t), oe.value = dt(t), J.value = !1, X(t) && (await en(e, t, n), lt(n) || _e.value) || pt(e, t, n);
		}
		async function an(e) {
			if (ot) return null;
			let t = new I({ baseUrl: l.value }), n;
			try {
				n = await t.get(`/api/v1/media/${encodeURIComponent(e.mediaId)}`);
			} catch {
				return null;
			}
			let r = n?.item ?? null;
			if (!r || ot || k.pendingPlayMedia?.mediaId !== e.mediaId) return null;
			te(r.id, r, Date.now()), st = !1, tn(), O.setQueue([]), ct += 1;
			let i = {
				generation: ct,
				controller: at
			};
			return rn(t, r, i), nn(t, r.id, i), r;
		}
		function on(e, t) {
			j.warning(C("player.pendingPlayFailed", { title: t })), k.consumePendingPlayMedia();
		}
		function sn(e) {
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
					oe.value = dt(e.item);
				} catch {
					if (await f(), ot) return;
					let e = se.value?.querySelector("video") ?? t;
					e.isConnected && e.dispatchEvent(new Event("error"));
				}
			})();
		}
		g(() => {
			Z(), se.value?.addEventListener("error", sn, !0);
		}), E(et, Z), A(() => {
			O.current && O.streamUrl && O.showMiniPlayer();
		}), h(() => {
			ot = !0, se.value?.removeEventListener("error", sn, !0), at?.abort(), at = null, B.reset();
		});
		function cn() {
			x?.back();
		}
		function ln(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function un(e) {
			x?.push({
				name: "player",
				params: { id: e.id }
			}).catch(() => {});
		}
		function dn(e) {
			me.value = e, B.setTheaterActive(e);
		}
		function fn() {
			ge.value = !1, cn();
		}
		return (e, t) => (v(), a("div", {
			ref_key: "pageEl",
			ref: se,
			class: p(["player-page", { "is-theater": me.value }])
		}, [
			it.value && !J.value && !pe.value ? (v(), a("div", {
				key: 0,
				class: p(["player-page__ambient", { "is-preblurred": rt.value }]),
				style: m(it.value),
				"aria-hidden": "true"
			}, null, 6)) : i("", !0),
			o("div", nv, [J.value ? (v(), a("div", {
				key: 0,
				class: "player-page__skeleton",
				role: "status",
				"aria-busy": "true",
				"aria-label": w(C)("common.loading")
			}, [c(si, {
				variant: "rect",
				radius: "var(--radius-xl)",
				height: "100%"
			})], 8, rv)) : pe.value ? (v(), r(er, {
				key: 1,
				class: "player-page__error",
				icon: "alert",
				title: w(C)("player.transcodeHeading"),
				description: pe.value,
				role: "alert"
			}, {
				actions: D(() => [c(mn, {
					variant: "solid",
					onClick: Z
				}, {
					default: D(() => [s(S(w(C)("common.retry")), 1)]),
					_: 1
				}), c(mn, {
					variant: "ghost",
					onClick: cn
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : W.value ? (v(), r(_0, {
				key: 2,
				media: W.value,
				"stream-url": oe.value,
				"stream-url-for": dt,
				"resolve-pending-media": an,
				"api-base": w(l),
				chapters: ce.value,
				"intro-marker": le.value,
				"outro-marker": ue.value,
				"playback-audio-tracks": de.value,
				"playback-subtitle-tracks": fe.value,
				"prev-episode": Y.value,
				"next-episode": _e.value,
				autoplay: !0,
				onBack: cn,
				onPlayNext: ln,
				onPlayEpisode: un,
				onPendingMedia: on,
				onTheater: dn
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
			c(pn, {
				modelValue: ge.value,
				"onUpdate:modelValue": t[0] ||= (e) => ge.value = e,
				title: w(C)("player.transcodeHeading"),
				size: "sm",
				dismissible: !1,
				"hide-close": ""
			}, {
				footer: D(() => [c(mn, {
					variant: "solid",
					onClick: fn
				}, {
					default: D(() => [s(S(w(C)("player.goBack")), 1)]),
					_: 1
				})]),
				default: D(() => [o("p", iv, S(he.value), 1)]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 2));
	}
}), [["__scopeId", "data-v-9b5077af"]]);
export { av as default };

//# sourceMappingURL=PlayerPage-Dr-zrAi_.js.map