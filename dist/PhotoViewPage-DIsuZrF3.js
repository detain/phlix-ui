import { r as e } from "./wireErrors-Bk26I41o.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./photos-D3eEvI49.js";
import { n as ee } from "./photo-GfGohAjk.js";
import { d as i, f as a } from "./messages-otwvvF1J.js";
import { t as o } from "./Button-CwZhd4pO.js";
import { t as s } from "./EmptyState-CSOPsLyB.js";
import { t as te } from "./Spinner-CftQ87Tn.js";
import { a as ne } from "./shortcuts-BKz61PD7.js";
import { r as re } from "./useFocusTrap-BqEcSVwv.js";
import { t as ie } from "./safeHref-Be5nFpx7.js";
import { Fragment as ae, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as oe, normalizeClass as se, normalizeStyle as ce, onBeforeUnmount as le, onMounted as ue, openBlock as g, ref as _, renderList as de, toDisplayString as v, unref as y, watch as fe, withCtx as b } from "vue";
import { useRoute as pe, useRouter as me } from "vue-router";
// src/pages/PhotoViewPage.vue?vue&type=script&setup=true&lang.ts
var he = { class: "photo-view-page" }, ge = { class: "page-header" }, _e = { class: "header-content" }, ve = {
	key: 0,
	class: "photo-name"
}, ye = { class: "header-actions" }, be = ["href"], x = {
	key: 0,
	class: "loading-state"
}, xe = {
	key: 2,
	class: "photo-view"
}, Se = ["src", "alt"], Ce = {
	key: 1,
	class: "image-placeholder"
}, we = { class: "metadata-sidebar" }, Te = { class: "sidebar-section" }, Ee = { class: "metadata-list" }, De = { class: "metadata-item" }, Oe = { class: "metadata-item" }, S = { key: 0 }, C = { key: 1 }, w = {
	key: 0,
	class: "sidebar-section"
}, T = { class: "exif-list" }, ke = { class: "sidebar-section" }, Ae = { class: "nav-info" }, je = { key: 0 }, E = "Couldn’t load photo", D = /*#__PURE__*/ a(/* @__PURE__ */ h({
	__name: "PhotoViewPage",
	props: { id: {} },
	setup(a) {
		let h = oe("phlixConfig", null), D = a, O = t(), { imgSrc: k } = n(), A = pe(), j = me(), M = c(() => {
			let e = A.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), N = c(() => {
			let e = A.query.album_id;
			return typeof e == "string" && e ? e : null;
		}), P = _(null), F = _([]), I = _(!1), L = _(null), R = _(!1), z = _(1), B = _(!1), V = c(() => P.value ? F.value.findIndex((e) => e.id === P.value.id) : -1), H = c(() => V.value > 0), U = c(() => V.value < F.value.length - 1), W = c(() => H.value ? F.value[V.value - 1] : null), G = c(() => U.value ? F.value[V.value + 1] : null), K = c(() => P.value?.exif ? ee(P.value.exif) : []), q = 0;
		async function J() {
			if (!D.id) return;
			let t = ++q;
			I.value = !0, L.value = null, R.value = !1;
			try {
				let e = await r.getPhoto(O.value, D.id);
				if (t !== q) return;
				if (P.value = e, N.value && M.value) {
					let e = await r.getAlbum(O.value, N.value, M.value);
					if (t !== q) return;
					F.value = e.photos;
				} else F.value = [];
			} catch (n) {
				if (t !== q) return;
				L.value = e(n, E, h?.locale), P.value = null;
			} finally {
				t === q && (I.value = !1);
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
		function Me() {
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
		function Ne() {
			R.value = !0;
		}
		function $(e) {
			e.ctrlKey || e.metaKey || e.altKey || ne(e.target) || re() > 0 || e.defaultPrevented || (e.key === "ArrowLeft" && H.value ? Y() : e.key === "ArrowRight" && U.value ? X() : e.key === "Escape" && B.value ? Me() : (e.key === "z" || e.key === "Z") && Z());
		}
		return ue(() => {
			J(), window.addEventListener("keydown", $);
		}), le(() => {
			window.removeEventListener("keydown", $);
		}), fe(() => D.id, () => {
			J();
		}), (e, t) => (g(), d("div", he, [f("header", ge, [f("div", _e, [
			m(o, {
				variant: "ghost",
				class: "back-button",
				onClick: Q
			}, {
				default: b(() => [m(i, { name: "arrow-left" }), t[0] ||= p(" Back ", -1)]),
				_: 1
			}),
			P.value ? (g(), d("h1", ve, v(P.value.name), 1)) : u("", !0),
			f("div", ye, [P.value ? (g(), l(o, {
				key: 0,
				variant: "subtle",
				title: "Toggle zoom (Z)",
				onClick: Z
			}, {
				default: b(() => [m(i, { name: B.value ? "fullscreen-exit" : "expand" }, null, 8, ["name"])]),
				_: 1
			})) : u("", !0), P.value?.full_url ? (g(), d("a", {
				key: 1,
				href: y(ie)(y(k)(P.value.full_url)),
				download: "",
				class: "download-link",
				target: "_blank",
				rel: "noopener"
			}, [m(o, {
				variant: "subtle",
				title: "Download"
			}, {
				default: b(() => [m(i, { name: "arrow-down" })]),
				_: 1
			})], 8, be)) : u("", !0)])
		])]), I.value ? (g(), d("div", x, [m(te, { size: "md" }), t[1] ||= f("p", null, "Loading photo…", -1)])) : L.value ? (g(), l(s, {
			key: 1,
			icon: "alert-circle",
			title: E,
			description: L.value && L.value !== E ? L.value : void 0
		}, {
			actions: b(() => [m(o, {
				variant: "solid",
				onClick: J
			}, {
				default: b(() => [...t[2] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : P.value ? (g(), d("div", xe, [f("div", { class: se(["image-container", { zoomed: B.value }]) }, [
			f("div", {
				class: "image-wrapper",
				style: ce({ transform: `scale(${z.value})` })
			}, [P.value.full_url && !R.value ? (g(), d("img", {
				key: 0,
				src: y(k)(P.value.full_url),
				alt: P.value.name,
				title: "Zoom: click here, use the header zoom button, or press Z",
				"aria-describedby": "photo-view-key-hints",
				onError: Ne,
				onClick: Z
			}, null, 40, Se)) : (g(), d("div", Ce, [m(i, { name: "image" }), t[3] ||= f("p", null, "Couldn’t load image", -1)]))], 4),
			H.value ? (g(), l(o, {
				key: 0,
				variant: "ghost",
				class: "nav-button nav-prev",
				onClick: Y
			}, {
				default: b(() => [m(i, { name: "chevron-left" })]),
				_: 1
			})) : u("", !0),
			U.value ? (g(), l(o, {
				key: 1,
				variant: "ghost",
				class: "nav-button nav-next",
				onClick: X
			}, {
				default: b(() => [m(i, { name: "chevron-right" })]),
				_: 1
			})) : u("", !0)
		], 2), f("aside", we, [
			f("div", Te, [t[6] ||= f("h3", { class: "section-title" }, "File info", -1), f("dl", Ee, [f("div", De, [t[4] ||= f("dt", null, "Filename", -1), f("dd", null, v(P.value.name), 1)]), f("div", Oe, [t[5] ||= f("dt", null, "Resolution", -1), P.value.exif.width && P.value.exif.height ? (g(), d("dd", S, v(P.value.exif.width) + " × " + v(P.value.exif.height), 1)) : (g(), d("dd", C, "Unknown"))])])]),
			K.value.length > 0 ? (g(), d("div", w, [t[7] ||= f("h3", { class: "section-title" }, "Camera info", -1), f("ul", T, [(g(!0), d(ae, null, de(K.value, (e, t) => (g(), d("li", { key: t }, v(e), 1))), 128))])])) : u("", !0),
			f("div", ke, [t[9] ||= f("h3", { class: "section-title" }, "Navigation", -1), f("div", Ae, [F.value.length > 0 ? (g(), d("p", je, " Photo " + v(V.value + 1) + " of " + v(F.value.length), 1)) : u("", !0), t[8] ||= f("div", {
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
		])])) : (g(), l(s, {
			key: 3,
			icon: "image",
			title: "Photo not found"
		}, {
			default: b(() => [t[11] ||= f("p", null, "This photo could not be found.", -1), m(o, {
				variant: "subtle",
				onClick: Q
			}, {
				default: b(() => [...t[10] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-d027d633"]]);
export { D as default };

//# sourceMappingURL=PhotoViewPage-DIsuZrF3.js.map