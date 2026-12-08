import { n as e } from "./useMessages-YyT0f4xD.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as ee } from "./client-CK5-Gw7N.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { t as te } from "./Button-vXcAhJq4.js";
import { t as ne } from "./MusicAlbumCard-BqUojsVL.js";
import { t as re } from "./MusicPager-CGspkrBs.js";
import { d as i, f as a } from "./messages-CJrHtZON.js";
import { Fragment as o, computed as s, createBlock as ie, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createStaticVNode as ae, createTextVNode as oe, createVNode as d, defineComponent as f, inject as se, onBeforeUnmount as ce, onMounted as le, openBlock as p, ref as m, renderList as h, resolveComponent as g, toDisplayString as _, unref as v, watch as y, withCtx as b } from "vue";
// src/pages/MusicArtistPage.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "artist-page" }, de = { class: "artist-page__back-nav" }, fe = {
	key: 0,
	class: "artist-page__loading",
	role: "status",
	"aria-busy": "true"
}, pe = { class: "artist-page__skel-albums" }, me = {
	key: 1,
	class: "artist-page__error",
	role: "alert"
}, x = { class: "artist-header" }, S = { class: "artist-header__art" }, C = {
	key: 0,
	viewBox: "0 0 100 100",
	class: "artist-header__art-placeholder"
}, w = ["src", "alt"], T = { class: "artist-header__info" }, E = { class: "artist-header__name" }, D = { class: "artist-header__meta" }, O = { "data-count": "albums" }, k = {
	key: 0,
	"data-count": "tracks"
}, A = ["aria-label"], j = { class: "artist-albums__title" }, M = {
	key: 0,
	class: "artist-albums__page-error",
	role: "alert"
}, N = { id: "music-artist-albums" }, P = {
	key: 0,
	class: "artist-albums__empty"
}, F = {
	key: 1,
	class: "artist-albums__grid"
}, I = {
	key: 3,
	class: "artist-page__empty",
	role: "status"
}, L = /*#__PURE__*/ a(/* @__PURE__ */ f({
	__name: "MusicArtistPage",
	props: { name: {} },
	setup(a) {
		let f = a, { t: L } = e(), R = se("phlixConfig", null), z = t(), { imgSrc: he } = n(), B = m(null), V = m([]), H = m(!1), U = m(null), W = m(null), G = m(0), K = m(100), q = m(0);
		function J() {
			return new ee({ baseUrl: z.value });
		}
		let Y = 0;
		async function X(e, t) {
			let n = await J().listAlbums({
				artist: f.name,
				limit: 100,
				offset: e
			});
			t === Y && (V.value = n.albums, G.value = n.total, K.value = n.limit, q.value = n.offset);
		}
		async function Z() {
			if (!f.name) return;
			let e = ++Y;
			H.value = !0, U.value = null;
			try {
				let [t] = await Promise.all([J().getArtist(f.name), X(0, e)]);
				if (e !== Y) return;
				B.value = t;
			} catch (t) {
				if (e !== Y) return;
				U.value = r(t, L("music.artistNotFound"), R?.locale), B.value = null, V.value = [], G.value = 0, q.value = 0;
			} finally {
				e === Y && (H.value = !1);
			}
		}
		async function ge(e) {
			if (e === q.value) return;
			let t = ++Y;
			H.value = !0, W.value = null;
			try {
				await X(e, t);
			} catch (e) {
				if (t !== Y) return;
				W.value = r(e, L("music.pageLoadFailed"), R?.locale);
			} finally {
				t === Y && (H.value = !1);
			}
		}
		le(() => {
			Z();
		}), y(() => f.name, () => {
			Z();
		}), ce(() => {
			Y += 1;
		});
		function _e(e) {
			return {
				name: "music-album",
				params: { name: e.title },
				query: { artist: e.artist ?? f.name }
			};
		}
		let Q = s(() => G.value || B.value?.albumCount || 0), ve = s(() => L("music.albumsTotal", {
			count: Q.value,
			total: Q.value.toLocaleString()
		})), $ = s(() => B.value?.trackCount ?? V.value.reduce((e, t) => e + (t.totalTracks ?? 0), 0)), ye = s(() => L("music.tracksTotal", {
			count: $.value,
			total: $.value.toLocaleString()
		}));
		return (e, t) => {
			let n = g("router-link");
			return p(), l("div", ue, [u("nav", de, [d(n, {
				to: "/app/music/artists",
				class: "artist-page__back-link"
			}, {
				default: b(() => [d(i, {
					name: "arrow-left",
					class: "artist-page__back-icon"
				}), u("span", null, _(v(L)("music.artists")), 1)]),
				_: 1
			})]), H.value ? (p(), l("div", fe, [t[1] ||= ae("<div class=\"artist-skel\" data-v-389979a0><div class=\"artist-skel__art\" data-v-389979a0></div><div class=\"artist-skel__info\" data-v-389979a0><div class=\"artist-skel__name\" data-v-389979a0></div><div class=\"artist-skel__meta\" data-v-389979a0></div></div></div>", 1), u("div", pe, [(p(), l(o, null, h(6, (e) => u("div", {
				key: e,
				class: "album-skel"
			}, [...t[0] ||= [
				u("div", { class: "album-skel__cover" }, null, -1),
				u("div", { class: "album-skel__title" }, null, -1),
				u("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])])) : U.value ? (p(), l("div", me, [
				d(i, {
					name: "alert-circle",
					class: "artist-page__error-icon"
				}),
				u("p", null, _(U.value), 1),
				d(te, {
					variant: "outline",
					size: "sm",
					"data-testid": "artist-retry",
					onClick: Z
				}, {
					default: b(() => [oe(_(v(L)("common.retry")), 1)]),
					_: 1
				})
			])) : B.value ? (p(), l(o, { key: 2 }, [u("header", x, [u("div", S, [B.value.imageUrl ? (p(), l("img", {
				key: 1,
				src: v(he)(B.value.imageUrl),
				alt: B.value.name,
				class: "artist-header__art-img"
			}, null, 8, w)) : (p(), l("svg", C, [...t[2] ||= [
				u("rect", {
					x: "10",
					y: "10",
					width: "80",
					height: "80",
					rx: "40",
					fill: "#3b2d5c"
				}, null, -1),
				u("rect", {
					x: "25",
					y: "25",
					width: "50",
					height: "50",
					rx: "25",
					fill: "#6b4d8a"
				}, null, -1),
				u("circle", {
					cx: "50",
					cy: "42",
					r: "15",
					fill: "#9b6dcc"
				}, null, -1),
				u("path", {
					d: "M30 70 Q50 55 70 70",
					stroke: "#9b6dcc",
					"stroke-width": "4",
					fill: "none",
					"stroke-linecap": "round"
				}, null, -1)
			]]))]), u("div", T, [u("h1", E, _(B.value.name), 1), u("p", D, [u("span", O, _(ve.value), 1), $.value > 0 ? (p(), l("span", k, " · " + _(ye.value), 1)) : c("", !0)])])]), u("section", {
				class: "artist-albums",
				"aria-label": v(L)("music.albums")
			}, [
				u("h2", j, _(v(L)("music.albums")), 1),
				W.value ? (p(), l("div", M, [d(i, {
					name: "alert-circle",
					class: "artist-albums__empty-icon"
				}), u("p", null, _(W.value), 1)])) : c("", !0),
				u("div", N, [V.value.length === 0 && !W.value ? (p(), l("div", P, [d(i, {
					name: "image",
					class: "artist-albums__empty-icon"
				}), u("p", null, _(v(L)("music.noAlbums")), 1)])) : (p(), l("div", F, [(p(!0), l(o, null, h(V.value, (e) => (p(), ie(ne, {
					key: e.id,
					album: e,
					to: _e(e)
				}, null, 8, ["album", "to"]))), 128))]))]),
				d(re, {
					offset: q.value,
					limit: K.value,
					total: G.value,
					disabled: H.value,
					label: v(L)("music.albums"),
					controls: "music-artist-albums",
					onGo: ge
				}, null, 8, [
					"offset",
					"limit",
					"total",
					"disabled",
					"label"
				])
			], 8, A)], 64)) : (p(), l("div", I, [d(i, {
				name: "music",
				class: "artist-page__empty-icon"
			}), u("p", null, _(v(L)("music.artistNotFound")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-389979a0"]]);
export { L as default };

//# sourceMappingURL=MusicArtistPage-DlOr5NB_.js.map