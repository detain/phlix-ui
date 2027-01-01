import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as l, ref as u, renderList as ae, toDisplayString as d, unref as f, watch as oe, withCtx as p } from "vue";
import { r as m } from "./wireErrors-Cq8Zzm1R.js";
import { useRoute as se, useRouter as ce } from "vue-router";
import { n as le } from "./useApiBase-BXD5Hbq6.js";
import { t as ue } from "./useImageSrc-CaP_4WBe.js";
import { t as h } from "./photos-BQKqIjSC.js";
import { n as de } from "./photo-B9POY1F_.js";
import { n as g, t as _ } from "./Icon-CkPyiVbe.js";
import { t as v } from "./Button-D2q2A-Hr.js";
import { t as y } from "./EmptyState-CWbF6ybR.js";
import { t as et } from "./Spinner-BMGZyZTo.js";
import { a as tt } from "./shortcuts-aeWgbGhP.js";
import { a as nt } from "./useFocusTrap-Ckdbygze.js";
import { t as rt } from "./safeHref-DBJvnC9v.js";
// src/pages/PhotoViewPage.vue?vue&type=script&setup=true&lang.ts
var it = { class: "photo-view-page" }, at = { class: "page-header" }, ot = { class: "header-content" }, st = {
	key: 0,
	class: "photo-name"
}, ct = { class: "header-actions" }, lt = ["href"], ut = {
	key: 0,
	class: "loading-state"
}, dt = {
	key: 2,
	class: "photo-view"
}, en = ["src", "alt"], tn = {
	key: 1,
	class: "image-placeholder"
}, nn = { class: "metadata-sidebar" }, rn = { class: "sidebar-section" }, an = { class: "metadata-list" }, b = { class: "metadata-item" }, x = { class: "metadata-item" }, S = { key: 0 }, C = { key: 1 }, w = {
	key: 0,
	class: "sidebar-section"
}, T = { class: "exif-list" }, on = { class: "sidebar-section" }, sn = { class: "nav-info" }, cn = { key: 0 }, E = "Couldn’t load photo", D = /*#__PURE__*/ g(/* @__PURE__ */ c({
	__name: "PhotoViewPage",
	props: { id: {} },
	setup(c) {
		let g = ee("phlixConfig", null), D = c, O = le(), { imgSrc: k } = ue(), A = se(), j = ce(), M = t(() => {
			let e = A.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), N = t(() => {
			let e = A.query.album_id;
			return typeof e == "string" && e ? e : null;
		}), P = u(null), F = u([]), I = u(!1), L = u(null), R = u(!1), z = u(1), B = u(!1), V = t(() => P.value ? F.value.findIndex((e) => e.id === P.value.id) : -1), H = t(() => V.value > 0), U = t(() => V.value < F.value.length - 1), W = t(() => H.value ? F.value[V.value - 1] : null), G = t(() => U.value ? F.value[V.value + 1] : null), K = t(() => P.value?.exif ? de(P.value.exif) : []), q = 0;
		async function J() {
			if (!D.id) return;
			let e = ++q;
			I.value = !0, L.value = null, R.value = !1;
			try {
				let t = await h.getPhoto(O.value, D.id);
				if (e !== q) return;
				if (P.value = t, N.value && M.value) {
					let t = await h.getAlbum(O.value, N.value, M.value);
					if (e !== q) return;
					F.value = t.photos;
				} else F.value = [];
			} catch (t) {
				if (e !== q) return;
				L.value = m(t, E, g?.locale), P.value = null;
			} finally {
				e === q && (I.value = !1);
			}
		}
		function Y() {
			W.value && j.replace({
				path: `/app/photo/photo/${W.value.id}`,
				query: { ...A.query }
			});
		}
		function X() {
			G.value && j.replace({
				path: `/app/photo/photo/${G.value.id}`,
				query: { ...A.query }
			});
		}
		function Z() {
			B.value ? (z.value = 1, B.value = !1) : (z.value = 2, B.value = !0);
		}
		function Q() {
			N.value ? j.push({
				path: `/app/photo/album/${N.value}`,
				query: M.value ? { library_id: M.value } : {}
			}) : j.push({
				path: "/app/photo/albums",
				query: M.value ? { library_id: M.value } : {}
			});
		}
		function ln() {
			R.value = !0;
		}
		function $(e) {
			e.ctrlKey || e.metaKey || e.altKey || tt(e.target) || nt() > 0 || e.defaultPrevented || (e.key === "ArrowLeft" && H.value ? Y() : e.key === "ArrowRight" && U.value ? X() : e.key === "Escape" && B.value ? (z.value = 1, B.value = !1) : (e.key === "z" || e.key === "Z") && Z());
		}
		return ie(() => {
			J(), window.addEventListener("keydown", $);
		}), re(() => {
			window.removeEventListener("keydown", $);
		}), oe(() => D.id, () => {
			J();
		}), (t, c) => (l(), i("div", it, [a("header", at, [a("div", ot, [
			s(v, {
				variant: "ghost",
				class: "back-button",
				onClick: Q
			}, {
				default: p(() => [s(_, { name: "arrow-left" }), c[0] ||= o(" Back ", -1)]),
				_: 1
			}),
			P.value ? (l(), i("h1", st, d(P.value.name), 1)) : r("", !0),
			a("div", ct, [P.value ? (l(), n(v, {
				key: 0,
				variant: "subtle",
				title: "Toggle zoom (Z)",
				onClick: Z
			}, {
				default: p(() => [s(_, { name: B.value ? "fullscreen-exit" : "expand" }, null, 8, ["name"])]),
				_: 1
			})) : r("", !0), P.value?.full_url ? (l(), i("a", {
				key: 1,
				href: f(rt)(f(k)(P.value.full_url)),
				download: "",
				class: "download-link",
				target: "_blank",
				rel: "noopener"
			}, [s(v, {
				variant: "subtle",
				title: "Download"
			}, {
				default: p(() => [s(_, { name: "arrow-down" })]),
				_: 1
			})], 8, lt)) : r("", !0)])
		])]), I.value ? (l(), i("div", ut, [s(et, { size: "md" }), c[1] ||= a("p", null, "Loading photo…", -1)])) : L.value ? (l(), n(y, {
			key: 1,
			icon: "alert-circle",
			title: E,
			description: L.value && L.value !== E ? L.value : void 0,
			role: "alert"
		}, {
			actions: p(() => [s(v, {
				variant: "solid",
				onClick: J
			}, {
				default: p(() => [...c[2] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : P.value ? (l(), i("div", dt, [a("div", { class: te(["image-container", { zoomed: B.value }]) }, [
			a("div", {
				class: "image-wrapper",
				style: ne({ transform: `scale(${z.value})` })
			}, [P.value.full_url && !R.value ? (l(), i("img", {
				key: 0,
				src: f(k)(P.value.full_url),
				alt: P.value.name,
				title: "Zoom: click here, use the header zoom button, or press Z",
				"aria-describedby": "photo-view-key-hints",
				onError: ln,
				onClick: Z
			}, null, 40, en)) : (l(), i("div", tn, [s(_, { name: "image" }), c[3] ||= a("p", null, "Couldn’t load image", -1)]))], 4),
			H.value ? (l(), n(v, {
				key: 0,
				variant: "ghost",
				class: "nav-button nav-prev",
				onClick: Y
			}, {
				default: p(() => [s(_, { name: "chevron-left" })]),
				_: 1
			})) : r("", !0),
			U.value ? (l(), n(v, {
				key: 1,
				variant: "ghost",
				class: "nav-button nav-next",
				onClick: X
			}, {
				default: p(() => [s(_, { name: "chevron-right" })]),
				_: 1
			})) : r("", !0)
		], 2), a("aside", nn, [
			a("div", rn, [c[6] ||= a("h3", { class: "section-title" }, "File info", -1), a("dl", an, [a("div", b, [c[4] ||= a("dt", null, "Filename", -1), a("dd", null, d(P.value.name), 1)]), a("div", x, [c[5] ||= a("dt", null, "Resolution", -1), P.value.exif.width && P.value.exif.height ? (l(), i("dd", S, d(P.value.exif.width) + " × " + d(P.value.exif.height), 1)) : (l(), i("dd", C, "Unknown"))])])]),
			K.value.length > 0 ? (l(), i("div", w, [c[7] ||= a("h3", { class: "section-title" }, "Camera info", -1), a("ul", T, [(l(!0), i(e, null, ae(K.value, (e, t) => (l(), i("li", { key: t }, d(e), 1))), 128))])])) : r("", !0),
			a("div", on, [c[9] ||= a("h3", { class: "section-title" }, "Navigation", -1), a("div", sn, [F.value.length > 0 ? (l(), i("p", cn, " Photo " + d(V.value + 1) + " of " + d(F.value.length), 1)) : r("", !0), c[8] ||= a("div", {
				id: "photo-view-key-hints",
				class: "nav-hints"
			}, [
				a("kbd", null, "←"),
				o(" Previous "),
				a("kbd", null, "→"),
				o(" Next "),
				a("kbd", null, "Z"),
				o(" Zoom "),
				a("kbd", null, "Esc"),
				o(" Reset ")
			], -1)])])
		])])) : (l(), n(y, {
			key: 3,
			icon: "image",
			title: "Photo not found"
		}, {
			default: p(() => [c[11] ||= a("p", null, "This photo could not be found.", -1), s(v, {
				variant: "subtle",
				onClick: Q
			}, {
				default: p(() => [...c[10] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-ed235cd4"]]);
export { D as default };

//# sourceMappingURL=PhotoViewPage-DMA9ckQm.js.map