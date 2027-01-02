import { computed as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, defineComponent as i, mergeProps as a, normalizeClass as o, normalizeStyle as s, openBlock as c, toDisplayString as l, unref as u, useAttrs as d } from "vue";
import { a as f, o as p, r as m, t as h } from "./formField-StMKtOG8.js";
import { t as g } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Input.vue?vue&type=script&setup=true&lang.ts
var _ = ["for"], v = [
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
	"aria-label"
], y = ["id"], b = /*#__PURE__*/ g(/* @__PURE__ */ i({
	inheritAttrs: !1,
	__name: "Input",
	props: {
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !0
		},
		modelValue: {},
		placeholder: {},
		type: { default: "text" },
		min: {},
		max: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		inputmode: {},
		autocomplete: {},
		enterkeyhint: {},
		name: {}
	},
	emits: ["update:modelValue"],
	setup(i, { emit: g }) {
		let b = i, x = g, { fieldId: S, msgId: C } = p(), w = d(), T = e(() => {
			let { class: e, style: t, ...n } = w;
			return {
				...n,
				...h(b.error, C.value)
			};
		});
		function E(e) {
			let t = e.target;
			b.type === "number" ? x("update:modelValue", t.value === "" ? "" : Number(t.value)) : x("update:modelValue", t.value);
		}
		return (e, d) => (c(), n("div", {
			class: o(["phlix-input", [{
				"is-disabled": i.disabled,
				"is-invalid": u(m)(i.error)
			}, u(w).class]]),
			style: s(u(w).style)
		}, [
			i.label && i.labelVisible ? (c(), n("label", {
				key: 0,
				for: u(S),
				class: "phlix-input__label"
			}, l(i.label), 9, _)) : t("", !0),
			r("input", a(T.value, {
				id: u(S),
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
				"aria-label": u(f)(i.label, i.labelVisible),
				onInput: E
			}), null, 16, v),
			r("p", {
				id: u(C),
				class: "phlix-input__error",
				"aria-live": "polite"
			}, l(i.error || ""), 9, y)
		], 6));
	}
}), [["__scopeId", "data-v-c305607f"]]);
export { b as t };

//# sourceMappingURL=Input-CyO2BmwZ.js.map