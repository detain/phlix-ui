import { n as e } from "./useMessages-YyT0f4xD.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { t as te } from "./useMusicPlayer-B0obRFcK.js";
import { t as r } from "./client-CK5-Gw7N.js";
import { r as i } from "./wireErrors-DheLYjp4.js";
import { t as ne } from "./MusicTrackList-CCnJeWDg.js";
import { d as a, f as o } from "./messages-CJrHtZON.js";
import { t as s } from "./Button-vXcAhJq4.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createStaticVNode as re, createTextVNode as p, createVNode as m, defineComponent as h, inject as ie, onBeforeUnmount as ae, onUnmounted as oe, openBlock as g, ref as _, renderList as se, resolveComponent as ce, toDisplayString as v, unref as y, watch as le, withCtx as b } from "vue";
import { useRoute as x } from "vue-router";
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
}, A = ["src", "alt"], j = { class: "album-header__info" }, M = { class: "album-header__title" }, N = { class: "album-header__artist" }, P = { class: "album-header__meta" }, F = { key: 0 }, I = { key: 1 }, L = { "data-count": "tracks" }, R = { key: 2 }, z = ["aria-label"], ue = ["aria-label"], B = {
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
		let h = o, { t: V } = e(), H = ie("phlixConfig", null), U = x(), W = t(), { imgSrc: de } = ee(), fe = n(), G = l(() => {
			if (h.artist !== void 0 && h.artist !== "") return h.artist;
			let e = U.query.artist, t = Array.isArray(e) ? e[0] : e;
			return typeof t == "string" && t !== "" ? t : void 0;
		}), K = te({
			apiBase: () => W.value,
			streamBase: () => fe.value || W.value
		});
		oe(() => K.dispose());
		let q = _(null), J = _([]), Y = _(!1), X = _(null), pe = l(() => K.playing.value ? K.currentTrack.value?.id ?? null : null);
		function me() {
			return new r({ baseUrl: W.value });
		}
		let Z = 0;
		async function Q() {
			if (!h.name) {
				Z += 1, q.value = null, J.value = [], Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await me().getAlbum(h.name, G.value);
				if (e !== Z) return;
				q.value = t, J.value = t?.tracks ?? [];
			} catch (t) {
				if (e !== Z) return;
				X.value = i(t, V("music.albumNotFound"), H?.locale), q.value = null, J.value = [];
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		Q(), le([() => h.name, G], () => {
			Q();
		}), ae(() => {
			Z += 1;
		});
		let he = l(() => {
			let e = q.value?.totalTracks ?? 0;
			return V("music.tracksTotal", {
				count: e,
				total: e.toLocaleString()
			});
		}), $ = l(() => J.value.reduce((e, t) => e + (t.durationSecs ?? 0), 0));
		function ge(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function _e(e) {
			K.currentTrack.value?.id === e.id && K.playing.value ? K.pause() : K.currentTrack.value?.id === e.id ? K.play() : (K.loadTracks(J.value), K.play(e));
		}
		function ve() {
			J.value.length !== 0 && (K.loadTracks(J.value), K.play(J.value[0]));
		}
		return (e, t) => {
			let n = ce("router-link");
			return g(), d("div", S, [f("nav", C, [m(n, {
				to: "/app/music",
				class: "album-page__back-link"
			}, {
				default: b(() => [m(a, {
					name: "arrow-left",
					class: "album-page__back-icon"
				}), f("span", null, v(y(V)("player.back")), 1)]),
				_: 1
			})]), Y.value ? (g(), d("div", w, [t[1] ||= re("<div class=\"album-skel\" data-v-61f9f62d><div class=\"album-skel__art\" data-v-61f9f62d></div><div class=\"album-skel__info\" data-v-61f9f62d><div class=\"album-skel__title\" data-v-61f9f62d></div><div class=\"album-skel__artist\" data-v-61f9f62d></div><div class=\"album-skel__meta\" data-v-61f9f62d></div></div></div>", 1), f("div", T, [(g(), d(c, null, se(8, (e) => f("div", {
				key: e,
				class: "track-skel"
			}, [...t[0] ||= [
				f("div", { class: "track-skel__num" }, null, -1),
				f("div", { class: "track-skel__title" }, null, -1),
				f("div", { class: "track-skel__duration" }, null, -1)
			]])), 64))])])) : X.value ? (g(), d("div", E, [
				m(a, {
					name: "alert-circle",
					class: "album-page__error-icon"
				}),
				f("p", null, v(X.value), 1),
				m(s, {
					variant: "outline",
					size: "sm",
					"data-testid": "album-retry",
					onClick: Q
				}, {
					default: b(() => [p(v(y(V)("common.retry")), 1)]),
					_: 1
				})
			])) : q.value ? (g(), d(c, { key: 2 }, [f("header", D, [f("div", O, [q.value.albumArtUrl ? (g(), d("img", {
				key: 1,
				src: y(de)(q.value.albumArtUrl),
				alt: q.value.title,
				class: "album-header__art-img"
			}, null, 8, A)) : (g(), d("svg", k, [...t[2] ||= [f("rect", {
				x: "10",
				y: "10",
				width: "80",
				height: "80",
				rx: "5",
				fill: "#3b2d5c"
			}, null, -1), f("rect", {
				x: "25",
				y: "25",
				width: "50",
				height: "50",
				rx: "3",
				fill: "#6b4d8a"
			}, null, -1)]]))]), f("div", j, [
				f("h1", M, v(q.value.title), 1),
				f("p", N, v(q.value.artist ?? "Unknown Artist"), 1),
				f("p", P, [
					q.value.year ? (g(), d("span", F, v(q.value.year), 1)) : u("", !0),
					q.value.year ? (g(), d("span", I, " · ")) : u("", !0),
					f("span", L, v(he.value), 1),
					$.value > 0 ? (g(), d("span", R, " · " + v(ge($.value)), 1)) : u("", !0)
				]),
				f("button", {
					type: "button",
					class: "album-header__play-btn",
					"aria-label": y(V)("music.play"),
					onClick: ve
				}, [m(a, {
					name: "play",
					class: "album-header__play-icon"
				}), p(" " + v(y(V)("music.play")), 1)], 8, z)
			])]), f("section", {
				class: "album-tracks",
				"aria-label": y(V)("music.trackListing")
			}, [m(ne, {
				tracks: J.value,
				"playing-track-id": pe.value,
				onPlay: _e
			}, null, 8, ["tracks", "playing-track-id"])], 8, ue)], 64)) : (g(), d("div", B, [m(a, {
				name: "music",
				class: "album-page__empty-icon"
			}), f("p", null, v(y(V)("music.noTracks")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-61f9f62d"]]);
export { V as default };

//# sourceMappingURL=MusicAlbumPage-BAlrgy52.js.map