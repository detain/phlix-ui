import { n as e, t } from "./Icon-55iG1rR7.js";
import { i as n, n as r } from "./useMessages-B25uZ8Y2.js";
import { b as i, t as a } from "./client-DSrX78E5.js";
import { n as o } from "./useApiBase-DXTBY90j.js";
import { s, t as c } from "./useSyncPlayStore-BhXvuUKb.js";
import { t as l } from "./useToastStore-C4gUSEOn.js";
import { Fragment as u, computed as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, onScopeDispose as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, watch as O } from "vue";
import { defineStore as k } from "pinia";
// src/components/player/hls-playback.ts
var A = "phlix-bandwidth-estimate";
function j(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function M() {
	try {
		let e = localStorage.getItem(A);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? j(t) : 0;
	} catch {
		return 0;
	}
}
function N(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(A, String(e));
	} catch {}
}
function P(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function F(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var I = /* @__PURE__ */ new Set();
function L(e) {
	I.has(e) && N(e.hls.bandwidthEstimate);
}
async function R(e, t, n = {}) {
	if (typeof MediaSource > "u" && P(e)) {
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
		let i = M(), a = new r({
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
		I.add(o), o.interval = setInterval(() => L(o), 3e4);
		function s() {
			I.has(o) && (u(), N(a.bandwidthEstimate), I.delete(o), o.interval !== null && clearInterval(o.interval));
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
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => F(e.audioCodec));
			},
			loadSource(e) {
				a.loadSource(e);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/stores/usePlayerUiStore.ts
var z = k("phlix-player-ui", () => {
	let e = w(!1);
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
}), B = {
	key: 0,
	class: "syncplay-controls"
}, V = ["aria-label"], H = { class: "syncplay-controls__wait-label" }, U = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, W = { class: "syncplay-controls__reconnect-label" }, G = { class: "syncplay-controls__transport" }, K = ["aria-label"], ee = ["aria-label"], te = ["aria-label"], ne = { class: "syncplay-controls__status-label" }, q = 10, re = /*#__PURE__*/ e(/* @__PURE__ */ g({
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
	setup(e, { emit: n }) {
		let a = e, u = n, { t: g } = r(), y = c(), b = l(), x = _("phlixConfig", null), T = o(), k = d(() => a.apiBase ?? T.value);
		s((e) => {
			b.error(i(e, x?.locale, g("syncplay.commandRejected")));
		}), S(() => s(null));
		let A = w(!1), j = d(() => A.value || y.syncStatus === "re-syncing");
		function M() {
			y.retryRealtimeConnection();
		}
		async function N() {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "play"), u("play");
			} catch {
				b.error(g("syncplay.commandFailed"));
			}
		}
		async function P() {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "pause"), u("pause");
			} catch {
				b.error(g("syncplay.commandFailed"));
			}
		}
		async function F() {
			a.isPlaying ? await P() : await N();
		}
		async function I(e) {
			if (y.isInRoom) try {
				await y.sendCommand(k.value, "seek", { position: e }), u("seek", e);
			} catch {
				b.error(g("syncplay.commandFailed"));
			}
		}
		async function L() {
			await I(Math.max(0, a.position - q));
		}
		async function R() {
			await I(Math.min(a.duration, a.position + q));
		}
		return O(() => y.syncStatus, (e) => {
			e === "re-syncing" ? A.value = !0 : A.value = !1;
		}), (n, r) => D(y).isInRoom ? (C(), p("div", B, [
			j.value ? (C(), p("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": D(g)("syncplay.waitingForMembers")
			}, [h(t, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), m("span", H, E(D(g)("syncplay.waitingForMembers")), 1)], 8, V)) : f("", !0),
			D(y).reconnectExhausted ? (C(), p("div", U, [
				h(t, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				m("span", W, E(D(g)("syncplay.reconnectExhausted")), 1),
				m("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: M
				}, E(D(g)("common.retry")), 1)
			])) : f("", !0),
			m("div", G, [
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": D(g)("syncplay.rewind"),
					onClick: L
				}, [h(t, { name: "rewind" })], 8, K),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? D(g)("syncplay.pauseAll") : D(g)("syncplay.playAll"),
					onClick: F
				}, [h(t, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, ee),
				m("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": D(g)("syncplay.fastForward"),
					onClick: R
				}, [h(t, { name: "forward" })], 8, te)
			]),
			m("div", { class: v(["syncplay-controls__status", `syncplay-controls__status--${D(y).syncStatus}`]) }, [h(t, {
				name: D(y).syncStatus === "synced" ? "check" : D(y).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), m("span", ne, E(D(y).syncStatus === "synced" ? D(g)("syncplay.synced") : D(y).syncStatus === "outOfSync" ? D(g)("syncplay.outOfSync") : D(g)("syncplay.reSyncing")), 1)], 2)
		])) : f("", !0);
	}
}), [["__scopeId", "data-v-48070dd0"]]);
// src/components/player/format-time.ts
function J(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function ie(e) {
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
function ae(e) {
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
function oe(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function se(e, t, n) {
	let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
	return {
		url: e,
		x: r / 5 * 100,
		y: a > 1 ? i / (a - 1) * 100 : 0
	};
}
function ce(e, t) {
	return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
}
function le(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function ue(e) {
	let t = w(null), n = w(!1), r = w(null), i = /* @__PURE__ */ new Map();
	function o() {
		return new a({ baseUrl: e.apiBase() });
	}
	function s(e) {
		let n = t.value;
		return !n || n.sprite_url === null || n.timeline.length === 0 ? null : se(n.sprite_url, oe(n.timeline, e), n.timeline.length);
	}
	async function c(a, s) {
		if (i.has(a)) {
			t.value = i.get(a) ?? null;
			return;
		}
		let c = ce(s, e.signal);
		if (!c?.aborted) {
			n.value = !0, r.value = null;
			try {
				let e = o(), n = ie(await e.getTrickplay(a, c));
				if (n.spriteUrl === null || n.timelineUrl === null) {
					let e = {
						sprite_url: null,
						timeline: []
					};
					i.set(a, e), t.value = e;
					return;
				}
				let r = ae(await e.get(n.timelineUrl, void 0, c)), s = {
					sprite_url: n.spriteUrl,
					timeline: r
				};
				i.set(a, s), t.value = s;
			} catch (e) {
				if (le(e)) return;
				i.set(a, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
			} finally {
				n.value = !1;
			}
		}
	}
	function l() {
		t.value = null, n.value = !1, r.value = null, i.clear();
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
var de = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], fe = { class: "scrubber__track" }, pe = ["title"], me = { class: "scrubber__time numeric" }, he = 1600, ge = /*#__PURE__*/ e(/* @__PURE__ */ g({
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
	setup(e, { expose: t, emit: n }) {
		let { t: i } = r(), a = e, o = n, s = w(null), c = w(!1), l = w(!1), h = w(0), g = w(0), _ = w(null), x = null, S = (e) => Math.min(1, Math.max(0, e));
		function O(e) {
			_.value = S(e), x !== null && clearTimeout(x), x = setTimeout(() => {
				x = null, _.value = null;
			}, he);
		}
		function k() {
			x !== null && (clearTimeout(x), x = null), _.value = null;
		}
		b(k);
		let A = d(() => c.value ? h.value : a.duration > 0 ? S(a.position / a.duration) : 0), j = d(() => a.duration > 0 ? S(a.buffered / a.duration) : 0), M = d(() => (c.value || l.value || _.value !== null) && a.duration > 0), N = d(() => c.value ? h.value : l.value ? g.value : _.value ?? 0), P = d(() => N.value * a.duration), F = d(() => M.value ? a.thumbnailAt?.(P.value) ?? null : null), I = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, L = d(() => {
			let e = F.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: I(e) } : {
				backgroundImage: I(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), R = d(() => `${Math.min(96, Math.max(4, N.value * 100))}%`), z = d(() => a.duration > 0 ? a.chapters.filter((e) => e.start > 0 && e.start < a.duration).map((e) => ({
			...e,
			ratio: e.start / a.duration
		})) : []);
		function B(e) {
			let t = s.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : S((e.clientX - n.left) / n.width);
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
			k(), l.value = !0;
		}
		function G() {
			l.value = !1;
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
		}), (t, n) => (C(), p("div", {
			ref_key: "trackEl",
			ref: s,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(e.duration),
			"aria-valuenow": Math.round(e.position),
			"aria-valuetext": D(J)(e.position),
			"aria-label": D(i)("player.seek"),
			onPointerdown: V,
			onPointermove: H,
			onPointerup: U,
			onPointercancel: U,
			onPointerenter: W,
			onPointerleave: G,
			onKeydown: K
		}, [m("div", fe, [
			m("div", {
				class: "scrubber__buffered",
				style: y({ transform: `scaleX(${j.value})` })
			}, null, 4),
			m("div", {
				class: "scrubber__played",
				style: y({ transform: `scaleX(${A.value})` })
			}, null, 4),
			(C(!0), p(u, null, T(z.value, (e, t) => (C(), p("span", {
				key: t,
				class: "scrubber__tick",
				style: y({ left: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, pe))), 128)),
			m("div", {
				class: v(["scrubber__head", { "is-dragging": c.value }]),
				style: y({ left: `${A.value * 100}%` })
			}, null, 6)
		]), M.value ? (C(), p("div", {
			key: 0,
			class: "scrubber__preview",
			style: y({ left: R.value }),
			"aria-hidden": "true"
		}, [F.value ? (C(), p("div", {
			key: 0,
			class: "scrubber__thumb",
			style: y(L.value)
		}, null, 4)) : f("", !0), m("span", me, E(D(J)(P.value)), 1)], 4)) : f("", !0)], 40, de));
	}
}), [["__scopeId", "data-v-8a2e1bc6"]]), Y = [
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
], _e = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Enter"
];
function ve() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches;
}
function ye(e = Y, t = ve()) {
	if (t) return e;
	let n = [];
	for (let t of e) {
		let e = t.keys.filter((e) => _e.includes(e));
		e.length > 0 && n.push({
			...t,
			keys: e
		});
	}
	return n.push({
		id: "tvKeyboardNote",
		keys: [],
		label: "Letter shortcuts need a keyboard"
	}), n;
}
var X = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, be = {
	ArrowLeft: "player.arrowLeft",
	ArrowRight: "player.arrowRight",
	ArrowUp: "player.arrowUp",
	ArrowDown: "player.arrowDown"
}, xe = n();
function Z(e, t) {
	let n = be[e];
	return n ? (t ?? xe)(n) : e;
}
var Se = {
	get ArrowLeft() {
		return Z("ArrowLeft");
	},
	get ArrowRight() {
		return Z("ArrowRight");
	},
	get ArrowUp() {
		return Z("ArrowUp");
	},
	get ArrowDown() {
		return Z("ArrowDown");
	}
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
function Ce(e) {
	return e.ctrlKey || e.metaKey || e.altKey || $(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function we(e, t) {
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
function Te(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || $(n.target) || we(n, e) && n.preventDefault();
	}
	x(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), b(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
export { $ as a, ge as c, re as d, z as f, Ce as i, ue as l, Se as n, ye as o, R as p, Y as r, Te as s, X as t, J as u };

//# sourceMappingURL=shortcuts-_0R4fn-o.js.map