import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as ee } from "./client-CUJH-9ca.js";
import { t as r } from "./Button-Cw7aBDq5.js";
import { t as i } from "./MusicAlbumCard-CoDfGPi8.js";
import { t as te } from "./MusicPager-CBgjl4u8.js";
import { d as a, f as o } from "./messages-Ca6dwCDv.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createStaticVNode as ne, createTextVNode as re, createVNode as p, defineComponent as m, onBeforeUnmount as h, onMounted as g, openBlock as _, ref as v, renderList as y, resolveComponent as ie, toDisplayString as b, unref as x, watch as ae, withCtx as S } from "vue";
// src/pages/MusicArtistPage.vue?vue&type=script&setup=true&lang.ts
var oe = { class: "artist-page" }, se = { class: "artist-page__back-nav" }, ce = {
	key: 0,
	class: "artist-page__loading",
	role: "status",
	"aria-busy": "true"
}, le = { class: "artist-page__skel-albums" }, ue = {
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
}, de = {
	key: 3,
	class: "artist-page__empty",
	role: "status"
}, R = /*#__PURE__*/ o(/* @__PURE__ */ m({
	__name: "MusicArtistPage",
	props: { name: {} },
	setup(o) {
		let m = o, { t: R } = e(), z = t(), { imgSrc: B } = n(), V = v(null), H = v([]), U = v(!1), W = v(null), G = v(null), K = v(0), q = v(100), J = v(0);
		function Y() {
			return new ee({ baseUrl: z.value });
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
			} catch {
				if (e !== X) return;
				W.value = R("music.artistNotFound"), V.value = null, H.value = [], K.value = 0, J.value = 0;
			} finally {
				e === X && (U.value = !1);
			}
		}
		async function fe(e) {
			if (e === J.value) return;
			let t = ++X;
			U.value = !0, G.value = null;
			try {
				await Z(e, t);
			} catch {
				if (t !== X) return;
				G.value = R("music.pageLoadFailed");
			} finally {
				t === X && (U.value = !1);
			}
		}
		g(() => {
			Q();
		}), ae(() => m.name, () => {
			Q();
		}), h(() => {
			X += 1;
		});
		function pe(e) {
			return {
				name: "music-album",
				params: { name: e.title },
				query: { artist: e.artist ?? m.name }
			};
		}
		let me = c(() => K.value || V.value?.albumCount || 0), he = c(() => R("music.albumsTotal", { count: me.value.toLocaleString() })), $ = c(() => V.value?.trackCount ?? H.value.reduce((e, t) => e + (t.totalTracks ?? 0), 0)), ge = c(() => R("music.tracksTotal", { count: $.value.toLocaleString() }));
		return (e, t) => {
			let n = ie("router-link");
			return _(), d("div", oe, [f("nav", se, [p(n, {
				to: "/app/music/artists",
				class: "artist-page__back-link"
			}, {
				default: S(() => [p(a, {
					name: "arrow-left",
					class: "artist-page__back-icon"
				}), f("span", null, b(x(R)("music.artists")), 1)]),
				_: 1
			})]), U.value ? (_(), d("div", ce, [t[1] ||= ne("<div class=\"artist-skel\" data-v-37641784><div class=\"artist-skel__art\" data-v-37641784></div><div class=\"artist-skel__info\" data-v-37641784><div class=\"artist-skel__name\" data-v-37641784></div><div class=\"artist-skel__meta\" data-v-37641784></div></div></div>", 1), f("div", le, [(_(), d(s, null, y(6, (e) => f("div", {
				key: e,
				class: "album-skel"
			}, [...t[0] ||= [
				f("div", { class: "album-skel__cover" }, null, -1),
				f("div", { class: "album-skel__title" }, null, -1),
				f("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])])) : W.value ? (_(), d("div", ue, [
				p(a, {
					name: "alert-circle",
					class: "artist-page__error-icon"
				}),
				f("p", null, b(W.value), 1),
				p(r, {
					variant: "outline",
					size: "sm",
					"data-testid": "artist-retry",
					onClick: Q
				}, {
					default: S(() => [re(b(x(R)("common.retry")), 1)]),
					_: 1
				})
			])) : V.value ? (_(), d(s, { key: 2 }, [f("header", C, [f("div", w, [V.value.imageUrl ? (_(), d("img", {
				key: 1,
				src: x(B)(V.value.imageUrl),
				alt: V.value.name,
				class: "artist-header__art-img"
			}, null, 8, E)) : (_(), d("svg", T, [...t[2] ||= [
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
			]]))]), f("div", D, [f("h1", O, b(V.value.name), 1), f("p", k, [f("span", A, b(he.value), 1), $.value > 0 ? (_(), d("span", j, " · " + b(ge.value), 1)) : u("", !0)])])]), f("section", {
				class: "artist-albums",
				"aria-label": x(R)("music.albums")
			}, [
				f("h2", N, b(x(R)("music.albums")), 1),
				G.value ? (_(), d("div", P, [p(a, {
					name: "alert-circle",
					class: "artist-albums__empty-icon"
				}), f("p", null, b(G.value), 1)])) : u("", !0),
				f("div", F, [H.value.length === 0 && !G.value ? (_(), d("div", I, [p(a, {
					name: "image",
					class: "artist-albums__empty-icon"
				}), f("p", null, b(x(R)("music.noAlbums")), 1)])) : (_(), d("div", L, [(_(!0), d(s, null, y(H.value, (e) => (_(), l(i, {
					key: e.id,
					album: e,
					to: pe(e)
				}, null, 8, ["album", "to"]))), 128))]))]),
				p(te, {
					offset: J.value,
					limit: q.value,
					total: K.value,
					disabled: U.value,
					label: x(R)("music.albums"),
					controls: "music-artist-albums",
					onGo: fe
				}, null, 8, [
					"offset",
					"limit",
					"total",
					"disabled",
					"label"
				])
			], 8, M)], 64)) : (_(), d("div", de, [p(a, {
				name: "music",
				class: "artist-page__empty-icon"
			}), f("p", null, b(x(R)("music.artistNotFound")), 1)]))]);
		};
	}
}), [["__scopeId", "data-v-37641784"]]);
export { R as default };

//# sourceMappingURL=MusicArtistPage-uyDS3Kbv.js.map