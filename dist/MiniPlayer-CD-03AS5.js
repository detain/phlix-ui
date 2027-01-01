import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as ee, inject as te, normalizeClass as s, normalizeStyle as c, onBeforeUnmount as l, onMounted as u, openBlock as d, ref as f, toDisplayString as p, unref as m, watch as h, withCtx as g, withDirectives as _ } from "vue";
import { o as ne } from "./usePlayerStore-CNQe4ugM.js";
import { t as v } from "./useSyncPlayStore-tofkKbTK.js";
import { t as y } from "./useUserItemDataStore-ClS2Xnsg.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { n as x } from "./useMessages-DQ3mfOpP.js";
import { n as S } from "./useApiBase-BXD5Hbq6.js";
import { t as re } from "./hls-playback-DvWc-QcA.js";
import { t as ie } from "./useImageSrc-CaP_4WBe.js";
import { t as C } from "./focusable-ZipMrs2x.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var ae = ["aria-label"], T = ["src", "poster"], E = { class: "mini__body" }, D = { class: "mini__title" }, O = { class: "mini__controls" }, k = ["aria-label"], A = ["aria-label", "aria-pressed"], j = ["aria-label"], M = ["aria-label"], N = {
	class: "mini__progress",
	"aria-hidden": "true"
}, P = /*#__PURE__*/ w(/* @__PURE__ */ ee({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(ee, { emit: w }) {
		let P = {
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
			}
		}, { imgSrc: F } = ie(), I = w, L = ne(), R = v(), { t: z } = x(), B = f(null), V = f(null), H = te("resumeReporter", null), U = !1, W = y(), G = S(), K = t(() => L.current ? W.isFavorite(L.current.id) : !1);
		function q() {
			let e = L.current?.id;
			e && W.toggleFavorite(e, G.value);
		}
		let J = t(() => L.miniPlayer && !!L.current && (!!L.streamUrl || !!L.hlsMasterUrl)), Y = t(() => !L.fullPlayerMounted), oe = t(() => L.current?.name ?? ""), se = t(() => Math.max(0, Math.min(1, L.progress)));
		h(() => R.currentSession, (e) => {
			if (!J.value || !e) return;
			let t = B.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), L.play()) : e.state === "paused" && (t.pause(), L.pause()), R.updateLocalPosition(t.currentTime), Math.abs(R.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, L.updateProgress(n, t.duration || L.duration);
			}
		});
		function ce() {
			let e = B.value;
			e && (e.volume = L.volume, e.muted = L.muted, e.playbackRate = L.rate, L.position > 0 && (!e.duration || L.position < e.duration) && (e.currentTime = L.position), L.playing && e.play()?.catch(() => {}));
		}
		function le() {
			L.play(), R.notifyTransportCommand("", "play");
		}
		function X() {
			L.pause(), R.notifyTransportCommand("", "pause");
		}
		function ue() {
			let e = B.value;
			e && (L.updateProgress(e.currentTime, e.duration), R.isInRoom && R.updateLocalPosition(e.currentTime));
		}
		function de() {
			U || (U = !0, H?.finish());
		}
		function et() {
			let e = B.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Z() {
			L.current && I("expand", L.current.id);
		}
		function tt() {
			H?.reportFinal?.(), L.closePlayer();
		}
		let Q = 0;
		async function $() {
			let e = B.value;
			if (!e || !L.hlsMasterUrl) return;
			let t = ++Q, n = L.hlsMasterUrl;
			V.value?.destroy(), V.value = null;
			try {
				let r = await re(e, n, {
					startPosition: L.position,
					onReady: () => {
						let e = B.value;
						e && (e.volume = L.volume, e.muted = L.muted, e.playbackRate = L.rate, L.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== Q || !J.value || !Y.value || L.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				V.value = r;
			} catch {}
		}
		return h(() => [
			J.value,
			L.hlsMasterUrl,
			Y.value
		], async ([e, t, n]) => {
			!e || !t || !n ? (V.value?.destroy(), V.value = null) : await $();
		}, { flush: "post" }), u(async () => {
			J.value && L.hlsMasterUrl && Y.value && await $();
		}), h(() => L.current?.id, () => {
			U = !1;
		}), h(() => L.playing, (e) => {
			let t = B.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), h(() => L.lastCommand, (e) => {
			let t = B.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : L.position + e.value, r = t.duration && t.duration > 0 ? t.duration : L.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, L.updateProgress(i, t.duration || void 0), R.notifyTransportCommand("", "seek", { position: i });
		}), l(() => {
			H?.reportFinal?.(), Q++, V.value?.destroy(), V.value = null, B.value?.pause?.();
		}), (t, ee) => (d(), n(e, { name: "mini" }, {
			default: g(() => [J.value ? (d(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": m(z)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: B,
					class: "mini__video",
					src: m(L).streamUrl,
					poster: m(F)(m(L).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: ce,
					onPlay: le,
					onPause: X,
					onTimeupdate: ue,
					onEnded: de,
					onClick: Z
				}, null, 40, T),
				a("div", E, [a("p", D, p(oe.value), 1), a("div", O, [
					_((d(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": m(L).playing ? m(z)("player.pause") : m(z)("player.play"),
						onClick: et
					}, [o(b, { name: m(L).playing ? "pause" : "play" }, null, 8, ["name"])], 8, k)), [[m(C), P.play]]),
					m(L).current ? _((d(), i("button", {
						key: 0,
						type: "button",
						class: s(["mini__btn mini__btn--favorite", { "is-on": K.value }]),
						"aria-label": K.value ? m(z)("itemActions.removeFavorite") : m(z)("itemActions.addFavorite"),
						"aria-pressed": K.value ? "true" : "false",
						onClick: q
					}, [o(b, { name: K.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, A)), [[m(C), P.favorite]]) : r("", !0),
					_((d(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": m(z)("player.expand"),
						onClick: Z
					}, [o(b, { name: "expand" })], 8, j)), [[m(C), P.expand]]),
					_((d(), i("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": m(z)("player.closePlayer"),
						onClick: tt
					}, [o(b, { name: "x" })], 8, M)), [[m(C), P.close]])
				])]),
				a("div", N, [a("div", {
					class: "mini__progress-fill",
					style: c({ transform: `scaleX(${se.value})` })
				}, null, 4)])
			], 8, ae)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-e01d70f2"]]);
export { P as default };

//# sourceMappingURL=MiniPlayer-CD-03AS5.js.map