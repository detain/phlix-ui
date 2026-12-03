import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-Db4TOGSK.js";
import { t as r } from "./photo-GfGohAjk.js";
import { d as i, f as a, l as o } from "./messages-Ca6dwCDv.js";
import { t as s } from "./Button-Cw7aBDq5.js";
import { t as c } from "./EmptyState-Cz57Fqfn.js";
import { t as ee } from "./Spinner-Ddx9twB8.js";
import { Fragment as l, computed as te, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, onBeforeUnmount as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T, withKeys as E, withModifiers as D } from "vue";
import { useRoute as ne, useRouter as re } from "vue-router";
// src/pages/PhotoAlbumPage.vue?vue&type=script&setup=true&lang.ts
var ie = { class: "photo-album-page" }, O = { class: "page-header" }, k = { class: "header-content" }, A = { class: "title-section" }, j = { class: "page-title" }, M = {
	key: 0,
	class: "photo-count"
}, N = {
	key: 0,
	class: "loading-state"
}, P = {
	key: 5,
	class: "photo-grid"
}, F = ["onClick", "onKeydown"], I = { class: "photo-thumbnail" }, L = [
	"src",
	"alt",
	"onError"
], R = {
	key: 1,
	class: "photo-placeholder"
}, z = { class: "photo-info" }, B = ["title"], V = /*#__PURE__*/ a(/* @__PURE__ */ g({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(a) {
		let g = a, V = e(), { imgSrc: H } = t(), U = ne(), W = re(), G = te(() => {
			let e = U.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), K = b(null), q = b(!1), J = b(null), Y = b(/* @__PURE__ */ new Set()), X = 0;
		async function Z() {
			if (!g.id || !G.value) return;
			let e = ++X;
			q.value = !0, J.value = null;
			try {
				let t = await n.getAlbum(V.value, g.id, G.value);
				if (e !== X) return;
				K.value = t;
			} catch (t) {
				if (e !== X) return;
				J.value = t instanceof Error ? t.message : "Failed to load album", K.value = null;
			} finally {
				e === X && (q.value = !1);
			}
		}
		function Q(e) {
			W.push({
				path: `/app/photo/photo/${e}`,
				query: G.value ? {
					library_id: G.value,
					album_id: g.id
				} : { album_id: g.id }
			});
		}
		function ae(e) {
			Y.value.add(e);
		}
		function $() {
			W.push({
				path: "/app/photo/albums",
				query: G.value ? { library_id: G.value } : {}
			});
		}
		function oe() {
			W.push({
				path: "/app/photo/slideshow",
				query: G.value ? {
					library_id: G.value,
					album: g.id
				} : { album: g.id }
			});
		}
		return v(() => {
			G.value && Z();
		}), w([() => g.id, G], () => {
			g.id && G.value && Z();
		}), _(() => {
			X += 1;
		}), (e, t) => (y(), f("div", ie, [p("header", O, [p("div", k, [
			h(s, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: T(() => [h(i, { name: "arrow-left" }), t[0] ||= m(" Back to Albums ", -1)]),
				_: 1
			}),
			p("div", A, [p("h1", j, S(K.value ? C(r)(K.value) : "Album"), 1), K.value ? (y(), f("p", M, S(K.value.photo_count) + " " + S(C(o)(K.value.photo_count, "photo", "photos")), 1)) : d("", !0)]),
			K.value && K.value.photos.length > 0 ? (y(), u(s, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: oe
			}, {
				default: T(() => [h(i, { name: "play" }), t[1] ||= m(" Slideshow ", -1)]),
				_: 1
			})) : d("", !0)
		])]), q.value ? (y(), f("div", N, [h(ee, { size: "md" }), t[2] ||= p("p", null, "Loading album…", -1)])) : J.value ? (y(), u(c, {
			key: 1,
			icon: "alert-circle",
			title: J.value
		}, {
			default: T(() => [h(s, {
				variant: "solid",
				onClick: Z
			}, {
				default: T(() => [...t[3] ||= [m("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["title"])) : G.value ? K.value ? K.value.photos.length === 0 ? (y(), u(c, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: T(() => [...t[8] ||= [p("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (y(), f("div", P, [(y(!0), f(l, null, x(K.value.photos, (e) => (y(), f("button", {
			key: e.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.id),
			onKeydown: [E(D((t) => Q(e.id), ["prevent"]), ["enter"]), E(D((t) => Q(e.id), ["prevent"]), ["space"])]
		}, [p("div", I, [e.thumbnail_url && !Y.value.has(e.id) ? (y(), f("img", {
			key: 0,
			src: C(H)(e.thumbnail_url),
			alt: e.name,
			loading: "lazy",
			onError: (t) => ae(e.id)
		}, null, 40, L)) : (y(), f("div", R, [h(i, { name: "image" })]))]), p("div", z, [p("p", {
			class: "photo-name",
			title: e.name
		}, S(e.name), 9, B)])], 40, F))), 128))])) : (y(), u(c, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: T(() => [t[7] ||= p("p", null, "This album could not be found.", -1), h(s, {
				variant: "subtle",
				onClick: $
			}, {
				default: T(() => [...t[6] ||= [m("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (y(), u(c, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: T(() => [t[5] ||= p("p", null, "This album requires a library context. Please access it from the albums listing.", -1), h(s, {
				variant: "subtle",
				onClick: $
			}, {
				default: T(() => [...t[4] ||= [m("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-e0c4789c"]]);
export { V as default };

//# sourceMappingURL=PhotoAlbumPage-DuLbJ2X-.js.map