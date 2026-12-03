import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./photos-BHmYwuts.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as ee } from "./Spinner-Ddx9twB8.js";
import { a as te } from "./shortcuts-CF1at6o3.js";
import { r as ne } from "./useFocusTrap-BqEcSVwv.js";
import { s } from "./virtual-grid-I6U7_iMI.js";
import { Fragment as re, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as ie, normalizeStyle as ae, onBeforeUnmount as oe, onMounted as se, openBlock as g, ref as _, renderList as ce, toDisplayString as v, unref as y, watch as le, withCtx as b, withModifiers as x } from "vue";
import { useRoute as ue, useRouter as de } from "vue-router";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var fe = { class: "photo-slideshow-page" }, pe = {
	key: 0,
	class: "loading-state"
}, me = {
	key: 4,
	class: "slideshow-container"
}, he = ["src", "alt"], ge = {
	key: 1,
	class: "slide-placeholder"
}, _e = {
	key: 2,
	class: "caption-overlay"
}, ve = { class: "slideshow-controls" }, ye = { class: "progress-bar" }, be = { class: "controls-row" }, xe = { class: "slide-counter" }, Se = { class: "main-controls" }, Ce = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, we = [
	"aria-label",
	"aria-current",
	"onClick"
], Te = ["src"], S = /*#__PURE__*/ i(/* @__PURE__ */ h({
	__name: "PhotoSlideshowPage",
	setup(i) {
		let h = e(), { imgSrc: S } = t(), C = ue(), w = de(), T = c(() => {
			let e = C.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), E = c(() => {
			let e = C.query.album;
			return typeof e == "string" && e ? e : null;
		}), D = c(() => {
			let e = C.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), O = _([]), k = _(!1), A = _(null), j = _(!1), M = _(0), N = _(!0), P = _(D.value), F = null, I = !1, L = !1, R = 0, z = c(() => O.value[M.value] ?? null), B = c(() => M.value > 0), V = c(() => M.value < O.value.length - 1), Ee = c(() => O.value.length === 0 ? 0 : (M.value + 1) / O.value.length * 100), De = c(() => {
			let { startIndex: e, endIndex: t } = s({
				index: M.value,
				itemCount: O.value.length,
				radius: 30
			}), n = [];
			for (let r = e; r < t; r++) {
				let e = O.value[r];
				e && n.push({
					slide: e,
					index: r
				});
			}
			return n;
		});
		async function H() {
			if (!T.value) {
				R += 1, W(), O.value = [], M.value = 0, j.value = !1, A.value = null, I = !1;
				return;
			}
			let e = ++R;
			k.value = !0, A.value = null, j.value = !1, I = !1;
			try {
				let t = await n.getSlideshow(h.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (e !== R) return;
				O.value = t.slideshow, P.value = t.interval, M.value = 0, O.value.length > 0 && !document.hidden && U(), K();
			} catch (t) {
				if (e !== R) return;
				A.value = t instanceof Error ? t.message : "Failed to load slideshow", O.value = [];
			} finally {
				e === R && (k.value = !1);
			}
		}
		async function Oe() {
			if (!T.value) return;
			L = !0;
			let e = R;
			try {
				let t = z.value?.id ?? null, r = M.value, i = await n.getSlideshow(h.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (e !== R) return;
				O.value = i.slideshow, P.value = i.interval;
				let a = t === null ? -1 : O.value.findIndex((e) => e.id === t);
				M.value = a >= 0 ? a : Math.min(r, Math.max(0, O.value.length - 1)), j.value = !1, document.hidden || U(), K();
			} catch {
				e === R && (j.value = !0);
			} finally {
				L = !1;
			}
		}
		function U() {
			W(), O.value.length <= 1 || (F = setInterval(() => {
				N.value && ke();
			}, P.value * 1e3));
		}
		function W() {
			F !== null && (clearInterval(F), F = null);
		}
		let G = null;
		function K() {
			if (document.hidden || O.value.length <= 1) return;
			let e = O.value[(M.value + 1) % O.value.length];
			if (!e?.url) return;
			let t = S(e.url);
			G && G.src === t || (G = new Image(), G.src = t);
		}
		function ke() {
			O.value.length !== 0 && (M.value = (M.value + 1) % O.value.length, j.value = !1, I = !1, K());
		}
		function q() {
			B.value && (M.value--, j.value = !1, I = !1, K());
		}
		function J() {
			V.value && (M.value++, j.value = !1, I = !1, K());
		}
		function Ae(e) {
			e < 0 || e >= O.value.length || (M.value = e, j.value = !1, I = !1, K());
		}
		function Y() {
			N.value = !N.value;
		}
		function X() {
			E.value ? w.push({
				path: `/app/photo/album/${E.value}`,
				query: T.value ? { library_id: T.value } : {}
			}) : w.push({
				path: "/app/photo/albums",
				query: T.value ? { library_id: T.value } : {}
			});
		}
		function je() {
			!I && !L && T.value ? (I = !0, Oe()) : j.value = !0;
		}
		let Z = _(null);
		function Me() {
			let e = Z.value;
			e && (e.classList.remove("slide-fade"), e.getBoundingClientRect(), e.classList.add("slide-fade"));
		}
		function Q() {
			document.hidden ? W() : (I = !1, j.value = !1, U(), K());
		}
		function Ne(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !te(e.target) && !(ne() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					q();
					break;
				case "ArrowRight":
					J();
					break;
				case " ":
					if (Ne(e.target)) return;
					e.preventDefault(), Y();
					break;
				case "MediaPlayPause":
					e.preventDefault(), Y();
					break;
				case "MediaPlay":
					e.preventDefault(), N.value || Y();
					break;
				case "MediaPause":
					e.preventDefault(), N.value && Y();
					break;
				case "Escape": X();
			}
		}
		return se(() => {
			H(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), oe(() => {
			R += 1, W(), G = null, window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), le([T, E], () => {
			H();
		}), (e, t) => (g(), d("div", fe, [k.value ? (g(), d("div", pe, [m(ee, { size: "md" }), t[0] ||= f("p", null, "Loading slideshow…", -1)])) : A.value ? (g(), l(o, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load slideshow",
			description: A.value
		}, {
			actions: b(() => [m(a, {
				variant: "solid",
				onClick: H
			}, {
				default: b(() => [...t[1] ||= [p("Retry", -1)]]),
				_: 1
			}), m(a, {
				variant: "subtle",
				onClick: X
			}, {
				default: b(() => [...t[2] ||= [p("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : T.value ? O.value.length === 0 ? (g(), l(o, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: b(() => [t[6] ||= f("p", null, "This slideshow has no photos.", -1), m(a, {
				variant: "subtle",
				onClick: X
			}, {
				default: b(() => [...t[5] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (g(), d("div", me, [f("div", {
			class: "slideshow-main",
			onClick: Y
		}, [z.value?.url && !j.value ? (g(), d("img", {
			key: 0,
			ref_key: "mainImage",
			ref: Z,
			src: y(S)(z.value.url),
			alt: z.value.caption || `Slide ${M.value + 1}`,
			class: "slide-image",
			onLoad: Me,
			onError: je
		}, null, 40, he)) : (g(), d("div", ge, [m(r, { name: "image" }), t[7] ||= f("p", null, "Couldn’t load image", -1)])), z.value?.caption ? (g(), d("div", _e, v(z.value.caption), 1)) : u("", !0)]), f("div", ve, [
			f("div", ye, [f("div", {
				class: "progress-fill",
				style: ae({ width: `${Ee.value}%` })
			}, null, 4)]),
			f("div", be, [
				f("div", xe, v(M.value + 1) + " / " + v(O.value.length), 1),
				f("div", Se, [
					m(a, {
						variant: "ghost",
						title: B.value ? "Previous (←)" : "",
						disabled: !B.value,
						onClick: x(q, ["stop"])
					}, {
						default: b(() => [m(r, { name: "skip-back" })]),
						_: 1
					}, 8, ["title", "disabled"]),
					m(a, {
						variant: "solid",
						title: N.value ? "Pause (Space)" : "Play (Space)",
						onClick: x(Y, ["stop"])
					}, {
						default: b(() => [m(r, { name: N.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title"]),
					m(a, {
						variant: "ghost",
						title: V.value ? "Next (→)" : "",
						disabled: !V.value,
						onClick: x(J, ["stop"])
					}, {
						default: b(() => [m(r, { name: "skip-forward" })]),
						_: 1
					}, 8, ["title", "disabled"])
				]),
				m(a, {
					variant: "ghost",
					title: "Exit (Esc)",
					onClick: x(X, ["stop"])
				}, {
					default: b(() => [m(r, { name: "x" })]),
					_: 1
				})
			]),
			f("div", Ce, [(g(!0), d(re, null, ce(De.value, (e) => (g(), d("button", {
				key: e.slide.id,
				type: "button",
				class: ie(["thumbnail", { active: e.index === M.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === M.value ? "true" : void 0,
				onClick: x((t) => Ae(e.index), ["stop"])
			}, [f("img", {
				src: y(S)(e.slide.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, Te)], 10, we))), 128))])
		])])) : (g(), l(o, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: b(() => [t[4] ||= f("p", null, "Please access the slideshow from an album.", -1), m(a, {
				variant: "subtle",
				onClick: X
			}, {
				default: b(() => [...t[3] ||= [p("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-d19e941e"]]);
export { S as default };

//# sourceMappingURL=PhotoSlideshowPage-BMna9aW8.js.map