import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as ee } from "./client-B9-TpTBU.js";
import { t as te } from "./Button-Cw7aBDq5.js";
import { t as ne } from "./MusicAlbumCard-CoDfGPi8.js";
import { t as r } from "./MusicPager-CBgjl4u8.js";
import { d as i, f as a } from "./messages-Ca6dwCDv.js";
import { Fragment as o, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createStaticVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, onMounted as re, openBlock as g, ref as _, renderList as v, resolveComponent as y, toDisplayString as b, unref as x, withCtx as S } from "vue";
// src/pages/MusicArtistPage.vue?vue&type=script&setup=true&lang.ts
var ie = { class: "artist-page" }, ae = { class: "artist-page__back-nav" }, oe = {
	key: 0,
	class: "artist-page__loading",
	role: "status",
	"aria-busy": "true"
}, se = { class: "artist-page__skel-albums" }, ce = {
	key: 1,
	class: "artist-page__error",
	role: "alert"
}, C = { class: "artist-header" }, w = { class: "artist-header__art" }, T = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "artist-header__art-placeholder"
}, E = ["src", "alt"], D = { class: "artist-header__info" }, O = { class: "artist-header__name" }, k = { class: "artist-header__meta" }, A = { "data-count": "albums" }, j = {
	key: 0,
	"data-count": "tracks"
}, M = ["aria-label"], N = { class: "artist-albums__title" }, P = {
	key: 0,
	class: "artist-albums__page-error",
	role: "alert"
}, F = { id: "music-artist-albums" }, I = {
	key: 0,
	class: "artist-albums__empty"
}, L = {
	key: 1,
	class: "artist-albums__grid"
}, R = {
	key: 3,
	class: "artist-page__empty",
	role: "status"
}, z = /*#__PURE__*/ a(/* @__PURE__ */ h({
	__name: "MusicArtistPage",
	props: { name: {} },
	setup(a) {
		let h = a, { t: z } = e(), B = t(), { imgSrc: V } = n(), H = _(null), U = _([]), W = _(!1), G = _(null), K = _(null), q = _(0), J = _(100), Y = _(0);
		function X() {
			return new ee({ baseUrl: B.value });
		}
		async function Z(e) {
			let t = await X().listAlbums({
				artist: h.name,
				limit: 100,
				offset: e
			});
			U.value = t.albums, q.value = t.total, J.value = t.limit, Y.value = t.offset;
		}
		async function Q() {
			if (h.name) {
				W.value = !0, G.value = null;
				try {
					let [e] = await Promise.all([X().getArtist(h.name), Z(0)]);
					H.value = e;
				} catch {
					G.value = z("music.artistNotFound"), H.value = null, U.value = [], q.value = 0, Y.value = 0;
				} finally {
					W.value = !1;
				}
			}
		}
		async function le(e) {
			if (e !== Y.value) {
				W.value = !0, K.value = null;
				try {
					await Z(e);
				} catch {
					K.value = z("music.pageLoadFailed");
				} finally {
					W.value = !1;
				}
			}
		}
		re(() => {
			Q();
		});
		function ue(e) {
			return {
				name: "music-album",
				params: { name: e.title },
				query: { artist: e.artist ?? h.name }
			};
		}
		let de = s(() => q.value || H.value?.albumCount || 0), fe = s(() => z("music.albumsTotal", { count: de.value.toLocaleString() })), $ = s(() => H.value?.trackCount ?? U.value.reduce((e, t) => e + (t.totalTracks ?? 0), 0)), pe = s(() => z("music.tracksTotal", { count: $.value.toLocaleString() }));
		return (e, t) => {
			let n = y("router-link");
			return g(), u("div", ie, [d("nav", ae, [m(n, {
				to: "/app/music/artists",
				class: "artist-page__back-link"
			}, {
				default: S(() => [m(i, {
					name: "arrow-left",
					class: "artist-page__back-icon"
				}), d("span", null, b(x(z)("music.artists")), 1)]),
				_: 1
			})]), W.value ? (g(), u("div", oe, [t[1] ||= f("<div class=\"artist-skel\" data-v-95c89ab5><div class=\"artist-skel__art\" data-v-95c89ab5></div><div class=\"artist-skel__info\" data-v-95c89ab5><div class=\"artist-skel__name\" data-v-95c89ab5></div><div class=\"artist-skel__meta\" data-v-95c89ab5></div></div></div>", 1), d("div", se, [(g(), u(o, null, v(6, (e) => d("div", {
				key: e,
				class: "album-skel"
			}, [...t[0] ||= [
				d("div", { class: "album-skel__cover" }, null, -1),
				d("div", { class: "album-skel__title" }, null, -1),
				d("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])])) : G.value ? (g(), u("div", ce, [
				m(i, {
					name: "alert-circle",
					class: "artist-page__error-icon"
				}),
				d("p", null, b(G.value), 1),
				m(te, {
					variant: "outline",
					size: "sm",
					"data-testid": "artist-retry",
					onClick: Q
				}, {
					default: S(() => [p(b(x(z)("common.retry")), 1)]),
					_: 1
				})
			])) : H.value ? (g(), u(o, { key: 2 }, [d("header", C, [d("div", w, [H.value.imageUrl ? (g(), u("img", {
				key: 1,
				src: x(V)(H.value.imageUrl),
				alt: H.value.name,
				class: "artist-header__art-img"
			}, null, 8, E)) : (g(), u("svg", T, [...t[2] ||= [
				d("rect", {
					x: "10",
					y: "10",
					width: "80",
					height: "80",
					rx: "40",
					fill: "#3b2d5c"
				}, null, -1),
				d("rect", {
					x: "25",
					y: "25",
					width: "50",
					height: "50",
					rx: "25",
					fill: "#6b4d8a"
				}, null, -1),
				d("circle", {
					cx: "50",
					cy: "42",
					r: "15",
					fill: "#9b6dcc"
				}, null, -1),
				d("path", {
					d: "M30 70 Q50 55 70 70",
					stroke: "#9b6dcc",
					"stroke-width": "4",
					fill: "none",
					"stroke-linecap": "round"
				}, null, -1)
			]]))]), d("div", D, [d("h1", O, b(H.value.name), 1), d("p", k, [d("span", A, b(fe.value), 1), $.value > 0 ? (g(), u("span", j, " · " + b(pe.value), 1)) : l("", !0)])])]), d("section", {
				class: "artist-albums",
				"aria-label": x(z)("music.albums")
			}, [
				d("h2", N, b(x(z)("music.albums")), 1),
				K.value ? (g(), u("div", P, [m(i, {
					name: "alert-circle",
					class: "artist-albums__empty-icon"
				}), d("p", null, b(K.value), 1)])) : l("", !0),
				d("div", F, [U.value.length === 0 && !K.value ? (g(), u("div", I, [m(i, {
					name: "image",
					class: "artist-albums__empty-icon"
				}), d("p", null, b(x(z)("music.noAlbums")), 1)])) : (g(), u("div", L, [(g(!0), u(o, null, v(U.value, (e) => (g(), c(ne, {
					key: e.id,
					album: e,
					to: ue(e)
				}, null, 8, ["album", "to"]))), 128))]))]),
				m(r, {
					offset: Y.value,
					limit: J.value,
					total: q.value,
					disabled: W.value,
					label: x(z)("music.albums"),
					controls: "music-artist-albums",
					onGo: le
				}, null, 8, [
					"offset",
					"limit",
					"total",
					"disabled",
					"label"
				])
			], 8, M)], 64)) : (g(), u("div", R, [m(i, {
				name: "music",
				class: "artist-page__empty-icon"
			}), d("p", null, b(x(z)("music.artistNotFound")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-95c89ab5"]]);
export { z as default };

//# sourceMappingURL=MusicArtistPage-B1USCXX4.js.map