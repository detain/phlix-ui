import { r as e } from "./wireErrors-DOtiuZUq.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { n as r } from "./useMessages-YyT0f4xD.js";
import { t as i } from "./useLibrariesStore-DIO0WjAJ.js";
import { t as a } from "./photos-CivxO1px.js";
import { t as o } from "./photo-GfGohAjk.js";
import { c as ee, d as s, f as te } from "./messages-CJrHtZON.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { t as ne } from "./Spinner-Dlurm9HU.js";
import { t as l } from "./Button-vXcAhJq4.js";
import { t as u } from "./focusable-D38xI3He.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as re, onBeforeUnmount as ie, onMounted as ae, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, watch as oe, withCtx as T, withDirectives as E, withKeys as D, withModifiers as O } from "vue";
import { useRoute as se, useRouter as ce } from "vue-router";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var le = { class: "photo-albums-page" }, ue = { class: "page-header" }, de = { class: "header-content" }, fe = { class: "page-title" }, pe = {
	key: 0,
	class: "library-name"
}, me = {
	key: 0,
	class: "loading-state"
}, k = { class: "library-picker" }, A = {
	key: 5,
	class: "albums-content"
}, j = { class: "group-label" }, M = { class: "albums-grid" }, N = ["onClick", "onKeydown"], P = { class: "album-cover" }, F = ["src", "alt"], I = {
	key: 1,
	class: "album-cover-placeholder"
}, L = { class: "album-info" }, R = { class: "album-title" }, z = { class: "album-count" }, B = "Couldn’t load albums", V = /*#__PURE__*/ te(/* @__PURE__ */ y({
	__name: "PhotoAlbumsPage",
	setup(te) {
		let y = re("phlixConfig", null), { t: V } = r(), he = y?.locale?.replace(/_/g, "-"), H = t(), { imgSrc: ge } = n(), U = i(), _e = se(), W = ce(), G = f(() => {
			let e = _e.query.library_id;
			return typeof e == "string" && e ? e : U.items.find((e) => e.type === "photo")?.id ?? null;
		}), K = f(() => G.value ? U.byId(G.value) : null), q = x([]), J = x(!1), Y = x(null), X = 0, ve = f(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of q.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString(he, {
						year: "numeric",
						month: "long"
					});
					e.has(a) || e.set(a, []), e.get(a).push(t);
				} else {
					let n = V("photos.undated");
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
				let e = await a.getAlbums(H.value, G.value);
				if (t !== X) return;
				q.value = e;
			} catch (n) {
				if (t !== X) return;
				Y.value = e(n, B, y?.locale), q.value = [];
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
		function ye(e) {
			return ee(e, "photo", "photos");
		}
		ae(async () => {
			await U.load(H.value), G.value && Z();
		}), oe(G, () => {
			G.value && Z();
		}), ie(() => {
			X += 1;
		});
		let be = f(() => !G.value && U.items.length > 0), $ = f(() => U.items.filter((e) => e.type === "photo"));
		function xe(e) {
			W.replace({ query: { library_id: e } });
		}
		return (e, t) => (b(), h("div", le, [g("header", ue, [g("div", de, [g("h1", fe, [v(s, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= _(" Photo albums ", -1)]), K.value ? (b(), h("p", pe, C(K.value.name), 1)) : m("", !0)])]), J.value ? (b(), h("div", me, [v(ne, { size: "md" }), t[1] ||= g("p", null, "Loading albums…", -1)])) : Y.value ? (b(), p(c, {
			key: 1,
			icon: "alert-circle",
			title: B,
			description: Y.value && Y.value !== B ? Y.value : void 0
		}, {
			actions: T(() => [v(l, {
				variant: "solid",
				onClick: Z
			}, {
				default: T(() => [...t[2] ||= [_("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : be.value ? (b(), p(c, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: T(() => [t[3] ||= g("p", null, "Choose a photo library to browse:", -1), g("div", k, [(b(!0), h(d, null, S($.value, (e, t) => E((b(), p(l, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => xe(e.id)
			}, {
				default: T(() => [_(C(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"])), [[w(u), {
				group: "picker",
				order: t
			}]])), 128))])]),
			_: 1
		})) : !J.value && $.value.length === 0 ? (b(), p(c, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: T(() => [...t[4] ||= [g("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !J.value && q.value.length === 0 ? (b(), p(c, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: T(() => [...t[5] ||= [g("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (b(), h("div", A, [(b(!0), h(d, null, S(ve.value, (e) => (b(), h("section", {
			key: e.label,
			class: "album-group"
		}, [g("h2", j, C(e.label), 1), g("div", M, [(b(!0), h(d, null, S(e.albums, (e, t) => E((b(), h("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Q(e),
			onKeydown: [D(O((t) => Q(e), ["prevent"]), ["enter"]), D(O((t) => Q(e), ["prevent"]), ["space"])]
		}, [g("div", P, [e.cover_photo?.thumbnail_url ? (b(), h("img", {
			key: 0,
			src: w(ge)(e.cover_photo.thumbnail_url),
			alt: w(o)(e),
			loading: "lazy"
		}, null, 8, F)) : (b(), h("div", I, [v(s, { name: "image" })]))]), g("div", L, [g("h3", R, C(w(o)(e)), 1), g("p", z, C(ye(e.photo_count)), 1)])], 40, N)), [[w(u), {
			group: "albums",
			order: t
		}]])), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-7afd0871"]]);
export { V as default };

//# sourceMappingURL=PhotoAlbumsPage-DoiKGPKC.js.map