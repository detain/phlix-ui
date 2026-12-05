import { r as e } from "./wireErrors-DOtiuZUq.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as ee } from "./photos-CivxO1px.js";
import { t as r } from "./photo-GfGohAjk.js";
import { d as i, f as a, l as te } from "./messages-CJrHtZON.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./EmptyState-BkTKUlNZ.js";
import { t as ne } from "./Spinner-Dlurm9HU.js";
import { t as c } from "./focusable-D38xI3He.js";
import { Fragment as re, computed as ie, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as ae, onBeforeUnmount as oe, onMounted as g, openBlock as _, ref as v, renderList as se, toDisplayString as y, unref as b, watch as ce, withCtx as x, withDirectives as S, withKeys as C, withModifiers as w } from "vue";
import { useRoute as le, useRouter as T } from "vue-router";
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
}, R = { class: "photo-info" }, z = ["title"], B = /*#__PURE__*/ a(/* @__PURE__ */ h({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(a) {
		let h = ae("phlixConfig", null), B = a, V = t(), { imgSrc: H } = n(), U = le(), W = T(), G = ie(() => {
			let e = U.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), K = v(null), q = v(!1), J = v(null), Y = v(/* @__PURE__ */ new Set()), X = 0;
		async function Z() {
			if (!B.id || !G.value) return;
			let t = ++X;
			q.value = !0, J.value = null;
			try {
				let e = await ee.getAlbum(V.value, B.id, G.value);
				if (t !== X) return;
				K.value = e;
			} catch (n) {
				if (t !== X) return;
				J.value = e(n, "Couldn’t load album", h?.locale), K.value = null;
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
		function ue(e) {
			Y.value.add(e);
		}
		function $() {
			W.push({
				path: "/app/photo/albums",
				query: G.value ? { library_id: G.value } : {}
			});
		}
		function de() {
			W.push({
				path: "/app/photo/slideshow",
				query: G.value ? {
					library_id: G.value,
					album: B.id
				} : { album: B.id }
			});
		}
		return g(() => {
			G.value && Z();
		}), ce([() => B.id, G], () => {
			B.id && G.value && Z();
		}), oe(() => {
			X += 1;
		}), (e, t) => (_(), d("div", E, [f("header", D, [f("div", O, [
			S((_(), l(o, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: x(() => [m(i, { name: "arrow-left" }), t[0] ||= p(" Back to albums ", -1)]),
				_: 1
			})), [[b(c), {
				group: "actions",
				order: 0
			}]]),
			f("div", k, [f("h1", A, y(K.value ? b(r)(K.value) : "Album"), 1), K.value ? (_(), d("p", j, y(K.value.photo_count) + " " + y(b(te)(K.value.photo_count, "photo", "photos")), 1)) : u("", !0)]),
			K.value && K.value.photos.length > 0 ? S((_(), l(o, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: de
			}, {
				default: x(() => [m(i, { name: "play" }), t[1] ||= p(" Slideshow ", -1)]),
				_: 1
			})), [[b(c), {
				group: "actions",
				order: 1
			}]]) : u("", !0)
		])]), q.value ? (_(), d("div", M, [m(ne, { size: "md" }), t[2] ||= f("p", null, "Loading album…", -1)])) : J.value ? (_(), l(s, {
			key: 1,
			icon: "alert-circle",
			title: J.value
		}, {
			default: x(() => [m(o, {
				variant: "solid",
				onClick: Z
			}, {
				default: x(() => [...t[3] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["title"])) : G.value ? K.value ? K.value.photos.length === 0 ? (_(), l(s, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: x(() => [...t[8] ||= [f("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (_(), d("div", N, [(_(!0), d(re, null, se(K.value.photos, (e, t) => S((_(), d("button", {
			key: e.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.id),
			onKeydown: [C(w((t) => Q(e.id), ["prevent"]), ["enter"]), C(w((t) => Q(e.id), ["prevent"]), ["space"])]
		}, [f("div", F, [e.thumbnail_url && !Y.value.has(e.id) ? (_(), d("img", {
			key: 0,
			src: b(H)(e.thumbnail_url),
			alt: e.name,
			loading: "lazy",
			onError: (t) => ue(e.id)
		}, null, 40, I)) : (_(), d("div", L, [m(i, { name: "image" })]))]), f("div", R, [f("p", {
			class: "photo-name",
			title: e.name
		}, y(e.name), 9, z)])], 40, P)), [[b(c), {
			group: "photos",
			order: t
		}]])), 128))])) : (_(), l(s, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: x(() => [t[7] ||= f("p", null, "This album could not be found.", -1), m(o, {
				variant: "subtle",
				onClick: $
			}, {
				default: x(() => [...t[6] ||= [p("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (_(), l(s, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: x(() => [t[5] ||= f("p", null, "Open this page from your photo libraries.", -1), m(o, {
				variant: "subtle",
				onClick: $
			}, {
				default: x(() => [...t[4] ||= [p("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-a3ebbdd0"]]);
export { B as default };

//# sourceMappingURL=PhotoAlbumPage-QSk6cx9H.js.map