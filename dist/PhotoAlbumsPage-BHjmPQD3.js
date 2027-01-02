import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeStyle as l, onBeforeUnmount as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as _, withCtx as v, withDirectives as te, withKeys as y, withModifiers as b } from "vue";
import { r as ne } from "./wireErrors-DwE17KLg.js";
import { useRoute as re, useRouter as ie } from "vue-router";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { n as se } from "./useMessages-jvpG1uPT.js";
import { t as ce } from "./useLibrariesStore-Bvh_3Z5O.js";
import { t as le } from "./photos-CVNJYIsG.js";
import { t as x } from "./photo-B9POY1F_.js";
import { t as S } from "./Icon-CW9FfPUX.js";
import { t as C } from "./EmptyState-C0b6xKuh.js";
import { t as ue } from "./Spinner-D13j5S0J.js";
import { t as w } from "./Button-CvISsL1K.js";
import { n as T, t as de } from "./focusable-l1Lj_jgT.js";
import { c as et, l as tt, t as E } from "./virtual-grid-Bw0S3cZm.js";
import { c as nt } from "./messages-BSikB7pl.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var rt = { class: "photo-albums-page" }, it = { class: "page-header" }, at = { class: "header-content" }, ot = { class: "page-title" }, st = {
	key: 0,
	class: "library-name"
}, ct = {
	key: 0,
	class: "loading-state"
}, lt = { class: "library-picker" }, ut = { class: "group-label" }, dt = ["onClick", "onKeydown"], en = { class: "album-cover" }, tn = ["src", "alt"], nn = {
	key: 1,
	class: "album-cover-placeholder"
}, rn = { class: "album-info" }, an = { class: "album-title" }, on = { class: "album-count" }, O = "Couldn’t load albums", k = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "PhotoAlbumsPage",
	setup(c) {
		let D = ee("phlixConfig", null), { t: k } = se(), sn = D?.locale?.replace(/_/g, "-"), A = ae(), { imgSrc: cn } = oe(), j = ce(), ln = re(), M = ie(), N = t(() => {
			let e = ln.query.library_id;
			return typeof e == "string" && e ? e : j.items.find((e) => e.type === "photo")?.id ?? null;
		}), P = t(() => N.value ? j.byId(N.value) : null), F = p([]), I = p(!1), L = p(null), R = 0, z = t(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of F.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString(sn, {
						year: "numeric",
						month: "long"
					});
					e.has(a) || e.set(a, []), e.get(a).push(t);
				} else {
					let n = k("photos.undated");
					e.has(n) || e.set(n, []), e.get(n).push(t);
				}
			}
			return Array.from(e.entries()).map(([e, t]) => ({
				label: e,
				albums: t
			}));
		});
		async function B() {
			if (!N.value) return;
			let e = ++R;
			I.value = !0, L.value = null;
			try {
				let t = await le.getAlbums(A.value, N.value);
				if (e !== R) return;
				F.value = t;
			} catch (t) {
				if (e !== R) return;
				L.value = ne(t, O, D?.locale), F.value = [];
			} finally {
				e === R && (I.value = !1);
			}
		}
		function V(e) {
			M.push({
				path: `/app/photo/album/${e.id}`,
				query: N.value ? { library_id: N.value } : {}
			});
		}
		d(async () => {
			await j.load(A.value), N.value && B();
		}), _(N, () => {
			N.value && B();
		}), u(() => {
			R += 1;
		});
		let un = t(() => !N.value && j.items.length > 0), H = t(() => j.items.filter((e) => e.type === "photo")), U = de(), W = p(null), G = p(0), K = p(0), q = p(0);
		function dn() {
			let e = W.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (K.value = t), typeof window < "u" && (G.value = window.scrollY), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (q.value = t.width);
			}
		}
		function J() {
			typeof window < "u" && (G.value = window.scrollY);
		}
		let Y = 0;
		function X() {
			Y ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				Y = 0, dn();
			});
		}
		let Z = t(() => {
			let e = z.value, t = tt({
				...E,
				scrollTop: 0,
				viewportHeight: 0,
				containerWidth: q.value,
				itemCount: 0
			}), n = et({
				scrollTop: G.value,
				viewportHeight: K.value,
				groupSizes: e.map((e) => e.albums.length),
				columns: t.columns,
				rowHeight: t.rowHeight,
				headerHeight: 56,
				separator: 32,
				overscan: E.overscan
			}), r = n.groups.length < e.length || n.groups.some((t) => {
				let n = e[t.groupIndex];
				return t.startIndex > 0 || t.endIndex < n.albums.length;
			});
			return {
				views: n.groups.map((t) => {
					let n = e[t.groupIndex], i = [];
					for (let e = t.startIndex; e < t.endIndex; e++) {
						let t = n.albums[e];
						t && i.push({
							album: t,
							index: e
						});
					}
					return {
						label: n.label,
						entries: i,
						sectionStyle: r ? {
							position: "absolute",
							top: `${t.top}px`,
							left: "0",
							right: "0"
						} : {},
						sizerStyle: r ? {
							height: `${t.gridHeight}px`,
							position: "relative"
						} : {},
						innerStyle: r ? {
							position: "absolute",
							top: "0",
							left: "0",
							right: "0",
							transform: `translateY(${t.padTop}px)`
						} : {}
					};
				}),
				windowed: r,
				totalHeight: n.totalHeight
			};
		}), er = t(() => Z.value.views), tr = t(() => Z.value.windowed ? {
			height: `${Z.value.totalHeight}px`,
			position: "relative"
		} : {}), Q = null;
		function $() {
			!Q && typeof ResizeObserver < "u" && W.value && (Q = new ResizeObserver(() => X()), Q.observe(W.value));
		}
		return d(() => {
			typeof window < "u" && (window.addEventListener("scroll", J, { passive: !0 }), window.addEventListener("resize", X)), X(), $();
		}), _(z, () => X(), { flush: "post" }), _(W, (e) => {
			e && (Q?.disconnect(), Q = null, $(), X());
		}, { flush: "post" }), u(() => {
			typeof window < "u" && (window.removeEventListener("scroll", J), window.removeEventListener("resize", X)), Y &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(Y) : clearTimeout(Y), 0), Q?.disconnect(), Q = null;
		}), (t, c) => (f(), i("div", rt, [a("header", it, [a("div", at, [a("h1", ot, [s(S, {
			name: "image",
			class: "title-icon"
		}), c[0] ||= o(" Photo albums ", -1)]), P.value ? (f(), i("p", st, h(P.value.name), 1)) : r("", !0)])]), I.value ? (f(), i("div", ct, [s(ue, { size: "md" }), c[1] ||= a("p", null, "Loading albums…", -1)])) : L.value ? (f(), n(C, {
			key: 1,
			icon: "alert-circle",
			title: O,
			description: L.value && L.value !== O ? L.value : void 0,
			role: "alert"
		}, {
			actions: v(() => [s(w, {
				variant: "solid",
				onClick: B
			}, {
				default: v(() => [...c[2] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : un.value ? (f(), n(C, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: v(() => [c[3] ||= a("p", null, "Choose a photo library to browse:", -1), a("div", lt, [(f(!0), i(e, null, m(H.value, (e, t) => te((f(), n(w, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => function(e) {
					M.replace({ query: { library_id: e } });
				}(e.id)
			}, {
				default: v(() => [o(h(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"])), [[g(T), g(U)("picker", t)]])), 128))])]),
			_: 1
		})) : !I.value && H.value.length === 0 ? (f(), n(C, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: v(() => [...c[4] ||= [a("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !I.value && F.value.length === 0 ? (f(), n(C, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: v(() => [...c[5] ||= [a("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (f(), i("div", {
			key: 5,
			ref_key: "contentEl",
			ref: W,
			class: "albums-content",
			style: l(tr.value)
		}, [(f(!0), i(e, null, m(er.value, (t) => (f(), i("section", {
			key: t.label,
			style: l(t.sectionStyle),
			class: "album-group"
		}, [a("h2", ut, h(t.label), 1), a("div", {
			class: "albums-grid-sizer",
			style: l(t.sizerStyle)
		}, [a("div", {
			class: "albums-grid",
			style: l(t.innerStyle)
		}, [(f(!0), i(e, null, m(t.entries, (e) => te((f(), i("button", {
			key: e.album.id,
			type: "button",
			class: "album-card",
			onClick: (t) => V(e.album),
			onKeydown: [y(b((t) => V(e.album), ["prevent"]), ["enter"]), y(b((t) => V(e.album), ["prevent"]), ["space"])]
		}, [a("div", en, [e.album.cover_photo?.thumbnail_url ? (f(), i("img", {
			key: 0,
			src: g(cn)(e.album.cover_photo.thumbnail_url),
			alt: g(x)(e.album),
			loading: "lazy"
		}, null, 8, tn)) : (f(), i("div", nn, [s(S, { name: "image" })]))]), a("div", rn, [a("h3", an, h(g(x)(e.album)), 1), a("p", on, h(function(e) {
			return nt(e, "photo", "photos");
		}(e.album.photo_count)), 1)])], 40, dt)), [[g(T), g(U)("albums", e.index)]])), 128))], 4)], 4)], 4))), 128))], 4))]));
	}
}), [["__scopeId", "data-v-f10c9178"]]);
export { k as default };

//# sourceMappingURL=PhotoAlbumsPage-BHjmPQD3.js.map