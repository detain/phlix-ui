import { r as e } from "./wireErrors-D3U4fL0a.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./photos-BZhy50iV.js";
import { t as i } from "./photo-GfGohAjk.js";
import { d as a, f as o, l as ee } from "./messages-DJWXoUr6.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { t as te } from "./Spinner-Z5mLjZNW.js";
import { Fragment as ne, computed as re, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as ie, onBeforeUnmount as g, onMounted as _, openBlock as v, ref as y, renderList as ae, toDisplayString as b, unref as x, watch as oe, withCtx as S, withKeys as C, withModifiers as w } from "vue";
import { useRoute as se, useRouter as T } from "vue-router";
// src/pages/PhotoAlbumPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "photo-album-page" }, D = { class: "page-header" }, O = { class: "header-content" }, k = { class: "title-section" }, A = { class: "page-title" }, j = {
	key: 0,
	class: "photo-count"
}, M = {
	key: 0,
	class: "loading-state"
}, N = {
	key: 5,
	class: "photo-grid"
}, P = ["onClick", "onKeydown"], F = { class: "photo-thumbnail" }, I = [
	"src",
	"alt",
	"onError"
], L = {
	key: 1,
	class: "photo-placeholder"
}, R = { class: "photo-info" }, z = ["title"], B = /*#__PURE__*/ o(/* @__PURE__ */ h({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(o) {
		let h = ie("phlixConfig", null), B = o, V = t(), { imgSrc: H } = n(), U = se(), W = T(), G = re(() => {
			let e = U.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), K = y(null), q = y(!1), J = y(null), Y = y(/* @__PURE__ */ new Set()), X = 0;
		async function Z() {
			if (!B.id || !G.value) return;
			let t = ++X;
			q.value = !0, J.value = null;
			try {
				let e = await r.getAlbum(V.value, B.id, G.value);
				if (t !== X) return;
				K.value = e;
			} catch (n) {
				if (t !== X) return;
				J.value = e(n, "Failed to load album", h?.locale), K.value = null;
			} finally {
				t === X && (q.value = !1);
			}
		}
		function Q(e) {
			W.push({
				path: `/app/photo/photo/${e}`,
				query: G.value ? {
					library_id: G.value,
					album_id: B.id
				} : { album_id: B.id }
			});
		}
		function ce(e) {
			Y.value.add(e);
		}
		function $() {
			W.push({
				path: "/app/photo/albums",
				query: G.value ? { library_id: G.value } : {}
			});
		}
		function le() {
			W.push({
				path: "/app/photo/slideshow",
				query: G.value ? {
					library_id: G.value,
					album: B.id
				} : { album: B.id }
			});
		}
		return _(() => {
			G.value && Z();
		}), oe([() => B.id, G], () => {
			B.id && G.value && Z();
		}), g(() => {
			X += 1;
		}), (e, t) => (v(), d("div", E, [f("header", D, [f("div", O, [
			m(s, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: S(() => [m(a, { name: "arrow-left" }), t[0] ||= p(" Back to Albums ", -1)]),
				_: 1
			}),
			f("div", k, [f("h1", A, b(K.value ? x(i)(K.value) : "Album"), 1), K.value ? (v(), d("p", j, b(K.value.photo_count) + " " + b(x(ee)(K.value.photo_count, "photo", "photos")), 1)) : u("", !0)]),
			K.value && K.value.photos.length > 0 ? (v(), l(s, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: le
			}, {
				default: S(() => [m(a, { name: "play" }), t[1] ||= p(" Slideshow ", -1)]),
				_: 1
			})) : u("", !0)
		])]), q.value ? (v(), d("div", M, [m(te, { size: "md" }), t[2] ||= f("p", null, "Loading album…", -1)])) : J.value ? (v(), l(c, {
			key: 1,
			icon: "alert-circle",
			title: J.value
		}, {
			default: S(() => [m(s, {
				variant: "solid",
				onClick: Z
			}, {
				default: S(() => [...t[3] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["title"])) : G.value ? K.value ? K.value.photos.length === 0 ? (v(), l(c, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: S(() => [...t[8] ||= [f("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (v(), d("div", N, [(v(!0), d(ne, null, ae(K.value.photos, (e) => (v(), d("button", {
			key: e.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.id),
			onKeydown: [C(w((t) => Q(e.id), ["prevent"]), ["enter"]), C(w((t) => Q(e.id), ["prevent"]), ["space"])]
		}, [f("div", F, [e.thumbnail_url && !Y.value.has(e.id) ? (v(), d("img", {
			key: 0,
			src: x(H)(e.thumbnail_url),
			alt: e.name,
			loading: "lazy",
			onError: (t) => ce(e.id)
		}, null, 40, I)) : (v(), d("div", L, [m(a, { name: "image" })]))]), f("div", R, [f("p", {
			class: "photo-name",
			title: e.name
		}, b(e.name), 9, z)])], 40, P))), 128))])) : (v(), l(c, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: S(() => [t[7] ||= f("p", null, "This album could not be found.", -1), m(s, {
				variant: "subtle",
				onClick: $
			}, {
				default: S(() => [...t[6] ||= [p("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (v(), l(c, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: S(() => [t[5] ||= f("p", null, "This album requires a library context. Please access it from the albums listing.", -1), m(s, {
				variant: "subtle",
				onClick: $
			}, {
				default: S(() => [...t[4] ||= [p("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-8b4b9b13"]]);
export { B as default };

//# sourceMappingURL=PhotoAlbumPage-BkhNjbPv.js.map