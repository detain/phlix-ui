import { createBlock as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createVNode as i, defineComponent as a, normalizeClass as o, openBlock as s, renderSlot as c, unref as l } from "vue";
import { d as u, f as d } from "./messages-DNOvS52D.js";
import { n as f } from "./useMessages-CyjUQgsH.js";
// src/components/ui/Chip.vue?vue&type=script&setup=true&lang.ts
var p = [
	"disabled",
	"aria-label",
	"aria-pressed"
], m = { class: "phlix-chip__label" }, h = ["disabled", "aria-label"], g = /*#__PURE__*/ d(/* @__PURE__ */ a({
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
	setup(a, { emit: d }) {
		let { t: g } = f(), _ = a, v = d;
		function y() {
			_.disabled || (_.selected !== void 0 && v("update:selected", !_.selected), v("click"));
		}
		return (d, f) => (s(), n("span", { class: o(["phlix-chip", [`phlix-chip--${a.size}`, {
			"is-selected": a.selected,
			"is-disabled": a.disabled
		}]]) }, [r("button", {
			type: "button",
			class: "phlix-chip__main",
			disabled: a.disabled,
			"aria-label": a.ariaLabel,
			"aria-pressed": a.selected === void 0 ? void 0 : a.selected,
			onClick: y
		}, [a.icon ? (s(), e(u, {
			key: 0,
			name: a.icon,
			class: "phlix-chip__icon"
		}, null, 8, ["name"])) : t("", !0), r("span", m, [c(d.$slots, "default", {}, void 0, !0)])], 8, p), a.removable ? (s(), n("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: a.disabled,
			"aria-label": a.removeLabel ?? l(g)("itemActions.remove"),
			onClick: f[0] ||= (e) => v("remove")
		}, [i(u, { name: "x" })], 8, h)) : t("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]);
export { g as t };

//# sourceMappingURL=Chip-DlB-E5ff.js.map