import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createStaticVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onBeforeUnmount as u, onUnmounted as ee, openBlock as d, ref as f, renderList as te, resolveComponent as ne, toDisplayString as p, unref as m, watch as re, withCtx as h } from "vue";
import { useRoute as ie } from "vue-router";
import { n as g } from "./useMessages-DQ3mfOpP.js";
import { n as _, r as v } from "./useApiBase-BXD5Hbq6.js";
import { t as ae } from "./useImageSrc-CaP_4WBe.js";
import { t as oe } from "./useMusicPlayer-BCRd_PJ4.js";
import { t as se } from "./client-8Rvw_Gil.js";
import { r as ce } from "./wireErrors-5kOR09Rr.js";
import { t as le } from "./MusicTrackList-BwtwUmGl.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, A = ["src", "alt"], j = { class: "album-header__info" }, M = { class: "album-header__title" }, N = { class: "album-header__artist" }, P = { class: "album-header__meta" }, F = { key: 0 }, I = { key: 1 }, L = { "data-count": "tracks" }, R = { key: 2 }, ue = ["aria-label"], z = ["aria-label"], B = {
	key: 3,
	class: "album-page__empty",
	role: "status"
}, V = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "MusicAlbumPage",
	props: {
		name: {},
		artist: {}
	},
	setup(c) {
		let x = c, { t: V } = g(), H = l("phlixConfig", null), U = ie(), W = _(), { imgSrc: de } = ae(), et = v(), G = t(() => {
			if (x.artist !== void 0 && x.artist !== "") return x.artist;
			let e = U.query.artist, t = Array.isArray(e) ? e[0] : e;
			return typeof t == "string" && t !== "" ? t : void 0;
		}), K = oe({
			apiBase: () => W.value,
			streamBase: () => et.value || W.value
		});
		ee(() => K.dispose());
		let q = f(null), J = f([]), Y = f(!1), X = f(null), tt = t(() => K.playing.value ? K.currentTrack.value?.id ?? null : null);
		function nt() {
			return new se({ baseUrl: W.value });
		}
		let Z = 0;
		async function Q() {
			if (!x.name) {
				Z += 1, q.value = null, J.value = [], Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await nt().getAlbum(x.name, G.value);
				if (e !== Z) return;
				q.value = t, J.value = t?.tracks ?? [];
			} catch (t) {
				if (e !== Z) return;
				X.value = ce(t, V("music.albumNotFound"), H?.locale), q.value = null, J.value = [];
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		Q(), re([() => x.name, G], () => {
			Q();
		}), u(() => {
			Z += 1;
		});
		let rt = t(() => {
			let e = q.value?.totalTracks ?? 0;
			return V("music.tracksTotal", {
				count: e,
				total: e.toLocaleString()
			});
		}), $ = t(() => J.value.reduce((e, t) => e + (t.durationSecs ?? 0), 0));
		function it(e) {
			K.currentTrack.value?.id === e.id && K.playing.value ? K.pause() : K.currentTrack.value?.id === e.id ? K.play() : (K.loadTracks(J.value), K.play(e));
		}
		function at() {
			J.value.length !== 0 && (K.loadTracks(J.value), K.play(J.value[0]));
		}
		return (t, c) => {
			var l;
			let u = ne("router-link");
			return d(), r("div", S, [i("nav", C, [s(u, {
				to: "/app/music",
				class: "album-page__back-link"
			}, {
				default: h(() => [s(y, {
					name: "arrow-left",
					class: "album-page__back-icon"
				}), i("span", null, p(m(V)("player.back")), 1)]),
				_: 1
			})]), Y.value ? (d(), r("div", w, [c[1] ||= a("<div class=\"album-skel\" data-v-6ed95ae9><div class=\"album-skel__art\" data-v-6ed95ae9></div><div class=\"album-skel__info\" data-v-6ed95ae9><div class=\"album-skel__title\" data-v-6ed95ae9></div><div class=\"album-skel__artist\" data-v-6ed95ae9></div><div class=\"album-skel__meta\" data-v-6ed95ae9></div></div></div>", 1), i("div", T, [(d(), r(e, null, te(8, (e) => i("div", {
				key: e,
				class: "track-skel"
			}, [...c[0] ||= [
				i("div", { class: "track-skel__num" }, null, -1),
				i("div", { class: "track-skel__title" }, null, -1),
				i("div", { class: "track-skel__duration" }, null, -1)
			]])), 64))])])) : X.value ? (d(), r("div", E, [
				s(y, {
					name: "alert-circle",
					class: "album-page__error-icon"
				}),
				i("p", null, p(X.value), 1),
				s(b, {
					variant: "outline",
					size: "sm",
					"data-testid": "album-retry",
					onClick: Q
				}, {
					default: h(() => [o(p(m(V)("common.retry")), 1)]),
					_: 1
				})
			])) : q.value ? (d(), r(e, { key: 2 }, [i("header", D, [i("div", O, [q.value.albumArtUrl ? (d(), r("img", {
				key: 1,
				src: m(de)(q.value.albumArtUrl),
				alt: q.value.title,
				class: "album-header__art-img"
			}, null, 8, A)) : (d(), r("svg", k, [...c[2] ||= [i("rect", {
				x: "10",
				y: "10",
				width: "80",
				height: "80",
				rx: "5",
				fill: "#3b2d5c"
			}, null, -1), i("rect", {
				x: "25",
				y: "25",
				width: "50",
				height: "50",
				rx: "3",
				fill: "#6b4d8a"
			}, null, -1)]]))]), i("div", j, [
				i("h1", M, p(q.value.title), 1),
				i("p", N, p(q.value.artist ?? "Unknown Artist"), 1),
				i("p", P, [
					q.value.year ? (d(), r("span", F, p(q.value.year), 1)) : n("", !0),
					q.value.year ? (d(), r("span", I, " · ")) : n("", !0),
					i("span", L, p(rt.value), 1),
					$.value > 0 ? (d(), r("span", R, " · " + p((l = $.value, !isFinite(l) || l < 0 ? "0:00" : `${Math.floor(l / 60)}:${Math.floor(l % 60).toString().padStart(2, "0")}`)), 1)) : n("", !0)
				]),
				i("button", {
					type: "button",
					class: "album-header__play-btn",
					"aria-label": m(V)("music.play"),
					onClick: at
				}, [s(y, {
					name: "play",
					class: "album-header__play-icon"
				}), o(" " + p(m(V)("music.play")), 1)], 8, ue)
			])]), i("section", {
				class: "album-tracks",
				"aria-label": m(V)("music.trackListing")
			}, [s(le, {
				tracks: J.value,
				"playing-track-id": tt.value,
				onPlay: it
			}, null, 8, ["tracks", "playing-track-id"])], 8, z)], 64)) : (d(), r("div", B, [s(y, {
				name: "music",
				class: "album-page__empty-icon"
			}), i("p", null, p(m(V)("music.noTracks")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-6ed95ae9"]]);
export { V as default };

//# sourceMappingURL=MusicAlbumPage-DeZEZJRe.js.map