import { f as e } from "./messages-otwvvF1J.js";
import { computed as t, createElementBlock as n, createElementVNode as r, defineComponent as i, normalizeClass as a, normalizeStyle as o, openBlock as s, ref as c } from "vue";
// src/components/ui/Slider.vue?vue&type=script&setup=true&lang.ts
var l = [
	"tabindex",
	"aria-label",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], u = /*#__PURE__*/ e(/* @__PURE__ */ i({
	__name: "Slider",
	props: {
		modelValue: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: !1
		},
		label: {},
		formatValue: {}
	},
	emits: ["update:modelValue", "change"],
	setup(e, { emit: i }) {
		let u = e, d = i, f = c(null), p = c(!1), m = t(() => {
			let e = u.max - u.min || 1;
			return Math.min(100, Math.max(0, (u.modelValue - u.min) / e * 100));
		}), h = t(() => u.formatValue ? u.formatValue(u.modelValue) : String(u.modelValue));
		function g(e) {
			let t = Math.min(u.max, Math.max(u.min, e)), n = Math.round((t - u.min) / u.step), r = u.min + n * u.step;
			return Math.round(r * 1e6) / 1e6;
		}
		function _(e, t = !1) {
			let n = g(e);
			return n !== u.modelValue && (d("update:modelValue", n), t && d("change", n), !0);
		}
		function v(e) {
			let t = f.value;
			if (!t) return u.modelValue;
			let n = t.getBoundingClientRect(), r = n.width ? (e - n.left) / n.width : 0;
			return u.min + r * (u.max - u.min);
		}
		function y(e) {
			if (u.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), p.value = !0, _(v(e.clientX));
		}
		function b(e) {
			p.value && _(v(e.clientX));
		}
		function x(e) {
			if (!p.value) return;
			p.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			d("change", u.modelValue);
		}
		function S(e) {
			if (u.disabled) return;
			let t = (u.max - u.min) / 10, n;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					n = _(u.modelValue + u.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					n = _(u.modelValue - u.step, !0);
					break;
				case "PageUp":
					n = _(u.modelValue + t, !0);
					break;
				case "PageDown":
					n = _(u.modelValue - t, !0);
					break;
				case "Home":
					n = _(u.min, !0);
					break;
				case "End":
					n = _(u.max, !0);
					break;
				default: n = !1;
			}
			n && e.preventDefault();
		}
		return (t, i) => (s(), n("div", {
			class: a(["phlix-slider", { "is-disabled": e.disabled }]),
			role: "slider",
			tabindex: e.disabled ? -1 : 0,
			"aria-label": e.label,
			"aria-valuemin": e.min,
			"aria-valuemax": e.max,
			"aria-valuenow": e.modelValue,
			"aria-valuetext": h.value,
			"aria-disabled": e.disabled || void 0,
			"aria-orientation": "horizontal",
			onKeydown: S
		}, [r("div", {
			ref_key: "trackEl",
			ref: f,
			class: "phlix-slider__track",
			onPointerdown: y,
			onPointermove: b,
			onPointerup: x,
			onPointercancel: x
		}, [r("div", {
			class: "phlix-slider__fill",
			style: o({ width: m.value + "%" })
		}, null, 4), r("div", {
			class: "phlix-slider__thumb",
			style: o({ left: m.value + "%" })
		}, null, 4)], 544)], 42, l));
	}
}), [["__scopeId", "data-v-5f0282a2"]]);
export { u as t };

//# sourceMappingURL=Slider-Cm9bco-6.js.map