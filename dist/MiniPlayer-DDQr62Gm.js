import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as ee, inject as te, normalizeClass as ne, normalizeStyle as s, onBeforeUnmount as c, onMounted as l, openBlock as u, ref as d, toDisplayString as f, unref as p, watch as m, withCtx as h, withDirectives as g } from "vue";
import { o as _ } from "./usePlayerStore-18uioOp6.js";
import { t as re } from "./useSyncPlayStore-CeEqrZNd.js";
import { t as ie } from "./useUserItemDataStore-se66R5Su.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { n as ae } from "./useMessages-CHdJ-LPD.js";
import { n as oe, r as se } from "./useApiBase-BXD5Hbq6.js";
import { t as ce } from "./hls-playback-Cl-wV0VX.js";
import { t as le } from "./useImageSrc-CaP_4WBe.js";
import { t as ue } from "./useQuantizedSeconds-C5zXCART.js";
import { t as de } from "./client-Di6G7Ka3.js";
import { n as y } from "./focusable-l1Lj_jgT.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var et = ["aria-label"], tt = ["src", "poster"], nt = {
	key: 0,
	class: "mini__body"
}, rt = { class: "mini__title" }, it = { class: "mini__controls" }, at = ["aria-label"], ot = ["aria-label", "aria-pressed"], x = ["aria-label"], S = ["aria-label"], C = {
	key: 1,
	class: "mini__unavailable",
	role: "alert"
}, w = { class: "mini__title mini__unavailable-text" }, T = { class: "mini__controls" }, E = ["aria-label"], D = ["aria-label"], O = {
	class: "mini__progress",
	"aria-hidden": "true"
}, k = /*#__PURE__*/ b(/* @__PURE__ */ ee({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(ee, { emit: b }) {
		let k = {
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
		}, { imgSrc: A } = le(), j = b, M = _(), N = re(), { t: P } = ae(), F = d(null), I = d(null), L = te("resumeReporter", null), R = !1, z = d(!1), B = !1, V = !1, H = ie(), U = oe(), st = se(), W = t(() => M.current ? H.isFavorite(M.current.id) : !1);
		function ct() {
			let e = M.current?.id;
			e && H.toggleFavorite(e, U.value);
		}
		let G = t(() => M.miniPlayer && !!M.current && (!!M.streamUrl || !!M.hlsMasterUrl)), K = t(() => !M.fullPlayerMounted), lt = t(() => M.current?.name ?? ""), ut = ue(() => M.progress, () => M.duration);
		m(() => N.currentSession, (e) => {
			if (!G.value || !e) return;
			let t = F.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), M.play()) : e.state === "paused" && (t.pause(), M.pause()), N.updateLocalPosition(t.currentTime), Math.abs(N.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, M.updateProgress(n, t.duration || M.duration);
			}
		});
		function dt() {
			let e = F.value;
			e && (e.volume = M.volume, e.muted = M.muted, e.playbackRate = M.rate, M.position > 0 && (!e.duration || M.position < e.duration) && (e.currentTime = M.position), M.playing && e.play()?.catch(() => {}));
		}
		function en() {
			M.play(), N.notifyTransportCommand("", "play");
		}
		function tn() {
			M.pause(), N.notifyTransportCommand("", "pause");
		}
		function nn() {
			let e = F.value;
			e && (M.updateProgress(e.currentTime, e.duration), N.isInRoom && N.updateLocalPosition(e.currentTime));
		}
		function q() {
			R || (R = !0, L?.finish());
		}
		function rn() {
			let e = F.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function J() {
			M.current && j("expand", M.current.id);
		}
		function Y() {
			L?.reportFinal?.(), M.closePlayer();
		}
		function X() {
			M.pause(), z.value = !0;
		}
		function an() {
			let e = F.value?.error?.code;
			console.debug("[phlix-ui] MiniPlayer: media error", e ?? "unknown"), M.hlsMasterUrl && K.value ? Z() : X();
		}
		function Z() {
			let e = M.current?.id;
			V || (!e || B ? X() : (B = !0, V = !0, M.pause(), (async () => {
				try {
					let t = st.value || U.value, n = (await new de({ baseUrl: U.value }).get(`/api/v1/media/${encodeURIComponent(e)}`))?.item?.stream_url;
					if (M.current?.id !== e || !n) throw Error("dock re-mint unavailable");
					I.value?.destroy(), I.value = null, M.streamUrl = /^https?:\/\//.test(n) ? n : `${t}${n}`, M.hlsMasterUrl = "", z.value = !1;
				} catch {
					X();
				} finally {
					V = !1;
				}
			})()));
		}
		let Q = 0;
		async function $() {
			let e = F.value;
			if (!e || !M.hlsMasterUrl) return;
			let t = ++Q, n = M.hlsMasterUrl;
			I.value?.destroy(), I.value = null;
			try {
				let r = await ce(e, n, {
					startPosition: M.position,
					onReady: () => {
						let e = F.value;
						e && (e.volume = M.volume, e.muted = M.muted, e.playbackRate = M.rate, M.playing && e.play()?.catch(() => {}));
					},
					onError: () => {
						t === Q && M.hlsMasterUrl === n && Z();
					}
				});
				if (t !== Q || !G.value || !K.value || M.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				I.value = r;
			} catch {}
		}
		return m(() => [
			G.value,
			M.hlsMasterUrl,
			K.value
		], async ([e, t, n]) => {
			!e || !t || !n ? (I.value?.destroy(), I.value = null) : await $();
		}, { flush: "post" }), l(async () => {
			G.value && M.hlsMasterUrl && K.value && await $();
		}), m(() => M.current?.id, () => {
			R = !1, z.value = !1, B = !1, V = !1;
		}), m(() => M.playing, (e) => {
			let t = F.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), m(() => M.lastCommand, (e) => {
			let t = F.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : M.position + e.value, r = t.duration && t.duration > 0 ? t.duration : M.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, M.updateProgress(i, t.duration || void 0), N.notifyTransportCommand("", "seek", { position: i });
		}), c(() => {
			L?.reportFinal?.(), Q++, I.value?.destroy(), I.value = null, F.value?.pause?.();
		}), (t, ee) => (u(), n(e, { name: "mini" }, {
			default: h(() => [G.value ? (u(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": p(P)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: F,
					class: "mini__video",
					src: p(M).streamUrl,
					poster: p(A)(p(M).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: dt,
					onPlay: en,
					onPause: tn,
					onTimeupdate: nn,
					onEnded: q,
					onError: an,
					onClick: J
				}, null, 40, tt),
				z.value ? (u(), i("div", C, [a("p", w, f(p(P)("player.transcodeHeading")), 1), a("div", T, [g((u(), i("button", {
					type: "button",
					class: "mini__btn mini__btn--open",
					"data-testid": "mini-open-full",
					"aria-label": p(P)("player.expand"),
					onClick: J
				}, [o(v, { name: "expand" })], 8, E)), [[p(y), k.openFull]]), g((u(), i("button", {
					type: "button",
					class: "mini__btn mini__btn--close",
					"aria-label": p(P)("player.closePlayer"),
					onClick: Y
				}, [o(v, { name: "x" })], 8, D)), [[p(y), k.close]])])])) : (u(), i("div", nt, [a("p", rt, f(lt.value), 1), a("div", it, [
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(M).playing ? p(P)("player.pause") : p(P)("player.play"),
						onClick: rn
					}, [o(v, { name: p(M).playing ? "pause" : "play" }, null, 8, ["name"])], 8, at)), [[p(y), k.play]]),
					p(M).current ? g((u(), i("button", {
						key: 0,
						type: "button",
						class: ne(["mini__btn mini__btn--favorite", { "is-on": W.value }]),
						"aria-label": W.value ? p(P)("itemActions.removeFavorite") : p(P)("itemActions.addFavorite"),
						"aria-pressed": W.value ? "true" : "false",
						onClick: ct
					}, [o(v, { name: W.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, ot)), [[p(y), k.favorite]]) : r("", !0),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(P)("player.expand"),
						onClick: J
					}, [o(v, { name: "expand" })], 8, x)), [[p(y), k.expand]]),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": p(P)("player.closePlayer"),
						onClick: Y
					}, [o(v, { name: "x" })], 8, S)), [[p(y), k.close]])
				])])),
				a("div", O, [a("div", {
					class: "mini__progress-fill",
					style: s({ transform: `scaleX(${p(ut)})` })
				}, null, 4)])
			], 8, et)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6bc40090"]]);
export { k as default };

//# sourceMappingURL=MiniPlayer-DDQr62Gm.js.map