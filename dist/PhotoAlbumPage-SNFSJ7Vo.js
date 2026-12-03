import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as ee } from "./photos-CxgWzDVj.js";
import { t as n } from "./photo-GfGohAjk.js";
import { d as r, f as i, l as a } from "./messages-Ca6dwCDv.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as c } from "./Spinner-Ddx9twB8.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T, withKeys as E, withModifiers as D } from "vue";
import { useRoute as te, useRouter as ne } from "vue-router";
// src/pages/PhotoAlbumPage.vue?vue&type=script&setup=true&lang.ts
var O = { class: "photo-album-page" }, k = { class: "page-header" }, A = { class: "header-content" }, j = { class: "title-section" }, M = { class: "page-title" }, N = {
	key: 0,
	class: "photo-count"
}, P = {
	key: 0,
	class: "loading-state"
}, F = {
	key: 5,
	class: "photo-grid"
}, I = ["onClick", "onKeydown"], L = { class: "photo-thumbnail" }, R = [
	"src",
	"alt",
	"onError"
], z = {
	key: 1,
	class: "photo-placeholder"
}, B = { class: "photo-info" }, V = ["title"], H = /*#__PURE__*/ i(/* @__PURE__ */ _({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(i) {
		let _ = i, H = e(), { imgSrc: U } = t(), W = te(), G = ne(), K = u(() => {
			let e = W.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), q = b(null), J = b(!1), Y = b(null), X = b(/* @__PURE__ */ new Set());
		async function Z() {
			if (_.id && K.value) {
				J.value = !0, Y.value = null;
				try {
					q.value = await ee.getAlbum(H.value, _.id, K.value);
				} catch (e) {
					Y.value = e instanceof Error ? e.message : "Failed to load album", q.value = null;
				} finally {
					J.value = !1;
				}
			}
		}
		function Q(e) {
			G.push({
				path: `/app/photo/photo/${e}`,
				query: K.value ? {
					library_id: K.value,
					album_id: _.id
				} : { album_id: _.id }
			});
		}
		function re(e) {
			X.value.add(e);
		}
		function $() {
			G.push({
				path: "/app/photo/albums",
				query: K.value ? { library_id: K.value } : {}
			});
		}
		function ie() {
			G.push({
				path: "/app/photo/slideshow",
				query: K.value ? {
					library_id: K.value,
					album: _.id
				} : { album: _.id }
			});
		}
		return v(() => {
			K.value && Z();
		}), w([() => _.id, K], () => {
			_.id && K.value && Z();
		}), (e, t) => (y(), p("div", O, [m("header", k, [m("div", A, [
			g(o, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: T(() => [g(r, { name: "arrow-left" }), t[0] ||= h(" Back to Albums ", -1)]),
				_: 1
			}),
			m("div", j, [m("h1", M, S(q.value ? C(n)(q.value) : "Album"), 1), q.value ? (y(), p("p", N, S(q.value.photo_count) + " " + S(C(a)(q.value.photo_count, "photo", "photos")), 1)) : f("", !0)]),
			q.value && q.value.photos.length > 0 ? (y(), d(o, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: ie
			}, {
				default: T(() => [g(r, { name: "play" }), t[1] ||= h(" Slideshow ", -1)]),
				_: 1
			})) : f("", !0)
		])]), J.value ? (y(), p("div", P, [g(c, { size: "md" }), t[2] ||= m("p", null, "Loading album…", -1)])) : Y.value ? (y(), d(s, {
			key: 1,
			icon: "alert-circle",
			title: Y.value
		}, {
			default: T(() => [g(o, {
				variant: "solid",
				onClick: Z
			}, {
				default: T(() => [...t[3] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["title"])) : K.value ? q.value ? q.value.photos.length === 0 ? (y(), d(s, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: T(() => [...t[8] ||= [m("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (y(), p("div", F, [(y(!0), p(l, null, x(q.value.photos, (e) => (y(), p("button", {
			key: e.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.id),
			onKeydown: [E(D((t) => Q(e.id), ["prevent"]), ["enter"]), E(D((t) => Q(e.id), ["prevent"]), ["space"])]
		}, [m("div", L, [e.thumbnail_url && !X.value.has(e.id) ? (y(), p("img", {
			key: 0,
			src: C(U)(e.thumbnail_url),
			alt: e.name,
			loading: "lazy",
			onError: (t) => re(e.id)
		}, null, 40, R)) : (y(), p("div", z, [g(r, { name: "image" })]))]), m("div", B, [m("p", {
			class: "photo-name",
			title: e.name
		}, S(e.name), 9, V)])], 40, I))), 128))])) : (y(), d(s, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: T(() => [t[7] ||= m("p", null, "This album could not be found.", -1), g(o, {
				variant: "subtle",
				onClick: $
			}, {
				default: T(() => [...t[6] ||= [h("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (y(), d(s, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: T(() => [t[5] ||= m("p", null, "This album requires a library context. Please access it from the albums listing.", -1), g(o, {
				variant: "subtle",
				onClick: $
			}, {
				default: T(() => [...t[4] ||= [h("Go to Albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-0dd22d70"]]);
export { H as default };

//# sourceMappingURL=PhotoAlbumPage-SNFSJ7Vo.js.map