import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-CUJH-9ca.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { d as a, f as o } from "./messages-Ca6dwCDv.js";
import { t as s } from "./MusicPager-CBgjl4u8.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, onMounted as _, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, withCtx as C } from "vue";
import { RouterLink as w } from "vue-router";
// src/pages/MusicArtistsPage.vue?vue&type=script&setup=true&lang.ts
var T = { class: "artists-page" }, E = { class: "artists-page__header" }, D = { class: "artists-page__title" }, O = { class: "artists-page__description" }, k = {
	key: 0,
	class: "artists-page__count",
	"data-count": "artists",
	role: "status"
}, A = {
	key: 0,
	class: "artists-page__error",
	role: "alert"
}, j = { id: "music-artists-list" }, M = {
	key: 0,
	class: "artists-page__loading",
	role: "status",
	"aria-busy": "true"
}, N = {
	key: 1,
	class: "artists-page__error",
	role: "alert"
}, P = {
	key: 2,
	class: "artists-page__empty",
	role: "status"
}, F = {
	key: 3,
	class: "artists-page__grid"
}, I = ["href", "onClick"], L = { class: "artist-card__art" }, R = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "artist-card__placeholder"
}, z = ["src", "alt"], B = { class: "artist-card__info" }, V = { class: "artist-card__name" }, H = {
	class: "artist-card__meta",
	"data-count": "albums"
}, U = /*#__PURE__*/ o(/* @__PURE__ */ g({
	__name: "MusicArtistsPage",
	setup(o) {
		let { t: g } = e(), U = t(), { imgSrc: W } = n(), G = y([]), K = y(!1), q = y(null), J = y(0), Y = y(100), X = y(0);
		function Z() {
			return new r({ baseUrl: U.value });
		}
		async function Q(e) {
			K.value = !0, q.value = null;
			try {
				let t = await Z().listArtists({
					limit: 100,
					offset: e
				});
				G.value = t.artists, J.value = t.total, Y.value = t.limit, X.value = t.offset;
			} catch {
				q.value = G.value.length > 0 ? g("music.pageLoadFailed") : g("music.artistsNotFound");
			} finally {
				K.value = !1;
			}
		}
		_(() => {
			Q(0);
		});
		let $ = l(() => g("music.artistsTotal", { count: J.value.toLocaleString() }));
		function ee(e) {
			let t = e.albumCount ?? 0;
			return g("music.albumsTotal", { count: t.toLocaleString() });
		}
		async function te(e) {
			e !== X.value && await Q(e);
		}
		function ne(e) {
			return {
				name: "music-artist",
				params: { name: e.name }
			};
		}
		return (e, t) => (v(), f("div", T, [
			p("header", E, [
				p("h1", D, x(S(g)("music.artists")), 1),
				p("p", O, x(S(g)("music.artistsDescription")), 1),
				J.value > 0 ? (v(), f("p", k, x($.value), 1)) : d("", !0)
			]),
			q.value && G.value.length > 0 ? (v(), f("div", A, [h(a, {
				name: "alert-circle",
				class: "artists-page__error-icon"
			}), p("p", null, x(q.value), 1)])) : d("", !0),
			p("div", j, [K.value ? (v(), f("div", M, [(v(), f(c, null, b(12, (e) => p("div", {
				key: e,
				class: "artist-skel"
			}, [...t[1] ||= [
				p("div", { class: "artist-skel__art" }, null, -1),
				p("div", { class: "artist-skel__name" }, null, -1),
				p("div", { class: "artist-skel__meta" }, null, -1)
			]])), 64))])) : q.value && G.value.length === 0 ? (v(), f("div", N, [
				h(a, {
					name: "alert-circle",
					class: "artists-page__error-icon"
				}),
				p("p", null, x(q.value), 1),
				h(i, {
					variant: "outline",
					size: "sm",
					"data-testid": "artists-retry",
					onClick: t[0] ||= (e) => Q(X.value)
				}, {
					default: C(() => [m(x(S(g)("common.retry")), 1)]),
					_: 1
				})
			])) : G.value.length === 0 ? (v(), f("div", P, [h(a, {
				name: "music",
				class: "artists-page__empty-icon"
			}), p("p", null, x(S(g)("music.noArtists")), 1)])) : (v(), f("div", F, [(v(!0), f(c, null, b(G.value, (e) => (v(), u(S(w), {
				key: e.id,
				to: ne(e),
				custom: ""
			}, {
				default: C(({ href: n, navigate: r }) => [p("a", {
					href: n,
					class: "artist-card",
					onClick: r
				}, [p("div", L, [e.imageUrl ? (v(), f("img", {
					key: 1,
					src: S(W)(e.imageUrl),
					alt: e.name,
					class: "artist-card__img",
					loading: "lazy",
					decoding: "async"
				}, null, 8, z)) : (v(), f("svg", R, [...t[2] ||= [
					p("rect", {
						x: "10",
						y: "10",
						width: "80",
						height: "80",
						rx: "40",
						fill: "#3b2d5c"
					}, null, -1),
					p("rect", {
						x: "25",
						y: "25",
						width: "50",
						height: "50",
						rx: "25",
						fill: "#6b4d8a"
					}, null, -1),
					p("circle", {
						cx: "50",
						cy: "42",
						r: "15",
						fill: "#9b6dcc"
					}, null, -1),
					p("path", {
						d: "M30 70 Q50 55 70 70",
						stroke: "#9b6dcc",
						"stroke-width": "4",
						fill: "none",
						"stroke-linecap": "round"
					}, null, -1)
				]]))]), p("div", B, [p("h3", V, x(e.name), 1), p("span", H, x(ee(e)), 1)])], 8, I)]),
				_: 2
			}, 1032, ["to"]))), 128))]))]),
			h(s, {
				offset: X.value,
				limit: Y.value,
				total: J.value,
				disabled: K.value,
				label: S(g)("music.artists"),
				controls: "music-artists-list",
				onGo: te
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])
		]));
	}
}), [["__scopeId", "data-v-8f6c14f3"]]);
export { U as default };

//# sourceMappingURL=MusicArtistsPage-7gkLCQre.js.map