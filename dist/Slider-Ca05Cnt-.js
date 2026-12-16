import { computed as e, createElementBlock as t, createElementVNode as n, defineComponent as r, normalizeClass as i, normalizeStyle as a, openBlock as o, ref as s } from "vue";
import { f as c } from "./messages-DNOvS52D.js";
// src/components/ui/Slider.vue?vue&type=script&setup=true&lang.ts
var l = [
	"tabindex",
	"aria-label",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], u = /*#__PURE__*/ c(/* @__PURE__ */ r({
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
	setup(r, { emit: c }) {
		let u = r, d = c, f = s(null), p = s(!1), m = e(() => {
			let e = u.max - u.min || 1;
			return Math.min(100, Math.max(0, (u.modelValue - u.min) / e * 100));
		}), h = e(() => u.formatValue ? u.formatValue(u.modelValue) : String(u.modelValue));
		function g(e, t = !1) {
			let n = function(e) {
				let t = Math.min(u.max, Math.max(u.min, e)), n = Math.round((t - u.min) / u.step), r = u.min + n * u.step;
				return Math.round(r * 1e6) / 1e6;
			}(e);
			return n !== u.modelValue && (d("update:modelValue", n), t && d("change", n), !0);
		}
		function _(e) {
			let t = f.value;
			if (!t) return u.modelValue;
			let n = t.getBoundingClientRect(), r = n.width ? (e - n.left) / n.width : 0;
			return u.min + r * (u.max - u.min);
		}
		function v(e) {
			if (u.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), p.value = !0, g(_(e.clientX));
		}
		function y(e) {
			p.value && g(_(e.clientX));
		}
		function b(e) {
			if (!p.value) return;
			p.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			d("change", u.modelValue);
		}
		function x(e) {
			if (u.disabled) return;
			let t = (u.max - u.min) / 10, n;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					n = g(u.modelValue + u.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					n = g(u.modelValue - u.step, !0);
					break;
				case "PageUp":
					n = g(u.modelValue + t, !0);
					break;
				case "PageDown":
					n = g(u.modelValue - t, !0);
					break;
				case "Home":
					n = g(u.min, !0);
					break;
				case "End":
					n = g(u.max, !0);
					break;
				default: n = !1;
			}
			n && e.preventDefault();
		}
		return (e, s) => (o(), t("div", {
			class: i(["phlix-slider", { "is-disabled": r.disabled }]),
			role: "slider",
			tabindex: r.disabled ? -1 : 0,
			"aria-label": r.label,
			"aria-valuemin": r.min,
			"aria-valuemax": r.max,
			"aria-valuenow": r.modelValue,
			"aria-valuetext": h.value,
			"aria-disabled": r.disabled || void 0,
			"aria-orientation": "horizontal",
			onKeydown: x
		}, [n("div", {
			ref_key: "trackEl",
			ref: f,
			class: "phlix-slider__track",
			onPointerdown: v,
			onPointermove: y,
			onPointerup: b,
			onPointercancel: b
		}, [n("div", {
			class: "phlix-slider__fill",
			style: a({ width: m.value + "%" })
		}, null, 4), n("div", {
			class: "phlix-slider__thumb",
			style: a({ left: m.value + "%" })
		}, null, 4)], 544)], 42, l));
	}
}), [["__scopeId", "data-v-5f0282a2"]]);
export { u as t };

//# sourceMappingURL=Slider-Ca05Cnt-.js.map