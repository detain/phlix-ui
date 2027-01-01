import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onBeforeUnmount as te, onMounted as ne, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, watch as re, withCtx as m, withDirectives as h, withKeys as g, withModifiers as _ } from "vue";
import { r as ie } from "./wireErrors-DEq1PSP-.js";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { t as ce } from "./useImageSrc-CaP_4WBe.js";
import { n as le } from "./useMessages-BOWqzxJk.js";
import { t as ue } from "./useLibrariesStore-C7GR6_MA.js";
import { t as de } from "./photos-C-3CqpYL.js";
import { t as v } from "./photo-B9POY1F_.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./EmptyState-C0b6xKuh.js";
import { t as et } from "./Spinner-i_v90oav.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as S } from "./focusable-ZipMrs2x.js";
import { c as tt } from "./messages-GAijM16E.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var nt = { class: "photo-albums-page" }, rt = { class: "page-header" }, w = { class: "header-content" }, T = { class: "page-title" }, E = {
	key: 0,
	class: "library-name"
}, D = {
	key: 0,
	class: "loading-state"
}, O = { class: "library-picker" }, k = {
	key: 5,
	class: "albums-content"
}, A = { class: "group-label" }, j = { class: "albums-grid" }, M = ["onClick", "onKeydown"], N = { class: "album-cover" }, P = ["src", "alt"], F = {
	key: 1,
	class: "album-cover-placeholder"
}, I = { class: "album-info" }, L = { class: "album-title" }, R = { class: "album-count" }, z = "Couldn’t load albums", B = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "PhotoAlbumsPage",
	setup(c) {
		let C = ee("phlixConfig", null), { t: B } = le(), it = C?.locale?.replace(/_/g, "-"), V = se(), { imgSrc: at } = ce(), H = ue(), ot = ae(), U = oe(), W = t(() => {
			let e = ot.query.library_id;
			return typeof e == "string" && e ? e : H.items.find((e) => e.type === "photo")?.id ?? null;
		}), G = t(() => W.value ? H.byId(W.value) : null), K = u([]), q = u(!1), J = u(null), Y = 0, st = t(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of K.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString(it, {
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
			let e = ++Y;
			q.value = !0, J.value = null;
			try {
				let t = await de.getAlbums(V.value, W.value);
				if (e !== Y) return;
				K.value = t;
			} catch (t) {
				if (e !== Y) return;
				J.value = ie(t, z, C?.locale), K.value = [];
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
		ne(async () => {
			await H.load(V.value), W.value && X();
		}), re(W, () => {
			W.value && X();
		}), te(() => {
			Y += 1;
		});
		let Q = t(() => !W.value && H.items.length > 0), $ = t(() => H.items.filter((e) => e.type === "photo"));
		return (t, c) => (l(), i("div", nt, [a("header", rt, [a("div", w, [a("h1", T, [s(y, {
			name: "image",
			class: "title-icon"
		}), c[0] ||= o(" Photo albums ", -1)]), G.value ? (l(), i("p", E, f(G.value.name), 1)) : r("", !0)])]), q.value ? (l(), i("div", D, [s(et, { size: "md" }), c[1] ||= a("p", null, "Loading albums…", -1)])) : J.value ? (l(), n(b, {
			key: 1,
			icon: "alert-circle",
			title: z,
			description: J.value && J.value !== z ? J.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [s(x, {
				variant: "solid",
				onClick: X
			}, {
				default: m(() => [...c[2] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : Q.value ? (l(), n(b, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: m(() => [c[3] ||= a("p", null, "Choose a photo library to browse:", -1), a("div", O, [(l(!0), i(e, null, d($.value, (e, t) => h((l(), n(x, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => function(e) {
					U.replace({ query: { library_id: e } });
				}(e.id)
			}, {
				default: m(() => [o(f(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"])), [[p(S), {
				group: "picker",
				order: t
			}]])), 128))])]),
			_: 1
		})) : !q.value && $.value.length === 0 ? (l(), n(b, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: m(() => [...c[4] ||= [a("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !q.value && K.value.length === 0 ? (l(), n(b, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: m(() => [...c[5] ||= [a("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (l(), i("div", k, [(l(!0), i(e, null, d(st.value, (t) => (l(), i("section", {
			key: t.label,
			class: "album-group"
		}, [a("h2", A, f(t.label), 1), a("div", j, [(l(!0), i(e, null, d(t.albums, (e, t) => h((l(), i("button", {
			key: e.id,
			type: "button",
			class: "album-card",
			onClick: (t) => Z(e),
			onKeydown: [g(_((t) => Z(e), ["prevent"]), ["enter"]), g(_((t) => Z(e), ["prevent"]), ["space"])]
		}, [a("div", N, [e.cover_photo?.thumbnail_url ? (l(), i("img", {
			key: 0,
			src: p(at)(e.cover_photo.thumbnail_url),
			alt: p(v)(e),
			loading: "lazy"
		}, null, 8, P)) : (l(), i("div", F, [s(y, { name: "image" })]))]), a("div", I, [a("h3", L, f(p(v)(e)), 1), a("p", R, f(function(e) {
			return tt(e, "photo", "photos");
		}(e.photo_count)), 1)])], 40, M)), [[p(S), {
			group: "albums",
			order: t
		}]])), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-99abcb9f"]]);
export { B as default };

//# sourceMappingURL=PhotoAlbumsPage-CtCIAqF1.js.map