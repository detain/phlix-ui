import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./useLibrariesStore-CJvhAYHs.js";
import { t as r } from "./photos-CxgWzDVj.js";
import { t as i } from "./photo-GfGohAjk.js";
import { c as a, d as o, f as ee } from "./messages-Ca6dwCDv.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./Spinner-Ddx9twB8.js";
import { t as c } from "./Button-Cw7aBDq5.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as ne, withCtx as w, withKeys as T, withModifiers as E } from "vue";
import { useRoute as D, useRouter as O } from "vue-router";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var k = { class: "photo-albums-page" }, re = { class: "page-header" }, ie = { class: "header-content" }, ae = { class: "page-title" }, oe = {
	key: 0,
	class: "library-name"
}, A = {
	key: 0,
	class: "loading-state"
}, j = { class: "library-picker" }, M = {
	key: 5,
	class: "albums-content"
}, N = { class: "group-label" }, P = { class: "albums-grid" }, F = ["onClick", "onKeydown"], I = { class: "album-cover" }, L = ["src", "alt"], R = {
	key: 1,
	class: "album-cover-placeholder"
}, z = { class: "album-info" }, B = { class: "album-title" }, V = { class: "album-count" }, H = /*#__PURE__*/ ee(/* @__PURE__ */ _({
	__name: "PhotoAlbumsPage",
	setup(ee) {
		let _ = e(), { imgSrc: H } = t(), U = n(), W = D(), G = O(), K = u(() => {
			let e = W.query.library_id;
			return typeof e == "string" && e ? e : U.items.find((e) => e.type === "photo")?.id ?? null;
		}), q = u(() => K.value ? U.byId(K.value) : null), J = b([]), Y = b(!1), X = b(null), se = u(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of J.value) {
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
		async function Z() {
			if (K.value) {
				Y.value = !0, X.value = null;
				try {
					J.value = await r.getAlbums(_.value, K.value);
				} catch (e) {
					X.value = e instanceof Error ? e.message : "Failed to load albums", J.value = [];
				} finally {
					Y.value = !1;
				}
			}
		}
		function Q(e) {
			G.push({
				path: `/app/photo/album/${e.id}`,
				query: K.value ? { library_id: K.value } : {}
			});
		}
		function ce(e) {
			return a(e, "photo", "photos");
		}
		v(async () => {
			await U.load(_.value), K.value && Z();
		}), ne(K, () => {
			K.value && Z();
		});
		let le = u(() => !K.value && U.items.length > 0), $ = u(() => U.items.filter((e) => e.type === "photo"));
		function ue(e) {
			G.replace({ query: { library_id: e } });
		}
		return (e, t) => (y(), p("div", k, [m("header", re, [m("div", ie, [m("h1", ae, [g(o, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= h(" Photo Albums ", -1)]), q.value ? (y(), p("p", oe, S(q.value.name), 1)) : f("", !0)])]), Y.value ? (y(), p("div", A, [g(te, { size: "md" }), t[1] ||= m("p", null, "Loading albums…", -1)])) : X.value ? (y(), d(s, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load albums",
			description: X.value
		}, {
			actions: w(() => [g(c, {
				variant: "solid",
				onClick: Z
			}, {
				default: w(() => [...t[2] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : le.value ? (y(), d(s, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: w(() => [t[3] ||= m("p", null, "Choose a photo library to browse:", -1), m("div", j, [(y(!0), p(l, null, x($.value, (e) => (y(), d(c, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => ue(e.id)
			}, {
				default: w(() => [h(S(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"]))), 128))])]),
			_: 1
		})) : !Y.value && $.value.length === 0 ? (y(), d(s, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: w(() => [...t[4] ||= [m("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !Y.value && J.value.length === 0 ? (y(), d(s, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: w(() => [...t[5] ||= [m("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (y(), p("div", M, [(y(!0), p(l, null, x(se.value, (e) => (y(), p("section", {
			key: e.label,
			class: "album-group"
		}, [m("h2", N, S(e.label), 1), m("div", P, [(y(!0), p(l, null, x(e.albums, (e) => (y(), p("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Q(e),
			onKeydown: [T(E((t) => Q(e), ["prevent"]), ["enter"]), T(E((t) => Q(e), ["prevent"]), ["space"])]
		}, [m("div", I, [e.cover_photo?.thumbnail_url ? (y(), p("img", {
			key: 0,
			src: C(H)(e.cover_photo.thumbnail_url),
			alt: C(i)(e),
			loading: "lazy"
		}, null, 8, L)) : (y(), p("div", R, [g(o, { name: "image" })]))]), m("div", z, [m("h3", B, S(C(i)(e)), 1), m("p", V, S(ce(e.photo_count)), 1)])], 40, F))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-e10a0d50"]]);
export { H as default };

//# sourceMappingURL=PhotoAlbumsPage-DxDASyO0.js.map