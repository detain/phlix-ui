import { Transition as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as ee, inject as te, normalizeClass as s, normalizeStyle as c, onBeforeUnmount as ne, onMounted as l, openBlock as u, ref as d, toDisplayString as f, unref as p, watch as m, withCtx as h, withDirectives as g } from "vue";
import { o as _ } from "./usePlayerStore-C6VYyGem.js";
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
var T = ["aria-label"], E = ["src", "poster"], D = { class: "mini__body" }, O = { class: "mini__title" }, k = { class: "mini__controls" }, A = ["aria-label"], j = ["aria-label", "aria-pressed"], M = ["aria-label"], N = ["aria-label"], P = {
	class: "mini__progress",
	"aria-hidden": "true"
}, F = /*#__PURE__*/ w(/* @__PURE__ */ ee({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(ee, { emit: w }) {
		let F = {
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
		}, { imgSrc: I } = ie(), L = w, R = _(), z = v(), { t: B } = x(), V = d(null), H = d(null), U = te("resumeReporter", null), W = !1, G = y(), K = S(), q = t(() => R.current ? G.isFavorite(R.current.id) : !1);
		function J() {
			let e = R.current?.id;
			e && G.toggleFavorite(e, K.value);
		}
		let Y = t(() => R.miniPlayer && !!R.current && (!!R.streamUrl || !!R.hlsMasterUrl)), ae = t(() => R.current?.name ?? ""), oe = t(() => Math.max(0, Math.min(1, R.progress)));
		m(() => z.currentSession, (e) => {
			if (!Y.value || !e) return;
			let t = V.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), R.play()) : e.state === "paused" && (t.pause(), R.pause()), z.updateLocalPosition(t.currentTime), Math.abs(z.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, R.updateProgress(n, t.duration || R.duration);
			}
		});
		function se() {
			let e = V.value;
			e && (e.volume = R.volume, e.muted = R.muted, e.playbackRate = R.rate, R.position > 0 && (!e.duration || R.position < e.duration) && (e.currentTime = R.position), R.playing && e.play()?.catch(() => {}));
		}
		function ce() {
			R.play(), z.notifyTransportCommand("", "play");
		}
		function le() {
			R.pause(), z.notifyTransportCommand("", "pause");
		}
		function X() {
			let e = V.value;
			e && (R.updateProgress(e.currentTime, e.duration), z.isInRoom && z.updateLocalPosition(e.currentTime));
		}
		function ue() {
			W || (W = !0, U?.finish());
		}
		function de() {
			let e = V.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function Z() {
			R.current && L("expand", R.current.id);
		}
		function et() {
			U?.reportFinal?.(), R.closePlayer();
		}
		let Q = 0;
		async function $() {
			let e = V.value;
			if (!e || !R.hlsMasterUrl) return;
			let t = ++Q, n = R.hlsMasterUrl;
			H.value?.destroy(), H.value = null;
			try {
				let r = await re(e, n, {
					startPosition: R.position,
					onReady: () => {
						let e = V.value;
						e && (e.volume = R.volume, e.muted = R.muted, e.playbackRate = R.rate, R.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== Q || !Y.value || R.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				H.value = r;
			} catch {}
		}
		return m(() => [Y.value, R.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (H.value?.destroy(), H.value = null) : await $();
		}, { flush: "post" }), l(async () => {
			Y.value && R.hlsMasterUrl && await $();
		}), m(() => R.current?.id, () => {
			W = !1;
		}), m(() => R.playing, (e) => {
			let t = V.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), m(() => R.lastCommand, (e) => {
			let t = V.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : R.position + e.value, r = t.duration && t.duration > 0 ? t.duration : R.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, R.updateProgress(i, t.duration || void 0), z.notifyTransportCommand("", "seek", { position: i });
		}), ne(() => {
			U?.reportFinal?.(), Q++, H.value?.destroy(), H.value = null, V.value?.pause?.();
		}), (t, ee) => (u(), n(e, { name: "mini" }, {
			default: h(() => [Y.value ? (u(), i("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": p(B)("player.miniPlayer")
			}, [
				a("video", {
					ref_key: "videoRef",
					ref: V,
					class: "mini__video",
					src: p(R).streamUrl,
					poster: p(I)(p(R).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: se,
					onPlay: ce,
					onPause: le,
					onTimeupdate: X,
					onEnded: ue,
					onClick: Z
				}, null, 40, E),
				a("div", D, [a("p", O, f(ae.value), 1), a("div", k, [
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(R).playing ? p(B)("player.pause") : p(B)("player.play"),
						onClick: de
					}, [o(b, { name: p(R).playing ? "pause" : "play" }, null, 8, ["name"])], 8, A)), [[p(C), F.play]]),
					p(R).current ? g((u(), i("button", {
						key: 0,
						type: "button",
						class: s(["mini__btn mini__btn--favorite", { "is-on": q.value }]),
						"aria-label": q.value ? p(B)("itemActions.removeFavorite") : p(B)("itemActions.addFavorite"),
						"aria-pressed": q.value ? "true" : "false",
						onClick: J
					}, [o(b, { name: q.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, j)), [[p(C), F.favorite]]) : r("", !0),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": p(B)("player.expand"),
						onClick: Z
					}, [o(b, { name: "expand" })], 8, M)), [[p(C), F.expand]]),
					g((u(), i("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": p(B)("player.closePlayer"),
						onClick: et
					}, [o(b, { name: "x" })], 8, N)), [[p(C), F.close]])
				])]),
				a("div", P, [a("div", {
					class: "mini__progress-fill",
					style: c({ transform: `scaleX(${oe.value})` })
				}, null, 4)])
			], 8, T)) : r("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-a53e7357"]]);
export { F as default };

//# sourceMappingURL=MiniPlayer-1V5WYGLl.js.map