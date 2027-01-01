import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as ee, inject as te, normalizeClass as ne, normalizeStyle as s, onBeforeUnmount as c, onMounted as l, openBlock as u, ref as d, toDisplayString as f, unref as p, watch as m, withCtx as h, withDirectives as g } from "vue";
import { o as _ } from "./usePlayerStore-CNQe4ugM.js";
import { t as v } from "./useSyncPlayStore-tofkKbTK.js";
import { t as re } from "./useUserItemDataStore-ClS2Xnsg.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { n as ie } from "./useMessages-DQ3mfOpP.js";
import { n as ae, r as oe } from "./useApiBase-BXD5Hbq6.js";
import { t as se } from "./hls-playback-DvWc-QcA.js";
import { t as ce } from "./useImageSrc-CaP_4WBe.js";
import { t as le } from "./client-8Rvw_Gil.js";
import { t as b } from "./focusable-ZipMrs2x.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var ue = ["aria-label"], de = ["src", "poster"], et = {
	key: 0,
	class: "mini__body"
}, tt = { class: "mini__title" }, nt = { class: "mini__controls" }, rt = ["aria-label"], S = ["aria-label", "aria-pressed"], C = ["aria-label"], w = ["aria-label"], T = {
	key: 1,
	class: "mini__unavailable",
	role: "alert"
}, E = { class: "mini__title mini__unavailable-text" }, D = { class: "mini__controls" }, O = ["aria-label"], k = ["aria-label"], A = {
	class: "mini__progress",
	"aria-hidden": "true"
}, j = /*#__PURE__*/ x(/* @__PURE__ */ ee({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(ee, { emit: x }) {
		let j = {
			play: {
				group: "miniplayer",
				order: 90
			},
			favorite: {
				group: "miniplayer",
				order: 91
			},
			expand: {
				group: "miniplayer",
				order: 92
			},
			close: {
				group: "miniplayer",
				order: 93
			},
			openFull: {
				group: "miniplayer",
				order: 94
			}
		}, { imgSrc: M } = ce(), N = x, P = _(), F = v(), { t: I } = ie(), L = d(null), R = d(null), z = te("resumeReporter", null), B = !1, V = d(!1), H = !1, U = re(), W = ae(), it = oe(), G = t(() => P.current ? U.isFavorite(P.current.id) : !1);
		function at() {
			let e = P.current?.id;
			e && U.toggleFavorite(e, W.value);
		}
		let K = t(() => P.miniPlayer && !!P.current && (!!P.streamUrl || !!P.hlsMasterUrl)), q = t(() => !P.fullPlayerMounted), ot = t(() => P.current?.name ?? ""), st = t(() => Math.max(0, Math.min(1, P.progress)));
		m(() => F.currentSession, (e) => {
			if (!K.value || !e) return;
			let t = L.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), P.play()) : e.state === "paused" && (t.pause(), P.pause()), F.updateLocalPosition(t.currentTime), Math.abs(F.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, P.updateProgress(n, t.duration || P.duration);
			}
		});
		function ct() {
			let e = L.value;
			e && (e.volume = P.volume, e.muted = P.muted, e.playbackRate = P.rate, P.position > 0 && (!e.duration || P.position < e.duration) && (e.currentTime = P.position), P.playing && e.play()?.catch(() => {}));
		}
		function lt() {
			P.play(), F.notifyTransportCommand("", "play");
		}
		function ut() {
			P.pause(), F.notifyTransportCommand("", "pause");
		}
		function dt() {
			let e = L.value;
			e && (P.updateProgress(e.currentTime, e.duration), F.isInRoom && F.updateLocalPosition(e.currentTime));
		}
		function en() {
			B || (B = !0, z?.finish());
		}
		function tn() {
			let e = L.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function J() {
			P.current && N("expand", P.current.id);
		}
		function Y() {
			z?.reportFinal?.(), P.closePlayer();
		}
		function X() {
			P.pause(), V.value = !0;
		}
		function Z() {
			let e = L.value?.error?.code;
			console.debug("[phlix-ui] MiniPlayer: media error", e ?? "unknown"), X();
		}
		function nn() {
			let e = P.current?.id;
			!e || H ? X() : (H = !0, P.pause(), (async () => {
				try {
					let t = it.value || W.value, n = (await new le({ baseUrl: W.value }).get(`/api/v1/media/${encodeURIComponent(e)}`))?.item?.stream_url;
					if (P.current?.id !== e || !n) throw Error("dock re-mint unavailable");
					P.streamUrl = /^https?:\/\//.test(n) ? n : `${t}${n}`, P.hlsMasterUrl = "";
				} catch {
					X();
				}
			})());
		}
		let Q = 0;
		async function $() {
			let e = L.value;
			if (!e || !P.hlsMasterUrl) return;
			let t = ++Q, n = P.hlsMasterUrl;
			R.value?.destroy(), R.value = null;
			try {
				let r = await se(e, n, {
					startPosition: P.position,
					onReady: () => {
						let e = L.value;
						e && (e.volume = P.volume, e.muted = P.muted, e.playbackRate = P.rate, P.playing && e.play()?.catch(() => {}));
					},
					onError: () => {
						t === Q && P.hlsMasterUrl === n && nn();
					}
				});
				if (t !== Q || !K.value || !q.value || P.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				R.value = r;
			} catch {}
		}
		return m(() => [
			K.value,
			P.hlsMasterUrl,
			q.value
		], async ([e, t, n]) => {
			!e || !t || !n ? (R.value?.destroy(), R.value = null) : await $();
		}, { flush: "post" }), l(async () => {
			K.value && P.hlsMasterUrl && q.value && await $();
		}), m(() => P.current?.id, () => {
			B = !1, V.value = !1, H = !1;
		}), m(() => P.playing, (e) => {
			let t = L.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), m(() => P.lastCommand, (e) => {
			let t = L.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : P.position + e.value, r = t.duration && t.duration > 0 ? t.duration : P.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, P.updateProgress(i, t.duration || void 0), F.notifyTransportCommand("", "seek", { position: i });
		}), c(() => {
			z?.reportFinal?.(), Q++, R.value?.destroy(), R.value = null, L.value?.pause?.();
		}), (t, ee) => (u(), n(e, { name: "mini" }, {
			default: h(() => [K.value ? (u(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": p(I)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: L,
					class: "mini__video",
					src: p(P).streamUrl,
					poster: p(M)(p(P).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: ct,
					onPlay: lt,
					onPause: ut,
					onTimeupdate: dt,
					onEnded: en,
					onError: Z,
					onClick: J
				}, null, 40, de),
				V.value ? (u(), i("div", T, [a("p", E, f(p(I)("player.transcodeHeading")), 1), a("div", D, [g((u(), i("button", {
					type: "button",
					class: "mini__btn mini__btn--open",
					"data-testid": "mini-open-full",
					"aria-label": p(I)("player.expand"),
					onClick: J
				}, [o(y, { name: "expand" })], 8, O)), [[p(b), j.openFull]]), g((u(), i("button", {
					type: "button",
					class: "mini__btn mini__btn--close",
					"aria-label": p(I)("player.closePlayer"),
					onClick: Y
				}, [o(y, { name: "x" })], 8, k)), [[p(b), j.close]])])])) : (u(), i("div", et, [a("p", tt, f(ot.value), 1), a("div", nt, [
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(P).playing ? p(I)("player.pause") : p(I)("player.play"),
						onClick: tn
					}, [o(y, { name: p(P).playing ? "pause" : "play" }, null, 8, ["name"])], 8, rt)), [[p(b), j.play]]),
					p(P).current ? g((u(), i("button", {
						key: 0,
						type: "button",
						class: ne(["mini__btn mini__btn--favorite", { "is-on": G.value }]),
						"aria-label": G.value ? p(I)("itemActions.removeFavorite") : p(I)("itemActions.addFavorite"),
						"aria-pressed": G.value ? "true" : "false",
						onClick: at
					}, [o(y, { name: G.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, S)), [[p(b), j.favorite]]) : r("", !0),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(I)("player.expand"),
						onClick: J
					}, [o(y, { name: "expand" })], 8, C)), [[p(b), j.expand]]),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": p(I)("player.closePlayer"),
						onClick: Y
					}, [o(y, { name: "x" })], 8, w)), [[p(b), j.close]])
				])])),
				a("div", A, [a("div", {
					class: "mini__progress-fill",
					style: s({ transform: `scaleX(${st.value})` })
				}, null, 4)])
			], 8, ue)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-84b1d302"]]);
export { j as default };

//# sourceMappingURL=MiniPlayer-CnrckDRt.js.map