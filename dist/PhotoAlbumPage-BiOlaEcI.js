import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeStyle as l, onBeforeUnmount as u, onMounted as te, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, watch as g, withCtx as _, withDirectives as v, withKeys as y, withModifiers as b } from "vue";
import { r as ne } from "./wireErrors-B2uk8Cbg.js";
import { useRoute as re, useRouter as ie } from "vue-router";
import { n as x } from "./useApiBase-BXD5Hbq6.js";
import { t as ae } from "./useImageSrc-CaP_4WBe.js";
import { t as oe } from "./photos-ETFFjJE-.js";
import { t as se } from "./photo-B9POY1F_.js";
import { t as S } from "./Icon-CW9FfPUX.js";
import { t as C } from "./Button-CvISsL1K.js";
import { t as w } from "./EmptyState-C6OX1yXY.js";
import { t as ce } from "./Spinner-D13j5S0J.js";
import { l as le, n as ue } from "./virtual-grid-Bw0S3cZm.js";
import { n as T, t as de } from "./focusable-l1Lj_jgT.js";
import { l as et } from "./messages-BSikB7pl.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoAlbumPage.vue?vue&type=script&setup=true&lang.ts
var tt = { class: "photo-album-page" }, nt = { class: "page-header" }, rt = { class: "header-content" }, it = { class: "title-section" }, at = { class: "page-title" }, ot = {
	key: 0,
	class: "photo-count"
}, st = {
	key: 0,
	class: "loading-state"
}, ct = ["onClick", "onKeydown"], lt = { class: "photo-thumbnail" }, ut = [
	"src",
	"alt",
	"onError"
], dt = {
	key: 1,
	class: "photo-placeholder"
}, D = { class: "photo-info" }, O = ["title"], k = "Couldn’t load album", A = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "PhotoAlbumPage",
	props: { id: {} },
	setup(c) {
		let E = ee("phlixConfig", null), A = c, en = x(), { imgSrc: tn } = ae(), nn = re(), j = ie(), M = t(() => {
			let e = nn.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), N = f(null), P = f(!1), F = f(null), I = f(/* @__PURE__ */ new Set()), L = f(null), R = f(0), z = f(0), B = f(0), V = 0, rn = de();
		function H() {
			let e = L.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (z.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (B.value = t.width), V = typeof window < "u" ? window.scrollY + t.top : 0;
			}
		}
		function U() {
			let e = typeof window < "u" ? Math.max(0, window.scrollY - V) : 0;
			e !== R.value && (R.value = e);
		}
		let W = 0;
		function G() {
			W ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				W = 0, H();
			});
		}
		let K = t(() => le({
			...ue,
			scrollTop: R.value,
			viewportHeight: z.value,
			containerWidth: B.value,
			itemCount: N.value?.photos.length ?? 0
		})), an = t(() => {
			let e = N.value?.photos ?? [], t = [];
			for (let n = K.value.startIndex; n < K.value.endIndex; n++) {
				let r = e[n];
				r && t.push({
					photo: r,
					index: n
				});
			}
			return t;
		}), q = t(() => K.value.startIndex > 0 || K.value.endIndex < (N.value?.photos.length ?? 0)), on = t(() => q.value ? {
			height: `${K.value.totalHeight}px`,
			position: "relative"
		} : {}), sn = t(() => q.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${K.value.padTop}px)`
		} : {}), J = null;
		function Y() {
			!J && typeof ResizeObserver < "u" && L.value && (J = new ResizeObserver(() => G()), J.observe(L.value));
		}
		te(() => {
			M.value && Z(), typeof window < "u" && (window.addEventListener("scroll", U, { passive: !0 }), window.addEventListener("resize", G)), H(), Y();
		}), g(L, (e) => {
			e && (J?.disconnect(), J = null, H(), Y());
		}, { flush: "post" });
		let X = 0;
		async function Z() {
			if (!A.id || !M.value) return;
			let e = ++X;
			P.value = !0, F.value = null;
			try {
				let t = await oe.getAlbum(en.value, A.id, M.value);
				if (e !== X) return;
				N.value = t;
			} catch (t) {
				if (e !== X) return;
				F.value = ne(t, k, E?.locale), N.value = null;
			} finally {
				e === X && (P.value = !1);
			}
		}
		function Q(e) {
			j.push({
				path: `/app/photo/photo/${e}`,
				query: M.value ? {
					library_id: M.value,
					album_id: A.id
				} : { album_id: A.id }
			});
		}
		function $() {
			j.push({
				path: "/app/photo/albums",
				query: M.value ? { library_id: M.value } : {}
			});
		}
		function cn() {
			j.push({
				path: "/app/photo/slideshow",
				query: M.value ? {
					library_id: M.value,
					album: A.id
				} : { album: A.id }
			});
		}
		return g([() => A.id, M], () => {
			A.id && M.value && Z();
		}), u(() => {
			X += 1, typeof window < "u" && (window.removeEventListener("scroll", U), window.removeEventListener("resize", G)), W &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(W) : clearTimeout(W), 0), J?.disconnect(), J = null;
		}), (t, c) => (d(), i("div", tt, [a("header", nt, [a("div", rt, [
			v((d(), n(C, {
				variant: "ghost",
				class: "back-button",
				onClick: $
			}, {
				default: _(() => [s(S, { name: "arrow-left" }), c[0] ||= o(" Back to albums ", -1)]),
				_: 1
			})), [[h(T), {
				group: "actions",
				order: 0
			}]]),
			a("div", it, [a("h1", at, m(N.value ? h(se)(N.value) : "Album"), 1), N.value ? (d(), i("p", ot, m(N.value.photo_count) + " " + m(h(et)(N.value.photo_count, "photo", "photos")), 1)) : r("", !0)]),
			N.value && N.value.photos.length > 0 ? v((d(), n(C, {
				key: 0,
				variant: "subtle",
				class: "slideshow-button",
				onClick: cn
			}, {
				default: _(() => [s(S, { name: "play" }), c[1] ||= o(" Slideshow ", -1)]),
				_: 1
			})), [[h(T), {
				group: "actions",
				order: 1
			}]]) : r("", !0)
		])]), P.value ? (d(), i("div", st, [s(ce, { size: "md" }), c[2] ||= a("p", null, "Loading album…", -1)])) : F.value ? (d(), n(w, {
			key: 1,
			icon: "alert-circle",
			title: k,
			description: F.value && F.value !== k ? F.value : void 0,
			role: "alert"
		}, {
			actions: _(() => [s(C, {
				variant: "solid",
				onClick: Z
			}, {
				default: _(() => [...c[3] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : M.value ? N.value ? N.value.photos.length === 0 ? (d(), n(w, {
			key: 4,
			icon: "image",
			title: "No photos"
		}, {
			default: _(() => [...c[8] ||= [a("p", null, "This album is empty.", -1)]]),
			_: 1
		})) : (d(), i("div", {
			key: 5,
			ref_key: "sizerEl",
			ref: L,
			class: "photo-grid-sizer",
			style: l(on.value)
		}, [a("div", {
			class: "photo-grid",
			style: l(sn.value)
		}, [(d(!0), i(e, null, p(an.value, (e) => v((d(), i("button", {
			key: e.photo.id,
			type: "button",
			class: "photo-card",
			onClick: (t) => Q(e.photo.id),
			onKeydown: [y(b((t) => Q(e.photo.id), ["prevent"]), ["enter"]), y(b((t) => Q(e.photo.id), ["prevent"]), ["space"])]
		}, [a("div", lt, [e.photo.thumbnail_url && !I.value.has(e.photo.id) ? (d(), i("img", {
			key: 0,
			src: h(tn)(e.photo.thumbnail_url),
			alt: e.photo.name,
			loading: "lazy",
			onError: (t) => function(e) {
				I.value.add(e);
			}(e.photo.id)
		}, null, 40, ut)) : (d(), i("div", dt, [s(S, { name: "image" })]))]), a("div", D, [a("p", {
			class: "photo-name",
			title: e.photo.name
		}, m(e.photo.name), 9, O)])], 40, ct)), [[h(T), h(rn)("photos", e.index)]])), 128))], 4)], 4)) : (d(), n(w, {
			key: 3,
			icon: "image",
			title: "Album not found"
		}, {
			default: _(() => [c[7] ||= a("p", null, "This album could not be found.", -1), s(C, {
				variant: "subtle",
				onClick: $
			}, {
				default: _(() => [...c[6] ||= [o("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (d(), n(w, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: _(() => [c[5] ||= a("p", null, "Open this page from your photo libraries.", -1), s(C, {
				variant: "subtle",
				onClick: $
			}, {
				default: _(() => [...c[4] ||= [o("Go to albums", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-6d0003c0"]]);
export { A as default };

//# sourceMappingURL=PhotoAlbumPage-BiOlaEcI.js.map