import { r as e } from "./wireErrors-DOtiuZUq.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./photos-CivxO1px.js";
import { d as i, f as a } from "./messages-CJrHtZON.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./EmptyState-BkTKUlNZ.js";
import { t as ee } from "./Spinner-Dlurm9HU.js";
import { a as te } from "./shortcuts-DQzHFHq1.js";
import { r as ne } from "./useFocusTrap-COFjLSDs.js";
import { s as re } from "./virtual-grid-I6U7_iMI.js";
import { Fragment as ie, computed as c, createBlock as l, createCommentVNode as ae, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, inject as oe, normalizeClass as se, normalizeStyle as ce, onBeforeUnmount as le, onMounted as ue, openBlock as h, ref as g, renderList as de, toDisplayString as _, unref as v, watch as fe, withCtx as y, withModifiers as b } from "vue";
import { useRoute as pe, useRouter as me } from "vue-router";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var he = { class: "photo-slideshow-page" }, ge = {
	key: 0,
	class: "loading-state"
}, _e = {
	key: 4,
	class: "slideshow-container"
}, ve = ["src", "alt"], ye = {
	key: 1,
	class: "slide-placeholder"
}, be = {
	key: 2,
	class: "caption-overlay"
}, xe = { class: "slideshow-controls" }, Se = { class: "progress-bar" }, Ce = { class: "controls-row" }, we = { class: "slide-counter" }, Te = { class: "main-controls" }, Ee = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, De = [
	"aria-label",
	"aria-current",
	"onClick"
], Oe = ["src"], x = "Couldn’t load slideshow", S = /*#__PURE__*/ a(/* @__PURE__ */ m({
	__name: "PhotoSlideshowPage",
	setup(a) {
		let m = oe("phlixConfig", null), S = t(), { imgSrc: C } = n(), w = pe(), T = me(), E = c(() => {
			let e = w.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), D = c(() => {
			let e = w.query.album;
			return typeof e == "string" && e ? e : null;
		}), O = c(() => {
			let e = w.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), k = g([]), A = g(!1), j = g(null), M = g(!1), N = g(0), P = g(!0), F = g(O.value), I = null, L = !1, R = !1, z = 0, B = c(() => k.value[N.value] ?? null), V = c(() => N.value > 0), H = c(() => N.value < k.value.length - 1), ke = c(() => k.value.length === 0 ? 0 : (N.value + 1) / k.value.length * 100), Ae = c(() => {
			let { startIndex: e, endIndex: t } = re({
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
			let t = ++z;
			A.value = !0, j.value = null, M.value = !1, L = !1;
			try {
				let e = await r.getSlideshow(S.value, E.value, {
					albumId: D.value ?? void 0,
					interval: O.value
				});
				if (t !== z) return;
				k.value = e.slideshow, F.value = e.interval, N.value = 0, k.value.length > 0 && !document.hidden && W(), q();
			} catch (n) {
				if (t !== z) return;
				j.value = e(n, x, m?.locale), k.value = [];
			} finally {
				t === z && (A.value = !1);
			}
		}
		async function je() {
			if (!E.value) return;
			R = !0;
			let e = z;
			try {
				let t = B.value?.id ?? null, n = N.value, i = await r.getSlideshow(S.value, E.value, {
					albumId: D.value ?? void 0,
					interval: O.value
				});
				if (e !== z) return;
				k.value = i.slideshow, F.value = i.interval;
				let a = t === null ? -1 : k.value.findIndex((e) => e.id === t);
				N.value = a >= 0 ? a : Math.min(n, Math.max(0, k.value.length - 1)), M.value = !1, document.hidden || W(), q();
			} catch {
				e === z && (M.value = !0);
			} finally {
				R = !1;
			}
		}
		function W() {
			G(), k.value.length <= 1 || (I = setInterval(() => {
				P.value && Me();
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
		function Me() {
			k.value.length !== 0 && (N.value = (N.value + 1) % k.value.length, M.value = !1, L = !1, q());
		}
		function J() {
			V.value && (N.value--, M.value = !1, L = !1, q());
		}
		function Y() {
			H.value && (N.value++, M.value = !1, L = !1, q());
		}
		function Ne(e) {
			e < 0 || e >= k.value.length || (N.value = e, M.value = !1, L = !1, q());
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
		function Pe() {
			!L && !R && E.value ? (L = !0, je()) : M.value = !0;
		}
		let Q = g(null);
		function Fe() {
			let e = Q.value;
			e && (e.classList.remove("slide-fade"), e.getBoundingClientRect(), e.classList.add("slide-fade"));
		}
		function Ie() {
			document.hidden ? G() : (L = !1, M.value = !1, W(), q());
		}
		function Le(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !te(e.target) && !(ne() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					J();
					break;
				case "ArrowRight":
					Y();
					break;
				case " ":
					if (Le(e.target)) return;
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
		return ue(() => {
			U(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Ie);
		}), le(() => {
			z += 1, G(), K = null, window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Ie);
		}), fe([E, D], () => {
			U();
		}), (e, t) => (h(), u("div", he, [A.value ? (h(), u("div", ge, [p(ee, { size: "md" }), t[0] ||= d("p", null, "Loading slideshow…", -1)])) : j.value ? (h(), l(s, {
			key: 1,
			icon: "alert-circle",
			title: x,
			description: j.value && j.value !== x ? j.value : void 0
		}, {
			actions: y(() => [p(o, {
				variant: "solid",
				onClick: U
			}, {
				default: y(() => [...t[1] ||= [f("Retry", -1)]]),
				_: 1
			}), p(o, {
				variant: "subtle",
				onClick: Z
			}, {
				default: y(() => [...t[2] ||= [f("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : E.value ? k.value.length === 0 ? (h(), l(s, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: y(() => [t[6] ||= d("p", null, "This slideshow has no photos.", -1), p(o, {
				variant: "subtle",
				onClick: Z
			}, {
				default: y(() => [...t[5] ||= [f("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (h(), u("div", _e, [d("div", {
			class: "slideshow-main",
			onClick: X
		}, [B.value?.url && !M.value ? (h(), u("img", {
			key: 0,
			ref_key: "mainImage",
			ref: Q,
			src: v(C)(B.value.url),
			alt: B.value.caption || `Slide ${N.value + 1}`,
			class: "slide-image",
			onLoad: Fe,
			onError: Pe
		}, null, 40, ve)) : (h(), u("div", ye, [p(i, { name: "image" }), t[7] ||= d("p", null, "Couldn’t load image", -1)])), B.value?.caption ? (h(), u("div", be, _(B.value.caption), 1)) : ae("", !0)]), d("div", xe, [
			d("div", Se, [d("div", {
				class: "progress-fill",
				style: ce({ width: `${ke.value}%` })
			}, null, 4)]),
			d("div", Ce, [
				d("div", we, _(N.value + 1) + " / " + _(k.value.length), 1),
				d("div", Te, [
					p(o, {
						variant: "ghost",
						title: "Previous (←)",
						"aria-label": "Previous photo",
						disabled: !V.value,
						onClick: b(J, ["stop"])
					}, {
						default: y(() => [p(i, { name: "skip-back" })]),
						_: 1
					}, 8, ["disabled"]),
					p(o, {
						variant: "solid",
						title: P.value ? "Pause (Space)" : "Play (Space)",
						"aria-label": P.value ? "Pause slideshow" : "Play slideshow",
						onClick: b(X, ["stop"])
					}, {
						default: y(() => [p(i, { name: P.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title", "aria-label"]),
					p(o, {
						variant: "ghost",
						title: "Next (→)",
						"aria-label": "Next photo",
						disabled: !H.value,
						onClick: b(Y, ["stop"])
					}, {
						default: y(() => [p(i, { name: "skip-forward" })]),
						_: 1
					}, 8, ["disabled"])
				]),
				p(o, {
					variant: "ghost",
					title: "Exit (Esc)",
					"aria-label": "Exit slideshow",
					onClick: b(Z, ["stop"])
				}, {
					default: y(() => [p(i, { name: "x" })]),
					_: 1
				})
			]),
			d("div", Ee, [(h(!0), u(ie, null, de(Ae.value, (e) => (h(), u("button", {
				key: e.slide.id,
				type: "button",
				class: se(["thumbnail", { active: e.index === N.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === N.value ? "true" : void 0,
				onClick: b((t) => Ne(e.index), ["stop"])
			}, [d("img", {
				src: v(C)(e.slide.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, Oe)], 10, De))), 128))])
		])])) : (h(), l(s, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: y(() => [t[4] ||= d("p", null, "Please access the slideshow from an album.", -1), p(o, {
				variant: "subtle",
				onClick: Z
			}, {
				default: y(() => [...t[3] ||= [f("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-e69a077b"]]);
export { S as default };

//# sourceMappingURL=PhotoSlideshowPage-CLlZyzOB.js.map