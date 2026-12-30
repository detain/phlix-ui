import { createBlock as e, createCommentVNode as t, createElementBlock as n, defineComponent as r, normalizeClass as i, openBlock as a, renderSlot as o } from "vue";
import { n as s, t as c } from "./Icon-CkPyiVbe.js";
// src/components/ui/Badge.vue?vue&type=script&setup=true&lang.ts
var l = ["role", "aria-label"], u = /*#__PURE__*/ s(/* @__PURE__ */ r({
	__name: "Badge",
	props: {
		tone: { default: "neutral" },
		size: { default: "sm" },
		mono: {
			type: Boolean,
			default: !1
		},
		icon: {},
		label: {}
	},
	setup(r) {
		return (s, u) => (a(), n("span", {
			class: i(["phlix-badge", [
				`phlix-badge--${r.tone}`,
				`phlix-badge--${r.size}`,
				{ "phlix-badge--mono": r.mono }
			]]),
			role: r.label ? "img" : void 0,
			"aria-label": r.label
		}, [r.icon ? (a(), e(c, {
			key: 0,
			name: r.icon,
			class: "phlix-badge__icon"
		}, null, 8, ["name"])) : t("", !0), o(s.$slots, "default", {}, void 0, !0)], 10, l));
	}
}), [["__scopeId", "data-v-1e0d86a2"]]);
export { u as t };

//# sourceMappingURL=Badge-D8IkWnLr.js.map