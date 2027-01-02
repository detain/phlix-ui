import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as l, ref as u, renderList as ae, toDisplayString as d, unref as f, watch as oe, withCtx as p, withModifiers as m } from "vue";
import { r as se } from "./wireErrors-DSe3aD-u.js";
import { n as ce } from "./useMessages-du0UkR0w.js";
import { useRoute as le, useRouter as ue } from "vue-router";
import { n as de } from "./useApiBase-BXD5Hbq6.js";
import { t as et } from "./useImageSrc-CaP_4WBe.js";
import { t as h } from "./photos-HBE-kpDL.js";
import { t as g } from "./Icon-CW9FfPUX.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as v } from "./EmptyState-C6OX1yXY.js";
import { t as tt } from "./Spinner-q4MCONFh.js";
import { a as nt } from "./shortcuts-CuSeV4Y5.js";
import { a as rt } from "./useFocusTrap-Bhq5su6N.js";
import { d as it } from "./virtual-grid-Bw0S3cZm.js";
import { t as y } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var at = { class: "photo-slideshow-page" }, ot = {
	key: 0,
	class: "loading-state"
}, st = {
	key: 4,
	class: "slideshow-container"
}, ct = ["src", "alt"], lt = {
	key: 1,
	class: "slide-placeholder"
}, ut = {
	key: 2,
	class: "caption-overlay"
}, dt = { class: "slideshow-controls" }, en = { class: "progress-bar" }, tn = { class: "controls-row" }, nn = { class: "slide-counter" }, rn = { class: "main-controls" }, an = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, on = [
	"aria-label",
	"aria-current",
	"onClick"
], sn = ["src"], b = "Couldn’t load slideshow", x = /*#__PURE__*/ y(/* @__PURE__ */ c({
	__name: "PhotoSlideshowPage",
	setup(c) {
		let y = ee("phlixConfig", null), { t: x } = ce(), S = de(), { imgSrc: C } = et(), w = le(), T = ue(), E = t(() => {
			let e = w.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), D = t(() => {
			let e = w.query.album;
			return typeof e == "string" && e ? e : null;
		}), O = t(() => {
			let e = w.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), k = u([]), A = u(!1), j = u(null), M = u(!1), N = u(0), P = u(!0), F = u(O.value), I = null, L = !1, R = !1, z = 0, B = t(() => k.value[N.value] ?? null), V = t(() => N.value > 0), H = t(() => N.value < k.value.length - 1), cn = t(() => k.value.length === 0 ? 0 : (N.value + 1) / k.value.length * 100), ln = t(() => {
			let { startIndex: e, endIndex: t } = it({
				index: N.value,
				itemCount: k.value.length,
				radius: 30
			}), n = [];
			for (let r = e; r < t; r++) {
				let e = k.value[r];
				e && n.push({
					slide: e,
					index: r
				});
			}
			return n;
		});
		async function U() {
			if (!E.value) {
				z += 1, G(), k.value = [], N.value = 0, M.value = !1, j.value = null, L = !1;
				return;
			}
			let e = ++z;
			A.value = !0, j.value = null, M.value = !1, L = !1;
			try {
				let t = await h.getSlideshow(S.value, E.value, {
					albumId: D.value ?? void 0,
					interval: O.value
				});
				if (e !== z) return;
				k.value = t.slideshow, F.value = t.interval, N.value = 0, k.value.length > 0 && !document.hidden && W(), q();
			} catch (t) {
				if (e !== z) return;
				j.value = se(t, b, y?.locale), k.value = [];
			} finally {
				e === z && (A.value = !1);
			}
		}
		async function un() {
			if (!E.value) return;
			R = !0;
			let e = z;
			try {
				let t = B.value?.id ?? null, n = N.value, r = await h.getSlideshow(S.value, E.value, {
					albumId: D.value ?? void 0,
					interval: O.value
				});
				if (e !== z) return;
				k.value = r.slideshow, F.value = r.interval;
				let i = t === null ? -1 : k.value.findIndex((e) => e.id === t);
				N.value = i >= 0 ? i : Math.min(n, Math.max(0, k.value.length - 1)), M.value = !1, document.hidden || W(), q();
			} catch {
				e === z && (M.value = !0);
			} finally {
				R = !1;
			}
		}
		function W() {
			G(), k.value.length <= 1 || (I = setInterval(() => {
				P.value && k.value.length !== 0 && (N.value = (N.value + 1) % k.value.length, M.value = !1, L = !1, q());
			}, F.value * 1e3));
		}
		function G() {
			I !== null && (clearInterval(I), I = null);
		}
		let K = null;
		function q() {
			if (document.hidden || k.value.length <= 1) return;
			let e = k.value[(N.value + 1) % k.value.length];
			if (!e?.url) return;
			let t = C(e.url);
			K && K.src === t || (K = new Image(), K.src = t);
		}
		function J() {
			V.value && (N.value--, M.value = !1, L = !1, q());
		}
		function Y() {
			H.value && (N.value++, M.value = !1, L = !1, q());
		}
		function X() {
			P.value = !P.value;
		}
		function Z() {
			D.value ? T.push({
				path: `/app/photo/album/${D.value}`,
				query: E.value ? { library_id: E.value } : {}
			}) : T.push({
				path: "/app/photo/albums",
				query: E.value ? { library_id: E.value } : {}
			});
		}
		function dn() {
			!L && !R && E.value ? (L = !0, un()) : M.value = !0;
		}
		let Q = u(null);
		function er() {
			let e = Q.value;
			e && (e.classList.remove("slide-fade"), e.getBoundingClientRect(), e.classList.add("slide-fade"));
		}
		function tr() {
			document.hidden ? G() : (L = !1, M.value = !1, W(), q());
		}
		function nr(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !nt(e.target) && !(rt() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					J();
					break;
				case "ArrowRight":
					Y();
					break;
				case " ":
					if (nr(e.target)) return;
					e.preventDefault(), X();
					break;
				case "MediaPlayPause":
					e.preventDefault(), X();
					break;
				case "MediaPlay":
					e.preventDefault(), P.value || X();
					break;
				case "MediaPause":
					e.preventDefault(), P.value && X();
					break;
				case "Escape": Z();
			}
		}
		return ie(() => {
			U(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", tr);
		}), re(() => {
			z += 1, G(), K = null, window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", tr);
		}), oe([E, D], () => {
			U();
		}), (t, c) => (l(), i("div", at, [A.value ? (l(), i("div", ot, [s(tt, { size: "md" }), c[0] ||= a("p", null, "Loading slideshow…", -1)])) : j.value ? (l(), n(v, {
			key: 1,
			icon: "alert-circle",
			title: b,
			description: j.value && j.value !== b ? j.value : void 0,
			role: "alert"
		}, {
			actions: p(() => [s(_, {
				variant: "solid",
				onClick: U
			}, {
				default: p(() => [...c[1] ||= [o("Retry", -1)]]),
				_: 1
			}), s(_, {
				variant: "subtle",
				onClick: Z
			}, {
				default: p(() => [...c[2] ||= [o("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : E.value ? k.value.length === 0 ? (l(), n(v, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: p(() => [c[5] ||= a("p", null, "This slideshow has no photos.", -1), s(_, {
				variant: "subtle",
				onClick: Z
			}, {
				default: p(() => [...c[4] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (l(), i("div", st, [a("div", {
			class: "slideshow-main",
			onClick: X
		}, [B.value?.url && !M.value ? (l(), i("img", {
			key: 0,
			ref_key: "mainImage",
			ref: Q,
			src: f(C)(B.value.url),
			alt: B.value.caption || `Slide ${N.value + 1}`,
			class: "slide-image",
			decoding: "async",
			onLoad: er,
			onError: dn
		}, null, 40, ct)) : (l(), i("div", lt, [s(g, { name: "image" }), c[6] ||= a("p", null, "Couldn’t load image", -1)])), B.value?.caption ? (l(), i("div", ut, d(B.value.caption), 1)) : r("", !0)]), a("div", dt, [
			a("div", en, [a("div", {
				class: "progress-fill",
				style: ne({ width: `${cn.value}%` })
			}, null, 4)]),
			a("div", tn, [
				a("div", nn, d(N.value + 1) + " / " + d(k.value.length), 1),
				a("div", rn, [
					s(_, {
						variant: "ghost",
						title: "Previous (←)",
						"aria-label": "Previous photo",
						disabled: !V.value,
						onClick: m(J, ["stop"])
					}, {
						default: p(() => [s(g, { name: "skip-back" })]),
						_: 1
					}, 8, ["disabled"]),
					s(_, {
						variant: "solid",
						title: P.value ? "Pause (Space)" : "Play (Space)",
						"aria-label": P.value ? "Pause slideshow" : "Play slideshow",
						onClick: m(X, ["stop"])
					}, {
						default: p(() => [s(g, { name: P.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title", "aria-label"]),
					s(_, {
						variant: "ghost",
						title: "Next (→)",
						"aria-label": "Next photo",
						disabled: !H.value,
						onClick: m(Y, ["stop"])
					}, {
						default: p(() => [s(g, { name: "skip-forward" })]),
						_: 1
					}, 8, ["disabled"])
				]),
				s(_, {
					variant: "ghost",
					title: "Exit (Esc)",
					"aria-label": "Exit slideshow",
					onClick: m(Z, ["stop"])
				}, {
					default: p(() => [s(g, { name: "x" })]),
					_: 1
				})
			]),
			a("div", an, [(l(!0), i(e, null, ae(ln.value, (e) => (l(), i("button", {
				key: e.slide.id,
				type: "button",
				class: te(["thumbnail", { active: e.index === N.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === N.value ? "true" : void 0,
				onClick: m((t) => function(e) {
					e < 0 || e >= k.value.length || (N.value = e, M.value = !1, L = !1, q());
				}(e.index), ["stop"])
			}, [a("img", {
				src: f(C)(e.slide.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, sn)], 10, on))), 128))])
		])])) : (l(), n(v, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: p(() => [a("p", null, d(f(x)("photos.slideshowNoLibrary")), 1), s(_, {
				variant: "subtle",
				onClick: Z
			}, {
				default: p(() => [...c[3] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-1b497ebf"]]);
export { x as default };

//# sourceMappingURL=PhotoSlideshowPage-BjTWnJcu.js.map