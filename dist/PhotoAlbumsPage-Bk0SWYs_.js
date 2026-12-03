import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./useLibrariesStore-C_UU-2N6.js";
import { t as r } from "./photos-BHmYwuts.js";
import { t as i } from "./photo-GfGohAjk.js";
import { c as a, d as o, f as ee } from "./messages-Ca6dwCDv.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./Spinner-Ddx9twB8.js";
import { t as c } from "./Button-Cw7aBDq5.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as ne, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, onBeforeUnmount as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T, withKeys as E, withModifiers as D } from "vue";
import { useRoute as re, useRouter as ie } from "vue-router";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var ae = { class: "photo-albums-page" }, oe = { class: "page-header" }, se = { class: "header-content" }, ce = { class: "page-title" }, le = {
	key: 0,
	class: "library-name"
}, O = {
	key: 0,
	class: "loading-state"
}, k = { class: "library-picker" }, A = {
	key: 5,
	class: "albums-content"
}, j = { class: "group-label" }, M = { class: "albums-grid" }, N = ["onClick", "onKeydown"], P = { class: "album-cover" }, F = ["src", "alt"], I = {
	key: 1,
	class: "album-cover-placeholder"
}, L = { class: "album-info" }, R = { class: "album-title" }, z = { class: "album-count" }, B = /*#__PURE__*/ ee(/* @__PURE__ */ g({
	__name: "PhotoAlbumsPage",
	setup(ee) {
		let g = e(), { imgSrc: B } = t(), V = n(), H = re(), U = ie(), W = u(() => {
			let e = H.query.library_id;
			return typeof e == "string" && e ? e : V.items.find((e) => e.type === "photo")?.id ?? null;
		}), G = u(() => W.value ? V.byId(W.value) : null), K = b([]), q = b(!1), J = b(null), Y = 0, ue = u(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of K.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString("en-US", {
						year: "numeric",
						month: "long"
					});
					e.has(a) || e.set(a, []), e.get(a).push(t);
				} else {
					let n = "Undated";
					e.has(n) || e.set(n, []), e.get(n).push(t);
				}
			}
			return Array.from(e.entries()).map(([e, t]) => ({
				label: e,
				albums: t
			}));
		});
		async function X() {
			if (!W.value) return;
			let e = ++Y;
			q.value = !0, J.value = null;
			try {
				let t = await r.getAlbums(g.value, W.value);
				if (e !== Y) return;
				K.value = t;
			} catch (t) {
				if (e !== Y) return;
				J.value = t instanceof Error ? t.message : "Failed to load albums", K.value = [];
			} finally {
				e === Y && (q.value = !1);
			}
		}
		function Z(e) {
			U.push({
				path: `/app/photo/album/${e.id}`,
				query: W.value ? { library_id: W.value } : {}
			});
		}
		function Q(e) {
			return a(e, "photo", "photos");
		}
		v(async () => {
			await V.load(g.value), W.value && X();
		}), w(W, () => {
			W.value && X();
		}), _(() => {
			Y += 1;
		});
		let de = u(() => !W.value && V.items.length > 0), $ = u(() => V.items.filter((e) => e.type === "photo"));
		function fe(e) {
			U.replace({ query: { library_id: e } });
		}
		return (e, t) => (y(), f("div", ae, [p("header", oe, [p("div", se, [p("h1", ce, [h(o, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= m(" Photo Albums ", -1)]), G.value ? (y(), f("p", le, S(G.value.name), 1)) : ne("", !0)])]), q.value ? (y(), f("div", O, [h(te, { size: "md" }), t[1] ||= p("p", null, "Loading albums…", -1)])) : J.value ? (y(), d(s, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load albums",
			description: J.value
		}, {
			actions: T(() => [h(c, {
				variant: "solid",
				onClick: X
			}, {
				default: T(() => [...t[2] ||= [m("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : de.value ? (y(), d(s, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: T(() => [t[3] ||= p("p", null, "Choose a photo library to browse:", -1), p("div", k, [(y(!0), f(l, null, x($.value, (e) => (y(), d(c, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => fe(e.id)
			}, {
				default: T(() => [m(S(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"]))), 128))])]),
			_: 1
		})) : !q.value && $.value.length === 0 ? (y(), d(s, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: T(() => [...t[4] ||= [p("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !q.value && K.value.length === 0 ? (y(), d(s, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: T(() => [...t[5] ||= [p("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (y(), f("div", A, [(y(!0), f(l, null, x(ue.value, (e) => (y(), f("section", {
			key: e.label,
			class: "album-group"
		}, [p("h2", j, S(e.label), 1), p("div", M, [(y(!0), f(l, null, x(e.albums, (e) => (y(), f("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Z(e),
			onKeydown: [E(D((t) => Z(e), ["prevent"]), ["enter"]), E(D((t) => Z(e), ["prevent"]), ["space"])]
		}, [p("div", P, [e.cover_photo?.thumbnail_url ? (y(), f("img", {
			key: 0,
			src: C(B)(e.cover_photo.thumbnail_url),
			alt: C(i)(e),
			loading: "lazy"
		}, null, 8, F)) : (y(), f("div", I, [h(o, { name: "image" })]))]), p("div", L, [p("h3", R, S(C(i)(e)), 1), p("p", z, S(Q(e.photo_count)), 1)])], 40, N))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-03694df3"]]);
export { B as default };

//# sourceMappingURL=PhotoAlbumsPage-Bk0SWYs_.js.map