import { r as e } from "./wireErrors-IWJvig7q.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./useLibrariesStore-5DlZihZ0.js";
import { t as i } from "./photos-C8s2X4o5.js";
import { t as a } from "./photo-GfGohAjk.js";
import { c as o, d as s, f as ee } from "./messages-DJWXoUr6.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { t as l } from "./Spinner-Z5mLjZNW.js";
import { t as u } from "./Button-BL2R8l_1.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as te, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as ne, onBeforeUnmount as re, onMounted as ie, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T, withKeys as E, withModifiers as D } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "photo-albums-page" }, ce = { class: "page-header" }, le = { class: "header-content" }, ue = { class: "page-title" }, O = {
	key: 0,
	class: "library-name"
}, k = {
	key: 0,
	class: "loading-state"
}, A = { class: "library-picker" }, j = {
	key: 5,
	class: "albums-content"
}, M = { class: "group-label" }, N = { class: "albums-grid" }, P = ["onClick", "onKeydown"], F = { class: "album-cover" }, I = ["src", "alt"], L = {
	key: 1,
	class: "album-cover-placeholder"
}, R = { class: "album-info" }, z = { class: "album-title" }, B = { class: "album-count" }, V = /*#__PURE__*/ ee(/* @__PURE__ */ v({
	__name: "PhotoAlbumsPage",
	setup(ee) {
		let v = ne("phlixConfig", null), V = t(), { imgSrc: H } = n(), U = r(), de = ae(), W = oe(), G = f(() => {
			let e = de.query.library_id;
			return typeof e == "string" && e ? e : U.items.find((e) => e.type === "photo")?.id ?? null;
		}), K = f(() => G.value ? U.byId(G.value) : null), q = b([]), J = b(!1), Y = b(null), X = 0, fe = f(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of q.value) {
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
			if (!G.value) return;
			let t = ++X;
			J.value = !0, Y.value = null;
			try {
				let e = await i.getAlbums(V.value, G.value);
				if (t !== X) return;
				q.value = e;
			} catch (n) {
				if (t !== X) return;
				Y.value = e(n, "Failed to load albums", v?.locale), q.value = [];
			} finally {
				t === X && (J.value = !1);
			}
		}
		function Q(e) {
			W.push({
				path: `/app/photo/album/${e.id}`,
				query: G.value ? { library_id: G.value } : {}
			});
		}
		function pe(e) {
			return o(e, "photo", "photos");
		}
		ie(async () => {
			await U.load(V.value), G.value && Z();
		}), w(G, () => {
			G.value && Z();
		}), re(() => {
			X += 1;
		});
		let me = f(() => !G.value && U.items.length > 0), $ = f(() => U.items.filter((e) => e.type === "photo"));
		function he(e) {
			W.replace({ query: { library_id: e } });
		}
		return (e, t) => (y(), m("div", se, [h("header", ce, [h("div", le, [h("h1", ue, [_(s, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= g(" Photo Albums ", -1)]), K.value ? (y(), m("p", O, S(K.value.name), 1)) : te("", !0)])]), J.value ? (y(), m("div", k, [_(l, { size: "md" }), t[1] ||= h("p", null, "Loading albums…", -1)])) : Y.value ? (y(), p(c, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load albums",
			description: Y.value
		}, {
			actions: T(() => [_(u, {
				variant: "solid",
				onClick: Z
			}, {
				default: T(() => [...t[2] ||= [g("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : me.value ? (y(), p(c, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: T(() => [t[3] ||= h("p", null, "Choose a photo library to browse:", -1), h("div", A, [(y(!0), m(d, null, x($.value, (e) => (y(), p(u, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => he(e.id)
			}, {
				default: T(() => [g(S(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"]))), 128))])]),
			_: 1
		})) : !J.value && $.value.length === 0 ? (y(), p(c, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: T(() => [...t[4] ||= [h("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !J.value && q.value.length === 0 ? (y(), p(c, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: T(() => [...t[5] ||= [h("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (y(), m("div", j, [(y(!0), m(d, null, x(fe.value, (e) => (y(), m("section", {
			key: e.label,
			class: "album-group"
		}, [h("h2", M, S(e.label), 1), h("div", N, [(y(!0), m(d, null, x(e.albums, (e) => (y(), m("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Q(e),
			onKeydown: [E(D((t) => Q(e), ["prevent"]), ["enter"]), E(D((t) => Q(e), ["prevent"]), ["space"])]
		}, [h("div", F, [e.cover_photo?.thumbnail_url ? (y(), m("img", {
			key: 0,
			src: C(H)(e.cover_photo.thumbnail_url),
			alt: C(a)(e),
			loading: "lazy"
		}, null, 8, I)) : (y(), m("div", L, [_(s, { name: "image" })]))]), h("div", R, [h("h3", z, S(C(a)(e)), 1), h("p", B, S(pe(e.photo_count)), 1)])], 40, P))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-91aabf4c"]]);
export { V as default };

//# sourceMappingURL=PhotoAlbumsPage-DuRaoQur.js.map