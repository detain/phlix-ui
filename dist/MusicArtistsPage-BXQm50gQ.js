import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { RouterLink as _ } from "vue-router";
import { n as v } from "./useMessages-jvpG1uPT.js";
import { n as ee } from "./useApiBase-BXD5Hbq6.js";
import { t as y } from "./useImageSrc-CaP_4WBe.js";
import { t as b } from "./client-zzAxaS7L.js";
import { r as x } from "./wireErrors-B2uk8Cbg.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Icon-CW9FfPUX.js";
import { t as w } from "./MusicPager-azsJkKn3.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/MusicArtistsPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "artists-page" }, D = { class: "artists-page__header" }, O = { class: "artists-page__title" }, k = { class: "artists-page__description" }, A = {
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
}, B = ["src", "alt"], V = { class: "artist-card__info" }, H = { class: "artist-card__name" }, U = {
	class: "artist-card__meta",
	"data-count": "albums"
}, W = /*#__PURE__*/ T(/* @__PURE__ */ c({
	__name: "MusicArtistsPage",
	setup(c) {
		let { t: T } = v(), W = l("phlixConfig", null), G = ee(), { imgSrc: K } = y(), q = f([]), J = f(!1), Y = f(null), X = f(0), Z = f(100), Q = f(0);
		function te() {
			return new b({ baseUrl: G.value });
		}
		async function $(e) {
			J.value = !0, Y.value = null;
			try {
				let t = await te().listArtists({
					limit: 100,
					offset: e
				});
				q.value = t.artists, X.value = t.total, Z.value = t.limit, Q.value = t.offset;
			} catch (e) {
				Y.value = q.value.length > 0 ? x(e, T("music.pageLoadFailed"), W?.locale) : x(e, T("music.artistsNotFound"), W?.locale);
			} finally {
				J.value = !1;
			}
		}
		u(() => {
			$(0);
		});
		let ne = t(() => T("music.artistsTotal", {
			count: X.value,
			total: X.value.toLocaleString()
		}));
		async function re(e) {
			e !== Q.value && await $(e);
		}
		return (t, c) => (d(), i("div", E, [
			a("header", D, [
				a("h1", O, m(h(T)("music.artists")), 1),
				a("p", k, m(h(T)("music.artistsDescription")), 1),
				X.value > 0 ? (d(), i("p", A, m(ne.value), 1)) : r("", !0)
			]),
			Y.value && q.value.length > 0 ? (d(), i("div", j, [s(C, {
				name: "alert-circle",
				class: "artists-page__error-icon"
			}), a("p", null, m(Y.value), 1)])) : r("", !0),
			a("div", M, [J.value ? (d(), i("div", N, [(d(), i(e, null, p(12, (e) => a("div", {
				key: e,
				class: "artist-skel"
			}, [...c[1] ||= [
				a("div", { class: "artist-skel__art" }, null, -1),
				a("div", { class: "artist-skel__name" }, null, -1),
				a("div", { class: "artist-skel__meta" }, null, -1)
			]])), 64))])) : Y.value && q.value.length === 0 ? (d(), i("div", P, [
				s(C, {
					name: "alert-circle",
					class: "artists-page__error-icon"
				}),
				a("p", null, m(Y.value), 1),
				s(S, {
					variant: "outline",
					size: "sm",
					"data-testid": "artists-retry",
					onClick: c[0] ||= (e) => $(Q.value)
				}, {
					default: g(() => [o(m(h(T)("common.retry")), 1)]),
					_: 1
				})
			])) : q.value.length === 0 ? (d(), i("div", F, [s(C, {
				name: "music",
				class: "artists-page__empty-icon"
			}), a("p", null, m(h(T)("music.noArtists")), 1)])) : (d(), i("div", I, [(d(!0), i(e, null, p(q.value, (e) => (d(), n(h(_), {
				key: e.id,
				to: function(e) {
					return {
						name: "music-artist",
						params: { name: e.name }
					};
				}(e),
				custom: ""
			}, {
				default: g(({ href: t, navigate: n }) => [a("a", {
					href: t,
					class: "artist-card",
					onClick: n
				}, [a("div", R, [e.imageUrl ? (d(), i("img", {
					key: 1,
					src: h(K)(e.imageUrl),
					alt: e.name,
					class: "artist-card__img",
					loading: "lazy",
					decoding: "async"
				}, null, 8, B)) : (d(), i("svg", z, [...c[2] ||= [
					a("rect", {
						x: "10",
						y: "10",
						width: "80",
						height: "80",
						rx: "40",
						fill: "#3b2d5c"
					}, null, -1),
					a("rect", {
						x: "25",
						y: "25",
						width: "50",
						height: "50",
						rx: "25",
						fill: "#6b4d8a"
					}, null, -1),
					a("circle", {
						cx: "50",
						cy: "42",
						r: "15",
						fill: "#9b6dcc"
					}, null, -1),
					a("path", {
						d: "M30 70 Q50 55 70 70",
						stroke: "#9b6dcc",
						"stroke-width": "4",
						fill: "none",
						"stroke-linecap": "round"
					}, null, -1)
				]]))]), a("div", V, [a("h3", H, m(e.name), 1), a("span", U, m(function(e) {
					let t = e.albumCount ?? 0;
					return T("music.albumsTotal", {
						count: t,
						total: t.toLocaleString()
					});
				}(e)), 1)])], 8, L)]),
				_: 2
			}, 1032, ["to"]))), 128))]))]),
			s(w, {
				offset: Q.value,
				limit: Z.value,
				total: X.value,
				disabled: J.value,
				label: h(T)("music.artists"),
				controls: "music-artists-list",
				onGo: re
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])
		]));
	}
}), [["__scopeId", "data-v-730cd4e0"]]);
export { W as default };

//# sourceMappingURL=MusicArtistsPage-BXQm50gQ.js.map