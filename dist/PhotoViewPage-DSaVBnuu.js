import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-Db4TOGSK.js";
import { n as ee } from "./photo-GfGohAjk.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./Spinner-Ddx9twB8.js";
import { a as ne } from "./shortcuts-CF1at6o3.js";
import { r as re } from "./useFocusTrap-BqEcSVwv.js";
import { t as s } from "./safeHref-Be5nFpx7.js";
import { Fragment as ie, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as ae, normalizeStyle as oe, onBeforeUnmount as se, onMounted as ce, openBlock as g, ref as _, renderList as le, toDisplayString as v, unref as y, watch as ue, withCtx as b } from "vue";
import { useRoute as de, useRouter as fe } from "vue-router";
// src/pages/PhotoViewPage.vue?vue&type=script&setup=true&lang.ts
var pe = { class: "photo-view-page" }, me = { class: "page-header" }, he = { class: "header-content" }, ge = {
	key: 0,
	class: "photo-name"
}, _e = { class: "header-actions" }, ve = ["href"], ye = {
	key: 0,
	class: "loading-state"
}, be = {
	key: 2,
	class: "photo-view"
}, xe = ["src", "alt"], Se = {
	key: 1,
	class: "image-placeholder"
}, Ce = { class: "metadata-sidebar" }, we = { class: "sidebar-section" }, Te = { class: "metadata-list" }, Ee = { class: "metadata-item" }, x = { class: "metadata-item" }, S = { key: 0 }, C = { key: 1 }, w = {
	key: 0,
	class: "sidebar-section"
}, T = { class: "exif-list" }, E = { class: "sidebar-section" }, D = { class: "nav-info" }, De = { key: 0 }, O = /*#__PURE__*/ i(/* @__PURE__ */ h({
	__name: "PhotoViewPage",
	props: { id: {} },
	setup(i) {
		let h = i, O = e(), { imgSrc: k } = t(), A = de(), j = fe(), M = c(() => {
			let e = A.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), N = c(() => {
			let e = A.query.album_id;
			return typeof e == "string" && e ? e : null;
		}), P = _(null), F = _([]), I = _(!1), L = _(null), R = _(!1), z = _(1), B = _(!1), V = c(() => P.value ? F.value.findIndex((e) => e.id === P.value.id) : -1), H = c(() => V.value > 0), U = c(() => V.value < F.value.length - 1), W = c(() => H.value ? F.value[V.value - 1] : null), G = c(() => U.value ? F.value[V.value + 1] : null), K = c(() => P.value?.exif ? ee(P.value.exif) : []), q = 0;
		async function J() {
			if (!h.id) return;
			let e = ++q;
			I.value = !0, L.value = null, R.value = !1;
			try {
				let t = await n.getPhoto(O.value, h.id);
				if (e !== q) return;
				if (P.value = t, N.value && M.value) {
					let t = await n.getAlbum(O.value, N.value, M.value);
					if (e !== q) return;
					F.value = t.photos;
				} else F.value = [];
			} catch (t) {
				if (e !== q) return;
				L.value = t instanceof Error ? t.message : "Failed to load photo", P.value = null;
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
		function Oe() {
			z.value = 1, B.value = !1;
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
		function ke() {
			R.value = !0;
		}
		function $(e) {
			e.ctrlKey || e.metaKey || e.altKey || ne(e.target) || re() > 0 || e.defaultPrevented || (e.key === "ArrowLeft" && H.value ? Y() : e.key === "ArrowRight" && U.value ? X() : e.key === "Escape" && B.value ? Oe() : (e.key === "z" || e.key === "Z") && Z());
		}
		return ce(() => {
			J(), window.addEventListener("keydown", $);
		}), se(() => {
			window.removeEventListener("keydown", $);
		}), ue(() => h.id, () => {
			J();
		}), (e, t) => (g(), d("div", pe, [f("header", me, [f("div", he, [
			m(a, {
				variant: "ghost",
				class: "back-button",
				onClick: Q
			}, {
				default: b(() => [m(r, { name: "arrow-left" }), t[0] ||= p(" Back ", -1)]),
				_: 1
			}),
			P.value ? (g(), d("h1", ge, v(P.value.name), 1)) : u("", !0),
			f("div", _e, [P.value ? (g(), l(a, {
				key: 0,
				variant: "subtle",
				title: "Toggle zoom (Z)",
				onClick: Z
			}, {
				default: b(() => [m(r, { name: B.value ? "fullscreen-exit" : "expand" }, null, 8, ["name"])]),
				_: 1
			})) : u("", !0), P.value?.full_url ? (g(), d("a", {
				key: 1,
				href: y(s)(y(k)(P.value.full_url)),
				download: "",
				class: "download-link",
				target: "_blank",
				rel: "noopener"
			}, [m(a, {
				variant: "subtle",
				title: "Download"
			}, {
				default: b(() => [m(r, { name: "arrow-down" })]),
				_: 1
			})], 8, ve)) : u("", !0)])
		])]), I.value ? (g(), d("div", ye, [m(te, { size: "md" }), t[1] ||= f("p", null, "Loading photo…", -1)])) : L.value ? (g(), l(o, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load photo",
			description: L.value
		}, {
			actions: b(() => [m(a, {
				variant: "solid",
				onClick: J
			}, {
				default: b(() => [...t[2] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : P.value ? (g(), d("div", be, [f("div", { class: ae(["image-container", { zoomed: B.value }]) }, [
			f("div", {
				class: "image-wrapper",
				style: oe({ transform: `scale(${z.value})` })
			}, [P.value.full_url && !R.value ? (g(), d("img", {
				key: 0,
				src: y(k)(P.value.full_url),
				alt: P.value.name,
				title: "Zoom: click here, use the header zoom button, or press Z",
				"aria-describedby": "photo-view-key-hints",
				onError: ke,
				onClick: Z
			}, null, 40, xe)) : (g(), d("div", Se, [m(r, { name: "image" }), t[3] ||= f("p", null, "Couldn’t load image", -1)]))], 4),
			H.value ? (g(), l(a, {
				key: 0,
				variant: "ghost",
				class: "nav-button nav-prev",
				onClick: Y
			}, {
				default: b(() => [m(r, { name: "chevron-left" })]),
				_: 1
			})) : u("", !0),
			U.value ? (g(), l(a, {
				key: 1,
				variant: "ghost",
				class: "nav-button nav-next",
				onClick: X
			}, {
				default: b(() => [m(r, { name: "chevron-right" })]),
				_: 1
			})) : u("", !0)
		], 2), f("aside", Ce, [
			f("div", we, [t[6] ||= f("h3", { class: "section-title" }, "File Info", -1), f("dl", Te, [f("div", Ee, [t[4] ||= f("dt", null, "Filename", -1), f("dd", null, v(P.value.name), 1)]), f("div", x, [t[5] ||= f("dt", null, "Resolution", -1), P.value.exif.width && P.value.exif.height ? (g(), d("dd", S, v(P.value.exif.width) + " × " + v(P.value.exif.height), 1)) : (g(), d("dd", C, "Unknown"))])])]),
			K.value.length > 0 ? (g(), d("div", w, [t[7] ||= f("h3", { class: "section-title" }, "Camera Info", -1), f("ul", T, [(g(!0), d(ie, null, le(K.value, (e, t) => (g(), d("li", { key: t }, v(e), 1))), 128))])])) : u("", !0),
			f("div", E, [t[9] ||= f("h3", { class: "section-title" }, "Navigation", -1), f("div", D, [F.value.length > 0 ? (g(), d("p", De, " Photo " + v(V.value + 1) + " of " + v(F.value.length), 1)) : u("", !0), t[8] ||= f("div", {
				id: "photo-view-key-hints",
				class: "nav-hints"
			}, [
				f("kbd", null, "←"),
				p(" Previous "),
				f("kbd", null, "→"),
				p(" Next "),
				f("kbd", null, "Z"),
				p(" Zoom "),
				f("kbd", null, "Esc"),
				p(" Reset ")
			], -1)])])
		])])) : (g(), l(o, {
			key: 3,
			icon: "image",
			title: "Photo not found"
		}, {
			default: b(() => [t[11] ||= f("p", null, "This photo could not be found.", -1), m(a, {
				variant: "subtle",
				onClick: Q
			}, {
				default: b(() => [...t[10] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-290c112b"]]);
export { O as default };

//# sourceMappingURL=PhotoViewPage-DSaVBnuu.js.map