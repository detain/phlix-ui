import { d as e, f as t } from "./messages-CJrHtZON.js";
import { n } from "./useMessages-YyT0f4xD.js";
import { createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createVNode as s, defineComponent as c, normalizeClass as l, openBlock as u, renderSlot as d, unref as f } from "vue";
// src/components/ui/Chip.vue?vue&type=script&setup=true&lang.ts
var p = [
	"disabled",
	"aria-label",
	"aria-pressed"
], m = { class: "phlix-chip__label" }, h = ["disabled", "aria-label"], g = /*#__PURE__*/ t(/* @__PURE__ */ c({
	__name: "Chip",
	props: {
		selected: {
			type: Boolean,
			default: void 0
		},
		removable: {
			type: Boolean,
			default: !1
		},
		icon: {},
		size: { default: "sm" },
		disabled: {
			type: Boolean,
			default: !1
		},
		removeLabel: {},
		ariaLabel: {}
	},
	emits: [
		"update:selected",
		"click",
		"remove"
	],
	setup(t, { emit: c }) {
		let { t: g } = n(), _ = t, v = c;
		function y() {
			_.disabled || (_.selected !== void 0 && v("update:selected", !_.selected), v("click"));
		}
		return (n, c) => (u(), a("span", { class: l(["phlix-chip", [`phlix-chip--${t.size}`, {
			"is-selected": t.selected,
			"is-disabled": t.disabled
		}]]) }, [o("button", {
			type: "button",
			class: "phlix-chip__main",
			disabled: t.disabled,
			"aria-label": t.ariaLabel,
			"aria-pressed": t.selected === void 0 ? void 0 : t.selected,
			onClick: y
		}, [t.icon ? (u(), r(e, {
			key: 0,
			name: t.icon,
			class: "phlix-chip__icon"
		}, null, 8, ["name"])) : i("", !0), o("span", m, [d(n.$slots, "default", {}, void 0, !0)])], 8, p), t.removable ? (u(), a("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: t.disabled,
			"aria-label": t.removeLabel ?? f(g)("itemActions.remove"),
			onClick: c[0] ||= (e) => v("remove")
		}, [s(e, { name: "x" })], 8, h)) : i("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]);
export { g as t };

//# sourceMappingURL=Chip-x5loUeCe.js.map