import { r as e } from "./wireErrors-D0_rwBI2.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./useLibrariesStore-C3crHdCV.js";
import { t as i } from "./photos-BtK-lhzd.js";
import { t as a } from "./photo-GfGohAjk.js";
import { c as o, d as s, f as ee } from "./messages-BXx_KK2R.js";
import { t as c } from "./EmptyState-CIhLkd7d.js";
import { t as te } from "./Spinner-D6zVN--Y.js";
import { t as l } from "./Button-DMfACk-K.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as ne, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as re, onBeforeUnmount as ie, onMounted as ae, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, watch as C, withCtx as w, withKeys as T, withModifiers as E } from "vue";
import { useRoute as D, useRouter as oe } from "vue-router";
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
}, R = { class: "album-info" }, z = { class: "album-title" }, B = { class: "album-count" }, V = "Couldn’t load albums", H = /*#__PURE__*/ ee(/* @__PURE__ */ _({
	__name: "PhotoAlbumsPage",
	setup(ee) {
		let _ = re("phlixConfig", null), H = t(), { imgSrc: de } = n(), U = r(), fe = D(), W = oe(), G = d(() => {
			let e = fe.query.library_id;
			return typeof e == "string" && e ? e : U.items.find((e) => e.type === "photo")?.id ?? null;
		}), K = d(() => G.value ? U.byId(G.value) : null), q = y([]), J = y(!1), Y = y(null), X = 0, pe = d(() => {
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
				let e = await i.getAlbums(H.value, G.value);
				if (t !== X) return;
				q.value = e;
			} catch (n) {
				if (t !== X) return;
				Y.value = e(n, V, _?.locale), q.value = [];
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
		function me(e) {
			return o(e, "photo", "photos");
		}
		ae(async () => {
			await U.load(H.value), G.value && Z();
		}), C(G, () => {
			G.value && Z();
		}), ie(() => {
			X += 1;
		});
		let he = d(() => !G.value && U.items.length > 0), $ = d(() => U.items.filter((e) => e.type === "photo"));
		function ge(e) {
			W.replace({ query: { library_id: e } });
		}
		return (e, t) => (v(), p("div", se, [m("header", ce, [m("div", le, [m("h1", ue, [g(s, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= h(" Photo Albums ", -1)]), K.value ? (v(), p("p", O, x(K.value.name), 1)) : ne("", !0)])]), J.value ? (v(), p("div", k, [g(te, { size: "md" }), t[1] ||= m("p", null, "Loading albums…", -1)])) : Y.value ? (v(), f(c, {
			key: 1,
			icon: "alert-circle",
			title: V,
			description: Y.value && Y.value !== V ? Y.value : void 0
		}, {
			actions: w(() => [g(l, {
				variant: "solid",
				onClick: Z
			}, {
				default: w(() => [...t[2] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : he.value ? (v(), f(c, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: w(() => [t[3] ||= m("p", null, "Choose a photo library to browse:", -1), m("div", A, [(v(!0), p(u, null, b($.value, (e) => (v(), f(l, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => ge(e.id)
			}, {
				default: w(() => [h(x(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"]))), 128))])]),
			_: 1
		})) : !J.value && $.value.length === 0 ? (v(), f(c, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: w(() => [...t[4] ||= [m("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !J.value && q.value.length === 0 ? (v(), f(c, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: w(() => [...t[5] ||= [m("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (v(), p("div", j, [(v(!0), p(u, null, b(pe.value, (e) => (v(), p("section", {
			key: e.label,
			class: "album-group"
		}, [m("h2", M, x(e.label), 1), m("div", N, [(v(!0), p(u, null, b(e.albums, (e) => (v(), p("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Q(e),
			onKeydown: [T(E((t) => Q(e), ["prevent"]), ["enter"]), T(E((t) => Q(e), ["prevent"]), ["space"])]
		}, [m("div", F, [e.cover_photo?.thumbnail_url ? (v(), p("img", {
			key: 0,
			src: S(de)(e.cover_photo.thumbnail_url),
			alt: S(a)(e),
			loading: "lazy"
		}, null, 8, I)) : (v(), p("div", L, [g(s, { name: "image" })]))]), m("div", R, [m("h3", z, x(S(a)(e)), 1), m("p", B, x(me(e.photo_count)), 1)])], 40, P))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-7990e520"]]);
export { H as default };

//# sourceMappingURL=PhotoAlbumsPage-D5-6Vlzj.js.map