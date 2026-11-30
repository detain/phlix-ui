import { n as e, t } from "./Icon-55iG1rR7.js";
import { t as n } from "./useMessages-DSxCHSss.js";
import { b as r, t as i } from "./client-CYiLOVY3.js";
import { n as a } from "./useApiBase-DXTBY90j.js";
import { s as o, t as s } from "./useSyncPlayStore-DzV3G_ci.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { Fragment as l, computed as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, onMounted as b, onScopeDispose as x, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, watch as D } from "vue";
import { defineStore as O } from "pinia";
// src/components/player/hls-playback.ts
var k = "phlix-bandwidth-estimate";
function A(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function j() {
	try {
		let e = localStorage.getItem(k);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? A(t) : 0;
	} catch {
		return 0;
	}
}
function M(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(k, String(e));
	} catch {}
}
function N(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function P(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var F = /* @__PURE__ */ new Set();
function I(e) {
	F.has(e) && M(e.hls.bandwidthEstimate);
}
async function L(e, t, n = {}) {
	if (typeof MediaSource > "u" && N(e)) {
		let r = n.startPosition && n.startPosition > 0 ? n.startPosition : 0, i = () => {
			if (r <= 0) return;
			let t = r;
			r = 0;
			try {
				e.currentTime = t;
			} catch {}
		}, a = () => {
			i(), n.onReady?.();
		}, o = () => n.onError?.("native hls error");
		return e.addEventListener("loadedmetadata", a), e.addEventListener("error", o), e.src = t, e.readyState >= 1 && i(), {
			destroy() {
				r = 0, e.removeEventListener("loadedmetadata", a), e.removeEventListener("error", o), e.removeAttribute("src"), e.load();
			},
			levels: [],
			getCurrentLevel: () => -1,
			setCurrentLevel: () => void 0,
			setNextLevel: () => void 0,
			autoLevelEnabled: !0,
			bandwidthEstimate: 0,
			onLevelSwitched: () => () => void 0,
			audioTracks: [],
			getCurrentAudioTrack: () => -1,
			setAudioTrack: () => void 0,
			onAudioTrackSwitched: () => () => void 0,
			loadSource(t) {
				e.src = t;
			},
			onLevelLoaded: () => () => void 0,
			hasAudio: () => !1
		};
	}
	let { default: r } = await import("./hls-fNqmoNsg.js");
	if (r.isSupported()) {
		let i = j(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			renderTextTracksNatively: !1,
			fragLoadPolicy: { default: {
				maxTimeToFirstByteMs: 3e4,
				maxLoadTimeMs: 12e4,
				timeoutRetry: {
					maxNumRetry: 4,
					retryDelayMs: 0,
					maxRetryDelayMs: 0
				},
				errorRetry: {
					maxNumRetry: 6,
					retryDelayMs: 1e3,
					maxRetryDelayMs: 8e3
				}
			} },
			...n.hlsConfig,
			xhrSetup: (e) => {
				let t = n.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), o = {
			hls: a,
			interval: null
		};
		F.add(o), o.interval = setInterval(() => I(o), 3e4);
		function s() {
			F.has(o) && (u(), M(a.bandwidthEstimate), F.delete(o), o.interval !== null && clearInterval(o.interval));
		}
		let c = null, l = null;
		function u() {
			c = null, l = null;
		}
		a.on(r.Events.MANIFEST_PARSED, () => {
			u(), n.onReady?.();
		}), a.on(r.Events.ERROR, (e, t) => {
			t?.fatal && (n.onError?.(t.details ?? "fatal hls error"), s(), a.destroy());
		});
		let d = [];
		return a.on(r.Events.LEVEL_LOADED, () => {
			u();
			for (let e of [...d]) e();
		}), a.loadSource(t), a.attachMedia(e), {
			destroy() {
				s();
				try {
					a.destroy();
				} catch {}
			},
			get levels() {
				return c || (c = a.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				})), c);
			},
			getCurrentLevel() {
				return a.currentLevel;
			},
			setCurrentLevel(e) {
				a.currentLevel = e;
			},
			setNextLevel(e) {
				a.nextLevel = e;
			},
			get autoLevelEnabled() {
				return a.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return a.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return a.on(r.Events.LEVEL_SWITCHED, t), () => a.off(r.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return l || (l = (a.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				})), l);
			},
			getCurrentAudioTrack() {
				return a.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				a.audioTrack = e;
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return a.on(r.Events.AUDIO_TRACK_SWITCHED, t), () => a.off(r.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return d.push(e), () => {
					let t = d.indexOf(e);
					t >= 0 && d.splice(t, 1);
				};
			},
			hasAudio() {
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => P(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var R = O("phlix-player-ui", () => {
	let e = C(!1);
	function t(t) {
		e.value = t;
	}
	function n() {
		e.value = !1;
	}
	return {
		theaterActive: e,
		setTheaterActive: t,
		reset: n
	};
}), z = {
	key: 0,
	class: "syncplay-controls"
}, B = ["aria-label"], V = { class: "syncplay-controls__wait-label" }, H = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, U = { class: "syncplay-controls__reconnect-label" }, W = { class: "syncplay-controls__transport" }, G = ["aria-label"], K = ["aria-label"], q = ["aria-label"], J = { class: "syncplay-controls__status-label" }, Y = 10, X = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "SyncPlayControls",
	props: {
		position: {},
		duration: {},
		isPlaying: { type: Boolean },
		isBuffering: { type: Boolean },
		apiBase: {}
	},
	emits: [
		"seek",
		"play",
		"pause"
	],
	setup(e, { emit: i }) {
		let l = e, h = i, { t: v } = n(), y = s(), b = c(), w = g("phlixConfig", null), O = a(), k = u(() => l.apiBase ?? O.value);
		o((e) => {
			b.error(r(e, w?.locale, v("syncplay.commandRejected")));
		}), x(() => o(null));
		let A = C(!1), j = u(() => A.value || y.syncStatus === "re-syncing");
		function M() {
			y.retryRealtimeConnection();
		}
		async function N() {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "play"), h("play");
			} catch {
				b.error(v("syncplay.commandFailed"));
			}
		}
		async function P() {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "pause"), h("pause");
			} catch {
				b.error(v("syncplay.commandFailed"));
			}
		}
		async function F() {
			l.isPlaying ? await P() : await N();
		}
		async function I(e) {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "seek", { position: e }), h("seek", e);
			} catch {
				b.error(v("syncplay.commandFailed"));
			}
		}
		async function L() {
			await I(Math.max(0, l.position - Y));
		}
		async function R() {
			await I(Math.min(l.duration, l.position + Y));
		}
		return D(() => y.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => E(y).isInRoom ? (S(), f("div", z, [
			j.value ? (S(), f("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": E(v)("syncplay.waitingForMembers")
			}, [m(t, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), p("span", V, T(E(v)("syncplay.waitingForMembers")), 1)], 8, B)) : d("", !0),
			E(y).reconnectExhausted ? (S(), f("div", H, [
				m(t, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				p("span", U, T(E(v)("syncplay.reconnectExhausted")), 1),
				p("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, T(E(v)("common.retry")), 1)
			])) : d("", !0),
			p("div", W, [
				p("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": E(v)("syncplay.rewind"),
					onClick: L
				}, [m(t, { name: "rewind" })], 8, G),
				p("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? E(v)("syncplay.pauseAll") : E(v)("syncplay.playAll"),
					onClick: F
				}, [m(t, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, K),
				p("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": E(v)("syncplay.fastForward"),
					onClick: R
				}, [m(t, { name: "forward" })], 8, q)
			]),
			p("div", { class: _(["syncplay-controls__status", `syncplay-controls__status--${E(y).syncStatus}`]) }, [m(t, {
				name: E(y).syncStatus === "synced" ? "check" : E(y).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), p("span", J, T(E(y).syncStatus === "synced" ? E(v)("syncplay.synced") : E(y).syncStatus === "outOfSync" ? E(v)("syncplay.outOfSync") : E(v)("syncplay.reSyncing")), 1)], 2)
		])) : d("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
// src/components/player/format-time.ts
function Z(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function ee(e) {
	if (typeof e != "object" || !e) return {
		spriteUrl: null,
		timelineUrl: null
	};
	let t = e;
	return {
		spriteUrl: typeof t.sprite_url == "string" && t.sprite_url !== "" ? t.sprite_url : null,
		timelineUrl: typeof t.timeline_url == "string" && t.timeline_url !== "" ? t.timeline_url : null
	};
}
function te(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { time: e, x: r, y: i } = n;
		typeof e == "number" && Number.isFinite(e) && typeof r == "number" && Number.isFinite(r) && typeof i == "number" && Number.isFinite(i) && t.push({
			time: e,
			x: r,
			y: i
		});
	}
	return t.sort((e, t) => e.time - t.time), t;
}
function ne(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function re(e, t, n) {
	let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
	return {
		url: e,
		x: r / 5 * 100,
		y: a > 1 ? i / (a - 1) * 100 : 0
	};
}
function ie(e, t) {
	return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
}
function ae(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function oe(e) {
	let t = C(null), n = C(!1), r = C(null), a = /* @__PURE__ */ new Map();
	function o() {
		return new i({ baseUrl: e.apiBase() });
	}
	function s(e) {
		let n = t.value;
		return !n || n.sprite_url === null || n.timeline.length === 0 ? null : re(n.sprite_url, ne(n.timeline, e), n.timeline.length);
	}
	async function c(i, s) {
		if (a.has(i)) {
			t.value = a.get(i) ?? null;
			return;
		}
		let c = ie(s, e.signal);
		if (!c?.aborted) {
			n.value = !0, r.value = null;
			try {
				let e = o(), n = ee(await e.getTrickplay(i, c));
				if (n.spriteUrl === null || n.timelineUrl === null) {
					let e = {
						sprite_url: null,
						timeline: []
					};
					a.set(i, e), t.value = e;
					return;
				}
				let r = te(await e.get(n.timelineUrl, void 0, c)), s = {
					sprite_url: n.spriteUrl,
					timeline: r
				};
				a.set(i, s), t.value = s;
			} catch (e) {
				if (ae(e)) return;
				a.set(i, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
			} finally {
				n.value = !1;
			}
		}
	}
	function l() {
		t.value = null, n.value = !1, r.value = null, a.clear();
	}
	return {
		data: t,
		loading: n,
		error: r,
		thumbnailAt: s,
		fetch: c,
		reset: l
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var se = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], ce = { class: "scrubber__track" }, le = ["title"], ue = { class: "scrubber__time numeric" }, de = 1600, fe = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "Scrubber",
	props: {
		position: {},
		duration: {},
		buffered: { default: 0 },
		chapters: { default: () => [] },
		thumbnailAt: {},
		step: { default: 5 }
	},
	emits: [
		"seek",
		"scrub-start",
		"scrub-end"
	],
	setup(e, { expose: t, emit: r }) {
		let { t: i } = n(), a = e, o = r, s = C(null), c = C(!1), m = C(!1), h = C(0), g = C(0), b = C(null), x = null, D = (e) => Math.min(1, Math.max(0, e));
		function O(e) {
			b.value = D(e), x !== null && clearTimeout(x), x = setTimeout(() => {
				x = null, b.value = null;
			}, de);
		}
		function k() {
			x !== null && (clearTimeout(x), x = null), b.value = null;
		}
		y(k);
		let A = u(() => c.value ? h.value : a.duration > 0 ? D(a.position / a.duration) : 0), j = u(() => a.duration > 0 ? D(a.buffered / a.duration) : 0), M = u(() => (c.value || m.value || b.value !== null) && a.duration > 0), N = u(() => c.value ? h.value : m.value ? g.value : b.value ?? 0), P = u(() => N.value * a.duration), F = u(() => M.value ? a.thumbnailAt?.(P.value) ?? null : null), I = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, L = u(() => {
			let e = F.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: I(e) } : {
				backgroundImage: I(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), R = u(() => `${Math.min(96, Math.max(4, N.value * 100))}%`), z = u(() => a.duration > 0 ? a.chapters.filter((e) => e.start > 0 && e.start < a.duration).map((e) => ({
			...e,
			ratio: e.start / a.duration
		})) : []);
		function B(e) {
			let t = s.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : D((e.clientX - n.left) / n.width);
		}
		function V(e) {
			if (a.duration <= 0) return;
			k(), c.value = !0;
			try {
				s.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = B(e);
			h.value = t, o("scrub-start"), e.preventDefault();
		}
		function H(e) {
			let t = B(e);
			g.value = t, c.value && (h.value = t);
		}
		function U(e) {
			if (c.value) {
				c.value = !1;
				try {
					s.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				o("seek", h.value * a.duration), o("scrub-end");
			}
		}
		function W() {
			k(), m.value = !0;
		}
		function G() {
			m.value = !1;
		}
		function K(e) {
			let t = a.duration;
			if (t <= 0) return;
			let n;
			switch (e.key) {
				case "ArrowLeft":
					n = Math.max(0, a.position - a.step);
					break;
				case "ArrowRight":
					n = Math.min(t, a.position + a.step);
					break;
				case "Home":
					n = 0;
					break;
				case "End":
					n = t;
					break;
				default: return;
			}
			o("seek", n), O(n / t), e.preventDefault();
		}
		return t({
			playedRatio: A,
			previewActive: M
		}), (t, n) => (S(), f("div", {
			ref_key: "trackEl",
			ref: s,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(e.duration),
			"aria-valuenow": Math.round(e.position),
			"aria-valuetext": E(Z)(e.position),
			"aria-label": E(i)("player.seek"),
			onPointerdown: V,
			onPointermove: H,
			onPointerup: U,
			onPointercancel: U,
			onPointerenter: W,
			onPointerleave: G,
			onKeydown: K
		}, [p("div", ce, [
			p("div", {
				class: "scrubber__buffered",
				style: v({ transform: `scaleX(${j.value})` })
			}, null, 4),
			p("div", {
				class: "scrubber__played",
				style: v({ transform: `scaleX(${A.value})` })
			}, null, 4),
			(S(!0), f(l, null, w(z.value, (e, t) => (S(), f("span", {
				key: t,
				class: "scrubber__tick",
				style: v({ left: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, le))), 128)),
			p("div", {
				class: _(["scrubber__head", { "is-dragging": c.value }]),
				style: v({ left: `${A.value * 100}%` })
			}, null, 6)
		]), M.value ? (S(), f("div", {
			key: 0,
			class: "scrubber__preview",
			style: v({ left: R.value }),
			"aria-hidden": "true"
		}, [F.value ? (S(), f("div", {
			key: 0,
			class: "scrubber__thumb",
			style: v(L.value)
		}, null, 4)) : d("", !0), p("span", ue, T(E(Z)(P.value)), 1)], 4)) : d("", !0)], 40, se));
	}
}), [["__scopeId", "data-v-e1581471"]]), pe = [
	{
		id: "playpause",
		keys: [
			"Space",
			"K",
			"Enter"
		],
		label: "Play / pause"
	},
	{
		id: "seek5",
		keys: ["ArrowLeft", "ArrowRight"],
		label: "Seek ±5s"
	},
	{
		id: "seek10",
		keys: ["J", "L"],
		label: "Seek ±10s"
	},
	{
		id: "frame",
		keys: [",", "."],
		label: "Frame step (paused)"
	},
	{
		id: "volume",
		keys: ["ArrowUp", "ArrowDown"],
		label: "Volume"
	},
	{
		id: "mute",
		keys: ["M"],
		label: "Mute"
	},
	{
		id: "fullscreen",
		keys: ["F"],
		label: "Fullscreen"
	},
	{
		id: "captions",
		keys: ["C"],
		label: "Captions"
	},
	{
		id: "theater",
		keys: ["T"],
		label: "Theater"
	},
	{
		id: "skipIntro",
		keys: ["I"],
		label: "Skip intro"
	},
	{
		id: "skipOutro",
		keys: ["O"],
		label: "Skip outro"
	},
	{
		id: "pip",
		keys: ["P"],
		label: "Picture-in-picture"
	},
	{
		id: "sleepTimer",
		keys: ["N"],
		label: "Sleep timer"
	},
	{
		id: "seekpct",
		keys: [
			"0",
			"–",
			"9"
		],
		label: "Seek to %"
	},
	{
		id: "speed",
		keys: ["<", ">"],
		label: "Speed"
	},
	{
		id: "quality",
		keys: ["Q"],
		label: "Quality"
	},
	{
		id: "help",
		keys: ["?"],
		label: "This help"
	}
], me = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, he = {
	ArrowLeft: "Left arrow",
	ArrowRight: "Right arrow",
	ArrowUp: "Up arrow",
	ArrowDown: "Down arrow"
};
function Q(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
}
function $(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	if (n === "input" || n === "textarea" || n === "select" || t.isContentEditable) return !0;
	let r = t.getAttribute?.("role");
	return r === "textbox" || r === "searchbox";
}
function ge(e) {
	return e.ctrlKey || e.metaKey || e.altKey || $(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function _e(e, t) {
	switch (e.key) {
		case " ": return !Q(e.target) && (t.playPause(), !0);
		case "Enter": return !Q(e.target) && (t.playPause(), !0);
		case "k":
		case "K": return t.playPause(), !0;
		case "ArrowLeft": return t.seekBy(-5), !0;
		case "ArrowRight": return t.seekBy(5), !0;
		case "j":
		case "J": return t.seekBy(-10), !0;
		case "l":
		case "L": return t.seekBy(10), !0;
		case ",": return t.frameStep(-1), !0;
		case ".": return t.frameStep(1), !0;
		case "ArrowUp": return t.volumeBy(.05), !0;
		case "ArrowDown": return t.volumeBy(-.05), !0;
		case "m":
		case "M": return t.toggleMute(), !0;
		case "f":
		case "F": return t.toggleFullscreen(), !0;
		case "c":
		case "C": return t.toggleCaptions(), !0;
		case "t":
		case "T": return t.toggleTheater(), !0;
		case "i":
		case "I": return t.skipIntro(), !0;
		case "o":
		case "O": return t.skipOutro(), !0;
		case "p":
		case "P": return t.togglePip(), !0;
		case "n":
		case "N": return t.sleepTimer(), !0;
		case "<": return t.speedStep(-1), !0;
		case ">": return t.speedStep(1), !0;
		case "?": return t.toggleHelp(), !0;
		case "q":
		case "Q": return t.toggleQuality(), !0;
		default: return e.key >= "0" && e.key <= "9" && (t.seekToPercent(Number(e.key) / 10), !0);
	}
}
function ve(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || $(n.target) || _e(n, e) && n.preventDefault();
	}
	b(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), y(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
export { $ as a, oe as c, R as d, L as f, ge as i, Z as l, he as n, ve as o, pe as r, fe as s, me as t, X as u };

//# sourceMappingURL=shortcuts-DMWbHrEP.js.map