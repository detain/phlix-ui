import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as l, normalizeStyle as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, toDisplayString as ee, unref as h, watch as g, withCtx as _ } from "vue";
import { o as v } from "./usePlayerStore-C6VYyGem.js";
import { t as te } from "./useSyncPlayStore-tofkKbTK.js";
import { t as ne } from "./useUserItemDataStore-ClS2Xnsg.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { n as b } from "./useMessages-DQ3mfOpP.js";
import { n as x } from "./useApiBase-BXD5Hbq6.js";
import { t as S } from "./hls-playback-DvWc-QcA.js";
import { t as C } from "./useImageSrc-CaP_4WBe.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var re = ["aria-label"], T = ["src", "poster"], E = { class: "mini__body" }, D = { class: "mini__title" }, O = { class: "mini__controls" }, k = ["aria-label"], A = ["aria-label", "aria-pressed"], j = ["aria-label"], M = ["aria-label"], N = {
	class: "mini__progress",
	"aria-hidden": "true"
}, P = /*#__PURE__*/ w(/* @__PURE__ */ s({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(s, { emit: w }) {
		let { imgSrc: P } = C(), F = w, I = v(), L = te(), { t: R } = b(), z = m(null), B = m(null), V = c("resumeReporter", null), H = !1, U = ne(), W = x(), G = t(() => I.current ? U.isFavorite(I.current.id) : !1);
		function K() {
			let e = I.current?.id;
			e && U.toggleFavorite(e, W.value);
		}
		let q = t(() => I.miniPlayer && !!I.current && (!!I.streamUrl || !!I.hlsMasterUrl)), J = t(() => I.current?.name ?? ""), Y = t(() => Math.max(0, Math.min(1, I.progress)));
		g(() => L.currentSession, (e) => {
			if (!q.value || !e) return;
			let t = z.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), I.play()) : e.state === "paused" && (t.pause(), I.pause()), L.updateLocalPosition(t.currentTime), Math.abs(L.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, I.updateProgress(n, t.duration || I.duration);
			}
		});
		function X() {
			let e = z.value;
			e && (e.volume = I.volume, e.muted = I.muted, e.playbackRate = I.rate, I.position > 0 && (!e.duration || I.position < e.duration) && (e.currentTime = I.position), I.playing && e.play()?.catch(() => {}));
		}
		function ie() {
			I.play(), L.notifyTransportCommand("", "play");
		}
		function ae() {
			I.pause(), L.notifyTransportCommand("", "pause");
		}
		function oe() {
			let e = z.value;
			e && (I.updateProgress(e.currentTime, e.duration), L.isInRoom && L.updateLocalPosition(e.currentTime));
		}
		function se() {
			H || (H = !0, V?.finish());
		}
		function ce() {
			let e = z.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Z() {
			I.current && F("expand", I.current.id);
		}
		function le() {
			V?.reportFinal?.(), I.closePlayer();
		}
		let Q = 0;
		async function $() {
			let e = z.value;
			if (!e || !I.hlsMasterUrl) return;
			let t = ++Q, n = I.hlsMasterUrl;
			B.value?.destroy(), B.value = null;
			try {
				let r = await S(e, n, {
					startPosition: I.position,
					onReady: () => {
						let e = z.value;
						e && (e.volume = I.volume, e.muted = I.muted, e.playbackRate = I.rate, I.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== Q || !q.value || I.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				B.value = r;
			} catch {}
		}
		return g(() => [q.value, I.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (B.value?.destroy(), B.value = null) : await $();
		}, { flush: "post" }), f(async () => {
			q.value && I.hlsMasterUrl && await $();
		}), g(() => I.current?.id, () => {
			H = !1;
		}), g(() => I.playing, (e) => {
			let t = z.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), g(() => I.lastCommand, (e) => {
			let t = z.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : I.position + e.value, r = t.duration && t.duration > 0 ? t.duration : I.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, I.updateProgress(i, t.duration || void 0), L.notifyTransportCommand("", "seek", { position: i });
		}), d(() => {
			V?.reportFinal?.(), Q++, B.value?.destroy(), B.value = null, z.value?.pause?.();
		}), (t, s) => (p(), n(e, { name: "mini" }, {
			default: _(() => [q.value ? (p(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": h(R)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: z,
					class: "mini__video",
					src: h(I).streamUrl,
					poster: h(P)(h(I).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: X,
					onPlay: ie,
					onPause: ae,
					onTimeupdate: oe,
					onEnded: se,
					onClick: Z
				}, null, 40, T),
				a("div", E, [a("p", D, ee(J.value), 1), a("div", O, [
					a("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": h(I).playing ? h(R)("player.pause") : h(R)("player.play"),
						onClick: ce
					}, [o(y, { name: h(I).playing ? "pause" : "play" }, null, 8, ["name"])], 8, k),
					h(I).current ? (p(), i("button", {
						key: 0,
						type: "button",
						class: l(["mini__btn mini__btn--favorite", { "is-on": G.value }]),
						"aria-label": G.value ? h(R)("itemActions.removeFavorite") : h(R)("itemActions.addFavorite"),
						"aria-pressed": G.value ? "true" : "false",
						onClick: K
					}, [o(y, { name: G.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, A)) : r("", !0),
					a("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": h(R)("player.expand"),
						onClick: Z
					}, [o(y, { name: "expand" })], 8, j),
					a("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": h(R)("player.closePlayer"),
						onClick: le
					}, [o(y, { name: "x" })], 8, M)
				])]),
				a("div", N, [a("div", {
					class: "mini__progress-fill",
					style: u({ transform: `scaleX(${Y.value})` })
				}, null, 4)])
			], 8, re)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]);
export { P as default };

//# sourceMappingURL=MiniPlayer-CkMnDGYT.js.map