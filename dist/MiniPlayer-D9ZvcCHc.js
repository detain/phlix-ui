import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as l, normalizeStyle as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, toDisplayString as ee, unref as h, watch as g, withCtx as _ } from "vue";
import { o as v } from "./usePlayerStore-a19vkIbs.js";
import { t as te } from "./useSyncPlayStore-BYMCZmeW.js";
import { t as ne } from "./useUserItemDataStore-Bn09OFMa.js";
import { n as y, t as b } from "./Icon-CkPyiVbe.js";
import { n as x } from "./useMessages-CcIAZYvI.js";
import { n as S } from "./useApiBase-BXD5Hbq6.js";
import { t as C } from "./hls-playback-C3boh18E.js";
import { t as re } from "./useImageSrc-CaP_4WBe.js";
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var ie = ["aria-label"], w = ["src", "poster"], T = { class: "mini__body" }, E = { class: "mini__title" }, D = { class: "mini__controls" }, O = ["aria-label"], k = ["aria-label", "aria-pressed"], A = ["aria-label"], j = ["aria-label"], M = {
	class: "mini__progress",
	"aria-hidden": "true"
}, N = /*#__PURE__*/ y(/* @__PURE__ */ s({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(s, { emit: y }) {
		let { imgSrc: N } = re(), P = y, F = v(), I = te(), { t: L } = x(), R = m(null), z = m(null), B = c("resumeReporter", null), V = !1, H = ne(), U = S(), W = t(() => F.current ? H.isFavorite(F.current.id) : !1);
		function G() {
			let e = F.current?.id;
			e && H.toggleFavorite(e, U.value);
		}
		let K = t(() => F.miniPlayer && !!F.current && (!!F.streamUrl || !!F.hlsMasterUrl)), q = t(() => F.current?.name ?? ""), J = t(() => Math.max(0, Math.min(1, F.progress)));
		g(() => I.currentSession, (e) => {
			if (!K.value || !e) return;
			let t = R.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), F.play()) : e.state === "paused" && (t.pause(), F.pause()), I.updateLocalPosition(t.currentTime), Math.abs(I.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, F.updateProgress(n, t.duration || F.duration);
			}
		});
		function Y() {
			let e = R.value;
			e && (e.volume = F.volume, e.muted = F.muted, e.playbackRate = F.rate, F.position > 0 && (!e.duration || F.position < e.duration) && (e.currentTime = F.position), F.playing && e.play()?.catch(() => {}));
		}
		function ae() {
			F.play(), I.notifyTransportCommand("", "play");
		}
		function oe() {
			F.pause(), I.notifyTransportCommand("", "pause");
		}
		function X() {
			let e = R.value;
			e && (F.updateProgress(e.currentTime, e.duration), I.isInRoom && I.updateLocalPosition(e.currentTime));
		}
		function se() {
			V || (V = !0, B?.finish());
		}
		function ce() {
			let e = R.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Z() {
			F.current && P("expand", F.current.id);
		}
		function le() {
			B?.reportFinal?.(), F.closePlayer();
		}
		let Q = 0;
		async function $() {
			let e = R.value;
			if (!e || !F.hlsMasterUrl) return;
			let t = ++Q, n = F.hlsMasterUrl;
			z.value?.destroy(), z.value = null;
			try {
				let r = await C(e, n, {
					startPosition: F.position,
					onReady: () => {
						let e = R.value;
						e && (e.volume = F.volume, e.muted = F.muted, e.playbackRate = F.rate, F.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== Q || !K.value || F.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				z.value = r;
			} catch {}
		}
		return g(() => [K.value, F.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (z.value?.destroy(), z.value = null) : await $();
		}, { flush: "post" }), f(async () => {
			K.value && F.hlsMasterUrl && await $();
		}), g(() => F.current?.id, () => {
			V = !1;
		}), g(() => F.playing, (e) => {
			let t = R.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), g(() => F.lastCommand, (e) => {
			let t = R.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : F.position + e.value, r = t.duration && t.duration > 0 ? t.duration : F.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, F.updateProgress(i, t.duration || void 0), I.notifyTransportCommand("", "seek", { position: i });
		}), d(() => {
			B?.reportFinal?.(), Q++, z.value?.destroy(), z.value = null, R.value?.pause?.();
		}), (t, s) => (p(), n(e, { name: "mini" }, {
			default: _(() => [K.value ? (p(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": h(L)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: R,
					class: "mini__video",
					src: h(F).streamUrl,
					poster: h(N)(h(F).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: Y,
					onPlay: ae,
					onPause: oe,
					onTimeupdate: X,
					onEnded: se,
					onClick: Z
				}, null, 40, w),
				a("div", T, [a("p", E, ee(q.value), 1), a("div", D, [
					a("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": h(F).playing ? h(L)("player.pause") : h(L)("player.play"),
						onClick: ce
					}, [o(b, { name: h(F).playing ? "pause" : "play" }, null, 8, ["name"])], 8, O),
					h(F).current ? (p(), i("button", {
						key: 0,
						type: "button",
						class: l(["mini__btn mini__btn--favorite", { "is-on": W.value }]),
						"aria-label": W.value ? h(L)("itemActions.removeFavorite") : h(L)("itemActions.addFavorite"),
						"aria-pressed": W.value ? "true" : "false",
						onClick: G
					}, [o(b, { name: W.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, k)) : r("", !0),
					a("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": h(L)("player.expand"),
						onClick: Z
					}, [o(b, { name: "expand" })], 8, A),
					a("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": h(L)("player.closePlayer"),
						onClick: le
					}, [o(b, { name: "x" })], 8, j)
				])]),
				a("div", M, [a("div", {
					class: "mini__progress-fill",
					style: u({ transform: `scaleX(${J.value})` })
				}, null, 4)])
			], 8, ie)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]);
export { N as default };

//# sourceMappingURL=MiniPlayer-D9ZvcCHc.js.map