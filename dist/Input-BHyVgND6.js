import { computed as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, defineComponent as i, mergeProps as a, normalizeClass as o, normalizeStyle as s, openBlock as c, toDisplayString as l, unref as u, useAttrs as d, useId as f } from "vue";
import { n as p } from "./Icon-CkPyiVbe.js";
// src/components/ui/Input.vue?vue&type=script&setup=true&lang.ts
var m = ["for"], h = [
	"id",
	"type",
	"value",
	"placeholder",
	"min",
	"max",
	"disabled",
	"inputmode",
	"autocomplete",
	"enterkeyhint",
	"name",
	"aria-invalid",
	"aria-describedby"
], g = ["id"], _ = /*#__PURE__*/ p(/* @__PURE__ */ i({
	inheritAttrs: !1,
	__name: "Input",
	props: {
		modelValue: {},
		label: {},
		placeholder: {},
		type: { default: "text" },
		min: {},
		max: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		error: { default: null },
		inputmode: {},
		autocomplete: {},
		enterkeyhint: {},
		name: {}
	},
	emits: ["update:modelValue"],
	setup(i, { emit: p }) {
		let _ = i, v = p, y = f(), b = e(() => `${y}-msg`), x = d(), S = e(() => {
			let { class: e, style: t, ...n } = x;
			return n;
		});
		function C(e) {
			let t = e.target;
			_.type === "number" ? v("update:modelValue", t.value === "" ? "" : Number(t.value)) : v("update:modelValue", t.value);
		}
		return (e, d) => (c(), n("div", {
			class: o(["phlix-input", [{
				"is-disabled": i.disabled,
				"is-invalid": !!i.error
			}, u(x).class]]),
			style: s(u(x).style)
		}, [
			i.label ? (c(), n("label", {
				key: 0,
				for: u(y),
				class: "phlix-input__label"
			}, l(i.label), 9, m)) : t("", !0),
			r("input", a(S.value, {
				id: u(y),
				class: "phlix-input__field",
				type: i.type,
				value: i.modelValue,
				placeholder: i.placeholder,
				min: i.min,
				max: i.max,
				disabled: i.disabled,
				inputmode: i.inputmode,
				autocomplete: i.autocomplete,
				enterkeyhint: i.enterkeyhint,
				name: i.name,
				"aria-invalid": i.error ? "true" : void 0,
				"aria-describedby": i.error ? b.value : void 0,
				onInput: C
			}), null, 16, h),
			r("p", {
				id: b.value,
				class: "phlix-input__error",
				"aria-live": "polite"
			}, l(i.error || ""), 9, g)
		], 6));
	}
}), [["__scopeId", "data-v-1909505d"]]);
export { _ as t };

//# sourceMappingURL=Input-BHyVgND6.js.map