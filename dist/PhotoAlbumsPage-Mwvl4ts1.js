import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeStyle as l, onBeforeUnmount as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as _, withCtx as v, withDirectives as y, withKeys as b, withModifiers as x } from "vue";
import { r as te } from "./wireErrors-Dk2wZOLC.js";
import { useRoute as ne, useRouter as re } from "vue-router";
import { n as ie } from "./useApiBase-BXD5Hbq6.js";
import { t as ae } from "./useImageSrc-CaP_4WBe.js";
import { n as oe } from "./useMessages-CHdJ-LPD.js";
import { t as se } from "./useLibrariesStore-XuI0Ld-P.js";
import { t as ce } from "./photos-Ds413hVn.js";
import { t as S } from "./photo-B9POY1F_.js";
import { t as C } from "./Icon-CW9FfPUX.js";
import { t as w } from "./EmptyState-C6OX1yXY.js";
import { t as le } from "./Spinner-CcNNO_Me.js";
import { t as ue } from "./Button-CvISsL1K.js";
import { n as de, t as et } from "./focusable-l1Lj_jgT.js";
import { c as tt, l as nt, t as T } from "./virtual-grid-Bw0S3cZm.js";
import { c as rt } from "./messages-BYktoii9.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoAlbumsPage.vue?vue&type=script&setup=true&lang.ts
var it = { class: "photo-albums-page" }, at = { class: "page-header" }, ot = { class: "header-content" }, st = { class: "page-title" }, ct = {
	key: 0,
	class: "library-name"
}, lt = {
	key: 0,
	class: "loading-state"
}, ut = { class: "library-picker" }, dt = { class: "group-label" }, en = ["onClick", "onKeydown"], tn = { class: "album-cover" }, nn = ["src", "alt"], rn = {
	key: 1,
	class: "album-cover-placeholder"
}, an = { class: "album-info" }, on = { class: "album-title" }, sn = { class: "album-count" }, D = "Couldn’t load albums", O = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "PhotoAlbumsPage",
	setup(c) {
		let E = ee("phlixConfig", null), { t: O } = oe(), cn = E?.locale?.replace(/_/g, "-"), k = ie(), { imgSrc: ln } = ae(), A = se(), un = ne(), j = re(), M = t(() => {
			let e = un.query.library_id;
			return typeof e == "string" && e ? e : A.items.find((e) => e.type === "photo")?.id ?? null;
		}), N = t(() => M.value ? A.byId(M.value) : null), P = p([]), F = p(!1), I = p(null), L = 0, R = t(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of P.value) {
				let n = t.date.split("-");
				if (n.length >= 2) {
					let r = n[0], i = n[1], a = new Date(parseInt(r), parseInt(i) - 1, 1).toLocaleDateString(cn, {
						year: "numeric",
						month: "long"
					});
					e.has(a) || e.set(a, []), e.get(a).push(t);
				} else {
					let n = O("photos.undated");
					e.has(n) || e.set(n, []), e.get(n).push(t);
				}
			}
			return Array.from(e.entries()).map(([e, t]) => ({
				label: e,
				albums: t
			}));
		});
		async function z() {
			if (!M.value) return;
			let e = ++L;
			F.value = !0, I.value = null;
			try {
				let t = await ce.getAlbums(k.value, M.value);
				if (e !== L) return;
				P.value = t;
			} catch (t) {
				if (e !== L) return;
				I.value = te(t, D, E?.locale), P.value = [];
			} finally {
				e === L && (F.value = !1);
			}
		}
		function B(e) {
			j.push({
				path: `/app/photo/album/${e.id}`,
				query: M.value ? { library_id: M.value } : {}
			});
		}
		d(async () => {
			await A.load(k.value), M.value && z();
		}), _(M, () => {
			M.value && z();
		}), u(() => {
			L += 1;
		});
		let dn = t(() => !M.value && A.items.length > 0), V = t(() => A.items.filter((e) => e.type === "photo")), H = et(), U = p(null), W = p(0), G = p(0), K = p(0), q = 0;
		function er() {
			let e = U.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (G.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (K.value = t.width, q = typeof window < "u" ? window.scrollY + t.top : 0);
			}
			typeof window < "u" && (W.value = Math.max(0, window.scrollY - q));
		}
		function J() {
			let e = typeof window < "u" ? Math.max(0, window.scrollY - q) : 0;
			e !== W.value && (W.value = e);
		}
		let Y = 0;
		function X() {
			Y ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				Y = 0, er();
			});
		}
		let Z = t(() => {
			let e = R.value, t = nt({
				...T,
				scrollTop: 0,
				viewportHeight: 0,
				containerWidth: K.value,
				itemCount: 0
			}), n = tt({
				scrollTop: W.value,
				viewportHeight: G.value,
				groupSizes: e.map((e) => e.albums.length),
				columns: t.columns,
				rowHeight: t.rowHeight,
				headerHeight: 56,
				separator: 32,
				overscan: T.overscan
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
		}), tr = t(() => Z.value.views), nr = t(() => Z.value.windowed ? {
			height: `${Z.value.totalHeight}px`,
			position: "relative"
		} : {}), Q = null;
		function $() {
			!Q && typeof ResizeObserver < "u" && U.value && (Q = new ResizeObserver(() => X()), Q.observe(U.value));
		}
		return d(() => {
			typeof window < "u" && (window.addEventListener("scroll", J, { passive: !0 }), window.addEventListener("resize", X)), X(), $();
		}), _(R, () => X(), { flush: "post" }), _(U, (e) => {
			e && (Q?.disconnect(), Q = null, $(), X());
		}, { flush: "post" }), u(() => {
			typeof window < "u" && (window.removeEventListener("scroll", J), window.removeEventListener("resize", X)), Y &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(Y) : clearTimeout(Y), 0), Q?.disconnect(), Q = null;
		}), (t, c) => (f(), i("div", it, [a("header", at, [a("div", ot, [a("h1", st, [s(C, {
			name: "image",
			class: "title-icon"
		}), c[0] ||= o(" Photo albums ", -1)]), N.value ? (f(), i("p", ct, h(N.value.name), 1)) : r("", !0)])]), F.value ? (f(), i("div", lt, [s(le, { size: "md" }), c[1] ||= a("p", null, "Loading albums…", -1)])) : I.value ? (f(), n(w, {
			key: 1,
			icon: "alert-circle",
			title: D,
			description: I.value && I.value !== D ? I.value : void 0,
			role: "alert"
		}, {
			actions: v(() => [s(ue, {
				variant: "solid",
				onClick: z
			}, {
				default: v(() => [...c[2] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : dn.value ? (f(), n(w, {
			key: 2,
			icon: "image",
			title: "Select a photo library"
		}, {
			default: v(() => [c[3] ||= a("p", null, "Choose a photo library to browse:", -1), a("div", ut, [(f(!0), i(e, null, m(V.value, (e, t) => y((f(), n(ue, {
				key: e.id,
				variant: "subtle",
				onClick: (t) => function(e) {
					j.replace({ query: { library_id: e } });
				}(e.id)
			}, {
				default: v(() => [o(h(e.name), 1)]),
				_: 2
			}, 1032, ["onClick"])), [[g(de), g(H)("picker", t)]])), 128))])]),
			_: 1
		})) : !F.value && V.value.length === 0 ? (f(), n(w, {
			key: 3,
			icon: "image",
			title: "No photo libraries"
		}, {
			default: v(() => [...c[4] ||= [a("p", null, "You don’t have any photo libraries configured.", -1)]]),
			_: 1
		})) : !F.value && P.value.length === 0 ? (f(), n(w, {
			key: 4,
			icon: "image",
			title: "No albums yet"
		}, {
			default: v(() => [...c[5] ||= [a("p", null, "This library has no photos.", -1)]]),
			_: 1
		})) : (f(), i("div", {
			key: 5,
			ref_key: "contentEl",
			ref: U,
			class: "albums-content",
			style: l(nr.value)
		}, [(f(!0), i(e, null, m(tr.value, (t) => (f(), i("section", {
			key: t.label,
			style: l(t.sectionStyle),
			class: "album-group"
		}, [a("h2", dt, h(t.label), 1), a("div", {
			class: "albums-grid-sizer",
			style: l(t.sizerStyle)
		}, [a("div", {
			class: "albums-grid",
			style: l(t.innerStyle)
		}, [(f(!0), i(e, null, m(t.entries, (e) => y((f(), i("button", {
			key: e.album.id,
			type: "button",
			class: "album-card",
			onClick: (t) => B(e.album),
			onKeydown: [b(x((t) => B(e.album), ["prevent"]), ["enter"]), b(x((t) => B(e.album), ["prevent"]), ["space"])]
		}, [a("div", tn, [e.album.cover_photo?.thumbnail_url ? (f(), i("img", {
			key: 0,
			src: g(ln)(e.album.cover_photo.thumbnail_url),
			alt: g(S)(e.album),
			loading: "lazy"
		}, null, 8, nn)) : (f(), i("div", rn, [s(C, { name: "image" })]))]), a("div", an, [a("h3", on, h(g(S)(e.album)), 1), a("p", sn, h(function(e) {
			return rt(e, "photo", "photos");
		}(e.album.photo_count)), 1)])], 40, en)), [[g(de), g(H)("albums", e.index)]])), 128))], 4)], 4)], 4))), 128))], 4))]));
	}
}), [["__scopeId", "data-v-a92d18c0"]]);
export { O as default };

//# sourceMappingURL=PhotoAlbumsPage-Mwvl4ts1.js.map