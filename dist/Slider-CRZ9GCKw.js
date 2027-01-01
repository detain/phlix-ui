import { computed as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, defineComponent as i, mergeProps as a, normalizeClass as o, normalizeStyle as s, openBlock as c, ref as l, toDisplayString as u, unref as d, useId as f } from "vue";
import { i as p, n as m, r as h, t as g } from "./formField-StMKtOG8.js";
import { t as _ } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Slider.vue?vue&type=script&setup=true&lang.ts
var v = ["id"], y = [
	"tabindex",
	"aria-label",
	"aria-labelledby",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], b = ["id"], x = /*#__PURE__*/ _(/* @__PURE__ */ i({
	__name: "Slider",
	props: {
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !1
		},
		modelValue: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: !1
		},
		formatValue: {}
	},
	emits: ["update:modelValue", "change"],
	setup(i, { emit: _ }) {
		let x = i, S = _, C = l(null), w = l(!1), { labelId: T, msgId: E } = m(f()), D = e(() => p(x.label, T.value, x.labelVisible)), O = e(() => {
			let e = x.max - x.min || 1;
			return Math.min(100, Math.max(0, (x.modelValue - x.min) / e * 100));
		}), k = e(() => x.formatValue ? x.formatValue(x.modelValue) : String(x.modelValue));
		function A(e, t = !1) {
			let n = function(e) {
				let t = Math.min(x.max, Math.max(x.min, e)), n = Math.round((t - x.min) / x.step), r = x.min + n * x.step;
				return Math.round(r * 1e6) / 1e6;
			}(e);
			return n !== x.modelValue && (S("update:modelValue", n), t && S("change", n), !0);
		}
		function j(e) {
			let t = C.value;
			if (!t) return x.modelValue;
			let n = t.getBoundingClientRect(), r = n.width ? (e - n.left) / n.width : 0;
			return x.min + r * (x.max - x.min);
		}
		function M(e) {
			if (x.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), w.value = !0, A(j(e.clientX));
		}
		function N(e) {
			w.value && A(j(e.clientX));
		}
		function P(e) {
			if (!w.value) return;
			w.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			S("change", x.modelValue);
		}
		function F(e) {
			if (x.disabled) return;
			let t = (x.max - x.min) / 10, n;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					n = A(x.modelValue + x.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					n = A(x.modelValue - x.step, !0);
					break;
				case "PageUp":
					n = A(x.modelValue + t, !0);
					break;
				case "PageDown":
					n = A(x.modelValue - t, !0);
					break;
				case "Home":
					n = A(x.min, !0);
					break;
				case "End":
					n = A(x.max, !0);
					break;
				default: n = !1;
			}
			n && e.preventDefault();
		}
		return (e, l) => (c(), n("div", { class: o(["phlix-slider", { "is-invalid": d(h)(i.error) }]) }, [
			i.label && i.labelVisible ? (c(), n("span", {
				key: 0,
				id: d(T),
				class: "phlix-slider__label"
			}, u(i.label), 9, v)) : t("", !0),
			r("div", a({
				class: ["phlix-slider__control", { "is-disabled": i.disabled }],
				role: "slider",
				tabindex: i.disabled ? -1 : 0,
				"aria-label": D.value["aria-label"],
				"aria-labelledby": D.value["aria-labelledby"]
			}, d(g)(i.error, d(E)), {
				"aria-valuemin": i.min,
				"aria-valuemax": i.max,
				"aria-valuenow": i.modelValue,
				"aria-valuetext": k.value,
				"aria-disabled": i.disabled || void 0,
				"aria-orientation": "horizontal",
				onKeydown: F
			}), [r("div", {
				ref_key: "trackEl",
				ref: C,
				class: "phlix-slider__track",
				onPointerdown: M,
				onPointermove: N,
				onPointerup: P,
				onPointercancel: P
			}, [r("div", {
				class: "phlix-slider__fill",
				style: s({ width: O.value + "%" })
			}, null, 4), r("div", {
				class: "phlix-slider__thumb",
				style: s({ left: O.value + "%" })
			}, null, 4)], 544)], 16, y),
			r("p", {
				id: d(E),
				class: "phlix-slider__error",
				"aria-live": "polite"
			}, u(i.error || ""), 9, b)
		], 2));
	}
}), [["__scopeId", "data-v-bbeedaf9"]]);
export { x as t };

//# sourceMappingURL=Slider-CRZ9GCKw.js.map