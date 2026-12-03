import { n as e } from "./useMessages-BB_tWzWy.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-WlRfSKmL.js";
import { r as i } from "./wireErrors-IWJvig7q.js";
import { t as ee } from "./Button-BL2R8l_1.js";
import { t as te } from "./MusicAlbumCard-CoJifdph.js";
import { t as ne } from "./MusicPager-DA4zqL3J.js";
import { d as a, f as o } from "./messages-DJWXoUr6.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createStaticVNode as re, createTextVNode as ie, createVNode as p, defineComponent as m, inject as ae, onBeforeUnmount as oe, onMounted as se, openBlock as h, ref as g, renderList as _, resolveComponent as v, toDisplayString as y, unref as b, watch as x, withCtx as S } from "vue";
// src/pages/MusicArtistPage.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "artist-page" }, le = { class: "artist-page__back-nav" }, ue = {
	key: 0,
	class: "artist-page__loading",
	role: "status",
	"aria-busy": "true"
}, de = { class: "artist-page__skel-albums" }, fe = {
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
}, pe = {
	key: 3,
	class: "artist-page__empty",
	role: "status"
}, R = /*#__PURE__*/ o(/* @__PURE__ */ m({
	__name: "MusicArtistPage",
	props: { name: {} },
	setup(o) {
		let m = o, { t: R } = e(), z = ae("phlixConfig", null), B = t(), { imgSrc: me } = n(), V = g(null), H = g([]), U = g(!1), W = g(null), G = g(null), K = g(0), q = g(100), J = g(0);
		function Y() {
			return new r({ baseUrl: B.value });
		}
		let X = 0;
		async function Z(e, t) {
			let n = await Y().listAlbums({
				artist: m.name,
				limit: 100,
				offset: e
			});
			t === X && (H.value = n.albums, K.value = n.total, q.value = n.limit, J.value = n.offset);
		}
		async function Q() {
			if (!m.name) return;
			let e = ++X;
			U.value = !0, W.value = null;
			try {
				let [t] = await Promise.all([Y().getArtist(m.name), Z(0, e)]);
				if (e !== X) return;
				V.value = t;
			} catch (t) {
				if (e !== X) return;
				W.value = i(t, R("music.artistNotFound"), z?.locale), V.value = null, H.value = [], K.value = 0, J.value = 0;
			} finally {
				e === X && (U.value = !1);
			}
		}
		async function he(e) {
			if (e === J.value) return;
			let t = ++X;
			U.value = !0, G.value = null;
			try {
				await Z(e, t);
			} catch (e) {
				if (t !== X) return;
				G.value = i(e, R("music.pageLoadFailed"), z?.locale);
			} finally {
				t === X && (U.value = !1);
			}
		}
		se(() => {
			Q();
		}), x(() => m.name, () => {
			Q();
		}), oe(() => {
			X += 1;
		});
		function ge(e) {
			return {
				name: "music-album",
				params: { name: e.title },
				query: { artist: e.artist ?? m.name }
			};
		}
		let _e = c(() => K.value || V.value?.albumCount || 0), ve = c(() => R("music.albumsTotal", { count: _e.value.toLocaleString() })), $ = c(() => V.value?.trackCount ?? H.value.reduce((e, t) => e + (t.totalTracks ?? 0), 0)), ye = c(() => R("music.tracksTotal", { count: $.value.toLocaleString() }));
		return (e, t) => {
			let n = v("router-link");
			return h(), d("div", ce, [f("nav", le, [p(n, {
				to: "/app/music/artists",
				class: "artist-page__back-link"
			}, {
				default: S(() => [p(a, {
					name: "arrow-left",
					class: "artist-page__back-icon"
				}), f("span", null, y(b(R)("music.artists")), 1)]),
				_: 1
			})]), U.value ? (h(), d("div", ue, [t[1] ||= re("<div class=\"artist-skel\" data-v-56272d75><div class=\"artist-skel__art\" data-v-56272d75></div><div class=\"artist-skel__info\" data-v-56272d75><div class=\"artist-skel__name\" data-v-56272d75></div><div class=\"artist-skel__meta\" data-v-56272d75></div></div></div>", 1), f("div", de, [(h(), d(s, null, _(6, (e) => f("div", {
				key: e,
				class: "album-skel"
			}, [...t[0] ||= [
				f("div", { class: "album-skel__cover" }, null, -1),
				f("div", { class: "album-skel__title" }, null, -1),
				f("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])])) : W.value ? (h(), d("div", fe, [
				p(a, {
					name: "alert-circle",
					class: "artist-page__error-icon"
				}),
				f("p", null, y(W.value), 1),
				p(ee, {
					variant: "outline",
					size: "sm",
					"data-testid": "artist-retry",
					onClick: Q
				}, {
					default: S(() => [ie(y(b(R)("common.retry")), 1)]),
					_: 1
				})
			])) : V.value ? (h(), d(s, { key: 2 }, [f("header", C, [f("div", w, [V.value.imageUrl ? (h(), d("img", {
				key: 1,
				src: b(me)(V.value.imageUrl),
				alt: V.value.name,
				class: "artist-header__art-img"
			}, null, 8, E)) : (h(), d("svg", T, [...t[2] ||= [
				f("rect", {
					x: "10",
					y: "10",
					width: "80",
					height: "80",
					rx: "40",
					fill: "#3b2d5c"
				}, null, -1),
				f("rect", {
					x: "25",
					y: "25",
					width: "50",
					height: "50",
					rx: "25",
					fill: "#6b4d8a"
				}, null, -1),
				f("circle", {
					cx: "50",
					cy: "42",
					r: "15",
					fill: "#9b6dcc"
				}, null, -1),
				f("path", {
					d: "M30 70 Q50 55 70 70",
					stroke: "#9b6dcc",
					"stroke-width": "4",
					fill: "none",
					"stroke-linecap": "round"
				}, null, -1)
			]]))]), f("div", D, [f("h1", O, y(V.value.name), 1), f("p", k, [f("span", A, y(ve.value), 1), $.value > 0 ? (h(), d("span", j, " · " + y(ye.value), 1)) : u("", !0)])])]), f("section", {
				class: "artist-albums",
				"aria-label": b(R)("music.albums")
			}, [
				f("h2", N, y(b(R)("music.albums")), 1),
				G.value ? (h(), d("div", P, [p(a, {
					name: "alert-circle",
					class: "artist-albums__empty-icon"
				}), f("p", null, y(G.value), 1)])) : u("", !0),
				f("div", F, [H.value.length === 0 && !G.value ? (h(), d("div", I, [p(a, {
					name: "image",
					class: "artist-albums__empty-icon"
				}), f("p", null, y(b(R)("music.noAlbums")), 1)])) : (h(), d("div", L, [(h(!0), d(s, null, _(H.value, (e) => (h(), l(te, {
					key: e.id,
					album: e,
					to: ge(e)
				}, null, 8, ["album", "to"]))), 128))]))]),
				p(ne, {
					offset: J.value,
					limit: q.value,
					total: K.value,
					disabled: U.value,
					label: b(R)("music.albums"),
					controls: "music-artist-albums",
					onGo: he
				}, null, 8, [
					"offset",
					"limit",
					"total",
					"disabled",
					"label"
				])
			], 8, M)], 64)) : (h(), d("div", pe, [p(a, {
				name: "music",
				class: "artist-page__empty-icon"
			}), f("p", null, y(b(R)("music.artistNotFound")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-56272d75"]]);
export { R as default };

//# sourceMappingURL=MusicArtistPage-BEkJotwr.js.map