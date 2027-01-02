import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, defineComponent as r, normalizeClass as i, openBlock as a, toDisplayString as o, unref as s, useId as c } from "vue";
import { n as l } from "./useMessages-CHdJ-LPD.js";
import { t as u } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Switch.vue?vue&type=script&setup=true&lang.ts
var d = [
	"aria-checked",
	"aria-label",
	"aria-labelledby",
	"disabled"
], f = ["id"], p = /*#__PURE__*/ u(/* @__PURE__ */ r({
	__name: "Switch",
	props: {
		modelValue: { type: Boolean },
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(r, { emit: u }) {
		let { t: p } = l(), m = r, h = u, g = c();
		m.label;
		function _() {
			m.disabled || h("update:modelValue", !m.modelValue);
		}
		return (c, l) => (a(), t("span", { class: i(["phlix-switch", { "is-disabled": r.disabled }]) }, [n("button", {
			type: "button",
			role: "switch",
			class: i(["phlix-switch__control", { "is-on": r.modelValue }]),
			"aria-checked": r.modelValue,
			"aria-label": r.label ? void 0 : s(p)("common.toggle"),
			"aria-labelledby": r.label ? s(g) : void 0,
			disabled: r.disabled,
			onClick: _
		}, [...l[0] ||= [n("span", { class: "phlix-switch__thumb" }, null, -1)]], 10, d), r.label ? (a(), t("label", {
			key: 0,
			id: s(g),
			class: "phlix-switch__label",
			onClick: _
		}, o(r.label), 9, f)) : e("", !0)], 2));
	}
}), [["__scopeId", "data-v-1bcc40c5"]]);
export { p as t };

//# sourceMappingURL=Switch-DC2FH3l9.js.map