import { n as e } from "./useMessages-Cv_c630o.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-Bt3HbM1L.js";
import { r as i } from "./wireErrors-Bk26I41o.js";
import { t as a } from "./Button-CwZhd4pO.js";
import { d as o, f as s } from "./messages-otwvvF1J.js";
import { t as c } from "./MusicPager-DPxV-Dwk.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, withCtx as T } from "vue";
import { RouterLink as E } from "vue-router";
// src/pages/MusicArtistsPage.vue?vue&type=script&setup=true&lang.ts
var ee = { class: "artists-page" }, D = { class: "artists-page__header" }, O = { class: "artists-page__title" }, k = { class: "artists-page__description" }, A = {
	key: 0,
	class: "artists-page__count",
	"data-count": "artists",
	role: "status"
}, j = {
	key: 0,
	class: "artists-page__error",
	role: "alert"
}, M = { id: "music-artists-list" }, N = {
	key: 0,
	class: "artists-page__loading",
	role: "status",
	"aria-busy": "true"
}, P = {
	key: 1,
	class: "artists-page__error",
	role: "alert"
}, F = {
	key: 2,
	class: "artists-page__empty",
	role: "status"
}, I = {
	key: 3,
	class: "artists-page__grid"
}, L = ["href", "onClick"], R = { class: "artist-card__art" }, z = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "artist-card__placeholder"
}, B = ["src", "alt"], V = { class: "artist-card__info" }, te = { class: "artist-card__name" }, H = {
	class: "artist-card__meta",
	"data-count": "albums"
}, U = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "MusicArtistsPage",
	setup(s) {
		let { t: _ } = e(), U = v("phlixConfig", null), W = t(), { imgSrc: G } = n(), K = x([]), q = x(!1), J = x(null), Y = x(0), X = x(100), Z = x(0);
		function Q() {
			return new r({ baseUrl: W.value });
		}
		async function $(e) {
			q.value = !0, J.value = null;
			try {
				let t = await Q().listArtists({
					limit: 100,
					offset: e
				});
				K.value = t.artists, Y.value = t.total, X.value = t.limit, Z.value = t.offset;
			} catch (e) {
				J.value = K.value.length > 0 ? i(e, _("music.pageLoadFailed"), U?.locale) : i(e, _("music.artistsNotFound"), U?.locale);
			} finally {
				q.value = !1;
			}
		}
		y(() => {
			$(0);
		});
		let ne = u(() => _("music.artistsTotal", {
			count: Y.value,
			total: Y.value.toLocaleString()
		}));
		function re(e) {
			let t = e.albumCount ?? 0;
			return _("music.albumsTotal", {
				count: t,
				total: t.toLocaleString()
			});
		}
		async function ie(e) {
			e !== Z.value && await $(e);
		}
		function ae(e) {
			return {
				name: "music-artist",
				params: { name: e.name }
			};
		}
		return (e, t) => (b(), p("div", ee, [
			m("header", D, [
				m("h1", O, C(w(_)("music.artists")), 1),
				m("p", k, C(w(_)("music.artistsDescription")), 1),
				Y.value > 0 ? (b(), p("p", A, C(ne.value), 1)) : f("", !0)
			]),
			J.value && K.value.length > 0 ? (b(), p("div", j, [g(o, {
				name: "alert-circle",
				class: "artists-page__error-icon"
			}), m("p", null, C(J.value), 1)])) : f("", !0),
			m("div", M, [q.value ? (b(), p("div", N, [(b(), p(l, null, S(12, (e) => m("div", {
				key: e,
				class: "artist-skel"
			}, [...t[1] ||= [
				m("div", { class: "artist-skel__art" }, null, -1),
				m("div", { class: "artist-skel__name" }, null, -1),
				m("div", { class: "artist-skel__meta" }, null, -1)
			]])), 64))])) : J.value && K.value.length === 0 ? (b(), p("div", P, [
				g(o, {
					name: "alert-circle",
					class: "artists-page__error-icon"
				}),
				m("p", null, C(J.value), 1),
				g(a, {
					variant: "outline",
					size: "sm",
					"data-testid": "artists-retry",
					onClick: t[0] ||= (e) => $(Z.value)
				}, {
					default: T(() => [h(C(w(_)("common.retry")), 1)]),
					_: 1
				})
			])) : K.value.length === 0 ? (b(), p("div", F, [g(o, {
				name: "music",
				class: "artists-page__empty-icon"
			}), m("p", null, C(w(_)("music.noArtists")), 1)])) : (b(), p("div", I, [(b(!0), p(l, null, S(K.value, (e) => (b(), d(w(E), {
				key: e.id,
				to: ae(e),
				custom: ""
			}, {
				default: T(({ href: n, navigate: r }) => [m("a", {
					href: n,
					class: "artist-card",
					onClick: r
				}, [m("div", R, [e.imageUrl ? (b(), p("img", {
					key: 1,
					src: w(G)(e.imageUrl),
					alt: e.name,
					class: "artist-card__img",
					loading: "lazy",
					decoding: "async"
				}, null, 8, B)) : (b(), p("svg", z, [...t[2] ||= [
					m("rect", {
						x: "10",
						y: "10",
						width: "80",
						height: "80",
						rx: "40",
						fill: "#3b2d5c"
					}, null, -1),
					m("rect", {
						x: "25",
						y: "25",
						width: "50",
						height: "50",
						rx: "25",
						fill: "#6b4d8a"
					}, null, -1),
					m("circle", {
						cx: "50",
						cy: "42",
						r: "15",
						fill: "#9b6dcc"
					}, null, -1),
					m("path", {
						d: "M30 70 Q50 55 70 70",
						stroke: "#9b6dcc",
						"stroke-width": "4",
						fill: "none",
						"stroke-linecap": "round"
					}, null, -1)
				]]))]), m("div", V, [m("h3", te, C(e.name), 1), m("span", H, C(re(e)), 1)])], 8, L)]),
				_: 2
			}, 1032, ["to"]))), 128))]))]),
			g(c, {
				offset: Z.value,
				limit: X.value,
				total: Y.value,
				disabled: q.value,
				label: w(_)("music.artists"),
				controls: "music-artists-list",
				onGo: ie
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])
		]));
	}
}), [["__scopeId", "data-v-c19f58ad"]]);
export { U as default };

//# sourceMappingURL=MusicArtistsPage-Bm4-Vurj.js.map