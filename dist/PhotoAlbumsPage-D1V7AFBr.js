import { r as e } from "./wireErrors-Bk26I41o.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { n as r } from "./useMessages-Cv_c630o.js";
import { t as i } from "./useLibrariesStore-liMkS_Oa.js";
import { t as a } from "./photos-D3eEvI49.js";
import { t as o } from "./photo-GfGohAjk.js";
import { c as ee, d as s, f as c } from "./messages-otwvvF1J.js";
import { t as l } from "./EmptyState-CSOPsLyB.js";
import { t as te } from "./Spinner-CftQ87Tn.js";
import { t as u } from "./Button-CwZhd4pO.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as ne, onBeforeUnmount as re, onMounted as ie, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, watch as ae, withCtx as T, withKeys as E, withModifiers as D } from "vue";
import { useRoute as oe, useRouter as se } from "vue-router";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "photo-albums-page" }, le = { class: "page-header" }, ue = { class: "header-content" }, de = { class: "page-title" }, fe = {
	key: 0,
	class: "library-name"
}, pe = {
	key: 0,
	class: "loading-state"
}, O = { class: "library-picker" }, k = {
	key: 5,
	class: "albums-content"
}, A = { class: "group-label" }, j = { class: "albums-grid" }, M = ["onClick", "onKeydown"], N = { class: "album-cover" }, P = ["src", "alt"], F = {
	key: 1,
	class: "album-cover-placeholder"
}, I = { class: "album-info" }, L = { class: "album-title" }, R = { class: "album-count" }, z = "Couldn’t load albums", B = /*#__PURE__*/ c(/* @__PURE__ */ y({
	__name: "PhotoAlbumsPage",
	setup(c) {
		let y = ne("phlixConfig", null), { t: B } = r(), me = y?.locale?.replace(/_/g, "-"), V = t(), { imgSrc: he } = n(), H = i(), ge = oe(), U = se(), W = f(() => {
			let e = ge.query.library_id;
			return typeof e == "string" && e ? e : H.items.find((e) => e.type === "photo")?.id ?? null;
		}), G = f(() => W.value ? H.byId(W.value) : null), K = x([]), q = x(!1), J = x(null), Y = 0, _e = f(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of K.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString(me, {
						year: "numeric",
						month: "long"
					});
					e.has(a) || e.set(a, []), e.get(a).push(t);
				} else {
					let n = B("photos.undated");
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
			let t = ++Y;
			q.value = !0, J.value = null;
			try {
				let e = await a.getAlbums(V.value, W.value);
				if (t !== Y) return;
				K.value = e;
			} catch (n) {
				if (t !== Y) return;
				J.value = e(n, z, y?.locale), K.value = [];
			} finally {
				t === Y && (q.value = !1);
			}
		}
		function Z(e) {
			U.push({
				path: `/app/photo/album/${e.id}`,
				query: W.value ? { library_id: W.value } : {}
			});
		}
		function Q(e) {
			return ee(e, "photo", "photos");
		}
		ie(async () => {
			await H.load(V.value), W.value && X();
		}), ae(W, () => {
			W.value && X();
		}), re(() => {
			Y += 1;
		});
		let ve = f(() => !W.value && H.items.length > 0), $ = f(() => H.items.filter((e) => e.type === "photo"));
		function ye(e) {
			U.replace({ query: { library_id: e } });
		}
		return (e, t) => (b(), h("div", ce, [g("header", le, [g("div", ue, [g("h1", de, [v(s, {
			name: "image",
			class: "title-icon"
		}), t[0] ||= _(" Photo albums ", -1)]), G.value ? (b(), h("p", fe, C(G.value.name), 1)) : m("", !0)])]), q.value ? (b(), h("div", pe, [v(te, { size: "md" }), t[1] ||= g("p", null, "Loading albums…", -1)])) : J.value ? (b(), p(l, {
			key: 1,
			icon: "alert-circle",
			title: z,
			description: J.value && J.value !== z ? J.value : void 0
		}, {
			actions: T(() => [v(u, {
				variant: "solid",
				onClick: X
			}, {
				default: T(() => [...t[2] ||= [_("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : ve.value ? (b(), p(l, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: T(() => [t[3] ||= g("p", null, "Choose a photo library to browse:", -1), g("div", O, [(b(!0), h(d, null, S($.value, (e) => (b(), p(u, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => ye(e.id)
			}, {
				default: T(() => [_(C(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"]))), 128))])]),
			_: 1
		})) : !q.value && $.value.length === 0 ? (b(), p(l, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: T(() => [...t[4] ||= [g("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !q.value && K.value.length === 0 ? (b(), p(l, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: T(() => [...t[5] ||= [g("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (b(), h("div", k, [(b(!0), h(d, null, S(_e.value, (e) => (b(), h("section", {
			key: e.label,
			class: "album-group"
		}, [g("h2", A, C(e.label), 1), g("div", j, [(b(!0), h(d, null, S(e.albums, (e) => (b(), h("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Z(e),
			onKeydown: [E(D((t) => Z(e), ["prevent"]), ["enter"]), E(D((t) => Z(e), ["prevent"]), ["space"])]
		}, [g("div", N, [e.cover_photo?.thumbnail_url ? (b(), h("img", {
			key: 0,
			src: w(he)(e.cover_photo.thumbnail_url),
			alt: w(o)(e),
			loading: "lazy"
		}, null, 8, P)) : (b(), h("div", F, [v(s, { name: "image" })]))]), g("div", I, [g("h3", L, C(w(o)(e)), 1), g("p", R, C(Q(e.photo_count)), 1)])], 40, M))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-4e26dab9"]]);
export { B as default };

//# sourceMappingURL=PhotoAlbumsPage-D1V7AFBr.js.map