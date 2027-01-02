import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onBeforeUnmount as te, onMounted as ne, openBlock as u, ref as d, renderList as f, resolveComponent as re, toDisplayString as p, unref as m, watch as ie, withCtx as h } from "vue";
import { n as ae } from "./useMessages-jvpG1uPT.js";
import { n as oe } from "./useApiBase-BXD5Hbq6.js";
import { t as g } from "./useImageSrc-CaP_4WBe.js";
import { t as _ } from "./client-zzAxaS7L.js";
import { r as v } from "./wireErrors-B2uk8Cbg.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as se } from "./MusicAlbumCard-jUzDxtOc.js";
import { t as ce } from "./MusicPager-BSLhiHkL.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/MusicArtistPage.vue?vue&type=script&setup=true&lang.ts
var le = { class: "artist-page" }, ue = { class: "artist-page__back-nav" }, de = {
	key: 0,
	class: "artist-page__loading",
	role: "status",
	"aria-busy": "true"
}, et = { class: "artist-page__skel-albums" }, tt = {
	key: 1,
	class: "artist-page__error",
	role: "alert"
}, S = { class: "artist-header" }, C = { class: "artist-header__art" }, w = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "artist-header__art-placeholder"
}, T = ["src", "alt"], E = { class: "artist-header__info" }, D = { class: "artist-header__name" }, O = { class: "artist-header__meta" }, k = { "data-count": "albums" }, A = {
	key: 0,
	"data-count": "tracks"
}, j = ["aria-label"], M = { class: "artist-albums__title" }, N = {
	key: 0,
	class: "artist-albums__page-error",
	role: "alert"
}, P = { id: "music-artist-albums" }, F = {
	key: 0,
	class: "artist-albums__empty"
}, I = {
	key: 1,
	class: "artist-albums__grid"
}, nt = {
	key: 3,
	class: "artist-page__empty",
	role: "status"
}, L = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "MusicArtistPage",
	props: { name: {} },
	setup(c) {
		let x = c, { t: L } = ae(), R = l("phlixConfig", null), z = oe(), { imgSrc: rt } = g(), B = d(null), V = d([]), H = d(!1), U = d(null), W = d(null), G = d(0), K = d(100), q = d(0);
		function J() {
			return new _({ baseUrl: z.value });
		}
		let Y = 0;
		async function X(e, t) {
			let n = await J().listAlbums({
				artist: x.name,
				limit: 100,
				offset: e
			});
			t === Y && (V.value = n.albums, G.value = n.total, K.value = n.limit, q.value = n.offset);
		}
		async function Z() {
			if (!x.name) return;
			let e = ++Y;
			H.value = !0, U.value = null;
			try {
				let [t] = await Promise.all([J().getArtist(x.name), X(0, e)]);
				if (e !== Y) return;
				B.value = t;
			} catch (t) {
				if (e !== Y) return;
				U.value = v(t, L("music.artistNotFound"), R?.locale), B.value = null, V.value = [], G.value = 0, q.value = 0;
			} finally {
				e === Y && (H.value = !1);
			}
		}
		async function it(e) {
			if (e === q.value) return;
			let t = ++Y;
			H.value = !0, W.value = null;
			try {
				await X(e, t);
			} catch (e) {
				if (t !== Y) return;
				W.value = v(e, L("music.pageLoadFailed"), R?.locale);
			} finally {
				t === Y && (H.value = !1);
			}
		}
		ne(() => {
			Z();
		}), ie(() => x.name, () => {
			Z();
		}), te(() => {
			Y += 1;
		});
		let Q = t(() => G.value || B.value?.albumCount || 0), at = t(() => L("music.albumsTotal", {
			count: Q.value,
			total: Q.value.toLocaleString()
		})), $ = t(() => B.value?.trackCount ?? V.value.reduce((e, t) => e + (t.totalTracks ?? 0), 0)), ot = t(() => L("music.tracksTotal", {
			count: $.value,
			total: $.value.toLocaleString()
		}));
		return (t, c) => {
			let l = re("router-link");
			return u(), i("div", le, [a("nav", ue, [s(l, {
				to: "/app/music/artists",
				class: "artist-page__back-link"
			}, {
				default: h(() => [s(b, {
					name: "arrow-left",
					class: "artist-page__back-icon"
				}), a("span", null, p(m(L)("music.artists")), 1)]),
				_: 1
			})]), H.value ? (u(), i("div", de, [c[1] ||= ee("<div class=\"artist-skel\" data-v-16a01df4><div class=\"artist-skel__art\" data-v-16a01df4></div><div class=\"artist-skel__info\" data-v-16a01df4><div class=\"artist-skel__name\" data-v-16a01df4></div><div class=\"artist-skel__meta\" data-v-16a01df4></div></div></div>", 1), a("div", et, [(u(), i(e, null, f(6, (e) => a("div", {
				key: e,
				class: "album-skel"
			}, [...c[0] ||= [
				a("div", { class: "album-skel__cover" }, null, -1),
				a("div", { class: "album-skel__title" }, null, -1),
				a("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])])) : U.value ? (u(), i("div", tt, [
				s(b, {
					name: "alert-circle",
					class: "artist-page__error-icon"
				}),
				a("p", null, p(U.value), 1),
				s(y, {
					variant: "outline",
					size: "sm",
					"data-testid": "artist-retry",
					onClick: Z
				}, {
					default: h(() => [o(p(m(L)("common.retry")), 1)]),
					_: 1
				})
			])) : B.value ? (u(), i(e, { key: 2 }, [a("header", S, [a("div", C, [B.value.imageUrl ? (u(), i("img", {
				key: 1,
				src: m(rt)(B.value.imageUrl),
				alt: B.value.name,
				class: "artist-header__art-img"
			}, null, 8, T)) : (u(), i("svg", w, [...c[2] ||= [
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
			]]))]), a("div", E, [a("h1", D, p(B.value.name), 1), a("p", O, [a("span", k, p(at.value), 1), $.value > 0 ? (u(), i("span", A, " · " + p(ot.value), 1)) : r("", !0)])])]), a("section", {
				class: "artist-albums",
				"aria-label": m(L)("music.albums")
			}, [
				a("h2", M, p(m(L)("music.albums")), 1),
				W.value ? (u(), i("div", N, [s(b, {
					name: "alert-circle",
					class: "artist-albums__empty-icon"
				}), a("p", null, p(W.value), 1)])) : r("", !0),
				a("div", P, [V.value.length === 0 && !W.value ? (u(), i("div", F, [s(b, {
					name: "image",
					class: "artist-albums__empty-icon"
				}), a("p", null, p(m(L)("music.noAlbums")), 1)])) : (u(), i("div", I, [(u(!0), i(e, null, f(V.value, (e) => (u(), n(se, {
					key: e.id,
					album: e,
					to: {
						name: "music-album",
						params: { name: e.title },
						query: { artist: e.artist ?? x.name }
					}
				}, null, 8, ["album", "to"]))), 128))]))]),
				s(ce, {
					offset: q.value,
					limit: K.value,
					total: G.value,
					disabled: H.value,
					label: m(L)("music.albums"),
					controls: "music-artist-albums",
					onGo: it
				}, null, 8, [
					"offset",
					"limit",
					"total",
					"disabled",
					"label"
				])
			], 8, j)], 64)) : (u(), i("div", nt, [s(b, {
				name: "music",
				class: "artist-page__empty-icon"
			}), a("p", null, p(m(L)("music.artistNotFound")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-16a01df4"]]);
export { L as default };

//# sourceMappingURL=MusicArtistPage-BJGCvcK3.js.map