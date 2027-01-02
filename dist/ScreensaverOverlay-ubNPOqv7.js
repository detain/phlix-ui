import { computed as e, createCommentVNode as t, createElementBlock as n, defineComponent as r, normalizeClass as i, normalizeStyle as a, onBeforeUnmount as o, onMounted as s, openBlock as c, ref as l, toDisplayString as u, unref as d, watch as f } from "vue";
import { t as p } from "./photos-HBE-kpDL.js";
import { t as m } from "./useLibrariesStore-Ce6RF7LF.js";
import { a as h } from "./usePreferencesStore-C7JiIWty.js";
import { n as g } from "./useApiBase-BXD5Hbq6.js";
import { t as _ } from "./useImageSrc-CaP_4WBe.js";
import { n as v, o as y } from "./ambient-C0lwrtXy.js";
import { f as b, h as x } from "./idle-BPmkqdDI.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/screensaver/ScreensaverOverlay.vue?vue&type=script&setup=true&lang.ts
var C = ["src"], w = {
	key: 1,
	class: "screensaver__caption"
}, T = "radial-gradient(40% 60% at 12% 30%, rgba(217, 130, 9, 0.5), transparent 70%), radial-gradient(45% 55% at 88% 70%, rgba(90, 120, 180, 0.42), transparent 70%), radial-gradient(50% 50% at 50% 50%, rgba(245, 165, 36, 0.22), transparent 75%)", E = /*#__PURE__*/ S(/* @__PURE__ */ r({
	__name: "ScreensaverOverlay",
	emits: ["dismiss"],
	setup(r, { emit: S }) {
		let E = S, D = h(), O = m(), k = g(), { imgSrc: A } = _(), j = l([]), M = l(0), N = l(null), P = l(!1), F = l(null), I = e(() => j.value[M.value] ?? null);
		function L() {
			E("dismiss");
		}
		let R = l(T), z = !1, B = null, V = null;
		function H() {
			if (z || typeof document > "u") return;
			let e = F.value;
			if (e && e.naturalWidth && e.naturalHeight) try {
				if (!V && (B = document.createElement("canvas"), B.width = 32, B.height = 18, !(V = B.getContext("2d", { willReadFrequently: !0 })))) throw Error("no 2d context");
				V.drawImage(e, 0, 0, 32, 18);
				let { data: t } = V.getImageData(0, 0, 32, 18);
				R.value = v(y(t, 32, 18));
			} catch {
				z = !0, V = null, B = null, R.value = T;
			}
		}
		let U = e(() => ({ background: R.value })), W = null, G = !1;
		function K() {
			W !== null && (clearInterval(W), W = null);
		}
		function q() {
			K(), j.value.length <= 1 || D.effectiveReducedMotion || typeof document < "u" && document.hidden || (W = setInterval(() => {
				M.value = b(M.value, j.value.length), G = !1, q();
			}, x(N.value, I.value?.interval)));
		}
		let J = 0;
		async function Y() {
			let e = ++J, t = k.value;
			if (!O.loaded && (await O.load(t), e !== J)) return;
			let n = O.items.find((e) => e.type === "photo")?.id;
			if (!n) return L();
			try {
				let r = await p.getSlideshow(t, n, { interval: 12 });
				if (e !== J) return;
				if (j.value = r.slideshow, N.value = r.interval, M.value = 0, P.value = !0, j.value.length === 0) return L();
				q();
			} catch {
				e === J && L();
			}
		}
		function X() {
			G || (G = !0, Y());
		}
		function Z() {
			H();
		}
		function Q() {
			typeof document < "u" && document.hidden ? K() : q();
		}
		return s(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", Q), Y();
		}), o(() => {
			J += 1, K(), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), f(I, () => {
			q();
		}), (e, r) => (c(), n("div", {
			class: "screensaver",
			role: "presentation",
			"aria-hidden": "true",
			style: a(U.value),
			onClick: r[0] ||= (e) => E("dismiss")
		}, [P.value && I.value ? (c(), n("img", {
			key: I.value.id,
			ref_key: "imageRef",
			ref: F,
			class: i(["screensaver__slide", { "is-still": d(D).effectiveReducedMotion }]),
			src: d(A)(I.value.url),
			alt: "",
			decoding: "async",
			onLoad: Z,
			onError: X
		}, null, 42, C)) : t("", !0), P.value && I.value?.caption ? (c(), n("p", w, u(I.value.caption), 1)) : t("", !0)], 4));
	}
}), [["__scopeId", "data-v-7b165afb"]]);
export { E as default };

//# sourceMappingURL=ScreensaverOverlay-ubNPOqv7.js.map