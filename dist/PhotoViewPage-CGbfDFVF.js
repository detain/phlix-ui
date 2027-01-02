import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as l, ref as u, renderList as ae, toDisplayString as d, unref as f, watch as oe, withCtx as p } from "vue";
import { r as se } from "./wireErrors-B2uk8Cbg.js";
import { useRoute as ce, useRouter as le } from "vue-router";
import { n as ue } from "./useApiBase-BXD5Hbq6.js";
import { t as de } from "./useImageSrc-CaP_4WBe.js";
import { t as m } from "./photos-ETFFjJE-.js";
import { n as et } from "./photo-B9POY1F_.js";
import { t as h } from "./Icon-CW9FfPUX.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as _ } from "./EmptyState-C6OX1yXY.js";
import { t as tt } from "./Spinner-D13j5S0J.js";
import { a as nt } from "./shortcuts-Bt6qXMkl.js";
import { a as rt } from "./useFocusTrap-Bhq5su6N.js";
import { t as it } from "./safeHref-DBJvnC9v.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoViewPage.vue?vue&type=script&setup=true&lang.ts
var at = { class: "photo-view-page" }, ot = { class: "page-header" }, st = { class: "header-content" }, ct = {
	key: 0,
	class: "photo-name"
}, lt = { class: "header-actions" }, ut = ["href"], dt = {
	key: 0,
	class: "loading-state"
}, en = {
	key: 2,
	class: "photo-view"
}, tn = ["src", "alt"], nn = {
	key: 1,
	class: "image-placeholder"
}, rn = { class: "metadata-sidebar" }, an = { class: "sidebar-section" }, on = { class: "metadata-list" }, y = { class: "metadata-item" }, b = { class: "metadata-item" }, x = { key: 0 }, S = { key: 1 }, C = {
	key: 0,
	class: "sidebar-section"
}, w = { class: "exif-list" }, sn = { class: "sidebar-section" }, T = { class: "nav-info" }, cn = { key: 0 }, E = "Couldn’t load photo", D = /*#__PURE__*/ v(/* @__PURE__ */ c({
	__name: "PhotoViewPage",
	props: { id: {} },
	setup(c) {
		let v = ee("phlixConfig", null), D = c, O = ue(), { imgSrc: k } = de(), A = ce(), j = le(), M = t(() => {
			let e = A.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), N = t(() => {
			let e = A.query.album_id;
			return typeof e == "string" && e ? e : null;
		}), P = u(null), F = u([]), I = u(!1), L = u(null), R = u(!1), z = u(1), B = u(!1), V = t(() => P.value ? F.value.findIndex((e) => e.id === P.value.id) : -1), H = t(() => V.value > 0), U = t(() => V.value < F.value.length - 1), W = t(() => H.value ? F.value[V.value - 1] : null), G = t(() => U.value ? F.value[V.value + 1] : null), K = t(() => P.value?.exif ? et(P.value.exif) : []), q = 0;
		async function J() {
			if (!D.id) return;
			let e = ++q;
			I.value = !0, L.value = null, R.value = !1;
			try {
				let t = await m.getPhoto(O.value, D.id);
				if (e !== q) return;
				if (P.value = t, N.value && M.value) {
					let t = await m.getAlbum(O.value, N.value, M.value);
					if (e !== q) return;
					F.value = t.photos;
				} else F.value = [];
			} catch (t) {
				if (e !== q) return;
				L.value = se(t, E, v?.locale), P.value = null;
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
			j.options.history.state?.back ? j.back() : N.value ? j.replace({
				path: `/app/photo/album/${N.value}`,
				query: M.value ? { library_id: M.value } : {}
			}) : j.replace({
				path: "/app/photo/albums",
				query: M.value ? { library_id: M.value } : {}
			});
		}
		function ln() {
			R.value = !0;
		}
		function $(e) {
			e.ctrlKey || e.metaKey || e.altKey || nt(e.target) || rt() > 0 || e.defaultPrevented || (e.key === "ArrowLeft" && H.value ? Y() : e.key === "ArrowRight" && U.value ? X() : e.key === "Escape" && B.value ? (z.value = 1, B.value = !1) : (e.key === "z" || e.key === "Z") && Z());
		}
		return ie(() => {
			J(), window.addEventListener("keydown", $);
		}), re(() => {
			window.removeEventListener("keydown", $);
		}), oe(() => D.id, () => {
			J();
		}), (t, c) => (l(), i("div", at, [a("header", ot, [a("div", st, [
			s(g, {
				variant: "ghost",
				class: "back-button",
				onClick: Q
			}, {
				default: p(() => [s(h, { name: "arrow-left" }), c[0] ||= o(" Back ", -1)]),
				_: 1
			}),
			P.value ? (l(), i("h1", ct, d(P.value.name), 1)) : r("", !0),
			a("div", lt, [P.value ? (l(), n(g, {
				key: 0,
				variant: "subtle",
				title: "Toggle zoom (Z)",
				onClick: Z
			}, {
				default: p(() => [s(h, { name: B.value ? "fullscreen-exit" : "expand" }, null, 8, ["name"])]),
				_: 1
			})) : r("", !0), P.value?.full_url ? (l(), i("a", {
				key: 1,
				href: f(it)(f(k)(P.value.full_url)),
				download: "",
				class: "download-link",
				target: "_blank",
				rel: "noopener"
			}, [s(g, {
				variant: "subtle",
				title: "Download"
			}, {
				default: p(() => [s(h, { name: "arrow-down" })]),
				_: 1
			})], 8, ut)) : r("", !0)])
		])]), I.value ? (l(), i("div", dt, [s(tt, { size: "md" }), c[1] ||= a("p", null, "Loading photo…", -1)])) : L.value ? (l(), n(_, {
			key: 1,
			icon: "alert-circle",
			title: E,
			description: L.value && L.value !== E ? L.value : void 0,
			role: "alert"
		}, {
			actions: p(() => [s(g, {
				variant: "solid",
				onClick: J
			}, {
				default: p(() => [...c[2] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : P.value ? (l(), i("div", en, [a("div", { class: te(["image-container", { zoomed: B.value }]) }, [
			a("div", {
				class: "image-wrapper",
				style: ne({ transform: `scale(${z.value})` })
			}, [P.value.full_url && !R.value ? (l(), i("img", {
				key: 0,
				src: f(k)(P.value.full_url),
				alt: P.value.name,
				title: "Zoom: click here, use the header zoom button, or press Z",
				"aria-describedby": "photo-view-key-hints",
				decoding: "async",
				onError: ln,
				onClick: Z
			}, null, 40, tn)) : (l(), i("div", nn, [s(h, { name: "image" }), c[3] ||= a("p", null, "Couldn’t load image", -1)]))], 4),
			H.value ? (l(), n(g, {
				key: 0,
				variant: "ghost",
				class: "nav-button nav-prev",
				onClick: Y
			}, {
				default: p(() => [s(h, { name: "chevron-left" })]),
				_: 1
			})) : r("", !0),
			U.value ? (l(), n(g, {
				key: 1,
				variant: "ghost",
				class: "nav-button nav-next",
				onClick: X
			}, {
				default: p(() => [s(h, { name: "chevron-right" })]),
				_: 1
			})) : r("", !0)
		], 2), a("aside", rn, [
			a("div", an, [c[6] ||= a("h3", { class: "section-title" }, "File info", -1), a("dl", on, [a("div", y, [c[4] ||= a("dt", null, "Filename", -1), a("dd", null, d(P.value.name), 1)]), a("div", b, [c[5] ||= a("dt", null, "Resolution", -1), P.value.exif.width && P.value.exif.height ? (l(), i("dd", x, d(P.value.exif.width) + " × " + d(P.value.exif.height), 1)) : (l(), i("dd", S, "Unknown"))])])]),
			K.value.length > 0 ? (l(), i("div", C, [c[7] ||= a("h3", { class: "section-title" }, "Camera info", -1), a("ul", w, [(l(!0), i(e, null, ae(K.value, (e, t) => (l(), i("li", { key: t }, d(e), 1))), 128))])])) : r("", !0),
			a("div", sn, [c[9] ||= a("h3", { class: "section-title" }, "Navigation", -1), a("div", T, [F.value.length > 0 ? (l(), i("p", cn, " Photo " + d(V.value + 1) + " of " + d(F.value.length), 1)) : r("", !0), c[8] ||= a("div", {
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
		])])) : (l(), n(_, {
			key: 3,
			icon: "image",
			title: "Photo not found"
		}, {
			default: p(() => [c[11] ||= a("p", null, "This photo could not be found.", -1), s(g, {
				variant: "subtle",
				onClick: Q
			}, {
				default: p(() => [...c[10] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-ad5329e4"]]);
export { D as default };

//# sourceMappingURL=PhotoViewPage-CGbfDFVF.js.map