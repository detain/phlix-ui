import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { t as te } from "./useMusicPlayer-DLw6AelB.js";
import { t as r } from "./client-BnjOmKxh.js";
import { t as i } from "./MusicTrackList-DJTTwC6u.js";
import { d as a, f as o } from "./messages-Ca6dwCDv.js";
import { t as ne } from "./Button-Cw7aBDq5.js";
import { Fragment as s, computed as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createStaticVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, onUnmounted as re, openBlock as g, ref as _, renderList as v, resolveComponent as ie, toDisplayString as y, unref as b, withCtx as x } from "vue";
import { useRoute as ae } from "vue-router";
// src/pages/MusicAlbumPage.vue?vue&type=script&setup=true&lang.ts
var S = { class: "album-page" }, C = { class: "album-page__back-nav" }, w = {
	key: 0,
	class: "album-page__loading",
	role: "status",
	"aria-busy": "true"
}, T = { class: "album-page__skel-tracks" }, E = {
	key: 1,
	class: "album-page__error",
	role: "alert"
}, D = { class: "album-header" }, O = { class: "album-header__art" }, k = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "album-header__art-placeholder"
}, A = ["src", "alt"], j = { class: "album-header__info" }, M = { class: "album-header__title" }, N = { class: "album-header__artist" }, P = { class: "album-header__meta" }, F = { key: 0 }, I = { key: 1 }, L = { "data-count": "tracks" }, oe = { key: 2 }, R = ["aria-label"], z = ["aria-label"], B = {
	key: 3,
	class: "album-page__empty",
	role: "status"
}, V = /*#__PURE__*/ o(/* @__PURE__ */ h({
	__name: "MusicAlbumPage",
	props: {
		name: {},
		artist: {}
	},
	setup(o) {
		let h = o, { t: V } = e(), H = ae(), U = t(), { imgSrc: W } = ee(), G = n(), K = c(() => {
			if (h.artist !== void 0 && h.artist !== "") return h.artist;
			let e = H.query.artist, t = Array.isArray(e) ? e[0] : e;
			return typeof t == "string" && t !== "" ? t : void 0;
		}), q = te({
			apiBase: () => U.value,
			streamBase: () => G.value || U.value
		});
		re(() => q.dispose());
		let J = _(null), Y = _([]), X = _(!1), Z = _(null), se = c(() => q.playing.value ? q.currentTrack.value?.id ?? null : null);
		function ce() {
			return new r({ baseUrl: U.value });
		}
		async function Q() {
			if (h.name) {
				X.value = !0, Z.value = null;
				try {
					J.value = await ce().getAlbum(h.name, K.value), Y.value = J.value?.tracks ?? [];
				} catch {
					Z.value = V("music.albumNotFound"), J.value = null, Y.value = [];
				} finally {
					X.value = !1;
				}
			}
		}
		Q();
		let le = c(() => {
			let e = J.value?.totalTracks ?? 0;
			return V("music.tracksTotal", { count: e.toLocaleString() });
		}), $ = c(() => Y.value.reduce((e, t) => e + (t.durationSecs ?? 0), 0));
		function ue(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function de(e) {
			q.currentTrack.value?.id === e.id && q.playing.value ? q.pause() : q.currentTrack.value?.id === e.id ? q.play() : (q.loadTracks(Y.value), q.play(e));
		}
		function fe() {
			Y.value.length !== 0 && (q.loadTracks(Y.value), q.play(Y.value[0]));
		}
		return (e, t) => {
			let n = ie("router-link");
			return g(), u("div", S, [d("nav", C, [m(n, {
				to: "/app/music",
				class: "album-page__back-link"
			}, {
				default: x(() => [m(a, {
					name: "arrow-left",
					class: "album-page__back-icon"
				}), d("span", null, y(b(V)("player.back")), 1)]),
				_: 1
			})]), X.value ? (g(), u("div", w, [t[1] ||= f("<div class=\"album-skel\" data-v-47a8360c><div class=\"album-skel__art\" data-v-47a8360c></div><div class=\"album-skel__info\" data-v-47a8360c><div class=\"album-skel__title\" data-v-47a8360c></div><div class=\"album-skel__artist\" data-v-47a8360c></div><div class=\"album-skel__meta\" data-v-47a8360c></div></div></div>", 1), d("div", T, [(g(), u(s, null, v(8, (e) => d("div", {
				key: e,
				class: "track-skel"
			}, [...t[0] ||= [
				d("div", { class: "track-skel__num" }, null, -1),
				d("div", { class: "track-skel__title" }, null, -1),
				d("div", { class: "track-skel__duration" }, null, -1)
			]])), 64))])])) : Z.value ? (g(), u("div", E, [
				m(a, {
					name: "alert-circle",
					class: "album-page__error-icon"
				}),
				d("p", null, y(Z.value), 1),
				m(ne, {
					variant: "outline",
					size: "sm",
					"data-testid": "album-retry",
					onClick: Q
				}, {
					default: x(() => [p(y(b(V)("common.retry")), 1)]),
					_: 1
				})
			])) : J.value ? (g(), u(s, { key: 2 }, [d("header", D, [d("div", O, [J.value.albumArtUrl ? (g(), u("img", {
				key: 1,
				src: b(W)(J.value.albumArtUrl),
				alt: J.value.title,
				class: "album-header__art-img"
			}, null, 8, A)) : (g(), u("svg", k, [...t[2] ||= [d("rect", {
				x: "10",
				y: "10",
				width: "80",
				height: "80",
				rx: "5",
				fill: "#3b2d5c"
			}, null, -1), d("rect", {
				x: "25",
				y: "25",
				width: "50",
				height: "50",
				rx: "3",
				fill: "#6b4d8a"
			}, null, -1)]]))]), d("div", j, [
				d("h1", M, y(J.value.title), 1),
				d("p", N, y(J.value.artist ?? "Unknown Artist"), 1),
				d("p", P, [
					J.value.year ? (g(), u("span", F, y(J.value.year), 1)) : l("", !0),
					J.value.year ? (g(), u("span", I, " · ")) : l("", !0),
					d("span", L, y(le.value), 1),
					$.value > 0 ? (g(), u("span", oe, " · " + y(ue($.value)), 1)) : l("", !0)
				]),
				d("button", {
					type: "button",
					class: "album-header__play-btn",
					"aria-label": b(V)("music.play"),
					onClick: fe
				}, [m(a, {
					name: "play",
					class: "album-header__play-icon"
				}), p(" " + y(b(V)("music.play")), 1)], 8, R)
			])]), d("section", {
				class: "album-tracks",
				"aria-label": b(V)("music.trackListing")
			}, [m(i, {
				tracks: Y.value,
				"playing-track-id": se.value,
				onPlay: de
			}, null, 8, ["tracks", "playing-track-id"])], 8, z)], 64)) : (g(), u("div", B, [m(a, {
				name: "music",
				class: "album-page__empty-icon"
			}), d("p", null, y(b(V)("music.noTracks")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-47a8360c"]]);
export { V as default };

//# sourceMappingURL=MusicAlbumPage-DpQFllf_.js.map