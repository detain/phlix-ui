import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-Db4TOGSK.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as ee } from "./Spinner-Ddx9twB8.js";
import { a as te } from "./shortcuts-CF1at6o3.js";
import { r as s } from "./useFocusTrap-BqEcSVwv.js";
import { s as ne } from "./virtual-grid-I6U7_iMI.js";
import { Fragment as re, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as ie, normalizeStyle as ae, onBeforeUnmount as oe, onMounted as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, watch as se, withCtx as S, withModifiers as C } from "vue";
import { useRoute as ce, useRouter as le } from "vue-router";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "photo-slideshow-page" }, de = {
	key: 0,
	class: "loading-state"
}, fe = {
	key: 4,
	class: "slideshow-container"
}, pe = ["src", "alt"], me = {
	key: 1,
	class: "slide-placeholder"
}, he = {
	key: 2,
	class: "caption-overlay"
}, ge = { class: "slideshow-controls" }, _e = { class: "progress-bar" }, ve = { class: "controls-row" }, ye = { class: "slide-counter" }, be = { class: "main-controls" }, xe = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, Se = [
	"aria-label",
	"aria-current",
	"onClick"
], Ce = ["src"], w = /*#__PURE__*/ i(/* @__PURE__ */ h({
	__name: "PhotoSlideshowPage",
	setup(i) {
		let h = e(), { imgSrc: w } = t(), T = ce(), E = le(), D = c(() => {
			let e = T.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), O = c(() => {
			let e = T.query.album;
			return typeof e == "string" && e ? e : null;
		}), k = c(() => {
			let e = T.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), A = v([]), j = v(!1), M = v(null), N = v(!1), P = v(0), F = v(!0), I = v(k.value), L = null, R = !1, z = !1, B = 0, V = c(() => A.value[P.value] ?? null), H = c(() => P.value > 0), U = c(() => P.value < A.value.length - 1), we = c(() => A.value.length === 0 ? 0 : (P.value + 1) / A.value.length * 100), Te = c(() => {
			let { startIndex: e, endIndex: t } = ne({
				index: P.value,
				itemCount: A.value.length,
				radius: 30
			}), n = [];
			for (let r = e; r < t; r++) {
				let e = A.value[r];
				e && n.push({
					slide: e,
					index: r
				});
			}
			return n;
		});
		async function W() {
			if (!D.value) {
				B += 1, K(), A.value = [], P.value = 0, N.value = !1, M.value = null, R = !1;
				return;
			}
			let e = ++B;
			j.value = !0, M.value = null, N.value = !1, R = !1;
			try {
				let t = await n.getSlideshow(h.value, D.value, {
					albumId: O.value ?? void 0,
					interval: k.value
				});
				if (e !== B) return;
				A.value = t.slideshow, I.value = t.interval, P.value = 0, A.value.length > 0 && !document.hidden && G();
			} catch (t) {
				if (e !== B) return;
				M.value = t instanceof Error ? t.message : "Failed to load slideshow", A.value = [];
			} finally {
				e === B && (j.value = !1);
			}
		}
		async function Ee() {
			if (!D.value) return;
			z = !0;
			let e = B;
			try {
				let t = V.value?.id ?? null, r = P.value, i = await n.getSlideshow(h.value, D.value, {
					albumId: O.value ?? void 0,
					interval: k.value
				});
				if (e !== B) return;
				A.value = i.slideshow, I.value = i.interval;
				let a = t === null ? -1 : A.value.findIndex((e) => e.id === t);
				P.value = a >= 0 ? a : Math.min(r, Math.max(0, A.value.length - 1)), N.value = !1, document.hidden || G();
			} catch {
				e === B && (N.value = !0);
			} finally {
				z = !1;
			}
		}
		function G() {
			K(), A.value.length <= 1 || (L = setInterval(() => {
				F.value && De();
			}, I.value * 1e3));
		}
		function K() {
			L !== null && (clearInterval(L), L = null);
		}
		function De() {
			A.value.length !== 0 && (P.value = (P.value + 1) % A.value.length, N.value = !1, R = !1);
		}
		function q() {
			H.value && (P.value--, N.value = !1, R = !1);
		}
		function J() {
			U.value && (P.value++, N.value = !1, R = !1);
		}
		function Y(e) {
			e < 0 || e >= A.value.length || (P.value = e, N.value = !1, R = !1);
		}
		function X() {
			F.value = !F.value;
		}
		function Z() {
			O.value ? E.push({
				path: `/app/photo/album/${O.value}`,
				query: D.value ? { library_id: D.value } : {}
			}) : E.push({
				path: "/app/photo/albums",
				query: D.value ? { library_id: D.value } : {}
			});
		}
		function Oe() {
			!R && !z && D.value ? (R = !0, Ee()) : N.value = !0;
		}
		function Q() {
			document.hidden ? K() : (R = !1, N.value = !1, G());
		}
		function ke(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !te(e.target) && !(s() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					q();
					break;
				case "ArrowRight":
					J();
					break;
				case " ":
					if (ke(e.target)) return;
					e.preventDefault(), X();
					break;
				case "MediaPlayPause":
					e.preventDefault(), X();
					break;
				case "MediaPlay":
					e.preventDefault(), F.value || X();
					break;
				case "MediaPause":
					e.preventDefault(), F.value && X();
					break;
				case "Escape": Z();
			}
		}
		return g(() => {
			W(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), oe(() => {
			B += 1, K(), window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), se([D, O], () => {
			W();
		}), (e, t) => (_(), d("div", ue, [j.value ? (_(), d("div", de, [m(ee, { size: "md" }), t[0] ||= f("p", null, "Loading slideshow…", -1)])) : M.value ? (_(), l(o, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load slideshow",
			description: M.value
		}, {
			actions: S(() => [m(a, {
				variant: "solid",
				onClick: W
			}, {
				default: S(() => [...t[1] ||= [p("Retry", -1)]]),
				_: 1
			}), m(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[2] ||= [p("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : D.value ? A.value.length === 0 ? (_(), l(o, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: S(() => [t[6] ||= f("p", null, "This slideshow has no photos.", -1), m(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[5] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (_(), d("div", fe, [f("div", {
			class: "slideshow-main",
			onClick: X
		}, [V.value?.url && !N.value ? (_(), d("img", {
			key: V.value.id,
			src: x(w)(V.value.url),
			alt: V.value.caption || `Slide ${P.value + 1}`,
			class: "slide-image",
			onError: Oe
		}, null, 40, pe)) : (_(), d("div", me, [m(r, { name: "image" }), t[7] ||= f("p", null, "Couldn’t load image", -1)])), V.value?.caption ? (_(), d("div", he, b(V.value.caption), 1)) : u("", !0)]), f("div", ge, [
			f("div", _e, [f("div", {
				class: "progress-fill",
				style: ae({ width: `${we.value}%` })
			}, null, 4)]),
			f("div", ve, [
				f("div", ye, b(P.value + 1) + " / " + b(A.value.length), 1),
				f("div", be, [
					m(a, {
						variant: "ghost",
						title: H.value ? "Previous (←)" : "",
						disabled: !H.value,
						onClick: C(q, ["stop"])
					}, {
						default: S(() => [m(r, { name: "skip-back" })]),
						_: 1
					}, 8, ["title", "disabled"]),
					m(a, {
						variant: "solid",
						title: F.value ? "Pause (Space)" : "Play (Space)",
						onClick: C(X, ["stop"])
					}, {
						default: S(() => [m(r, { name: F.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title"]),
					m(a, {
						variant: "ghost",
						title: U.value ? "Next (→)" : "",
						disabled: !U.value,
						onClick: C(J, ["stop"])
					}, {
						default: S(() => [m(r, { name: "skip-forward" })]),
						_: 1
					}, 8, ["title", "disabled"])
				]),
				m(a, {
					variant: "ghost",
					title: "Exit (Esc)",
					onClick: C(Z, ["stop"])
				}, {
					default: S(() => [m(r, { name: "x" })]),
					_: 1
				})
			]),
			f("div", xe, [(_(!0), d(re, null, y(Te.value, (e) => (_(), d("button", {
				key: e.slide.id,
				type: "button",
				class: ie(["thumbnail", { active: e.index === P.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === P.value ? "true" : void 0,
				onClick: C((t) => Y(e.index), ["stop"])
			}, [f("img", {
				src: x(w)(e.slide.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, Ce)], 10, Se))), 128))])
		])])) : (_(), l(o, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: S(() => [t[4] ||= f("p", null, "Please access the slideshow from an album.", -1), m(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[3] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-3406af88"]]);
export { w as default };

//# sourceMappingURL=PhotoSlideshowPage-DE3_PKgs.js.map