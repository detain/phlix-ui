import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onBeforeUnmount as l, onMounted as u, openBlock as d, ref as f, renderList as te, toDisplayString as p, unref as m, watch as ne, withCtx as h, withDirectives as g, withKeys as _, withModifiers as v } from "vue";
import { r as y } from "./wireErrors-DwE17KLg.js";
import { useRoute as re, useRouter as ie } from "vue-router";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as b } from "./useImageSrc-CaP_4WBe.js";
import { t as oe } from "./photos-CVNJYIsG.js";
import { t as se } from "./photo-B9POY1F_.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./EmptyState-C0b6xKuh.js";
import { t as ce } from "./Spinner-D13j5S0J.js";
import { t as w } from "./focusable-ZipMrs2x.js";
import { l as le } from "./messages-BSikB7pl.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, R = { class: "photo-info" }, z = ["title"], B = "Couldn’t load album", V = /*#__PURE__*/ T(/* @__PURE__ */ c({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(c) {
		let T = ee("phlixConfig", null), V = c, H = ae(), { imgSrc: U } = b(), ue = re(), W = ie(), G = t(() => {
			let e = ue.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), K = f(null), q = f(!1), J = f(null), Y = f(/* @__PURE__ */ new Set()), X = 0;
		async function Z() {
			if (!V.id || !G.value) return;
			let e = ++X;
			q.value = !0, J.value = null;
			try {
				let t = await oe.getAlbum(H.value, V.id, G.value);
				if (e !== X) return;
				K.value = t;
			} catch (t) {
				if (e !== X) return;
				J.value = y(t, B, T?.locale), K.value = null;
			} finally {
				e === X && (q.value = !1);
			}
		}
		function Q(e) {
			W.push({
				path: `/app/photo/photo/${e}`,
				query: G.value ? {
					library_id: G.value,
					album_id: V.id
				} : { album_id: V.id }
			});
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
					album: V.id
				} : { album: V.id }
			});
		}
		return u(() => {
			G.value && Z();
		}), ne([() => V.id, G], () => {
			V.id && G.value && Z();
		}), l(() => {
			X += 1;
		}), (t, c) => (d(), i("div", E, [a("header", D, [a("div", O, [
			g((d(), n(S, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: h(() => [s(x, { name: "arrow-left" }), c[0] ||= o(" Back to albums ", -1)]),
				_: 1
			})), [[m(w), {
				group: "actions",
				order: 0
			}]]),
			a("div", k, [a("h1", A, p(K.value ? m(se)(K.value) : "Album"), 1), K.value ? (d(), i("p", j, p(K.value.photo_count) + " " + p(m(le)(K.value.photo_count, "photo", "photos")), 1)) : r("", !0)]),
			K.value && K.value.photos.length > 0 ? g((d(), n(S, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: de
			}, {
				default: h(() => [s(x, { name: "play" }), c[1] ||= o(" Slideshow ", -1)]),
				_: 1
			})), [[m(w), {
				group: "actions",
				order: 1
			}]]) : r("", !0)
		])]), q.value ? (d(), i("div", M, [s(ce, { size: "md" }), c[2] ||= a("p", null, "Loading album…", -1)])) : J.value ? (d(), n(C, {
			key: 1,
			icon: "alert-circle",
			title: B,
			description: J.value && J.value !== B ? J.value : void 0,
			role: "alert"
		}, {
			actions: h(() => [s(S, {
				variant: "solid",
				onClick: Z
			}, {
				default: h(() => [...c[3] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : G.value ? K.value ? K.value.photos.length === 0 ? (d(), n(C, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: h(() => [...c[8] ||= [a("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (d(), i("div", N, [(d(!0), i(e, null, te(K.value.photos, (e, t) => g((d(), i("button", {
			key: e.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.id),
			onKeydown: [_(v((t) => Q(e.id), ["prevent"]), ["enter"]), _(v((t) => Q(e.id), ["prevent"]), ["space"])]
		}, [a("div", F, [e.thumbnail_url && !Y.value.has(e.id) ? (d(), i("img", {
			key: 0,
			src: m(U)(e.thumbnail_url),
			alt: e.name,
			loading: "lazy",
			onError: (t) => function(e) {
				Y.value.add(e);
			}(e.id)
		}, null, 40, I)) : (d(), i("div", L, [s(x, { name: "image" })]))]), a("div", R, [a("p", {
			class: "photo-name",
			title: e.name
		}, p(e.name), 9, z)])], 40, P)), [[m(w), {
			group: "photos",
			order: t
		}]])), 128))])) : (d(), n(C, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: h(() => [c[7] ||= a("p", null, "This album could not be found.", -1), s(S, {
				variant: "subtle",
				onClick: $
			}, {
				default: h(() => [...c[6] ||= [o("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (d(), n(C, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: h(() => [c[5] ||= a("p", null, "Open this page from your photo libraries.", -1), s(S, {
				variant: "subtle",
				onClick: $
			}, {
				default: h(() => [...c[4] ||= [o("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-52a20d89"]]);
export { V as default };

//# sourceMappingURL=PhotoAlbumPage-CCSwqJhe.js.map