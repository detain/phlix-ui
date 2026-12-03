import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-BHmYwuts.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as s } from "./Spinner-Ddx9twB8.js";
import { a as ee } from "./shortcuts-CF1at6o3.js";
import { r as c } from "./useFocusTrap-BqEcSVwv.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, normalizeClass as te, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as v, ref as y, renderList as ae, toDisplayString as b, unref as x, watch as oe, withCtx as S, withModifiers as C } from "vue";
import { useRoute as se, useRouter as ce } from "vue-router";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var le = { class: "photo-slideshow-page" }, w = {
	key: 0,
	class: "loading-state"
}, ue = {
	key: 4,
	class: "slideshow-container"
}, de = ["src", "alt"], fe = {
	key: 1,
	class: "slide-placeholder"
}, pe = {
	key: 2,
	class: "caption-overlay"
}, me = { class: "slideshow-controls" }, he = { class: "progress-bar" }, ge = { class: "controls-row" }, _e = { class: "slide-counter" }, ve = { class: "main-controls" }, ye = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, be = [
	"aria-label",
	"aria-current",
	"onClick"
], xe = ["src"], T = /*#__PURE__*/ i(/* @__PURE__ */ _({
	__name: "PhotoSlideshowPage",
	setup(i) {
		let _ = e(), { imgSrc: T } = t(), E = se(), D = ce(), O = u(() => {
			let e = E.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), k = u(() => {
			let e = E.query.album;
			return typeof e == "string" && e ? e : null;
		}), A = u(() => {
			let e = E.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), j = y([]), M = y(!1), N = y(null), P = y(!1), F = y(0), I = y(!0), L = y(A.value), R = null, z = !1, B = !1, V = 0, H = u(() => j.value[F.value] ?? null), U = u(() => F.value > 0), W = u(() => F.value < j.value.length - 1), Se = u(() => j.value.length === 0 ? 0 : (F.value + 1) / j.value.length * 100);
		async function G() {
			if (!O.value) {
				V += 1, q(), j.value = [], F.value = 0, P.value = !1, N.value = null, z = !1;
				return;
			}
			let e = ++V;
			M.value = !0, N.value = null, P.value = !1, z = !1;
			try {
				let t = await n.getSlideshow(_.value, O.value, {
					albumId: k.value ?? void 0,
					interval: A.value
				});
				if (e !== V) return;
				j.value = t.slideshow, L.value = t.interval, F.value = 0, j.value.length > 0 && !document.hidden && K();
			} catch (t) {
				if (e !== V) return;
				N.value = t instanceof Error ? t.message : "Failed to load slideshow", j.value = [];
			} finally {
				e === V && (M.value = !1);
			}
		}
		async function Ce() {
			if (!O.value) return;
			B = !0;
			let e = V;
			try {
				let t = H.value?.id ?? null, r = F.value, i = await n.getSlideshow(_.value, O.value, {
					albumId: k.value ?? void 0,
					interval: A.value
				});
				if (e !== V) return;
				j.value = i.slideshow, L.value = i.interval;
				let a = t === null ? -1 : j.value.findIndex((e) => e.id === t);
				F.value = a >= 0 ? a : Math.min(r, Math.max(0, j.value.length - 1)), P.value = !1, document.hidden || K();
			} catch {
				e === V && (P.value = !0);
			} finally {
				B = !1;
			}
		}
		function K() {
			q(), j.value.length <= 1 || (R = setInterval(() => {
				I.value && we();
			}, L.value * 1e3));
		}
		function q() {
			R !== null && (clearInterval(R), R = null);
		}
		function we() {
			j.value.length !== 0 && (F.value = (F.value + 1) % j.value.length, P.value = !1, z = !1);
		}
		function J() {
			U.value && (F.value--, P.value = !1, z = !1);
		}
		function Y() {
			W.value && (F.value++, P.value = !1, z = !1);
		}
		function Te(e) {
			e < 0 || e >= j.value.length || (F.value = e, P.value = !1, z = !1);
		}
		function X() {
			I.value = !I.value;
		}
		function Z() {
			k.value ? D.push({
				path: `/app/photo/album/${k.value}`,
				query: O.value ? { library_id: O.value } : {}
			}) : D.push({
				path: "/app/photo/albums",
				query: O.value ? { library_id: O.value } : {}
			});
		}
		function Ee() {
			!z && !B && O.value ? (z = !0, Ce()) : P.value = !0;
		}
		function Q() {
			document.hidden ? q() : (z = !1, P.value = !1, K());
		}
		function De(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !ee(e.target) && !(c() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					J();
					break;
				case "ArrowRight":
					Y();
					break;
				case " ":
					if (De(e.target)) return;
					e.preventDefault(), X();
					break;
				case "MediaPlayPause":
					e.preventDefault(), X();
					break;
				case "MediaPlay":
					e.preventDefault(), I.value || X();
					break;
				case "MediaPause":
					e.preventDefault(), I.value && X();
					break;
				case "Escape": Z();
			}
		}
		return ie(() => {
			G(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), re(() => {
			V += 1, q(), window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), oe([O, k], () => {
			G();
		}), (e, t) => (v(), p("div", le, [M.value ? (v(), p("div", w, [g(s, { size: "md" }), t[0] ||= m("p", null, "Loading slideshow…", -1)])) : N.value ? (v(), d(o, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load slideshow",
			description: N.value
		}, {
			actions: S(() => [g(a, {
				variant: "solid",
				onClick: G
			}, {
				default: S(() => [...t[1] ||= [h("Retry", -1)]]),
				_: 1
			}), g(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[2] ||= [h("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : O.value ? j.value.length === 0 ? (v(), d(o, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: S(() => [t[6] ||= m("p", null, "This slideshow has no photos.", -1), g(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[5] ||= [h("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (v(), p("div", ue, [m("div", {
			class: "slideshow-main",
			onClick: X
		}, [H.value?.url && !P.value ? (v(), p("img", {
			key: H.value.id,
			src: x(T)(H.value.url),
			alt: H.value.caption || `Slide ${F.value + 1}`,
			class: "slide-image",
			onError: Ee
		}, null, 40, de)) : (v(), p("div", fe, [g(r, { name: "image" }), t[7] ||= m("p", null, "Couldn’t load image", -1)])), H.value?.caption ? (v(), p("div", pe, b(H.value.caption), 1)) : f("", !0)]), m("div", me, [
			m("div", he, [m("div", {
				class: "progress-fill",
				style: ne({ width: `${Se.value}%` })
			}, null, 4)]),
			m("div", ge, [
				m("div", _e, b(F.value + 1) + " / " + b(j.value.length), 1),
				m("div", ve, [
					g(a, {
						variant: "ghost",
						title: U.value ? "Previous (←)" : "",
						disabled: !U.value,
						onClick: C(J, ["stop"])
					}, {
						default: S(() => [g(r, { name: "skip-back" })]),
						_: 1
					}, 8, ["title", "disabled"]),
					g(a, {
						variant: "solid",
						title: I.value ? "Pause (Space)" : "Play (Space)",
						onClick: C(X, ["stop"])
					}, {
						default: S(() => [g(r, { name: I.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title"]),
					g(a, {
						variant: "ghost",
						title: W.value ? "Next (→)" : "",
						disabled: !W.value,
						onClick: C(Y, ["stop"])
					}, {
						default: S(() => [g(r, { name: "skip-forward" })]),
						_: 1
					}, 8, ["title", "disabled"])
				]),
				g(a, {
					variant: "ghost",
					title: "Exit (Esc)",
					onClick: C(Z, ["stop"])
				}, {
					default: S(() => [g(r, { name: "x" })]),
					_: 1
				})
			]),
			m("div", ye, [(v(!0), p(l, null, ae(j.value, (e, t) => (v(), p("button", {
				key: e.id,
				type: "button",
				class: te(["thumbnail", { active: t === F.value }]),
				"aria-label": e.caption ? `Photo ${t + 1}: ${e.caption}` : `Photo ${t + 1}`,
				"aria-current": t === F.value ? "true" : void 0,
				onClick: C((e) => Te(t), ["stop"])
			}, [m("img", {
				src: x(T)(e.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, xe)], 10, be))), 128))])
		])])) : (v(), d(o, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: S(() => [t[4] ||= m("p", null, "Please access the slideshow from an album.", -1), g(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: S(() => [...t[3] ||= [h("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-1d1851e6"]]);
export { T as default };

//# sourceMappingURL=PhotoSlideshowPage-Dzb5CeOc.js.map