import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { t as te } from "./useMusicPlayer-CaWANxmb.js";
import { t as ne } from "./client-CUJH-9ca.js";
import { t as r } from "./MusicTrackList-DJTTwC6u.js";
import { d as i, f as a } from "./messages-Ca6dwCDv.js";
import { t as re } from "./Button-Cw7aBDq5.js";
import { Fragment as o, computed as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createStaticVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, onBeforeUnmount as ie, onUnmounted as ae, openBlock as h, ref as g, renderList as oe, resolveComponent as se, toDisplayString as _, unref as v, watch as ce, withCtx as y } from "vue";
import { useRoute as le } from "vue-router";
// src/pages/MusicAlbumPage.vue?vue&type=script&setup=true&lang.ts
var b = { class: "album-page" }, x = { class: "album-page__back-nav" }, S = {
	key: 0,
	class: "album-page__loading",
	role: "status",
	"aria-busy": "true"
}, C = { class: "album-page__skel-tracks" }, w = {
	key: 1,
	class: "album-page__error",
	role: "alert"
}, T = { class: "album-header" }, E = { class: "album-header__art" }, D = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "album-header__art-placeholder"
}, O = ["src", "alt"], k = { class: "album-header__info" }, A = { class: "album-header__title" }, j = { class: "album-header__artist" }, M = { class: "album-header__meta" }, N = { key: 0 }, P = { key: 1 }, F = { "data-count": "tracks" }, I = { key: 2 }, L = ["aria-label"], R = ["aria-label"], z = {
	key: 3,
	class: "album-page__empty",
	role: "status"
}, B = /*#__PURE__*/ a(/* @__PURE__ */ m({
	__name: "MusicAlbumPage",
	props: {
		name: {},
		artist: {}
	},
	setup(a) {
		let m = a, { t: B } = e(), V = le(), H = t(), { imgSrc: U } = ee(), W = n(), G = s(() => {
			if (m.artist !== void 0 && m.artist !== "") return m.artist;
			let e = V.query.artist, t = Array.isArray(e) ? e[0] : e;
			return typeof t == "string" && t !== "" ? t : void 0;
		}), K = te({
			apiBase: () => H.value,
			streamBase: () => W.value || H.value
		});
		ae(() => K.dispose());
		let q = g(null), J = g([]), Y = g(!1), X = g(null), ue = s(() => K.playing.value ? K.currentTrack.value?.id ?? null : null);
		function de() {
			return new ne({ baseUrl: H.value });
		}
		let Z = 0;
		async function Q() {
			if (!m.name) {
				Z += 1, q.value = null, J.value = [], Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await de().getAlbum(m.name, G.value);
				if (e !== Z) return;
				q.value = t, J.value = t?.tracks ?? [];
			} catch {
				if (e !== Z) return;
				X.value = B("music.albumNotFound"), q.value = null, J.value = [];
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		Q(), ce([() => m.name, G], () => {
			Q();
		}), ie(() => {
			Z += 1;
		});
		let fe = s(() => {
			let e = q.value?.totalTracks ?? 0;
			return B("music.tracksTotal", { count: e.toLocaleString() });
		}), $ = s(() => J.value.reduce((e, t) => e + (t.durationSecs ?? 0), 0));
		function pe(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function me(e) {
			K.currentTrack.value?.id === e.id && K.playing.value ? K.pause() : K.currentTrack.value?.id === e.id ? K.play() : (K.loadTracks(J.value), K.play(e));
		}
		function he() {
			J.value.length !== 0 && (K.loadTracks(J.value), K.play(J.value[0]));
		}
		return (e, t) => {
			let n = se("router-link");
			return h(), l("div", b, [u("nav", x, [p(n, {
				to: "/app/music",
				class: "album-page__back-link"
			}, {
				default: y(() => [p(i, {
					name: "arrow-left",
					class: "album-page__back-icon"
				}), u("span", null, _(v(B)("player.back")), 1)]),
				_: 1
			})]), Y.value ? (h(), l("div", S, [t[1] ||= d("<div class=\"album-skel\" data-v-ad035cd6><div class=\"album-skel__art\" data-v-ad035cd6></div><div class=\"album-skel__info\" data-v-ad035cd6><div class=\"album-skel__title\" data-v-ad035cd6></div><div class=\"album-skel__artist\" data-v-ad035cd6></div><div class=\"album-skel__meta\" data-v-ad035cd6></div></div></div>", 1), u("div", C, [(h(), l(o, null, oe(8, (e) => u("div", {
				key: e,
				class: "track-skel"
			}, [...t[0] ||= [
				u("div", { class: "track-skel__num" }, null, -1),
				u("div", { class: "track-skel__title" }, null, -1),
				u("div", { class: "track-skel__duration" }, null, -1)
			]])), 64))])])) : X.value ? (h(), l("div", w, [
				p(i, {
					name: "alert-circle",
					class: "album-page__error-icon"
				}),
				u("p", null, _(X.value), 1),
				p(re, {
					variant: "outline",
					size: "sm",
					"data-testid": "album-retry",
					onClick: Q
				}, {
					default: y(() => [f(_(v(B)("common.retry")), 1)]),
					_: 1
				})
			])) : q.value ? (h(), l(o, { key: 2 }, [u("header", T, [u("div", E, [q.value.albumArtUrl ? (h(), l("img", {
				key: 1,
				src: v(U)(q.value.albumArtUrl),
				alt: q.value.title,
				class: "album-header__art-img"
			}, null, 8, O)) : (h(), l("svg", D, [...t[2] ||= [u("rect", {
				x: "10",
				y: "10",
				width: "80",
				height: "80",
				rx: "5",
				fill: "#3b2d5c"
			}, null, -1), u("rect", {
				x: "25",
				y: "25",
				width: "50",
				height: "50",
				rx: "3",
				fill: "#6b4d8a"
			}, null, -1)]]))]), u("div", k, [
				u("h1", A, _(q.value.title), 1),
				u("p", j, _(q.value.artist ?? "Unknown Artist"), 1),
				u("p", M, [
					q.value.year ? (h(), l("span", N, _(q.value.year), 1)) : c("", !0),
					q.value.year ? (h(), l("span", P, " · ")) : c("", !0),
					u("span", F, _(fe.value), 1),
					$.value > 0 ? (h(), l("span", I, " · " + _(pe($.value)), 1)) : c("", !0)
				]),
				u("button", {
					type: "button",
					class: "album-header__play-btn",
					"aria-label": v(B)("music.play"),
					onClick: he
				}, [p(i, {
					name: "play",
					class: "album-header__play-icon"
				}), f(" " + _(v(B)("music.play")), 1)], 8, L)
			])]), u("section", {
				class: "album-tracks",
				"aria-label": v(B)("music.trackListing")
			}, [p(r, {
				tracks: J.value,
				"playing-track-id": ue.value,
				onPlay: me
			}, null, 8, ["tracks", "playing-track-id"])], 8, R)], 64)) : (h(), l("div", z, [p(i, {
				name: "music",
				class: "album-page__empty-icon"
			}), u("p", null, _(v(B)("music.noTracks")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-ad035cd6"]]);
export { B as default };

//# sourceMappingURL=MusicAlbumPage-v5fcrxSN.js.map