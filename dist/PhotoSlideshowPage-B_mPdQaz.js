import { r as e } from "./wireErrors-D3U4fL0a.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./photos-BZhy50iV.js";
import { d as i, f as a } from "./messages-DJWXoUr6.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as s } from "./EmptyState-Bb6NljWZ.js";
import { t as ee } from "./Spinner-Z5mLjZNW.js";
import { a as te } from "./shortcuts-CKCoZyCT.js";
import { r as ne } from "./useFocusTrap-BqEcSVwv.js";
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
], Oe = ["src"], x = /*#__PURE__*/ a(/* @__PURE__ */ m({
	__name: "PhotoSlideshowPage",
	setup(a) {
		let m = oe("phlixConfig", null), x = t(), { imgSrc: S } = n(), C = pe(), w = me(), T = c(() => {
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
		}), O = g([]), k = g(!1), A = g(null), j = g(!1), M = g(0), N = g(!0), P = g(D.value), F = null, I = !1, L = !1, R = 0, z = c(() => O.value[M.value] ?? null), B = c(() => M.value > 0), V = c(() => M.value < O.value.length - 1), ke = c(() => O.value.length === 0 ? 0 : (M.value + 1) / O.value.length * 100), Ae = c(() => {
			let { startIndex: e, endIndex: t } = re({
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
			let t = ++R;
			k.value = !0, A.value = null, j.value = !1, I = !1;
			try {
				let e = await r.getSlideshow(x.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (t !== R) return;
				O.value = e.slideshow, P.value = e.interval, M.value = 0, O.value.length > 0 && !document.hidden && U(), K();
			} catch (n) {
				if (t !== R) return;
				A.value = e(n, "Failed to load slideshow", m?.locale), O.value = [];
			} finally {
				t === R && (k.value = !1);
			}
		}
		async function je() {
			if (!T.value) return;
			L = !0;
			let e = R;
			try {
				let t = z.value?.id ?? null, n = M.value, i = await r.getSlideshow(x.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (e !== R) return;
				O.value = i.slideshow, P.value = i.interval;
				let a = t === null ? -1 : O.value.findIndex((e) => e.id === t);
				M.value = a >= 0 ? a : Math.min(n, Math.max(0, O.value.length - 1)), j.value = !1, document.hidden || U(), K();
			} catch {
				e === R && (j.value = !0);
			} finally {
				L = !1;
			}
		}
		function U() {
			W(), O.value.length <= 1 || (F = setInterval(() => {
				N.value && Me();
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
		function Me() {
			O.value.length !== 0 && (M.value = (M.value + 1) % O.value.length, j.value = !1, I = !1, K());
		}
		function q() {
			B.value && (M.value--, j.value = !1, I = !1, K());
		}
		function J() {
			V.value && (M.value++, j.value = !1, I = !1, K());
		}
		function Ne(e) {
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
		function Pe() {
			!I && !L && T.value ? (I = !0, je()) : j.value = !0;
		}
		let Z = g(null);
		function Fe() {
			let e = Z.value;
			e && (e.classList.remove("slide-fade"), e.getBoundingClientRect(), e.classList.add("slide-fade"));
		}
		function Q() {
			document.hidden ? W() : (I = !1, j.value = !1, U(), K());
		}
		function Ie(e) {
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
					if (Ie(e.target)) return;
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
		return ue(() => {
			H(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), le(() => {
			R += 1, W(), G = null, window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), fe([T, E], () => {
			H();
		}), (e, t) => (h(), u("div", he, [k.value ? (h(), u("div", ge, [p(ee, { size: "md" }), t[0] ||= d("p", null, "Loading slideshow…", -1)])) : A.value ? (h(), l(s, {
			key: 1,
			icon: "alert-circle",
			title: "Couldn’t load slideshow",
			description: A.value
		}, {
			actions: y(() => [p(o, {
				variant: "solid",
				onClick: H
			}, {
				default: y(() => [...t[1] ||= [f("Retry", -1)]]),
				_: 1
			}), p(o, {
				variant: "subtle",
				onClick: X
			}, {
				default: y(() => [...t[2] ||= [f("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : T.value ? O.value.length === 0 ? (h(), l(s, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: y(() => [t[6] ||= d("p", null, "This slideshow has no photos.", -1), p(o, {
				variant: "subtle",
				onClick: X
			}, {
				default: y(() => [...t[5] ||= [f("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (h(), u("div", _e, [d("div", {
			class: "slideshow-main",
			onClick: Y
		}, [z.value?.url && !j.value ? (h(), u("img", {
			key: 0,
			ref_key: "mainImage",
			ref: Z,
			src: v(S)(z.value.url),
			alt: z.value.caption || `Slide ${M.value + 1}`,
			class: "slide-image",
			onLoad: Fe,
			onError: Pe
		}, null, 40, ve)) : (h(), u("div", ye, [p(i, { name: "image" }), t[7] ||= d("p", null, "Couldn’t load image", -1)])), z.value?.caption ? (h(), u("div", be, _(z.value.caption), 1)) : ae("", !0)]), d("div", xe, [
			d("div", Se, [d("div", {
				class: "progress-fill",
				style: ce({ width: `${ke.value}%` })
			}, null, 4)]),
			d("div", Ce, [
				d("div", we, _(M.value + 1) + " / " + _(O.value.length), 1),
				d("div", Te, [
					p(o, {
						variant: "ghost",
						title: "Previous (←)",
						"aria-label": "Previous photo",
						disabled: !B.value,
						onClick: b(q, ["stop"])
					}, {
						default: y(() => [p(i, { name: "skip-back" })]),
						_: 1
					}, 8, ["disabled"]),
					p(o, {
						variant: "solid",
						title: N.value ? "Pause (Space)" : "Play (Space)",
						"aria-label": N.value ? "Pause slideshow" : "Play slideshow",
						onClick: b(Y, ["stop"])
					}, {
						default: y(() => [p(i, { name: N.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title", "aria-label"]),
					p(o, {
						variant: "ghost",
						title: "Next (→)",
						"aria-label": "Next photo",
						disabled: !V.value,
						onClick: b(J, ["stop"])
					}, {
						default: y(() => [p(i, { name: "skip-forward" })]),
						_: 1
					}, 8, ["disabled"])
				]),
				p(o, {
					variant: "ghost",
					title: "Exit (Esc)",
					"aria-label": "Exit slideshow",
					onClick: b(X, ["stop"])
				}, {
					default: y(() => [p(i, { name: "x" })]),
					_: 1
				})
			]),
			d("div", Ee, [(h(!0), u(ie, null, de(Ae.value, (e) => (h(), u("button", {
				key: e.slide.id,
				type: "button",
				class: se(["thumbnail", { active: e.index === M.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === M.value ? "true" : void 0,
				onClick: b((t) => Ne(e.index), ["stop"])
			}, [d("img", {
				src: v(S)(e.slide.thumbnail_url),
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
				onClick: X
			}, {
				default: y(() => [...t[3] ||= [f("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-42c8a7ea"]]);
export { x as default };

//# sourceMappingURL=PhotoSlideshowPage-B_mPdQaz.js.map