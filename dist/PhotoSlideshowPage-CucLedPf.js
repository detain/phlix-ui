import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-BHmYwuts.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as s } from "./Spinner-Ddx9twB8.js";
import { a as ee } from "./shortcuts-CF1at6o3.js";
import { r as c } from "./useFocusTrap-BqEcSVwv.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as te, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, normalizeClass as ne, normalizeStyle as re, onBeforeUnmount as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as ie, withCtx as w, withModifiers as T } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "photo-slideshow-page" }, ce = {
	key: 0,
	class: "loading-state"
}, le = {
	key: 4,
	class: "slideshow-container"
}, ue = ["src", "alt"], de = {
	key: 1,
	class: "slide-placeholder"
}, fe = {
	key: 2,
	class: "caption-overlay"
}, pe = { class: "slideshow-controls" }, me = { class: "progress-bar" }, he = { class: "controls-row" }, ge = { class: "slide-counter" }, _e = { class: "main-controls" }, ve = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, ye = [
	"aria-label",
	"aria-current",
	"onClick"
], be = ["src"], E = /*#__PURE__*/ i(/* @__PURE__ */ g({
	__name: "PhotoSlideshowPage",
	setup(i) {
		let g = e(), { imgSrc: E } = t(), D = ae(), O = oe(), k = u(() => {
			let e = D.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), A = u(() => {
			let e = D.query.album;
			return typeof e == "string" && e ? e : null;
		}), j = u(() => {
			let e = D.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), M = b([]), N = b(!1), P = b(null), F = b(!1), I = b(0), L = b(!0), R = b(j.value), z = null, B = !1, V = !1, H = u(() => M.value[I.value] ?? null), U = u(() => I.value > 0), W = u(() => I.value < M.value.length - 1), xe = u(() => M.value.length === 0 ? 0 : (I.value + 1) / M.value.length * 100);
		async function G() {
			if (!k.value) q(), M.value = [], I.value = 0, F.value = !1, P.value = null, B = !1;
			else {
				N.value = !0, P.value = null, F.value = !1, B = !1;
				try {
					let e = await n.getSlideshow(g.value, k.value, {
						albumId: A.value ?? void 0,
						interval: j.value
					});
					M.value = e.slideshow, R.value = e.interval, I.value = 0, M.value.length > 0 && K();
				} catch (e) {
					P.value = e instanceof Error ? e.message : "Failed to load slideshow", M.value = [];
				} finally {
					N.value = !1;
				}
			}
		}
		async function Se() {
			if (k.value) {
				V = !0;
				try {
					let e = H.value?.id ?? null, t = I.value, r = await n.getSlideshow(g.value, k.value, {
						albumId: A.value ?? void 0,
						interval: j.value
					});
					M.value = r.slideshow, R.value = r.interval;
					let i = e === null ? -1 : M.value.findIndex((t) => t.id === e);
					I.value = i >= 0 ? i : Math.min(t, Math.max(0, M.value.length - 1)), F.value = !1, K();
				} catch {
					F.value = !0;
				} finally {
					V = !1;
				}
			}
		}
		function K() {
			q(), M.value.length <= 1 || (z = setInterval(() => {
				L.value && Ce();
			}, R.value * 1e3));
		}
		function q() {
			z !== null && (clearInterval(z), z = null);
		}
		function Ce() {
			M.value.length !== 0 && (I.value = (I.value + 1) % M.value.length, F.value = !1);
		}
		function J() {
			U.value && (I.value--, F.value = !1, B = !1);
		}
		function Y() {
			W.value && (I.value++, F.value = !1, B = !1);
		}
		function we(e) {
			e < 0 || e >= M.value.length || (I.value = e, F.value = !1, B = !1);
		}
		function X() {
			L.value = !L.value;
		}
		function Z() {
			A.value ? O.push({
				path: `/app/photo/album/${A.value}`,
				query: k.value ? { library_id: k.value } : {}
			}) : O.push({
				path: "/app/photo/albums",
				query: k.value ? { library_id: k.value } : {}
			});
		}
		function Q() {
			!B && !V && k.value ? (B = !0, Se()) : F.value = !0;
		}
		function Te(e) {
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
					if (Te(e.target)) return;
					e.preventDefault(), X();
					break;
				case "MediaPlayPause":
					e.preventDefault(), X();
					break;
				case "MediaPlay":
					e.preventDefault(), L.value || X();
					break;
				case "MediaPause":
					e.preventDefault(), L.value && X();
					break;
				case "Escape": Z();
			}
		}
		return v(() => {
			G(), window.addEventListener("keydown", $);
		}), _(() => {
			q(), window.removeEventListener("keydown", $);
		}), ie([k, A], () => {
			G();
		}), (e, t) => (y(), f("div", se, [N.value ? (y(), f("div", ce, [h(s, { size: "md" }), t[0] ||= p("p", null, "Loading slideshow…", -1)])) : P.value ? (y(), d(o, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load slideshow",
			description: P.value
		}, {
			actions: w(() => [h(a, {
				variant: "solid",
				onClick: G
			}, {
				default: w(() => [...t[1] ||= [m("Retry", -1)]]),
				_: 1
			}), h(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: w(() => [...t[2] ||= [m("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : k.value ? M.value.length === 0 ? (y(), d(o, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: w(() => [t[6] ||= p("p", null, "This slideshow has no photos.", -1), h(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: w(() => [...t[5] ||= [m("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (y(), f("div", le, [p("div", {
			class: "slideshow-main",
			onClick: X
		}, [H.value?.url && !F.value ? (y(), f("img", {
			key: H.value.id,
			src: C(E)(H.value.url),
			alt: H.value.caption || `Slide ${I.value + 1}`,
			class: "slide-image",
			onError: Q
		}, null, 40, ue)) : (y(), f("div", de, [h(r, { name: "image" }), t[7] ||= p("p", null, "Couldn’t load image", -1)])), H.value?.caption ? (y(), f("div", fe, S(H.value.caption), 1)) : te("", !0)]), p("div", pe, [
			p("div", me, [p("div", {
				class: "progress-fill",
				style: re({ width: `${xe.value}%` })
			}, null, 4)]),
			p("div", he, [
				p("div", ge, S(I.value + 1) + " / " + S(M.value.length), 1),
				p("div", _e, [
					h(a, {
						variant: "ghost",
						title: U.value ? "Previous (←)" : "",
						disabled: !U.value,
						onClick: T(J, ["stop"])
					}, {
						default: w(() => [h(r, { name: "skip-back" })]),
						_: 1
					}, 8, ["title", "disabled"]),
					h(a, {
						variant: "solid",
						title: L.value ? "Pause (Space)" : "Play (Space)",
						onClick: T(X, ["stop"])
					}, {
						default: w(() => [h(r, { name: L.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title"]),
					h(a, {
						variant: "ghost",
						title: W.value ? "Next (→)" : "",
						disabled: !W.value,
						onClick: T(Y, ["stop"])
					}, {
						default: w(() => [h(r, { name: "skip-forward" })]),
						_: 1
					}, 8, ["title", "disabled"])
				]),
				h(a, {
					variant: "ghost",
					title: "Exit (Esc)",
					onClick: T(Z, ["stop"])
				}, {
					default: w(() => [h(r, { name: "x" })]),
					_: 1
				})
			]),
			p("div", ve, [(y(!0), f(l, null, x(M.value, (e, t) => (y(), f("button", {
				key: e.id,
				type: "button",
				class: ne(["thumbnail", { active: t === I.value }]),
				"aria-label": e.caption ? `Photo ${t + 1}: ${e.caption}` : `Photo ${t + 1}`,
				"aria-current": t === I.value ? "true" : void 0,
				onClick: T((e) => we(t), ["stop"])
			}, [p("img", {
				src: C(E)(e.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, be)], 10, ye))), 128))])
		])])) : (y(), d(o, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: w(() => [t[4] ||= p("p", null, "Please access the slideshow from an album.", -1), h(a, {
				variant: "subtle",
				onClick: Z
			}, {
				default: w(() => [...t[3] ||= [m("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-14841053"]]);
export { E as default };

//# sourceMappingURL=PhotoSlideshowPage-CucLedPf.js.map