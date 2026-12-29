import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as l, ref as u, renderList as ae, toDisplayString as d, unref as f, watch as oe, withCtx as p, withModifiers as m } from "vue";
import { r as se } from "./wireErrors-DR7cj0hu.js";
import { useRoute as ce, useRouter as le } from "vue-router";
import { n as ue } from "./useApiBase-BXD5Hbq6.js";
import { t as de } from "./useImageSrc-CaP_4WBe.js";
import { t as h } from "./photos-03Z7I3Fj.js";
import { d as g, f as _ } from "./messages-DK5SZmXa.js";
import { t as v } from "./Button-uX4b3q7Y.js";
import { t as y } from "./EmptyState-BBZbW_A-.js";
import { t as et } from "./Spinner-gbG0tP-6.js";
import { a as tt } from "./shortcuts-L7XCGyIu.js";
import { r as nt } from "./useFocusTrap-DIGnCghz.js";
import { s as rt } from "./virtual-grid-BEIUBLsd.js";
// src/pages/PhotoSlideshowPage.vue?vue&type=script&setup=true&lang.ts
var it = { class: "photo-slideshow-page" }, at = {
	key: 0,
	class: "loading-state"
}, ot = {
	key: 4,
	class: "slideshow-container"
}, st = ["src", "alt"], ct = {
	key: 1,
	class: "slide-placeholder"
}, lt = {
	key: 2,
	class: "caption-overlay"
}, ut = { class: "slideshow-controls" }, dt = { class: "progress-bar" }, en = { class: "controls-row" }, tn = { class: "slide-counter" }, nn = { class: "main-controls" }, rn = {
	class: "thumbnail-strip",
	role: "group",
	"aria-label": "Slides"
}, an = [
	"aria-label",
	"aria-current",
	"onClick"
], on = ["src"], b = "Couldn’t load slideshow", x = /*#__PURE__*/ _(/* @__PURE__ */ c({
	__name: "PhotoSlideshowPage",
	setup(c) {
		let _ = ee("phlixConfig", null), x = ue(), { imgSrc: S } = de(), C = ce(), w = le(), T = t(() => {
			let e = C.query.library_id;
			return typeof e == "string" && e ? e : null;
		}), E = t(() => {
			let e = C.query.album;
			return typeof e == "string" && e ? e : null;
		}), D = t(() => {
			let e = C.query.interval;
			if (typeof e == "string") {
				let t = parseInt(e, 10);
				if (!isNaN(t) && t >= 1 && t <= 300) return t;
			}
			return 5;
		}), O = u([]), k = u(!1), A = u(null), j = u(!1), M = u(0), N = u(!0), P = u(D.value), F = null, I = !1, L = !1, R = 0, z = t(() => O.value[M.value] ?? null), B = t(() => M.value > 0), V = t(() => M.value < O.value.length - 1), sn = t(() => O.value.length === 0 ? 0 : (M.value + 1) / O.value.length * 100), cn = t(() => {
			let { startIndex: e, endIndex: t } = rt({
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
				let t = await h.getSlideshow(x.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (e !== R) return;
				O.value = t.slideshow, P.value = t.interval, M.value = 0, O.value.length > 0 && !document.hidden && U(), K();
			} catch (t) {
				if (e !== R) return;
				A.value = se(t, b, _?.locale), O.value = [];
			} finally {
				e === R && (k.value = !1);
			}
		}
		async function ln() {
			if (!T.value) return;
			L = !0;
			let e = R;
			try {
				let t = z.value?.id ?? null, n = M.value, r = await h.getSlideshow(x.value, T.value, {
					albumId: E.value ?? void 0,
					interval: D.value
				});
				if (e !== R) return;
				O.value = r.slideshow, P.value = r.interval;
				let i = t === null ? -1 : O.value.findIndex((e) => e.id === t);
				M.value = i >= 0 ? i : Math.min(n, Math.max(0, O.value.length - 1)), j.value = !1, document.hidden || U(), K();
			} catch {
				e === R && (j.value = !0);
			} finally {
				L = !1;
			}
		}
		function U() {
			W(), O.value.length <= 1 || (F = setInterval(() => {
				N.value && O.value.length !== 0 && (M.value = (M.value + 1) % O.value.length, j.value = !1, I = !1, K());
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
		function q() {
			B.value && (M.value--, j.value = !1, I = !1, K());
		}
		function J() {
			V.value && (M.value++, j.value = !1, I = !1, K());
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
		function un() {
			!I && !L && T.value ? (I = !0, ln()) : j.value = !0;
		}
		let Z = u(null);
		function dn() {
			let e = Z.value;
			e && (e.classList.remove("slide-fade"), e.getBoundingClientRect(), e.classList.add("slide-fade"));
		}
		function Q() {
			document.hidden ? W() : (I = !1, j.value = !1, U(), K());
		}
		function er(e) {
			let t = e;
			if (!t || !t.tagName) return !1;
			let n = t.tagName.toLowerCase();
			return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
		}
		function $(e) {
			if (!(e.ctrlKey || e.metaKey || e.altKey) && !tt(e.target) && !(nt() > 0) && !e.defaultPrevented) switch (e.key) {
				case "ArrowLeft":
					q();
					break;
				case "ArrowRight":
					J();
					break;
				case " ":
					if (er(e.target)) return;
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
		return ie(() => {
			H(), window.addEventListener("keydown", $), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), re(() => {
			R += 1, W(), G = null, window.removeEventListener("keydown", $), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), oe([T, E], () => {
			H();
		}), (t, c) => (l(), i("div", it, [k.value ? (l(), i("div", at, [s(et, { size: "md" }), c[0] ||= a("p", null, "Loading slideshow…", -1)])) : A.value ? (l(), n(y, {
			key: 1,
			icon: "alert-circle",
			title: b,
			description: A.value && A.value !== b ? A.value : void 0,
			role: "alert"
		}, {
			actions: p(() => [s(v, {
				variant: "solid",
				onClick: H
			}, {
				default: p(() => [...c[1] ||= [o("Retry", -1)]]),
				_: 1
			}), s(v, {
				variant: "subtle",
				onClick: X
			}, {
				default: p(() => [...c[2] ||= [o("Exit", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : T.value ? O.value.length === 0 ? (l(), n(y, {
			key: 3,
			icon: "image",
			title: "No photos"
		}, {
			default: p(() => [c[6] ||= a("p", null, "This slideshow has no photos.", -1), s(v, {
				variant: "subtle",
				onClick: X
			}, {
				default: p(() => [...c[5] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (l(), i("div", ot, [a("div", {
			class: "slideshow-main",
			onClick: Y
		}, [z.value?.url && !j.value ? (l(), i("img", {
			key: 0,
			ref_key: "mainImage",
			ref: Z,
			src: f(S)(z.value.url),
			alt: z.value.caption || `Slide ${M.value + 1}`,
			class: "slide-image",
			onLoad: dn,
			onError: un
		}, null, 40, st)) : (l(), i("div", ct, [s(g, { name: "image" }), c[7] ||= a("p", null, "Couldn’t load image", -1)])), z.value?.caption ? (l(), i("div", lt, d(z.value.caption), 1)) : r("", !0)]), a("div", ut, [
			a("div", dt, [a("div", {
				class: "progress-fill",
				style: ne({ width: `${sn.value}%` })
			}, null, 4)]),
			a("div", en, [
				a("div", tn, d(M.value + 1) + " / " + d(O.value.length), 1),
				a("div", nn, [
					s(v, {
						variant: "ghost",
						title: "Previous (←)",
						"aria-label": "Previous photo",
						disabled: !B.value,
						onClick: m(q, ["stop"])
					}, {
						default: p(() => [s(g, { name: "skip-back" })]),
						_: 1
					}, 8, ["disabled"]),
					s(v, {
						variant: "solid",
						title: N.value ? "Pause (Space)" : "Play (Space)",
						"aria-label": N.value ? "Pause slideshow" : "Play slideshow",
						onClick: m(Y, ["stop"])
					}, {
						default: p(() => [s(g, { name: N.value ? "pause" : "play" }, null, 8, ["name"])]),
						_: 1
					}, 8, ["title", "aria-label"]),
					s(v, {
						variant: "ghost",
						title: "Next (→)",
						"aria-label": "Next photo",
						disabled: !V.value,
						onClick: m(J, ["stop"])
					}, {
						default: p(() => [s(g, { name: "skip-forward" })]),
						_: 1
					}, 8, ["disabled"])
				]),
				s(v, {
					variant: "ghost",
					title: "Exit (Esc)",
					"aria-label": "Exit slideshow",
					onClick: m(X, ["stop"])
				}, {
					default: p(() => [s(g, { name: "x" })]),
					_: 1
				})
			]),
			a("div", rn, [(l(!0), i(e, null, ae(cn.value, (e) => (l(), i("button", {
				key: e.slide.id,
				type: "button",
				class: te(["thumbnail", { active: e.index === M.value }]),
				"aria-label": e.slide.caption ? `Photo ${e.index + 1}: ${e.slide.caption}` : `Photo ${e.index + 1}`,
				"aria-current": e.index === M.value ? "true" : void 0,
				onClick: m((t) => function(e) {
					e < 0 || e >= O.value.length || (M.value = e, j.value = !1, I = !1, K());
				}(e.index), ["stop"])
			}, [a("img", {
				src: f(S)(e.slide.thumbnail_url),
				alt: "",
				loading: "lazy"
			}, null, 8, on)], 10, an))), 128))])
		])])) : (l(), n(y, {
			key: 2,
			icon: "image",
			title: "No library selected"
		}, {
			default: p(() => [c[4] ||= a("p", null, "Please access the slideshow from an album.", -1), s(v, {
				variant: "subtle",
				onClick: X
			}, {
				default: p(() => [...c[3] ||= [o("Go back", -1)]]),
				_: 1
			})]),
			_: 1
		}))]));
	}
}), [["__scopeId", "data-v-e81b2af4"]]);
export { x as default };

//# sourceMappingURL=PhotoSlideshowPage-BBmPc31x.js.map